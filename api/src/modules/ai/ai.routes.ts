import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { sendSuccess, sendError } from '../../lib/response.js';
import { prisma } from '../../lib/prisma.js';

export const aiRoutes = Router();

// ── Rate-limit tracking (in-memory, per-user per-day) ─────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const DAILY_LIMIT = 20;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + 24 * 60 * 60 * 1000 });
    return true;
  }

  if (entry.count >= DAILY_LIMIT) return false;
  entry.count++;
  return true;
}

// POST /api/v1/ai/ask — Ask AI tutor a question (SSE streaming)
aiRoutes.post('/ask', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const { question, lessonId, language } = req.body;

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return sendError(res, 'VALIDATION_ERROR', 'Question is required', 400);
    }

    // Rate limit check
    if (!checkRateLimit(req.user.sub)) {
      return sendError(res, 'RATE_LIMITED', 'You have reached the daily AI question limit (20/day). Try again tomorrow.', 429);
    }

    // Build context from lesson (if provided)
    let lessonContext = '';
    if (lessonId) {
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        include: {
          chapter: {
            include: {
              course: { select: { subject: true, grade: true, title: true } },
            },
          },
        },
      });

      if (lesson) {
        const keyPoints = Array.isArray(lesson.keyPoints) ? (lesson.keyPoints as string[]).join(', ') : '';
        lessonContext = `
The student is currently studying:
- Subject: ${lesson.chapter.course.subject}
- Course: ${lesson.chapter.course.title}
- Grade: ${lesson.chapter.course.grade}
- Chapter: ${lesson.chapter.title}
- Lesson: ${lesson.title}
${lesson.description ? `- Description: ${lesson.description}` : ''}
${keyPoints ? `- Key Points: ${keyPoints}` : ''}
`;
      }
    }

    // Language instruction for AI
    const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
      hi: 'Respond in Hindi (Devanagari script). Use English for technical/scientific terms when needed.',
      en: 'Respond in clear, simple English.',
      bn: 'Respond in Bengali (বাংলা script). Use English for technical/scientific terms when needed.',
      ta: 'Respond in Tamil (தமிழ் script). Use English for technical/scientific terms when needed.',
      te: 'Respond in Telugu (తెలుగు script). Use English for technical/scientific terms when needed.',
      mr: 'Respond in Marathi (मराठी / Devanagari script). Use English for technical/scientific terms when needed.',
      gu: 'Respond in Gujarati (ગુજરાતી script). Use English for technical/scientific terms when needed.',
      kn: 'Respond in Kannada (ಕನ್ನಡ script). Use English for technical/scientific terms when needed.',
      ml: 'Respond in Malayalam (മലയാളം script). Use English for technical/scientific terms when needed.',
      pa: 'Respond in Punjabi (ਪੰਜਾਬੀ / Gurmukhi script). Use English for technical/scientific terms when needed.',
      or: 'Respond in Odia (ଓଡ଼ିଆ script). Use English for technical/scientific terms when needed.',
      ur: 'Respond in Urdu (اردو / Nastaliq script). Use English for technical/scientific terms when needed.',
    };

    const langInstruction = LANGUAGE_INSTRUCTIONS[language || 'en'] || LANGUAGE_INSTRUCTIONS['en'];

    const systemPrompt = `You are Vidya AI, an educational tutor for the Vidyapath learning platform.
You help students understand their lessons and answer academic questions.
You are patient, encouraging, and explain concepts simply.
${langInstruction}
Keep responses concise (2-4 paragraphs max).
If the student asks something unrelated to education, politely redirect them to academic topics.
${lessonContext}`;

    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    if (!GROQ_API_KEY) {
      // Fallback: return a static response when no API key configured
      return sendSuccess(res, {
        response: "I'm Vidya AI, your learning assistant! 🎓 The AI service is being configured. Once set up, I can help you understand your lessons, explain difficult concepts, and answer questions about any subject. Please check back soon!",
        mode: 'offline',
        remaining: DAILY_LIMIT - (rateLimitMap.get(req.user.sub)?.count || 0),
      });
    }

    // ── Stream from Groq API ─────────────────────────────
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        temperature: 0.7,
        max_tokens: 1024,
        stream: true,
      }),
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error('Groq API error:', groqResponse.status, errText);
      return sendError(res, 'AI_ERROR', 'Failed to get AI response. Please try again.', 502);
    }

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const reader = groqResponse.body?.getReader();
    if (!reader) {
      return sendError(res, 'AI_ERROR', 'Failed to read AI stream', 502);
    }

    const decoder = new TextDecoder();
    let fullResponse = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              res.write(`data: [DONE]\n\n`);
              continue;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullResponse += content;
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
              }
            } catch {
              // Skip malformed JSON chunks
            }
          }
        }
      }
    } catch (streamErr) {
      console.error('Stream error:', streamErr);
    }

    res.end();
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/ai/status — Check AI availability and rate limit
aiRoutes.get('/status', authenticate, async (req, res) => {
  if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

  const entry = rateLimitMap.get(req.user.sub);
  const remaining = entry ? Math.max(0, DAILY_LIMIT - entry.count) : DAILY_LIMIT;
  const hasGroqKey = !!process.env.GROQ_API_KEY;

  sendSuccess(res, {
    available: true,
    mode: hasGroqKey ? 'server' : 'offline',
    remaining,
    dailyLimit: DAILY_LIMIT,
  });
});

// ── Conversation History ──────────────────────────────────────

// GET /api/v1/ai/conversations — List user's conversations
aiRoutes.get('/conversations', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const conversations = await prisma.aiConversation.findMany({
      where: { userId: req.user.sub },
      orderBy: { updatedAt: 'desc' },
      take: 50,
      include: {
        _count: { select: { messages: true } },
      },
    });

    sendSuccess(res, conversations);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/ai/conversations/:id — Get conversation with messages
aiRoutes.get('/conversations/:id', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const convId = req.params.id as string;
    const conversation = await prisma.aiConversation.findFirst({
      where: { id: convId, userId: req.user.sub },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!conversation) {
      return sendError(res, 'NOT_FOUND', 'Conversation not found', 404);
    }

    sendSuccess(res, conversation);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/ai/conversations — Create a new conversation
aiRoutes.post('/conversations', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const { title, lessonId, language } = req.body;

    const conversation = await prisma.aiConversation.create({
      data: {
        userId: req.user.sub,
        title: title || 'New Conversation',
        lessonId: lessonId || null,
        language: language || 'en',
      },
    });

    sendSuccess(res, conversation, 201);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/ai/conversations/:id/messages — Save messages to conversation
aiRoutes.post('/conversations/:id/messages', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return sendError(res, 'VALIDATION_ERROR', 'Messages array is required', 400);
    }

    // Verify conversation belongs to user
    const convId = req.params.id as string;
    const conversation = await prisma.aiConversation.findFirst({
      where: { id: convId, userId: req.user.sub },
    });

    if (!conversation) {
      return sendError(res, 'NOT_FOUND', 'Conversation not found', 404);
    }

    // Save messages
    const created = await prisma.aiMessage.createMany({
      data: messages.map((msg: { role: string; content: string }) => ({
        conversationId: convId,
        role: msg.role,
        content: msg.content,
      })),
    });

    // Update conversation title from first user message if still default
    if (conversation.title === 'New Conversation') {
      const firstUserMsg = messages.find((m: { role: string }) => m.role === 'user');
      if (firstUserMsg) {
        const title = (firstUserMsg as { content: string }).content.slice(0, 60) + ((firstUserMsg as { content: string }).content.length > 60 ? '...' : '');
        await prisma.aiConversation.update({
          where: { id: convId },
          data: { title, updatedAt: new Date() },
        });
      }
    } else {
      await prisma.aiConversation.update({
        where: { id: convId },
        data: { updatedAt: new Date() },
      });
    }

    sendSuccess(res, { saved: created.count });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/ai/conversations/:id — Delete a conversation
aiRoutes.delete('/conversations/:id', authenticate, async (req, res, next) => {
  try {
    if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);

    const convId = req.params.id as string;
    const conversation = await prisma.aiConversation.findFirst({
      where: { id: convId, userId: req.user.sub },
    });

    if (!conversation) {
      return sendError(res, 'NOT_FOUND', 'Conversation not found', 404);
    }

    await prisma.aiConversation.delete({ where: { id: convId } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});


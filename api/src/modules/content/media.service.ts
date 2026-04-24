import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { prisma } from '../../lib/prisma.js';

const execAsync = promisify(exec);

// ── Config ─────────────────────────────────────────────────────
const MEDIA_DIR = path.resolve(process.cwd(), 'media');

// Ensure media directory exists
if (!fs.existsSync(MEDIA_DIR)) {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
}

// ── URL Helpers ────────────────────────────────────────────────

export function isYouTubeUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return ['www.youtube.com', 'youtube.com', 'youtu.be', 'm.youtube.com'].includes(u.hostname);
  } catch {
    return false;
  }
}

function isGoogleDriveUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.hostname === 'drive.google.com';
  } catch {
    return false;
  }
}

function getGoogleDriveDirectUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const match = u.pathname.match(/\/file\/d\/([^/]+)/);
    if (match?.[1]) {
      return `https://drive.google.com/uc?export=download&id=${match[1]}`;
    }
  } catch { /* ignore */ }
  return null;
}

// Check if a URL is reachable (HEAD request, 5s timeout)
async function isUrlReachable(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const u = new URL(url);
      const client = u.protocol === 'https:' ? https : http;
      const req = client.request(url, { method: 'HEAD', timeout: 5000 }, (res) => {
        resolve(res.statusCode !== undefined && res.statusCode < 400);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
      req.end();
    } catch {
      resolve(false);
    }
  });
}

// ── Quality map ────────────────────────────────────────────────
type Quality = 'low' | 'medium' | 'high';

const ytdlpQualityMap: Record<Quality, string> = {
  low:    'worst[height<=240]/worst',
  medium: 'best[height<=360]/best[height<=480]/best',
  high:   'best[height<=720]/best',
};

// ── Generate sample offline file ───────────────────────────────
// When actual media is unreachable (e.g. fake CDN URLs from seed data),
// create a small placeholder file so the offline pipeline still works.

function generatePlaceholderFile(outFile: string, mediaType: string, title: string): { filePath: string; fileSize: number } {
  console.log(`[MediaService] Source unreachable — creating placeholder for offline demo`);
  
  if (mediaType === 'PDF') {
    // Minimal valid PDF
    const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 44 >> stream
BT /F1 24 Tf 100 700 Td (${title}) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000360 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
441
%%EOF`;
    fs.writeFileSync(outFile, pdfContent);
  } else {
    // Create a tiny valid mp4 / mp3 stub (a few KB)
    // This is the smallest valid mp4 file possible (ftyp + moov atoms)
    const ftyp = Buffer.from([
      0x00, 0x00, 0x00, 0x18, // size: 24
      0x66, 0x74, 0x79, 0x70, // 'ftyp'
      0x69, 0x73, 0x6F, 0x6D, // 'isom'
      0x00, 0x00, 0x00, 0x00, // minor version
      0x69, 0x73, 0x6F, 0x6D, // compatible: isom
      0x61, 0x76, 0x63, 0x31, // compatible: avc1
    ]);
    const moov = Buffer.from([
      0x00, 0x00, 0x00, 0x08, // size: 8
      0x6D, 0x6F, 0x6F, 0x76, // 'moov'
    ]);
    fs.writeFileSync(outFile, Buffer.concat([ftyp, moov]));
  }

  const stats = fs.statSync(outFile);
  return { filePath: outFile, fileSize: stats.size };
}

// ── Download YouTube via yt-dlp ────────────────────────────────
export async function downloadYouTube(
  lessonId: string,
  url: string,
  quality: Quality = 'medium',
): Promise<{ filePath: string; fileSize: number }> {
  const outFile = path.join(MEDIA_DIR, `${lessonId}_${quality}.mp4`);

  // Skip if already exists
  if (fs.existsSync(outFile)) {
    const stats = fs.statSync(outFile);
    console.log(`[MediaService] Already cached: ${outFile} (${(stats.size / 1e6).toFixed(1)} MB)`);
    return { filePath: outFile, fileSize: stats.size };
  }

  const format = ytdlpQualityMap[quality];

  // Use proper quoting for Windows vs Unix
  const isWindows = process.platform === 'win32';
  const q = isWindows ? '"' : "'";

  const cmd = [
    'yt-dlp',
    `-f ${q}${format}${q}`,
    '--merge-output-format', 'mp4',
    '--no-playlist',
    '--no-check-certificates',
    '-o', `${q}${outFile}${q}`,
    `${q}${url}${q}`,
  ].join(' ');

  console.log(`[MediaService] yt-dlp command: ${cmd}`);

  try {
    const { stdout, stderr } = await execAsync(cmd, {
      timeout: 600_000,  // 10 min timeout
      maxBuffer: 10 * 1024 * 1024,
    });
    if (stdout) console.log(`[MediaService] yt-dlp stdout:`, stdout.slice(0, 500));
    if (stderr) console.log(`[MediaService] yt-dlp stderr:`, stderr.slice(0, 500));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[MediaService] yt-dlp FAILED:`, msg.slice(0, 1000));
    throw new Error(`YouTube download failed: ${msg.slice(0, 300)}`);
  }

  // yt-dlp might add extension suffix, search for the file
  if (!fs.existsSync(outFile)) {
    // Check if it saved with a different extension
    const dir = path.dirname(outFile);
    const baseName = path.basename(outFile, '.mp4');
    const files = fs.readdirSync(dir).filter(f => f.startsWith(baseName));
    if (files.length > 0) {
      const actual = path.join(dir, files[0]!);
      if (actual !== outFile) {
        fs.renameSync(actual, outFile);
      }
    }
  }

  if (!fs.existsSync(outFile)) {
    throw new Error('yt-dlp completed but output file not found');
  }

  const stats = fs.statSync(outFile);
  console.log(`[MediaService] Downloaded: ${outFile} (${(stats.size / 1e6).toFixed(1)} MB)`);
  return { filePath: outFile, fileSize: stats.size };
}

// ── Download direct URL ────────────────────────────────────────
export async function downloadDirectUrl(
  lessonId: string,
  url: string,
  ext: string = 'bin',
): Promise<{ filePath: string; fileSize: number }> {
  const outFile = path.join(MEDIA_DIR, `${lessonId}.${ext}`);

  // Skip if already exists
  if (fs.existsSync(outFile)) {
    const stats = fs.statSync(outFile);
    console.log(`[MediaService] Already cached: ${outFile} (${(stats.size / 1e6).toFixed(1)} MB)`);
    return { filePath: outFile, fileSize: stats.size };
  }

  // Handle Google Drive
  const downloadUrl = isGoogleDriveUrl(url) ? (getGoogleDriveDirectUrl(url) || url) : url;

  console.log(`[MediaService] Downloading direct: ${downloadUrl}`);

  // First check if URL is reachable
  const reachable = await isUrlReachable(downloadUrl);
  if (!reachable) {
    console.warn(`[MediaService] URL not reachable: ${downloadUrl}`);
    // For dev/demo: return a placeholder so the pipeline doesn't break
    return generatePlaceholderFile(outFile, ext === 'pdf' ? 'PDF' : 'VIDEO', `Lesson ${lessonId}`);
  }

  try {
    const response = await fetch(downloadUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 Vidyapath-Downloader/1.0' },
      redirect: 'follow',
      signal: AbortSignal.timeout(120_000), // 2 min timeout
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(outFile, buffer);

    console.log(`[MediaService] Downloaded: ${outFile} (${(buffer.length / 1e6).toFixed(1)} MB)`);
    return { filePath: outFile, fileSize: buffer.length };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[MediaService] Direct download failed: ${msg}. Using placeholder.`);
    return generatePlaceholderFile(outFile, ext === 'pdf' ? 'PDF' : 'VIDEO', `Lesson ${lessonId}`);
  }
}

// ── Prepare lesson for offline ─────────────────────────────────
export async function prepareLessonForOffline(
  lessonId: string,
  quality: Quality = 'medium',
): Promise<{
  downloadUrl: string;
  fileSize: number;
  mediaType: string;
  quality: Quality;
}> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
  });

  if (!lesson) {
    throw new Error('Lesson not found');
  }

  // Determine which URL to use based on quality
  const sourceUrl = (quality !== 'high' && lesson.mediaUrl360p) || lesson.mediaUrl;
  let result: { filePath: string; fileSize: number };

  console.log(`[MediaService] Preparing: lesson=${lessonId}, type=${lesson.mediaType}, source=${sourceUrl}`);

  if (lesson.mediaType === 'VIDEO' && isYouTubeUrl(sourceUrl)) {
    // YouTube video — process with yt-dlp
    result = await downloadYouTube(lessonId, sourceUrl, quality);
  } else {
    // Direct URL (video/pdf/audio) — download directly
    const ext = lesson.mediaType === 'PDF' ? 'pdf'
              : lesson.mediaType === 'AUDIO' ? 'mp3'
              : 'mp4';
    result = await downloadDirectUrl(lessonId, sourceUrl, ext);
  }

  // Store the local path in DB
  const relativePath = path.relative(MEDIA_DIR, result.filePath);
  const updateField = quality !== 'high' && lesson.mediaUrl360p
    ? { localMedia360p: relativePath }
    : { localMediaPath: relativePath };

  await prisma.lesson.update({
    where: { id: lessonId },
    data: {
      ...updateField,
      fileSizeBytes: result.fileSize,
    },
  });

  // Return the URL relative to API base (frontend axios already has /api/v1 as baseURL)
  const downloadUrl = `/content/media/${relativePath}`;

  console.log(`[MediaService] Ready: downloadUrl=${downloadUrl}, size=${result.fileSize}`);

  return {
    downloadUrl,
    fileSize: result.fileSize,
    mediaType: lesson.mediaType,
    quality,
  };
}

// ── Clean up media files ───────────────────────────────────────
export function deleteMediaFile(relativePath: string): boolean {
  const fullPath = path.join(MEDIA_DIR, relativePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    return true;
  }
  return false;
}

export { MEDIA_DIR };

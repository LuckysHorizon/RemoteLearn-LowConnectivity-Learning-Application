import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Vidyapath database...\n');

  // ── Clean existing data ──────────────────────────────────
  await prisma.quizAttempt.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();
  console.log('  ✓ Cleared existing data');

  // ── Admin User ───────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      phone: '+919999999999',
      firstName: 'Admin',
      lastName: 'Vidyapath',
      role: 'ADMIN',
      preferredLanguage: 'en',
    },
  });
  console.log(`  ✓ Admin: ${admin.firstName} (${admin.phone})`);

  // ── Student User ─────────────────────────────────────────
  const student = await prisma.user.create({
    data: {
      phone: '+919876543210',
      firstName: 'Riya',
      lastName: 'Agarwal',
      role: 'STUDENT',
      grade: 'Class 8',
      preferredLanguage: 'hi',
    },
  });
  console.log(`  ✓ Student: ${student.firstName} (${student.phone})`);

  // ═══════════════════════════════════════════════════════════
  // COURSE 1 — Science (Class 8)
  // ═══════════════════════════════════════════════════════════
  const scienceCourse = await prisma.course.create({
    data: {
      title: 'Science — Class 8',
      subject: 'Science',
      grade: 'Class 8',
      language: 'hi',
      description: 'Complete NCERT Science curriculum for Class 8 covering biology, chemistry, and physics fundamentals.',
      status: 'PUBLISHED',
      chapters: {
        create: [
          {
            title: 'Chapter 1 — Crop Production and Management',
            sequenceOrder: 1,
            lessons: {
              create: [
                {
                  title: 'Introduction to Agriculture',
                  description: 'Learn about the basics of agricultural practices, crop seasons (Kharif and Rabi), and the importance of farming in India.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/science/ch1/intro-agriculture.mp4',
                  durationSeconds: 1200,
                  fileSizeBytes: BigInt(482000000),
                  keyPoints: JSON.stringify([
                    'Agriculture is the practice of farming',
                    'Kharif crops are sown during the rainy season (June–September)',
                    'Rabi crops are sown during the winter season (October–March)',
                    'India has diverse agricultural zones'
                  ]),
                  sequenceOrder: 1,
                  status: 'PUBLISHED',
                },
                {
                  title: 'Soil Preparation and Sowing',
                  description: 'Understanding soil types, preparation methods including tilling and levelling, and techniques for sowing seeds.',
                  mediaType: 'PDF',
                  mediaUrl: 'https://cdn.vidyapath.app/science/ch1/soil-preparation.pdf',
                  durationSeconds: 900,
                  fileSizeBytes: BigInt(12000000),
                  keyPoints: JSON.stringify([
                    'Soil preparation involves tilling and levelling',
                    'Seeds must be selected for quality before sowing',
                    'Seed drill is used for uniform sowing',
                    'Proper spacing ensures healthy growth'
                  ]),
                  sequenceOrder: 2,
                  status: 'PUBLISHED',
                },
                {
                  title: 'Irrigation Methods — Audio Lesson',
                  description: 'Audio lesson covering traditional and modern irrigation methods including drip irrigation and sprinkler systems.',
                  mediaType: 'AUDIO',
                  mediaUrl: 'https://cdn.vidyapath.app/science/ch1/irrigation-methods.mp3',
                  durationSeconds: 600,
                  fileSizeBytes: BigInt(38000000),
                  keyPoints: JSON.stringify([
                    'Traditional methods: moat, chain pump, dhekli',
                    'Modern methods: drip irrigation, sprinkler system',
                    'Water conservation is essential in farming',
                  ]),
                  sequenceOrder: 3,
                  status: 'PUBLISHED',
                },
              ],
            },
          },
          {
            title: 'Chapter 5 — Reproduction in Plants',
            sequenceOrder: 5,
            lessons: {
              create: [
                {
                  title: 'Photosynthesis — Full Video Lecture',
                  description: 'Comprehensive video lecture on photosynthesis, covering the process, chlorophyll, light and dark reactions.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/science/ch5/photosynthesis-full.mp4',
                  durationSeconds: 1800,
                  fileSizeBytes: BigInt(720000000),
                  keyPoints: JSON.stringify([
                    'Photosynthesis converts CO₂ and water into glucose using sunlight',
                    'Chlorophyll in leaves absorbs light energy',
                    'Light reaction occurs in thylakoids',
                    'Dark reaction (Calvin cycle) occurs in stroma',
                    'Oxygen is released as a by-product',
                    '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂'
                  ]),
                  sequenceOrder: 1,
                  status: 'PUBLISHED',
                },
                {
                  title: 'Respiration in Plants — Video Lecture',
                  description: 'Detailed explanation of aerobic and anaerobic respiration in plants with real-world examples.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/science/ch5/respiration-plants.mp4',
                  durationSeconds: 1500,
                  fileSizeBytes: BigInt(480000000),
                  keyPoints: JSON.stringify([
                    'Respiration is the reverse of photosynthesis',
                    'Aerobic respiration requires oxygen',
                    'Anaerobic respiration occurs without oxygen',
                    'Plants respire 24 hours but photosynthesize only in light'
                  ]),
                  sequenceOrder: 2,
                  status: 'PUBLISHED',
                },
                {
                  title: 'Chapter 5 Study Notes — PDF',
                  description: 'Complete study notes covering all topics in Chapter 5 with diagrams, formulas, and revision questions.',
                  mediaType: 'PDF',
                  mediaUrl: 'https://cdn.vidyapath.app/science/ch5/study-notes.pdf',
                  durationSeconds: 0,
                  fileSizeBytes: BigInt(15000000),
                  keyPoints: JSON.stringify([
                    'Summary of photosynthesis and respiration',
                    'Includes labeled diagrams',
                    'Practice questions with answers'
                  ]),
                  sequenceOrder: 3,
                  status: 'PUBLISHED',
                },
              ],
            },
          },
        ],
      },
    },
  });
  console.log(`  ✓ Course: ${scienceCourse.title} (2 chapters, 6 lessons)`);

  // ═══════════════════════════════════════════════════════════
  // COURSE 2 — Mathematics (Class 8)
  // ═══════════════════════════════════════════════════════════
  const mathCourse = await prisma.course.create({
    data: {
      title: 'Mathematics — Class 8',
      subject: 'Mathematics',
      grade: 'Class 8',
      language: 'hi',
      description: 'Complete NCERT Mathematics curriculum for Class 8 covering algebra, geometry, and data handling.',
      status: 'PUBLISHED',
      chapters: {
        create: [
          {
            title: 'Chapter 1 — Rational Numbers',
            sequenceOrder: 1,
            lessons: {
              create: [
                {
                  title: 'Properties of Rational Numbers',
                  description: 'Understanding closure, commutativity, associativity, and distributive properties of rational numbers.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/math/ch1/rational-numbers.mp4',
                  durationSeconds: 1400,
                  fileSizeBytes: BigInt(520000000),
                  keyPoints: JSON.stringify([
                    'Rational numbers are of the form p/q where q ≠ 0',
                    'Closure property: a + b is also rational',
                    'Additive identity is 0, multiplicative identity is 1',
                    'Every rational number has an additive inverse'
                  ]),
                  sequenceOrder: 1,
                  status: 'PUBLISHED',
                },
                {
                  title: 'Rational Numbers on Number Line',
                  description: 'How to represent rational numbers on a number line with practical examples.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/math/ch1/number-line.mp4',
                  durationSeconds: 900,
                  fileSizeBytes: BigInt(340000000),
                  keyPoints: JSON.stringify([
                    'Between any two rational numbers, infinite rationals exist',
                    'Use equal division to place fractions on number line',
                    'Negative rationals are left of zero'
                  ]),
                  sequenceOrder: 2,
                  status: 'PUBLISHED',
                },
              ],
            },
          },
          {
            title: 'Chapter 3 — Understanding Quadrilaterals',
            sequenceOrder: 3,
            lessons: {
              create: [
                {
                  title: 'Types of Quadrilaterals',
                  description: 'Classification of quadrilaterals — parallelogram, rectangle, rhombus, square, and trapezium.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/math/ch3/quadrilaterals.mp4',
                  durationSeconds: 1100,
                  fileSizeBytes: BigInt(420000000),
                  keyPoints: JSON.stringify([
                    'Sum of angles of a quadrilateral = 360°',
                    'Parallelogram: opposite sides parallel and equal',
                    'Rectangle: parallelogram with right angles',
                    'Rhombus: parallelogram with equal sides',
                    'Square: rectangle + rhombus'
                  ]),
                  sequenceOrder: 1,
                  status: 'PUBLISHED',
                },
                {
                  title: 'Fractions & Decimals Workbook',
                  description: 'Comprehensive practice workbook with solved examples and exercises on fractions and decimal operations.',
                  mediaType: 'PDF',
                  mediaUrl: 'https://cdn.vidyapath.app/math/ch3/fractions-workbook.pdf',
                  durationSeconds: 0,
                  fileSizeBytes: BigInt(8600000),
                  keyPoints: JSON.stringify([
                    'Converting fractions to decimals and vice versa',
                    'Operations on fractions: add, subtract, multiply, divide',
                    'Word problems with fractions'
                  ]),
                  sequenceOrder: 2,
                  status: 'PUBLISHED',
                },
              ],
            },
          },
        ],
      },
    },
  });
  console.log(`  ✓ Course: ${mathCourse.title} (2 chapters, 4 lessons)`);

  // ═══════════════════════════════════════════════════════════
  // COURSE 3 — Hindi Language (Class 8)
  // ═══════════════════════════════════════════════════════════
  const hindiCourse = await prisma.course.create({
    data: {
      title: 'Hindi Language — Class 8',
      subject: 'Hindi',
      grade: 'Class 8',
      language: 'hi',
      description: 'Hindi Vasant textbook curriculum covering prose, poetry, and grammar for Class 8 students.',
      status: 'PUBLISHED',
      chapters: {
        create: [
          {
            title: 'Chapter 1 — ध्वनि (Dhvani)',
            sequenceOrder: 1,
            lessons: {
              create: [
                {
                  title: 'ध्वनि — कविता पठन (Poetry Reading)',
                  description: 'Audio rendition and explanation of the poem Dhvani by Suryakant Tripathi Nirala.',
                  mediaType: 'AUDIO',
                  mediaUrl: 'https://cdn.vidyapath.app/hindi/ch1/dhvani-poem.mp3',
                  durationSeconds: 480,
                  fileSizeBytes: BigInt(22000000),
                  keyPoints: JSON.stringify([
                    'Poet: Suryakant Tripathi Nirala',
                    'Theme: Arrival of spring and renewal of life',
                    'Literary devices: metaphor, personification'
                  ]),
                  sequenceOrder: 1,
                  status: 'PUBLISHED',
                },
              ],
            },
          },
        ],
      },
    },
  });
  console.log(`  ✓ Course: ${hindiCourse.title} (1 chapter, 1 lesson)`);

  // ═══════════════════════════════════════════════════════════
  // COURSE 4 — Social Studies (Class 8) — DRAFT
  // ═══════════════════════════════════════════════════════════
  const socialCourse = await prisma.course.create({
    data: {
      title: 'Social Studies — Class 8',
      subject: 'Social Studies',
      grade: 'Class 8',
      language: 'hi',
      description: 'History, geography, and civics for Class 8 covering the Indian independence movement, resource management, and the Indian Constitution.',
      status: 'DRAFT',
      chapters: {
        create: [
          {
            title: 'Chapter 1 — The Indian Constitution',
            sequenceOrder: 1,
            lessons: {
              create: [
                {
                  title: 'Geography — River Systems of India',
                  description: 'Video lecture covering major river systems of India including the Ganga, Brahmaputra, and peninsular rivers.',
                  mediaType: 'VIDEO',
                  mediaUrl: 'https://cdn.vidyapath.app/social/ch1/river-systems.mp4',
                  durationSeconds: 1600,
                  fileSizeBytes: BigInt(720000000),
                  keyPoints: JSON.stringify([
                    'Himalayan rivers: Ganga, Yamuna, Brahmaputra',
                    'Peninsular rivers: Godavari, Krishna, Narmada',
                    'River systems support agriculture and livelihoods'
                  ]),
                  sequenceOrder: 1,
                  status: 'DRAFT',
                },
              ],
            },
          },
        ],
      },
    },
  });
  console.log(`  ✓ Course: ${socialCourse.title} (1 chapter, 1 lesson — DRAFT)`);

  // ═══════════════════════════════════════════════════════════
  // QUIZZES
  // ═══════════════════════════════════════════════════════════
  const photosynthesisLesson = await prisma.lesson.findFirst({
    where: { title: { contains: 'Photosynthesis' } },
  });

  if (photosynthesisLesson) {
    const quiz = await prisma.quiz.create({
      data: {
        lessonId: photosynthesisLesson.id,
        title: 'Photosynthesis — Chapter Quiz',
        timeLimitSeconds: 600,
        passPercentage: 60,
        questions: [
          {
            id: 'q1',
            text: 'What is the primary pigment responsible for photosynthesis?',
            type: 'MCQ',
            options: [
              { id: 'a', text: 'Xanthophyll' },
              { id: 'b', text: 'Chlorophyll' },
              { id: 'c', text: 'Carotene' },
              { id: 'd', text: 'Anthocyanin' },
            ],
            correctOptionId: 'b',
            explanation: 'Chlorophyll is the green pigment found in chloroplasts that absorbs light energy for photosynthesis.',
            points: 10,
          },
          {
            id: 'q2',
            text: 'What are the raw materials needed for photosynthesis?',
            type: 'MCQ',
            options: [
              { id: 'a', text: 'Oxygen and glucose' },
              { id: 'b', text: 'Carbon dioxide and water' },
              { id: 'c', text: 'Nitrogen and hydrogen' },
              { id: 'd', text: 'Carbon monoxide and water' },
            ],
            correctOptionId: 'b',
            explanation: 'Photosynthesis uses carbon dioxide (CO₂) from air and water (H₂O) from soil.',
            points: 10,
          },
          {
            id: 'q3',
            text: 'Where does the light reaction of photosynthesis take place?',
            type: 'MCQ',
            options: [
              { id: 'a', text: 'Stroma' },
              { id: 'b', text: 'Cell membrane' },
              { id: 'c', text: 'Thylakoid membrane' },
              { id: 'd', text: 'Mitochondria' },
            ],
            correctOptionId: 'c',
            explanation: 'The light-dependent reactions occur in the thylakoid membranes of the chloroplast.',
            points: 10,
          },
          {
            id: 'q4',
            text: 'What is the by-product of photosynthesis?',
            type: 'MCQ',
            options: [
              { id: 'a', text: 'Carbon dioxide' },
              { id: 'b', text: 'Nitrogen' },
              { id: 'c', text: 'Oxygen' },
              { id: 'd', text: 'Water vapor' },
            ],
            correctOptionId: 'c',
            explanation: 'Oxygen (O₂) is released as a by-product during the light reactions when water molecules are split.',
            points: 10,
          },
          {
            id: 'q5',
            text: 'What is the correct equation for photosynthesis?',
            type: 'MCQ',
            options: [
              { id: 'a', text: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂' },
              { id: 'b', text: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O' },
              { id: 'c', text: '6O₂ + 6H₂O → C₆H₁₂O₆ + 6CO₂' },
              { id: 'd', text: '6CO₂ + 6O₂ → C₆H₁₂O₆ + 6H₂O' },
            ],
            correctOptionId: 'a',
            explanation: 'The balanced equation for photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
            points: 10,
          },
        ],
      },
    });
    console.log(`  ✓ Quiz: ${quiz.title} (5 questions)`);
  }

  // ═══════════════════════════════════════════════════════════
  // PROGRESS — Student has started some lessons
  // ═══════════════════════════════════════════════════════════
  const lessons = await prisma.lesson.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { sequenceOrder: 'asc' },
  });

  if (lessons.length >= 4) {
    await prisma.progress.createMany({
      data: [
        {
          userId: student.id,
          lessonId: lessons[0]!.id,
          percentage: 100,
          positionSeconds: 1200,
          completedAt: new Date('2026-04-20T10:30:00Z'),
          localUpdatedAt: new Date('2026-04-20T10:30:00Z'),
        },
        {
          userId: student.id,
          lessonId: lessons[1]!.id,
          percentage: 100,
          positionSeconds: 900,
          completedAt: new Date('2026-04-21T14:00:00Z'),
          localUpdatedAt: new Date('2026-04-21T14:00:00Z'),
        },
        {
          userId: student.id,
          lessonId: lessons[2]!.id,
          percentage: 72,
          positionSeconds: 432,
          localUpdatedAt: new Date('2026-04-23T09:15:00Z'),
        },
        {
          userId: student.id,
          lessonId: lessons[3]!.id,
          percentage: 58,
          positionSeconds: 1044,
          localUpdatedAt: new Date('2026-04-24T06:00:00Z'),
        },
      ],
    });
    console.log('  ✓ Progress: 4 lesson entries for student');
  }

  // ═══════════════════════════════════════════════════════════
  // QUIZ ATTEMPT
  // ═══════════════════════════════════════════════════════════
  const quiz = await prisma.quiz.findFirst();
  if (quiz) {
    await prisma.quizAttempt.create({
      data: {
        userId: student.id,
        quizId: quiz.id,
        scorePercentage: 80,
        timeTakenSeconds: 320,
        answers: [
          { questionId: 'q1', selectedOptionId: 'b', isCorrect: true },
          { questionId: 'q2', selectedOptionId: 'b', isCorrect: true },
          { questionId: 'q3', selectedOptionId: 'c', isCorrect: true },
          { questionId: 'q4', selectedOptionId: 'c', isCorrect: true },
          { questionId: 'q5', selectedOptionId: 'b', isCorrect: false },
        ],
      },
    });
    console.log('  ✓ Quiz Attempt: 80% score on Photosynthesis quiz');
  }

  console.log('\n✅ Seed complete!\n');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

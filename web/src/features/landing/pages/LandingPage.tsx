import { motion } from 'framer-motion';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import {
  Download, Globe, Bot, ArrowRight,
  WifiOff, CheckCircle2, Zap, BookOpen, Repeat
} from 'lucide-react';
import { forwardRef } from 'react';

// Wrap Button for Framer Motion microinteractions
const MotionButton = motion.create(forwardRef((props: any, ref) => <Button ref={ref} {...props} />));
const MotionLink = motion.create(forwardRef((props: any, ref) => <Link ref={ref} {...props} />));

// ── Animation Config ───────────────────────────────────────────
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const } 
  }
};

// ── Shared Image Component ─────────────────────────────────────
function OptimizedImage({ src, alt, priority = false, className }: { src: string, alt: string, priority?: boolean, className?: string }) {
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
    />
  );
}

// ── Main Page Component ────────────────────────────────────────
export function LandingPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] as const }}
      className="min-h-screen bg-ink-50 overflow-x-hidden selection:bg-jade-500 selection:text-white"
    >
      {/* ═══════ HERO SECTION ═══════ */}
      <section className="relative bg-ink-900 text-white pb-20 pt-10 md:py-28 md:pt-12 overflow-hidden">
        {/* Radial Glows */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(45,153,102,.15)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12">
          {/* Navigation */}
          <motion.nav 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            className="flex items-center justify-between mb-16 md:mb-24"
          >
            <Logo variant="light" size="lg" showSubtitle={false} />
            <div className="flex items-center gap-2 md:gap-4">
              <MotionLink to="/admin/login" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="hidden md:block">
                <Button variant="ghost" size="sm" className="text-white/40 hover:text-white/70 text-xs">Admin Portal</Button>
              </MotionLink>
              <MotionLink to="/login" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Button variant="ghost" size="sm" className="text-white/70 hover:text-white">Log in</Button>
              </MotionLink>
              <MotionLink to="/register" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Button variant="jade" size="sm">Get Started</Button>
              </MotionLink>
            </div>
          </motion.nav>

          {/* Hero Content */}
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div 
              variants={staggerContainer} initial="hidden" animate="visible"
              className="max-w-xl"
            >
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-6">
                <span className="w-2 h-2 rounded-full bg-jade-400 animate-pulse" />
                <span className="text-xs font-mono-ui tracking-wide text-white/80">Vidyapath 1.0 is Live</span>
              </motion.div>
              
              <motion.h1 variants={fadeUp} className="font-display text-5xl md:text-[68px] font-bold leading-[1.05] tracking-tight mb-6">
                Learn without <br />
                <span className="text-jade-400">limits.</span>
              </motion.h1>
              
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-ink-300 font-light leading-relaxed mb-10 max-w-lg">
                Quality education designed for low-connectivity environments. Download once, learn anywhere, in 18 regional languages.
              </motion.p>
              
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
                <MotionLink to="/register" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Button variant="jade" size="lg" className="h-14 px-8 text-base shadow-lg shadow-jade-900/50">
                    Start Learning Free
                    <ArrowRight size={18} />
                  </Button>
                </MotionLink>
              </motion.div>

              {/* Trust Stats */}
              <motion.div variants={fadeUp} className="grid grid-cols-3 gap-6 mt-16 pt-10 border-t border-white/[0.08]">
                {[
                  { value: '2M+', label: 'Active Students' },
                  { value: '18', label: 'Regional Languages' },
                  { value: '100%', label: 'Offline Capable' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">{stat.value}</div>
                    <div className="text-xs md:text-sm text-ink-400 mt-1">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Hero Image */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
              className="relative lg:ml-auto w-full max-w-md lg:max-w-none aspect-[4/5] md:aspect-square lg:aspect-[4/5] rounded-[var(--radius-2xl)] overflow-hidden border border-white/10 shadow-2xl"
            >
              <OptimizedImage 
                src="/images/Student.jpeg" 
                alt="Student learning on a tablet" 
                priority={true}
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700" 
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-transparent to-transparent" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════ THE CONNECTIVITY PROBLEM ═══════ */}
      <section className="py-20 md:py-32 bg-ink-0">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10%" }} variants={staggerContainer}
          className="max-w-4xl mx-auto px-6 text-center"
        >
          <motion.div variants={fadeUp} className="w-16 h-16 mx-auto bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-8">
            <WifiOff size={32} strokeWidth={1.5} />
          </motion.div>
          <motion.h2 variants={fadeUp} className="font-display text-3xl md:text-4xl font-semibold text-ink-900 tracking-tight mb-6">
            The internet shouldn't be a barrier to education.
          </motion.h2>
          <motion.p variants={fadeUp} className="text-lg md:text-xl text-ink-500 leading-relaxed max-w-2xl mx-auto">
            Millions of students face slow networks, data limits, or no connection at all. 
            Vidyapath is engineered from the ground up to work seamlessly offline, ensuring learning never stops.
          </motion.p>
        </motion.div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section className="py-20 md:py-28 bg-ink-50 border-y border-ink-100">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16 md:mb-24"
          >
            <span className="label-mono text-jade-600 mb-4 block">Process</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-ink-900 tracking-tight">
              Three steps to unstoppable learning
            </h2>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid md:grid-cols-3 gap-8 md:gap-12 relative"
          >
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-px bg-ink-200" />

            {[
              { icon: Download, title: "1. Download Once", desc: "Cache high-quality video lessons, PDFs, and quizzes to your device when you have internet." },
              { icon: BookOpen, title: "2. Learn Anywhere", desc: "Open the app completely offline. Watch videos, take quizzes, and track your progress instantly." },
              { icon: Repeat, title: "3. Auto Sync", desc: "The moment you reconnect, Vidyapath quietly syncs your progress and quiz scores to the cloud." }
            ].map((step) => (
              <motion.div key={step.title} variants={fadeUp} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-white rounded-[var(--radius-xl)] shadow-md border border-ink-100 flex items-center justify-center mb-6 text-jade-600">
                  <step.icon size={36} strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-xl font-bold text-ink-900 mb-3">{step.title}</h3>
                <p className="text-ink-500 leading-relaxed max-w-xs">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════ ZIG-ZAG CORE FEATURES ═══════ */}
      <section className="py-24 md:py-40 bg-ink-0 overflow-hidden relative">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 flex flex-col gap-32 md:gap-48 relative">
          
          {/* Connecting Zig-Zag Line (Desktop Only) */}
          <div className="hidden lg:block absolute top-0 bottom-0 left-1/2 w-[800px] -translate-x-1/2 z-0 pointer-events-none opacity-40">
            <svg className="w-full h-full text-jade-500 overflow-visible" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="10 10" preserveAspectRatio="none" viewBox="0 0 800 1000">
              <path d="M100,150 C100,333 700,333 700,500 C700,666 100,666 100,850" strokeLinecap="round" />
            </svg>
          </div>

          {/* Feature 1: Offline */}
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10%" }} variants={staggerContainer}
            className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10"
          >
            <motion.div variants={fadeUp} className="order-2 lg:order-1 relative rounded-[var(--radius-2xl)] overflow-hidden bg-ink-100 aspect-[4/3] shadow-lg border border-ink-200">
              <OptimizedImage src="/images/Application.jpeg" alt="Vidyapath Offline Application" className="w-full h-full object-cover" />
            </motion.div>
            <motion.div variants={fadeUp} className="order-1 lg:order-2">
              <div className="w-12 h-12 bg-jade-50 text-jade-600 rounded-xl flex items-center justify-center mb-6"><Zap size={24} /></div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-900 tracking-tight mb-5">
                Fully functional, zero connectivity required.
              </h2>
              <p className="text-lg text-ink-500 leading-relaxed mb-8">
                Unlike traditional platforms, Vidyapath runs a lightweight local server right inside your browser. This means zero buffering, instant page loads, and a premium experience even on budget devices.
              </p>
              <ul className="space-y-4">
                {['Interactive video player with speed controls', 'Instant quiz grading without server roundtrips', 'Background synchronization'].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-ink-600">
                    <CheckCircle2 size={20} className="text-jade-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>

          {/* Feature 2: Multi-Language */}
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10%" }} variants={staggerContainer}
            className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10"
          >
            <motion.div variants={fadeUp} className="order-1 lg:order-1">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6"><Globe size={24} /></div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-900 tracking-tight mb-5">
                Learn in the language you think in.
              </h2>
              <p className="text-lg text-ink-500 leading-relaxed mb-8">
                Education is most effective in a student's native tongue. Vidyapath supports 18 Indian regional languages with instant UI switching and translated content.
              </p>
              <ul className="space-y-4">
                {['Hindi, Bengali, Tamil, Telugu, Marathi & more', 'Preserves conversation history per language', 'Accessible fonts for complex scripts'].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-ink-600">
                    <CheckCircle2 size={20} className="text-blue-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
            <motion.div variants={fadeUp} className="order-2 lg:order-2 relative rounded-[var(--radius-2xl)] overflow-hidden bg-ink-100 aspect-[4/3] shadow-lg border border-ink-200">
              <OptimizedImage src="/images/Language.jpeg" alt="Language Selection Interface" className="w-full h-full object-cover" />
            </motion.div>
          </motion.div>

          {/* Feature 3: AI Tutor */}
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-10%" }} variants={staggerContainer}
            className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10"
          >
            <motion.div variants={fadeUp} className="order-2 lg:order-1 relative rounded-[var(--radius-2xl)] overflow-hidden bg-ink-100 aspect-[4/3] shadow-lg border border-ink-200">
              <OptimizedImage src="/images/AItutor.jpeg" alt="AI Tutor Interface" className="w-full h-full object-cover" />
            </motion.div>
            <motion.div variants={fadeUp} className="order-1 lg:order-2">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-6"><Bot size={24} /></div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-900 tracking-tight mb-5">
                A personal tutor in your pocket.
              </h2>
              <p className="text-lg text-ink-500 leading-relaxed mb-8">
                Stuck on a concept? Our AI tutor explains complex topics simply, in your preferred language. It's context-aware, meaning it knows exactly which lesson you are studying.
              </p>
              <MotionLink to="/register" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="inline-block">
                <Button variant="secondary" size="lg">Try the AI Tutor</Button>
              </MotionLink>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* ═══════ TESTIMONIALS ═══════ */}
      <section className="py-20 md:py-32 bg-ink-50">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16"
          >
            <span className="label-mono text-jade-600 mb-4 block">Impact</span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-ink-900 tracking-tight">
              Trusted by students everywhere
            </h2>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[
              { name: 'Arjun M.', role: 'Class 10 Student', quote: "I used to travel 5km to get decent internet. Now I download my science lessons at the village center and study at home anytime." },
              { name: 'Priya S.', role: 'Teacher', quote: "The multi-language support has been a game changer. My students can finally understand complex physics concepts in Marathi." },
              { name: 'Rahul D.', role: 'Class 12 Student', quote: "The AI tutor feels like a real teacher. It doesn't just give answers, it guides me to solve math problems step-by-step." },
            ].map((t, i) => (
              <motion.div key={i} variants={fadeUp} className="bg-ink-0 p-8 rounded-[var(--radius-lg)] shadow-sm border border-ink-100 relative">
                <div className="text-4xl font-display text-jade-200 absolute top-6 right-6 leading-none">"</div>
                <p className="text-ink-600 italic leading-relaxed mb-6 relative z-10">{t.quote}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-ink-100 flex items-center justify-center font-bold text-ink-500">{t.name[0]}</div>
                  <div>
                    <div className="font-bold text-ink-900 text-sm">{t.name}</div>
                    <div className="text-xs text-ink-400">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════ PWA INSTALL CTA ═══════ */}
      <section className="py-24 md:py-32 bg-ink-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(45,153,102,.1)_0%,transparent_60%)] pointer-events-none" />
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
          className="max-w-3xl mx-auto px-6 text-center relative z-10"
        >
          <motion.h2 variants={fadeUp} className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-6">
            Ready to start learning?
          </motion.h2>
          <motion.p variants={fadeUp} className="text-lg text-ink-300 mb-10 max-w-xl mx-auto">
            Install Vidyapath directly to your device. No app store required. Takes less than 2MB of storage.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row justify-center gap-4">
            <MotionLink to="/register" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Button variant="jade" size="lg" className="h-14 px-10 text-base w-full sm:w-auto">
                Create Free Account
              </Button>
            </MotionLink>
            <MotionButton whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} variant="ghost" size="lg" className="h-14 px-10 text-base border border-white/20 text-white hover:bg-white/10 w-full sm:w-auto">
              <Download size={18} />
              Install App
            </MotionButton>
          </motion.div>
          <motion.p variants={fadeUp} className="text-xs text-ink-500 mt-8">
            Compatible with Android, Windows, macOS, and iOS (Safari).
          </motion.p>
        </motion.div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="bg-ink-900 border-t border-white/10 py-12 md:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 grid md:grid-cols-4 gap-8 md:gap-12">
          <div className="col-span-1 md:col-span-2">
            <Logo variant="light" size="md" showSubtitle={false} className="mb-4" />
            <p className="text-sm text-ink-400 max-w-xs">
              Empowering students in low-connectivity environments with world-class offline education.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-ink-400">
              <li><Link to="/courses" className="hover:text-jade-400 transition-colors">Course Catalog</Link></li>
              <li><Link to="/login" className="hover:text-jade-400 transition-colors">Student Login</Link></li>
              <li><Link to="/admin/login" className="hover:text-jade-400 transition-colors">Admin Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-ink-400">
              <li><a href="#" className="hover:text-jade-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-jade-400 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-jade-400 transition-colors">Open Source (MIT)</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 mt-12 pt-8 border-t border-white/10 text-center md:text-left text-xs text-ink-500">
          © {new Date().getFullYear()} Vidyapath. All rights reserved.
        </div>
      </footer>
    </motion.div>
  );
}

import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import { Download, Globe, Bot, ArrowRight } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* ═══════ HERO ═══════ */}
      <section className="relative bg-ink-900 text-white overflow-hidden">
        {/* Jade radial glow */}
        <div className="absolute top-[-120px] right-[-80px] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(45,153,102,.18)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute bottom-[-100px] left-[-60px] w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(69,184,128,.10)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-16 py-20 md:py-32">
          {/* Nav */}
          <nav className="flex items-center justify-between mb-20">
            <Logo variant="light" size="lg" showSubtitle={false} />
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-white">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="jade" size="sm">Get Started</Button>
              </Link>
            </div>
          </nav>

          {/* Headline */}
          <div className="max-w-2xl">
            <h1 className="font-display text-[56px] md:text-[64px] font-bold leading-[1.05] tracking-[-2px] mb-6">
              Learn without<br />
              <span className="text-jade-400">limits.</span>
            </h1>
            <p className="text-base text-ink-300 font-light leading-relaxed max-w-lg mb-10">
              Quality education accessible to every student — with or without internet.
              Download once, learn anywhere, forever. No app installation required.
            </p>
            <div className="flex gap-3">
              <Link to="/register">
                <Button variant="jade" size="lg">
                  Start Learning Free
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Button variant="ghost" size="lg" className="text-white/60 border border-white/10 hover:border-white/20">
                How It Works
              </Button>
            </div>
          </div>

          {/* Trust Stats */}
          <div className="grid grid-cols-3 gap-8 mt-20 pt-12 border-t border-white/[0.08] max-w-lg">
            {[
              { value: '2M+', label: 'Students' },
              { value: '18', label: 'Languages' },
              { value: '99%', label: 'Uptime' },
            ].map((stat) => (
              <div key={stat.label} className="border-t border-white/[0.08] pt-4 first:border-t-0">
                <div className="font-display text-[26px] font-bold tracking-tight">{stat.value}</div>
                <div className="text-[11px] text-white/35 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ FEATURES ═══════ */}
      <section className="bg-ink-50 py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6 md:px-16">
          <div className="text-center mb-16">
            <span className="label-mono text-jade-600 mb-3 block">Features</span>
            <h2 className="font-display text-[32px] font-semibold text-ink-900 tracking-tight">
              Built for real classrooms
            </h2>
            <p className="text-sm text-ink-400 mt-3 max-w-md mx-auto">
              Designed for students with limited connectivity, low-end devices, and diverse language needs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                icon: Download,
                color: 'bg-jade-50 text-jade-600',
                title: 'Offline Learning',
                desc: 'Download lessons to your browser. Study anywhere — even without internet. Content works fully offline once cached.',
              },
              {
                icon: Globe,
                color: 'bg-blue-50 text-blue-600',
                title: 'Multi-Language',
                desc: '18 Indian regional languages supported. Switch instantly without page reloads. Voice narration in your preferred language.',
              },
              {
                icon: Bot,
                color: 'bg-amber-50 text-amber-600',
                title: 'AI Tutor',
                desc: 'Ask questions about any lesson. Uses on-device AI when available, server AI as fallback. Always context-aware.',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6 hover:shadow-md transition-shadow"
              >
                <div className={`w-10 h-10 rounded-[var(--radius-md)] flex items-center justify-center mb-4 ${feature.color}`}>
                  <feature.icon size={20} />
                </div>
                <h3 className="font-display text-lg font-semibold text-ink-900 tracking-tight mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-ink-400 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ CTA ═══════ */}
      <section className="bg-ink-900 py-20 md:py-28">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h2 className="font-display text-[32px] font-semibold text-white tracking-tight mb-4">
            Start learning today
          </h2>
          <p className="text-sm text-ink-400 mb-10">
            No email. No app download. Just open and learn.
          </p>

          <div className="flex gap-3 max-w-sm mx-auto">
            <input
              type="tel"
              placeholder="+91 98765 43210"
              className="flex-1 bg-ink-800 border border-ink-600 text-white rounded-[var(--radius-md)] px-4 py-3 text-sm placeholder:text-ink-500 focus:border-jade-500 focus:outline-none"
            />
            <Link to="/register">
              <Button variant="jade" size="lg">Continue</Button>
            </Link>
          </div>

          <p className="text-xs text-ink-500 mt-6">
            Works on Android, tablets, and desktop browsers. Add to home screen for the best experience.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink-900 border-t border-white/[0.06] py-8">
        <div className="max-w-6xl mx-auto px-6 md:px-16 flex items-center justify-between">
          <Logo variant="light" size="sm" showSubtitle={false} />
          <span className="font-mono-ui text-[10px] text-white/20 tracking-widest uppercase">
            Open Source · MIT License
          </span>
        </div>
      </footer>
    </div>
  );
}

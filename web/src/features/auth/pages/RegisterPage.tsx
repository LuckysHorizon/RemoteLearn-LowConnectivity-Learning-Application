import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import api from '@/lib/api';

export function RegisterPage() {
  const [role, setRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('STUDENT');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [grade, setGrade] = useState('Class 8');
  const [language, setLanguage] = useState('hi');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 10);
    return digits;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firstName.trim() || !lastName.trim()) {
      setError('First and last name are required.');
      return;
    }
    if (phone.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        phone: `+91${phone}`,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        role,
        ...(role === 'STUDENT' ? { grade, preferredLanguage: language } : { preferredLanguage: language }),
      };

      await api.post('/auth/register', payload);

      // Navigate to OTP verification with phone number
      navigate('/verify-otp', { state: { phone: `+91${phone}`, isNewUser: true } });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { error?: { message?: string; code?: string } } } };
        const apiError = axiosErr.response?.data?.error;
        if (apiError?.code === 'PHONE_EXISTS') {
          setError('An account with this number already exists. Please sign in.');
        } else {
          setError(apiError?.message || 'Registration failed. Please try again.');
        }
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ─── Left Panel (Brand) ─── */}
      <div className="hidden lg:flex lg:w-1/2 bg-ink-900 p-14 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-[-60px] right-[-60px] w-[300px] h-[300px] rounded-full bg-[radial-gradient(circle,rgba(45,153,102,.15)_0%,transparent_70%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-[200px] overflow-hidden opacity-[0.06]">
          <svg viewBox="0 0 400 200" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="100" r="80" fill="none" stroke="#fff" strokeWidth="0.5"/>
            <circle cx="200" cy="50" r="120" fill="none" stroke="#fff" strokeWidth="0.5"/>
            <circle cx="350" cy="150" r="90" fill="none" stroke="#fff" strokeWidth="0.5"/>
          </svg>
        </div>

        <Logo variant="light" size="md" showSubtitle={false} />

        <div className="relative z-10">
          <h1 className="font-display text-[42px] font-bold text-white leading-[1.1] tracking-[-1.5px] mb-5">
            Learn without<br />
            <em className="text-jade-400 not-italic">boundaries.</em>
          </h1>
          <p className="text-sm text-white/45 leading-relaxed max-w-sm">
            Quality education accessible to every student — with or without internet.
            Download once, learn anywhere, forever.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-5 relative z-10">
          {[
            { val: 'Offline', lbl: 'Learning' },
            { val: '18', lbl: 'Languages' },
            { val: 'Free', lbl: 'Forever' },
          ].map((s) => (
            <div key={s.lbl} className="border-t border-white/[0.08] pt-4">
              <div className="font-display text-[26px] font-bold text-white tracking-tight">{s.val}</div>
              <div className="text-[11px] text-white/35 mt-0.5">{s.lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Right Panel (Form) ─── */}
      <div className="flex-1 bg-ink-0 flex items-center justify-center p-8 lg:p-14">
        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <span className="label-mono text-jade-600 mb-1.5 block">Get started</span>
          <h2 className="font-display text-[28px] font-semibold text-ink-900 tracking-tight mb-1.5">
            Create your account
          </h2>
          <p className="text-[13px] text-ink-400 mb-9">
            Takes less than 2 minutes. No email required.
          </p>

          {error && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-[var(--radius-md)] text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-3.5 mb-5">
            <div>
              <label className="text-xs font-medium text-ink-600 block mb-1.5">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Riya"
                required
                className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Agarwal"
                required
                className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Mobile */}
          <div className="mb-5">
            <label className="text-xs font-medium text-ink-600 block mb-1.5">Mobile Number</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 border border-r-0 border-ink-200 rounded-l-[var(--radius-md)] bg-ink-50 text-[13px] text-ink-500">
                +91
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                placeholder="98765 43210"
                maxLength={10}
                required
                className="flex-1 border border-ink-200 rounded-r-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Role Pills */}
          <div className="mb-5">
            <label className="text-xs font-medium text-ink-600 block mb-2">I am a</label>
            <div className="flex gap-2.5 flex-wrap">
              {(['STUDENT', 'TEACHER', 'ADMIN'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    'px-4 py-2 rounded-full border text-xs cursor-pointer transition-all capitalize',
                    role === r
                      ? 'bg-jade-50 border-jade-400 text-jade-700 font-medium'
                      : 'border-ink-200 text-ink-600 hover:bg-ink-50'
                  )}
                >
                  {r.charAt(0) + r.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Grade & Language (visible for Student) */}
          {role === 'STUDENT' && (
            <div className="grid grid-cols-2 gap-3.5 mb-5">
              <div>
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Grade / Class</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none"
                >
                  {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-600 block mb-1.5">Preferred Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none"
                >
                  {[{ v: 'hi', l: 'Hindi' }, { v: 'en', l: 'English' }, { v: 'te', l: 'Telugu' }, { v: 'ta', l: 'Tamil' }, { v: 'bn', l: 'Bengali' }, { v: 'mr', l: 'Marathi' }].map((lang) => (
                    <option key={lang.v} value={lang.v}>{lang.l}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <Button type="submit" fullWidth className="mt-6" disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </Button>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-ink-100" />
            </div>
            <div className="relative flex justify-center text-xs text-ink-300 bg-ink-0 px-3">or</div>
          </div>

          <div className="text-center text-xs text-ink-400">
            Already have an account?{' '}
            <Link to="/login" className="text-jade-600 font-medium cursor-pointer hover:underline">
              Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

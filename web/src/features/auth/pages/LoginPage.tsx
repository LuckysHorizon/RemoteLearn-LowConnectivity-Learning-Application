import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '@/lib/api';

interface LoginPageProps {
  isAdmin?: boolean;
}

export function LoginPage({ isAdmin = false }: LoginPageProps) {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formatPhone = (raw: string) => raw.replace(/\D/g, '').slice(0, 10);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (phone.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const fullPhone = `+91${phone}`;
      await api.post('/auth/send-otp', { phone: fullPhone });
      navigate('/verify-otp', { state: { phone: fullPhone, isNewUser: false } });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
        setError(axiosErr.response?.data?.error?.message || 'Failed to send OTP.');
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-ink-0 rounded-[var(--radius-xl)] shadow-xl p-10">
        <div className="flex justify-center mb-8">
          <Logo variant="dark" size="lg" subtitle={isAdmin ? 'Admin Console' : 'Learn Offline'} />
        </div>

        <span className="label-mono text-jade-600 mb-1.5 block text-center">
          {isAdmin ? 'Admin Sign In' : 'Welcome Back'}
        </span>
        <h2 className="font-display text-[24px] font-semibold text-ink-900 tracking-tight text-center mb-2">
          Sign in to your account
        </h2>
        <p className="text-xs text-ink-400 text-center mb-8">
          Enter your mobile number to receive an OTP
        </p>

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-[var(--radius-md)] text-xs text-red-700 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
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
                className="flex-1 border border-ink-200 rounded-r-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none"
              />
            </div>
          </div>

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
          </Button>
        </form>

        <div className="text-center text-xs text-ink-400 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-jade-600 font-medium hover:underline">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}

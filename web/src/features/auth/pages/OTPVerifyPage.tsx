import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export function OTPVerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  const phone = (location.state as { phone?: string })?.phone || '';
  const isNewUser = (location.state as { isNewUser?: boolean })?.isNewUser || false;

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(30);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if no phone provided
  useEffect(() => {
    if (!phone) {
      navigate('/login', { replace: true });
    }
  }, [phone, navigate]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const { data } = await api.post('/auth/verify-otp', {
        phone,
        otp: otpString,
      });

      if (data.success && data.data) {
        login(data.data.user, data.data.accessToken);

        // Route based on role
        if (data.data.user.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
        setError(axiosErr.response?.data?.error?.message || 'Invalid OTP. Please try again.');
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    try {
      await api.post('/auth/send-otp', { phone });
      setResendCooldown(30);
      setError('');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch {
      setError('Failed to resend OTP. Please try again.');
    }
  };

  const maskedPhone = phone ? `${phone.slice(0, 6)}****${phone.slice(-2)}` : '';

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-ink-0 rounded-[var(--radius-xl)] shadow-xl p-10">
        <div className="flex justify-center mb-8">
          <Logo variant="dark" size="lg" subtitle="Verify Your Phone" />
        </div>

        <span className="label-mono text-jade-600 mb-1.5 block text-center">
          {isNewUser ? 'Almost There' : 'Welcome Back'}
        </span>
        <h2 className="font-display text-[24px] font-semibold text-ink-900 tracking-tight text-center mb-2">
          Enter verification code
        </h2>
        <p className="text-xs text-ink-400 text-center mb-8">
          We sent a 6-digit OTP to <span className="font-medium text-ink-600">{maskedPhone}</span>
        </p>

        {/* Dev mode hint */}
        {import.meta.env.DEV && (
          <div className="mb-5 p-2.5 bg-amber-50 border border-amber-200 rounded-[var(--radius-md)] text-[10px] text-amber-700 text-center">
            Dev mode — use <span className="font-mono font-bold">000000</span> as OTP
          </div>
        )}

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-[var(--radius-md)] text-xs text-red-700 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify}>
          {/* OTP Input Grid */}
          <div className="flex gap-2.5 justify-center mb-6" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => { inputRefs.current[idx] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 text-center text-xl font-display font-bold text-ink-900 border-2 border-ink-200 rounded-[var(--radius-md)] bg-ink-0 focus:border-jade-500 focus:outline-none transition-colors"
                autoFocus={idx === 0}
              />
            ))}
          </div>

          <Button type="submit" fullWidth disabled={isVerifying || otp.join('').length !== 6}>
            {isVerifying ? 'Verifying...' : 'Verify & Sign In'}
          </Button>
        </form>

        {/* Resend */}
        <div className="text-center mt-6">
          {resendCooldown > 0 ? (
            <span className="text-xs text-ink-400">
              Resend OTP in <span className="font-medium text-ink-600">{resendCooldown}s</span>
            </span>
          ) : (
            <button
              onClick={handleResendOtp}
              className="text-xs text-jade-600 font-medium hover:underline cursor-pointer"
            >
              Resend OTP
            </button>
          )}
        </div>

        <div className="text-center text-xs text-ink-400 mt-4">
          <Link to="/login" className="text-jade-600 font-medium hover:underline">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

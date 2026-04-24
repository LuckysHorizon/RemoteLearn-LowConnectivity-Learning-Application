import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Shield, Eye, EyeOff } from 'lucide-react';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: res } = await api.post('/auth/admin/login', { email, password });
      login(res.data.user, res.data.accessToken);
      navigate('/admin/dashboard');
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
        setError(axiosErr.response?.data?.error?.message || 'Login failed.');
      } else {
        setError('Network error. Please check your connection.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-800 flex items-center justify-center p-6">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-ink-900 via-ink-800 to-jade-900/20" />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-ink-0 rounded-[var(--radius-xl)] shadow-2xl p-10">
          <div className="flex justify-center mb-6">
            <Logo variant="dark" size="lg" subtitle="Admin Console" />
          </div>

          {/* Admin badge */}
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-1.5 bg-ink-800 text-jade-400 px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-wider uppercase">
              <Shield size={11} />
              Administrator Access
            </span>
          </div>

          <h2 className="font-display text-[22px] font-semibold text-ink-900 tracking-tight text-center mb-1">
            Admin Sign In
          </h2>
          <p className="text-xs text-ink-400 text-center mb-7">
            Enter your administrator credentials
          </p>

          {error && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-[var(--radius-md)] text-xs text-red-700 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div className="mb-4">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vidyapath.in"
                required
                className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3.5 py-2.5 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none"
              />
            </div>

            {/* Password */}
            <div className="mb-6">
              <label className="text-xs font-medium text-ink-600 block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  required
                  className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3.5 py-2.5 pr-10 text-[13px] text-ink-800 bg-ink-0 focus:border-jade-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-[10px] text-ink-300 mt-6">
            This area is restricted to authorized administrators only.
          </p>
        </div>
      </div>
    </div>
  );
}

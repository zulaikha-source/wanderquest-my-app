import React, { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, User } from 'lucide-react';
import { ChunkyButton, PaperCard, RibbonHeader, SpeechBubble } from '../ui';
import { KancilMascot } from '../art';
import { loginUser, type AuthUserDTO } from '../../utils/authApi';
import { audioEngine } from '../../utils/audio';

interface LoginPageProps {
  onSuccess: (user: AuthUserDTO) => void;
  onGoToRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onSuccess,
  onGoToRegister,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim() || !password) {
      setError('Please enter your username or email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginUser({
        identifier: identifier.trim(),
        password,
      });
      audioEngine.playCorrect();
      onSuccess(user);
    } catch (err) {
      audioEngine.playWrong();
      setError(err instanceof Error ? err.message : 'Invalid username/email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col items-center text-center mb-8">
        <RibbonHeader
          title="Log In to WanderQuest MY"
          subtitle="Sign in with your username or email to resume your Malaysian journey."
          tone="teal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col items-center text-center gap-4">
          <PaperCard awningVariant="orange" className="w-full">
            <div className="flex flex-col items-center gap-3">
              <SpeechBubble speaker="Sang Kancil" tailPosition="bottom">
                Ready for another stroll across Penang, Melaka, and Kuala Lumpur?
              </SpeechBubble>
              <KancilMascot pose="pointing" size={148} />
            </div>
          </PaperCard>
        </div>

        <div className="lg:col-span-7">
          <PaperCard awningVariant="jungle">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-sm font-extrabold text-[#1d2433] mb-1"
                >
                  Username or Email
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#1d2433]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete="username"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="explorer or explorer@wanderquest.my"
                    className="w-full rounded-2xl border-[2.5px] border-[#1d2433] bg-white pl-10 pr-4 py-2.5 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/40 focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-extrabold text-[#1d2433] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#1d2433]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border-[2.5px] border-[#1d2433] bg-white pl-10 pr-11 py-2.5 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/40 focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1d2433]/65 hover:text-[#1d2433] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-2xl border-2 border-[#e2552d] bg-[#e2552d]/12 px-4 py-2.5 text-sm font-bold text-[#9c2a0d]"
                >
                  {error}
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <ChunkyButton
                  type="submit"
                  variant="orange"
                  size="lg"
                  disabled={submitting}
                  icon={<LogIn className="w-5 h-5" />}
                  className="w-full sm:w-auto"
                >
                  {submitting ? 'Signing in...' : 'Log In'}
                </ChunkyButton>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onGoToRegister();
                  }}
                  className="text-sm font-extrabold text-[#0f7c8c] hover:underline cursor-pointer"
                >
                  New traveller? Register here
                </button>
              </div>
            </form>
          </PaperCard>
        </div>
      </div>
    </section>
  );
};

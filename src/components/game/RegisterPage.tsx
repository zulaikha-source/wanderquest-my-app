import React, { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import { ChunkyButton, PaperCard, RibbonHeader, SpeechBubble } from '../ui';
import { KancilMascot } from '../art';
import { registerUser, type AuthUserDTO } from '../../utils/authApi';
import { audioEngine } from '../../utils/audio';

interface RegisterPageProps {
  onSuccess: (user: AuthUserDTO) => void;
  onGoToLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onSuccess,
  onGoToLogin,
}) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checks = useMemo(() => {
    const hasLength = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const matches = confirmPassword.length > 0 && password === confirmPassword;
    return { hasLength, hasLetter, hasNumber, matches };
  }, [password, confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[a-zA-Z0-9_-]{3,24}$/.test(username.trim())) {
      setError(
        'Username must be 3 to 24 characters using letters, numbers, underscores, or hyphens.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!checks.hasLength || !checks.hasLetter || !checks.hasNumber) {
      setError('Password must be at least 8 characters with at least one letter and one number.');
      return;
    }

    if (!checks.matches) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await registerUser({
        username: username.trim(),
        email: email.trim(),
        displayName: displayName.trim() || undefined,
        password,
      });
      audioEngine.playCorrect();
      onSuccess(user);
    } catch (err) {
      audioEngine.playWrong();
      setError(err instanceof Error ? err.message : 'Unable to register right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col items-center text-center mb-8">
        <RibbonHeader
          title="Register Explorer Account"
          subtitle="Create your WanderQuest MY passport to unlock Malaysian trails."
          tone="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col items-center text-center gap-4">
          <PaperCard awningVariant="jungle" className="w-full">
            <div className="flex flex-col items-center gap-3">
              <SpeechBubble speaker="Sang Kancil" tailPosition="bottom">
                Selamat datang! Pick an explorer username and a strong password to begin.
              </SpeechBubble>
              <KancilMascot pose="cheering" size={148} />
              <p className="text-xs font-bold text-[#1d2433]/75 leading-relaxed">
                Your session is stored securely on our server and automatically logs out after 30 minutes of inactivity.
              </p>
            </div>
          </PaperCard>
        </div>

        <div className="lg:col-span-7">
          <PaperCard awningVariant="teal">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-sm font-extrabold text-[#1d2433] mb-1"
                >
                  Username
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#1d2433]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. aina_explorer"
                    className="w-full rounded-2xl border-[2.5px] border-[#1d2433] bg-white pl-10 pr-4 py-2.5 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/40 focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-extrabold text-[#1d2433] mb-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#1d2433]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aina@example.my"
                    className="w-full rounded-2xl border-[2.5px] border-[#1d2433] bg-white pl-10 pr-4 py-2.5 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/40 focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-display-name"
                  className="block text-sm font-extrabold text-[#1d2433] mb-1"
                >
                  Traveller Name <span className="font-semibold text-[#1d2433]/60">(optional)</span>
                </label>
                <input
                  id="reg-display-name"
                  type="text"
                  autoComplete="nickname"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How Kancil greets you"
                  className="w-full rounded-2xl border-[2.5px] border-[#1d2433] bg-white px-4 py-2.5 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/40 focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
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
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 chars, letters & numbers"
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

                {/* Live password rule checklist */}
                <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-bold">
                  {[
                    { ok: checks.hasLength, text: 'At least 8 characters' },
                    { ok: checks.hasLetter, text: 'At least one letter (A-Z)' },
                    { ok: checks.hasNumber, text: 'At least one number (0-9)' },
                    { ok: checks.matches, text: 'Passwords match' },
                  ].map((rule) => (
                    <li
                      key={rule.text}
                      className={`flex items-center gap-1.5 ${
                        rule.ok ? 'text-[#2f8f4e]' : 'text-[#1d2433]/60'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{rule.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="block text-sm font-extrabold text-[#1d2433] mb-1"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#1d2433]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-2xl border-[2.5px] border-[#1d2433] bg-white pl-10 pr-4 py-2.5 text-sm font-bold text-[#1d2433] placeholder:text-[#1d2433]/40 focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
                  />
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
                  variant="jungle"
                  size="lg"
                  disabled={submitting}
                  icon={<UserPlus className="w-5 h-5" />}
                  className="w-full sm:w-auto"
                >
                  {submitting ? 'Creating passport...' : 'Create Explorer Account'}
                </ChunkyButton>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onGoToLogin();
                  }}
                  className="text-sm font-extrabold text-[#0f7c8c] hover:underline cursor-pointer"
                >
                  Already have an account? Log in
                </button>
              </div>
            </form>
          </PaperCard>
        </div>
      </div>
    </section>
  );
};

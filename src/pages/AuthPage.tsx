import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button, NoticeBanner, ResilientImage } from '../components/ui/Primitives';
import { HERO_IMAGE } from '../data/demoSeed';

export function AuthPage({
  onGoogleSignIn,
  onContinuePreview,
  onBack,
  loading,
  error,
}: {
  onGoogleSignIn: () => Promise<void>;
  onContinuePreview: () => void;
  onBack: () => void;
  loading: boolean;
  error: string | null;
}) {
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLocalError(null);
    try {
      await onGoogleSignIn();
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : 'Google sign-in failed. Allow pop-ups and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] grid lg:grid-cols-12">
      <div className="lg:col-span-5 flex flex-col justify-between p-8 lg:p-12 border-r border-[#1E212B]">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>
        </div>

        <div className="max-w-sm w-full mx-auto space-y-6 py-12">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-rose-500">Creator AI</p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#F4F4F5]">
              Sign in to your workspace
            </h1>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              Sign in with Google to save projects, scripts, calendars, conversations, and analytics securely to PostgreSQL.
            </p>
          </div>

          {(error || localError) && (
            <NoticeBanner tone="error" message={localError || error || ''} />
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSignIn}
              disabled={loading}
              className="w-full h-11 px-4 rounded-lg bg-white hover:bg-neutral-100 text-[#111827] text-sm font-medium flex items-center justify-center gap-3 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            <Button variant="secondary" className="w-full" onClick={onContinuePreview}>
              Explore preview workspace
            </Button>
          </div>

          <p className="text-xs text-[#71717A] leading-relaxed">
            Preview mode uses clearly labeled sample records locally so you can test every studio before connecting an account.
          </p>
        </div>

        <p className="text-xs text-[#63636D]">Your Entire YouTube Business, Powered by AI.</p>
      </div>

      <div className="hidden lg:block lg:col-span-7 relative overflow-hidden">
        <ResilientImage
          src={HERO_IMAGE}
          alt="Creator AI minimalist YouTube studio workspace"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/25 to-transparent flex items-end p-12">
          <div className="max-w-lg space-y-2">
            <p className="text-xl font-semibold text-[#F4F4F5]">
              Research, script, optimize, schedule, and monetize in one calm dark workspace.
            </p>
            <p className="text-sm text-[#D4D4D8]">
              Ten specialized AI desks coordinated by Creator Master.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

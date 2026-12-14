"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Sparkles,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const callbackError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    callbackError ? "Authentication failed. Please sign in again." : null
  );

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!configured) {
      setErrorMessage(
        "Supabase environment variables are not configured. Copy .env.example to .env.local and add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMessage("Unable to initialize Supabase client.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }

      if (!isAdminEmail(data.user?.email)) {
        await supabase.auth.signOut();
        setErrorMessage(
          "This account is not authorized for Admin access. Check NEXT_PUBLIC_ADMIN_EMAILS."
        );
        setLoading(false);
        return;
      }

      const safeNext = nextPath.startsWith("/") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unexpected sign-in error."
      );
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[32px] border border-gold/30 bg-ivory p-8 sm:p-10 shadow-[0_24px_60px_rgba(28,27,26,0.08)]">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-charcoal text-gold-light border border-gold/40">
          <Sparkles className="h-5 w-5 text-gold" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
          Admin Studio Portal
        </h1>
        <p className="font-khmer text-xs text-gold-dark mt-1">
          ចូលគ្រប់គ្រងធៀបការ តម្លៃ និងបញ្ជីការបញ្ជាទិញ
        </p>
      </div>

      {!configured && (
        <div className="mt-6 rounded-2xl border border-amber-500/35 bg-amber-50/80 p-4 text-xs text-amber-950 leading-relaxed">
          <p className="font-semibold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
            Supabase Not Connected Yet
          </p>
          <p className="mt-1 text-amber-900/85">
            Add <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            and{" "}
            <code className="font-mono font-semibold">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            to <code className="font-mono">.env.local</code> and run{" "}
            <code className="font-mono">supabase/schema.sql</code>.
          </p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-300/70 bg-red-50/90 p-3.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium text-charcoal/80 mb-1.5"
          >
            Admin Email Address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@e-invite.kh"
            className="w-full rounded-xl border border-gold/30 bg-cream px-4 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-medium text-charcoal/80 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-gold/30 bg-cream pl-4 pr-11 py-3 text-sm text-charcoal placeholder:text-muted/60 focus:border-gold focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal py-3.5 text-sm font-semibold text-ivory shadow-md hover:bg-charcoal-soft transition-colors disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-gold" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4 text-gold" />
              <span>Sign In to Admin Dashboard</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-gold/20 flex items-center justify-center gap-2 text-[11px] text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" />
        <span>Secured by Supabase Auth &amp; Row Level Security</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-5 py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[620px] rounded-full bg-radial from-gold/20 via-blush/25 to-transparent blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-charcoal transition-colors mb-8"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to E-Invite</span>
        </Link>

        <Suspense
          fallback={
            <div className="rounded-[32px] border border-gold/30 bg-ivory p-10 text-center text-sm text-muted">
              Loading secure portal...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}

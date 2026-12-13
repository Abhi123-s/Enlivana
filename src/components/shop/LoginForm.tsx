"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import Link from "next/link";
import { useAuth, homeForRole } from "@/store/auth";
import { useUI } from "@/store/ui";
import { errorMessage } from "@/lib/api";
import { Icon } from "@/components/ui/Icon";
import { Notice } from "@/components/ui/Notice";

export function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, login, register } = useAuth();
  const notify = useUI((s) => s.notify);
  const [mode, setMode] = useState<"signin" | "register">(params.get("mode") === "register" ? "register" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-in]", { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.07, ease: "power3.out" });
      gsap.from("[data-panel] > div", { scale: 1.08, autoAlpha: 0, duration: 1.2, stagger: 0.15, ease: "power2.out" });
    },
    { scope: root },
  );

  // Only follow "next" inside this site. Admins have their own login page, so never into the console
  const next = params.get("next");
  const allowed = !!next && /^\/(?![\/\\])/.test(next) && !next.startsWith("/admin");
  const target = user ? (allowed ? next! : homeForRole(user.role)) : null;

  // Leaves as soon as someone is signed in: after this form, or on arriving here already signed in.
  // "replace" keeps the login page out of the history, so Back does not return to it
  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (mode === "register" && name.trim().length < 2) err.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = "Enter a valid email address";
    if (!password) err.password = "Enter your password";
    else if (mode === "register" && password.length < 10) err.password = "Password needs at least 10 characters";
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    try {
      if (mode === "register") await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password); // the effect above then moves on
      notify(mode === "register" ? "Account created. Welcome!" : "Welcome back");
    } catch (error) {
      const message = errorMessage(error);
      setErrors({ form: message });
      notify(message, "error");
      setBusy(false);
    }
  };

  if (user) return <Notice />; // on the way out

  return (
    <div ref={root} className="grid min-h-[calc(100svh-48px)] md:min-h-[calc(100svh-52px)] lg:h-[calc(100svh-52px)] lg:grid-cols-2">
      <div className="hidden border-r border-line bg-[#faf8f5] p-8 lg:block xl:p-10">
        <div className="relative h-full overflow-hidden border border-ink/70 bg-sand shadow-[0_10px_40px_-18px_rgba(60,20,70,0.35)]">
        <div data-panel className="absolute inset-0">
          <div className="h-full w-full bg-[url(/videos/hero-poster.jpg)] bg-cover bg-center" />
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/35 to-transparent p-10 pt-24 text-white">
          <p className="font-display text-4xl">Art you can trust.</p>
          <p className="mt-2 max-w-sm text-sm text-white/85">Save your wishlist, track made-to-order works and receive certificates of authenticity.</p>
        </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-[#faf8f5] px-4 py-8 sm:px-6 lg:overflow-y-auto">
        <form onSubmit={submit} noValidate className="w-full max-w-md border border-line bg-white p-6 shadow-[0_10px_40px_-18px_rgba(60,20,70,0.25)] sm:p-9">
          <p data-in className="eyebrow">{mode === "signin" ? "Welcome back" : "Join Enlivana"}</p>
          <h1 data-in className="font-display mt-1 text-4xl">{mode === "signin" ? "Sign in" : "Create account"}</h1>

          <div data-in className="mt-6 grid grid-cols-2 border-b border-line text-sm font-medium uppercase tracking-widest" role="tablist">
            {(["signin", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setErrors({});
                }}
                className={`-mb-px border-b-2 pb-3 ${mode === m ? "border-plum text-plum" : "border-transparent text-muted"}`}
              >
                {m === "signin" ? "Sign in" : "Register"}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            {mode === "register" && <Field label="Full name" value={name} onChange={setName} error={errors.name} autoComplete="name" />}
            <Field label="Email" type="email" value={email} onChange={setEmail} error={errors.email} autoComplete="email" />
            <Field label="Password" type="password" value={password} onChange={setPassword} error={errors.password} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
          </div>

          <button data-in disabled={busy} className="btn-primary mt-6 w-full capitalize disabled:opacity-60">
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
          {errors.form && <p role="alert" className="mt-4 text-center text-sm text-red-600">{errors.form}</p>}
          {mode === "signin" && (
            <p className="mt-4 text-center text-xs">
              <Link href="/forgot-password" className="text-muted underline hover:text-plum">Forgot your password?</Link>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export function Field({ label, value, onChange, error, type = "text", autoComplete }: { label: string; value: string; onChange: (v: string) => void; error?: string; type?: string; autoComplete?: string }) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  return (
    <label data-in className="block">
      <span className="eyebrow">{label}</span>
      <div className="relative">
        <input
          type={isPassword && shown ? "text" : type}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          className={`mt-1 w-full border-b bg-transparent py-2 text-[15px] outline-none transition focus:border-plum ${isPassword ? "pr-9" : ""} ${error ? "border-red-600" : "border-ink/30"}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-ink/50 hover:text-ink"
          >
            <Icon name={shown ? "eyeOff" : "eye"} size={18} />
          </button>
        )}
      </div>
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

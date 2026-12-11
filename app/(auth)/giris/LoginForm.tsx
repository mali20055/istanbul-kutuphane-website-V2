'use client';
// Parola ekranı (PRODUCT.md §5.1). Sade ama düzgün; imza animasyonu Faz 10'da.
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthProvider';
import { authErrorMessage, isWrongPassword } from '@/lib/auth/messages';
import { AuthError, canSignIn, signIn } from '@/lib/auth/session';
import { DATA_SOURCE } from '@/lib/firebase/config';

function safeNext(raw: string | null): string {
  // Sadece site içi yol: açık yönlendirme (open redirect) yok.
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
}

export function LoginForm() {
  const auth = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('sonra'));
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const config = canSignIn();

  useEffect(() => {
    if (auth.status === 'signed-in') router.replace(next);
  }, [auth.status, next, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await signIn(password);
      // Yönlendirme oturum dinleyicisi üzerinden (useEffect) yapılır.
    } catch (err) {
      const code = err instanceof AuthError ? err.code : undefined;
      setError(authErrorMessage(code));
      if (isWrongPassword(code)) setShakeKey((k) => k + 1);
      setPassword('');
      inputRef.current?.focus();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 text-center">
        <p className="font-serif text-xs uppercase tracking-[0.3em] text-[#C59B27]">Dersaadet</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#F3E7CF]" style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}>
          İstanbul Kitaplığı
        </h1>
        <div aria-hidden className="mx-auto mt-4 h-px w-24 bg-gradient-to-r from-transparent via-[#C59B27] to-transparent" />
      </div>

      <form
        key={shakeKey}
        onSubmit={onSubmit}
        noValidate
        className={`rounded-xl border border-[#8A6B2E] bg-[#1E140D] p-6 shadow-2xl ${shakeKey ? 'login-shake' : ''}`}
      >
        <label htmlFor={inputId} className="block font-serif text-sm text-[#D9C8A9]">
          Parola
        </label>
        <div className="relative mt-2">
          <input
            ref={inputRef}
            id={inputId}
            type={visible ? 'text' : 'password'}
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            disabled={!config.ok}
            className="h-12 w-full rounded-lg border border-[#8A6B2E] bg-[#140D08] px-4 pr-12 text-base text-[#F3E7CF] outline-none placeholder:text-[#8F7D66] focus-visible:border-[#E0B84A] focus-visible:ring-2 focus-visible:ring-[#E0B84A]/50 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Parolayı gizle' : 'Parolayı göster'}
            aria-pressed={visible}
            className="absolute right-0 top-0 grid h-12 w-12 place-items-center rounded-r-lg text-[#C9B79C] hover:text-[#F3E7CF] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#E0B84A]"
          >
            {visible ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        </div>

        <p id={errorId} role="alert" aria-live="assertive" className="mt-3 min-h-5 font-serif text-sm text-[#F0A08C]">
          {error ?? ''}
        </p>

        <button
          type="submit"
          disabled={pending || !config.ok}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C59B27] font-serif text-base font-semibold text-[#1A110A] transition-colors hover:bg-[#D8AE3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B84A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
          {pending ? 'Kapı açılıyor…' : 'Gir'}
        </button>

        {!config.ok ? (
          <p className="mt-4 rounded-lg border border-[#8A6B2E]/60 bg-[#140D08] p-3 font-serif text-sm leading-relaxed text-[#D9C8A9]">
            Firebase ayarları bu kurulumda eksik, giriş şimdilik yapılamıyor. Eksik değişkenler:{' '}
            <span className="font-mono text-xs text-[#C9B79C]">{config.missing.join(', ')}</span>
          </p>
        ) : null}
      </form>

      {process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture' ? (
        <p className="mt-4 text-center font-serif text-xs text-[#A8957B]">
          Geliştirme · örnek veri modu. Parola: <span className="font-mono">kitaplik</span>
        </p>
      ) : null}
    </div>
  );
}

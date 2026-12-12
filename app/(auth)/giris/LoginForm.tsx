'use client';
// Yönetim girişi (K-26; önceden sitenin tamamının kapısıydı, PRODUCT.md §5.1) — kitaplığın kapısı (MOTION.md İmza 1): ebru zemin, cilt kapağı
// gibi panel, mürekkeple belirip varakla parlayan başlık. Alan 400 ms içinde yazılabilir; tören beklenmez.
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth/AuthProvider';
import { authErrorMessage, isWrongPassword } from '@/lib/auth/messages';
import { AuthError, canSignIn, signIn } from '@/lib/auth/session';
import { DATA_SOURCE } from '@/lib/firebase/config';
import { Semse } from '@/components/ornament/Semse';
import { InkText } from '@/components/ui/InkText';
import { markGateOpening } from '@/components/gate/GateReveal';
import { useReducedMotion } from '@/lib/motion';

function safeNext(raw: string | null): string {
  // Sadece site içi yol: açık yönlendirme (open redirect) yok.
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/panel';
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
  const reduced = useReducedMotion();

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
      markGateOpening();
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
    <div className="relative z-[2] w-full max-w-[400px]">
      <div className="gate-panel">
        <span className="gate-panel-frame" aria-hidden />
        <svg viewBox="0 0 40 40" aria-hidden className="ink-draw absolute left-2 top-2 h-9 w-9 text-gold" style={{ ['--ink-dur' as string]: '900ms' }}>
          <path d="M2 2h26M2 2v26M2 2l14 14M8 2c0 6 0 6 6 6M2 8c6 0 6 0 6 6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg viewBox="0 0 40 40" aria-hidden className="ink-draw absolute right-2 top-2 h-9 w-9 rotate-90 text-gold" style={{ ['--ink-dur' as string]: '900ms', ['--ink-delay' as string]: '120ms' }}>
          <path d="M2 2h26M2 2v26M2 2l14 14M8 2c0 6 0 6 6 6M2 8c6 0 6 0 6 6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg viewBox="0 0 40 40" aria-hidden className="ink-draw absolute bottom-2 right-2 h-9 w-9 rotate-180 text-gold" style={{ ['--ink-dur' as string]: '900ms', ['--ink-delay' as string]: '240ms' }}>
          <path d="M2 2h26M2 2v26M2 2l14 14M8 2c0 6 0 6 6 6M2 8c6 0 6 0 6 6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg viewBox="0 0 40 40" aria-hidden className="ink-draw absolute bottom-2 left-2 h-9 w-9 -rotate-90 text-gold" style={{ ['--ink-dur' as string]: '900ms', ['--ink-delay' as string]: '360ms' }}>
          <path d="M2 2h26M2 2v26M2 2l14 14M8 2c0 6 0 6 6 6M2 8c6 0 6 0 6 6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="mb-7 text-center">
          <Semse className="gate-semse mx-auto h-14 w-14 text-gold" strokeWidth={1.1} />
          <p className="mt-4 t-eyebrow text-gold/90">Yönetim paneli</p>
          <h1 className="mt-2 font-display text-[40px] font-bold leading-none text-ink sm:text-[44px]">
            <span className="gilt">
              <InkText text="İstanbul Kitaplığı" play={!reduced} baseDelay={150} />
              {!reduced && (
                <span aria-hidden className="gilt-sheen">
                  İstanbul Kitaplığı
                </span>
              )}
            </span>
          </h1>
          <div aria-hidden className="mx-auto mt-5 h-px w-28 bg-gradient-to-r from-transparent via-gold to-transparent" />
        </div>

      <form
        key={shakeKey}
        onSubmit={onSubmit}
        noValidate
        className={shakeKey ? 'login-shake' : ''}
      >
        <label htmlFor={inputId} className="block font-serif text-sm text-ink-2">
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
            className="h-12 w-full rounded-lg border border-input bg-card px-4 pr-12 text-base text-ink outline-none placeholder:text-muted focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/40 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Parolayı gizle' : 'Parolayı göster'}
            aria-pressed={visible}
            className="absolute right-0 top-0 grid h-12 w-12 place-items-center rounded-r-lg text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--focus)]"
          >
            {visible ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        </div>

        <p id={errorId} role="alert" aria-live="assertive" className="mt-3 min-h-5 font-serif text-sm text-coral">
          {error ?? ''}
        </p>

        <button
          type="submit"
          disabled={pending || !config.ok}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gold font-sans text-base font-bold text-on-gold transition-colors hover:bg-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
          {pending ? 'Kapı açılıyor…' : 'Kapıyı aç'}
        </button>

        {!config.ok ? (
          <p className="mt-4 rounded-lg border border-line-strong bg-card p-3 font-serif text-sm leading-relaxed text-ink-2">
            Firebase ayarları bu kurulumda eksik, giriş şimdilik yapılamıyor. Eksik değişkenler:{' '}
            <span className="font-mono text-xs text-ink-2">{config.missing.join(', ')}</span>
          </p>
        ) : null}
      </form>
      </div>

      <p className="mt-5 text-center">
        <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 font-serif text-[15px] text-ink-2 underline-offset-4 hover:text-gold hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kitaplığa dön
        </Link>
      </p>

      {process.env.NODE_ENV !== 'production' && DATA_SOURCE === 'fixture' ? (
        <p className="mt-4 text-center font-serif text-xs text-ink-2">
          Geliştirme · örnek veri modu. Parola: <span className="font-mono">kitaplik</span>
        </p>
      ) : null}
    </div>
  );
}

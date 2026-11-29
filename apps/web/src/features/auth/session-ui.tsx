import type { DeviceDto } from '@ss/contracts';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError, api, friendly } from '../../lib/api';
import { isNativeApp } from '../../lib/app-mode';
import { authGateway } from '../../lib/auth';
import { env } from '../../lib/env';
import { homeFor } from '../../lib/landing';
import { peekReturn, takeReturn } from '../../lib/return-to';
import { useSession } from '../../lib/session';
import { Button } from '../../shared/ui/button';
import { Sheet, Spinner } from '../../shared/ui/feedback';
import { askToSignIn, useSignInPrompt } from './sign-in-prompt';

/** Wrap protected routes: waits for the session, sends signed-out visitors to sign in. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useSession();
  if (status === 'loading')
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <Spinner label="Loading your account" />
      </div>
    );
  if (status === 'signed-out' || status === 'unavailable') return <AskFirst />;
  return <>{children}</>;
}

/**
 * A page that needs an account, opened while signed out: "Sign in to continue?" over an empty
 * page. Sign in comes back to this exact page; "Not now" goes back to where they were.
 */
function AskFirst() {
  const navigate = useNavigate();
  const location = useLocation();
  const here = `${location.pathname}${location.search}${location.hash}`;
  useEffect(() => {
    askToSignIn({
      title: 'Sign in to open this page',
      body: 'This page is part of your account. Sign in with your college email and you come straight back here.',
      next: here,
      // Opened from inside the site: back to that page. Typed or opened from a link: home.
      onCancel: () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true })),
    });
    return () => useSignInPrompt.getState().close();
  }, [here, navigate]);
  return <div className="min-h-[60dvh]" aria-hidden="true" />;
}

/** OAuth and email sign-in links redirect here to finish the session exchange. */
export function AuthCallbackPage() {
  const navigate = useNavigate();
  const { claim } = useSession();
  const [failed, setFailed] = useState(false);
  const [callbackError, setCallbackError] = useState(false);
  const [failureMessage, setFailureMessage] = useState<string | null>(null);
  const callbackIssue = (() => {
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.hash.slice(1));
    const error = (url.searchParams.get('error') || params.get('error') || '').toLowerCase();
    const detail = (
      url.searchParams.get('error_description') ||
      params.get('error_description') ||
      params.get('error_code') ||
      ''
    ).toLowerCase();
    if (error.includes('otp_expired') || detail.includes('otp_expired')) return null;
    if (detail.includes('vitbhopal.ac.in') || detail.includes('college email'))
      return `Please choose a Google account with an @${env.domain} email address to sign in.`;
    if (error === 'access_denied' || detail.includes('access_denied'))
      return 'Google sign-in was cancelled or declined. Return to sign-in and try Google again, or use your email link.';
    if (detail.includes('redirect') || detail.includes('redirect_uri'))
      return 'Supabase rejected the sign-in return URL. Add this site’s /auth/callback URL to Supabase Auth → URL Configuration.';
    if (error.includes('provider') || detail.includes('provider'))
      return 'Google sign-in is not enabled or is misconfigured in Supabase Auth. Check Authentication → Sign In / Providers → Google.';
    if (error || detail)
      return 'Google sign-in could not be completed. Check the Google provider settings in Supabase, then try again.';
    return null;
  })();
  const backToSignIn = () => {
    const next = peekReturn();
    navigate(next ? `/sign-in?next=${encodeURIComponent(next)}` : '/sign-in');
  };

  const showCallbackFailure = useCallback(async (error: unknown) => {
    const domainRejected =
      (error instanceof ApiError && error.code === 'NOT_COLLEGE_EMAIL') ||
      (error instanceof Error && /vitbhopal\.ac\.in|college email/i.test(error.message));
    if (domainRejected) {
      try {
        await useSession.getState().signOut();
      } catch {
        // Clear the rejected local identity best-effort; the user can still return to sign in.
      }
      setFailureMessage(`Please sign in with your @${env.domain} email address.`);
      setCallbackError(false);
    } else {
      setCallbackError(true);
    }
    setFailed(true);
  }, []);

  const retrySessionSetup = async () => {
    setFailed(false);
    try {
      if (!(await authGateway.completeRedirect())) {
        backToSignIn();
        return;
      }
      await claim();
      const target = takeReturn() || homeFor(useSession.getState().me, env.domain);
      navigate(target, { replace: true });
    } catch (error) {
      await showCallbackFailure(error);
    }
  };

  useEffect(() => {
    void (async () => {
      if (callbackIssue) {
        setCallbackError(true);
        setFailed(true);
        return;
      }
      if (await authGateway.completeRedirect()) {
        await claim();
        const target = takeReturn() || homeFor(useSession.getState().me, env.domain);
        navigate(target, { replace: true });
      } else setFailed(true);
    })().catch((error: unknown) => {
      if (error instanceof ApiError && error.code === 'SESSION_REPLACED') {
        const target = takeReturn() || homeFor(useSession.getState().me, env.domain);
        navigate(target, { replace: true });
        return;
      }
      void showCallbackFailure(error);
    });
  }, [callbackIssue, claim, navigate, showCallbackFailure]);
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-4 p-6 text-center">
      {failed ? (
        <>
          <p className="font-display font-extrabold text-3xl m-0">
            {failureMessage ? 'Use your college email' : "That sign-in didn't finish."}
          </p>
          <p className="text-ink2 m-0">
            {failureMessage ||
              callbackIssue ||
              (callbackError
                ? 'We could not finish sign-in in this browser. Check your connection and retry here; if the link has expired, request a fresh one.'
                : 'This sign-in link has expired, was already used, or was opened in a different browser. Return to the browser where you requested it, or request a fresh link.')}
          </p>
          <Button
            onClick={() => (callbackError && !callbackIssue ? void retrySessionSetup() : backToSignIn())}
          >
            {callbackIssue
              ? 'Back to sign-in options'
              : callbackError
                ? 'Finish sign-in here'
                : 'Back to sign-in options'}
          </Button>
          {callbackError && !callbackIssue && (
            <Button variant="outline" onClick={backToSignIn}>
              Back to sign-in options
            </Button>
          )}
        </>
      ) : (
        <Spinner label="Finishing sign-in" />
      )}
    </div>
  );
}

/** Global sheets for the session rules: signed out elsewhere and device limit. */
export function SessionSheets() {
  const { status, blockingDevices, replacedReason, signOut, claim } = useSession();
  const navigate = useNavigate();
  const [retrying, setRetrying] = useState(false);
  const [now, setNow] = useState(Date.now());
  // Refused because the student app is already signed in on another phone (one phone at a time).
  const appElsewhere =
    isNativeApp() &&
    blockingDevices.length > 0 &&
    blockingDevices.every((d) => d.label.trim().toLowerCase().startsWith('scholars stack app'));

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const signInAgain = async () => {
    await signOut();
    navigate('/sign-in');
  };

  return (
    <>
      <Sheet
        open={status === 'replaced'}
        dismissible={false}
        title={
          <>
            This sign-in is <span className="text-blush-text">no longer active.</span>
          </>
        }
      >
        <p className="m-0 text-[15px] leading-relaxed text-ink2">
          {replacedReason === 'device-check'
            ? 'This browser’s sign-in was reset (cleared site data or a copied link). Sign in again here; your other device stays signed in.'
            : 'You signed in again on this account, so this older sign-in closed. Sign in again here; your other device stays signed in.'}
        </p>
        <Button variant="mist" size="lg" onClick={() => void signInAgain()}>
          Sign in again on this device
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            await signOut();
            navigate('/sign-in?next=/account');
          }}
        >
          Review devices after sign-in
        </Button>
        <p className="m-0 text-xs text-ink2 text-center">
          You can review and remove registered devices in Account.
        </p>
      </Sheet>

      <DeviceLimitSheet
        open={status === 'device-limit'}
        devices={blockingDevices}
        appElsewhere={appElsewhere}
        now={now}
        onSignedOut={signInAgain}
      />

      <Sheet open={status === 'phone-in-use'} dismissible={false} title="This phone is in use.">
        <p className="m-0 text-[15px] leading-relaxed text-ink2">
          The Scholars Stack app on this phone is still signed in to another student's account. One phone is
          one student, so nobody can use someone else's account by accident.
        </p>
        <ol className="m-0 flex flex-col gap-2 pl-5 text-[14.5px] leading-relaxed text-ink">
          <li>
            Ask them to open the app on this phone and go to <strong>Me › Sign out</strong>. Then sign in
            here: it works straight away.
          </li>
          <li>Or wait: a phone the other account hasn't used for a day is free again by itself.</li>
        </ol>
        <Button
          variant="mist"
          size="lg"
          disabled={retrying}
          onClick={async () => {
            setRetrying(true);
            try {
              await claim();
            } catch {
              // still in use: the sheet stays
            } finally {
              setRetrying(false);
            }
          }}
        >
          {retrying ? 'Checking…' : 'They signed out · Try again'}
        </Button>
        <Button variant="ghost" onClick={signInAgain}>
          Use another account
        </Button>
      </Sheet>
    </>
  );
}

/**
 * The account is on its most devices and this one wants in. The student picks a device to sign
 * out. The first time ever it goes at once (their one free switch) and this device signs in
 * straight away; after that a switch takes three days. Everything is said before they tap.
 */
function DeviceLimitSheet({
  open,
  devices,
  appElsewhere,
  now,
  onSignedOut,
}: {
  open: boolean;
  devices: DeviceDto[];
  appElsewhere: boolean;
  now: number;
  onSignedOut: () => Promise<void>;
}) {
  const { setMe, claim } = useSession();
  const [info, setInfo] = useState<{ freeSwitch: boolean; cooldownUntil: string | null } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    setInfo(null);
    setError(null);
    setNotice(null);
    api
      .deviceSwitch()
      .then(setInfo)
      .catch(() => setInfo({ freeSwitch: false, cooldownUntil: null }));
  }, [open]);

  const when = (iso: string) =>
    new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    });
  const scheduled = devices.find((d) => d.removalAt);
  const freeAt = scheduled?.removalAt ?? null;
  const ready = freeAt ? new Date(freeAt).getTime() <= now : false;
  const free = !!info?.freeSwitch;
  const howMany = appElsewhere ? 'one phone' : `${devices.length} devices`;

  const pick = async (d: DeviceDto) => {
    setBusy(d.id);
    setError(null);
    setNotice(null);
    try {
      const me = await api.removeDevice(d.id);
      setMe(me);
      const still = me.devices.find((x) => x.id === d.id);
      if (!still) {
        // Signed out at once (the free switch): this device takes its place now.
        setNotice(`${d.label} is signed out. Signing you in here…`);
        await claim();
        return;
      }
      useSession.setState({ blockingDevices: me.devices });
      setNotice(
        `${d.label} keeps working until ${still.removalAt ? when(still.removalAt) : 'then'}. After that, open the app here and tap “Try again”.`,
      );
      setInfo((i) => (i ? { ...i, freeSwitch: false } : i));
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Sheet
      open={open}
      dismissible={false}
      title={appElsewhere ? 'The app is on another phone.' : 'Your account is on two devices.'}
    >
      {freeAt ? (
        <div role="status" className="rounded-2xl bg-mist/50 px-4 py-3 flex flex-col gap-1">
          <span className="text-[13px] text-ink2">
            {ready ? 'A place is free now' : 'You can sign in here from'}
          </span>
          <span className="font-display text-[22px] font-extrabold leading-tight">
            {ready ? 'Tap “Try again”.' : when(freeAt)}
          </span>
        </div>
      ) : (
        <p className="m-0 text-[15px] leading-relaxed text-ink2">
          {appElsewhere
            ? 'The Scholars Stack app works on one phone at a time (the website on two devices). '
            : `Each account works on ${howMany} at most, so nobody else can use yours. `}
          {info === null
            ? 'Checking your options…'
            : free
              ? 'Pick the one to sign out. This first time it signs out right away and you continue here.'
              : 'Pick the one to sign out. It keeps working for 3 days, then this device can sign in.'}
        </p>
      )}

      {!freeAt && info !== null && (
        <div
          className={`rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${free ? 'bg-teal/10 text-ink' : 'bg-sunk text-ink2'}`}
        >
          <p className="m-0 font-semibold text-ink">How switching devices works</p>
          <ul className="m-0 mt-1 flex flex-col gap-0.5 pl-4">
            <li>Your first switch is instant{free ? ' (you have it now)' : ' (you have used it)'}.</li>
            <li>Every switch after that takes 3 days; the old device keeps working till then.</li>
            <li>Signing out on a device doesn't free its place; switching does.</li>
          </ul>
        </div>
      )}

      <ul className="list-none m-0 p-0 flex flex-col gap-2">
        {devices.map((d) => (
          <li
            key={d.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sunk px-3.5 py-3 text-sm"
          >
            <span className="min-w-0">
              <span className="block font-semibold">{d.label}</span>
              <span className="text-ink2">
                Last used{' '}
                {new Date(d.lastSeenAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </span>
              {d.removalAt && <span className="block text-marigold-text">Signs out {when(d.removalAt)}</span>}
            </span>
            {!d.removalAt && !scheduled && info !== null && (
              <Button
                variant={free ? 'brand' : 'outline'}
                size="sm"
                disabled={busy !== null}
                onClick={() => void pick(d)}
              >
                {busy === d.id ? 'Signing out…' : free ? 'Sign out now' : 'Sign out in 3 days'}
              </Button>
            )}
          </li>
        ))}
      </ul>
      <p className="m-0 text-[13px] leading-relaxed text-ink2">
        Same phone or laptop as before? It's recognised by itself once its old sign-in hasn't been used for a
        day.
      </p>
      {error && (
        <p role="alert" className="m-0 text-sm text-blush-text">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="m-0 rounded-xl bg-mist px-3 py-2 text-sm text-ink">
          {notice}
        </p>
      )}
      <Button
        variant="mist"
        disabled={busy !== null}
        onClick={async () => {
          setBusy('retry');
          setError(null);
          try {
            await claim();
          } catch (e) {
            setError(friendly(e));
          } finally {
            setBusy(null);
          }
        }}
      >
        {busy === 'retry' ? 'Checking…' : 'Try again'}
      </Button>
      <Button variant="ghost" onClick={() => void onSignedOut()}>
        Sign out on this device
      </Button>
    </Sheet>
  );
}

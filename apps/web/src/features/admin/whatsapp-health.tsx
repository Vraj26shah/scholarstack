import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Check, Cross } from '../../shared/ui/icons';

/** What each logged outcome means, in plain words. */
const MEANING: Record<string, string> = {
  handshake_ok: 'Meta checked the webhook and it passed.',
  handshake_refused: 'Meta checked the webhook with a different verify token.',
  bad_signature: 'A message came, but the app secret doesn’t match Meta’s.',
  no_app_secret: 'A message came, but the app secret isn’t set on the server.',
  not_json: 'Meta sent something unreadable.',
  no_text_message: 'A delivery receipt or non-text message (normal).',
  verified: 'A student’s number was verified.',
  wrong_number: 'The code was sent from a different number than the one typed.',
  unknown_code: 'A code that wasn’t waiting (old or mistyped).',
  expired: 'The code had run out (10 minutes).',
  no_code: 'A message without a VERIFY code.',
  not_indian_number: 'Sent from a number outside India.',
  error: 'Something failed on our side.',
};

const time = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/**
 * Is Meta reaching the site? The one place to see why a student's WhatsApp check didn't tick:
 * nothing from Meta at all, or what became of each message (no text, no numbers are kept).
 */
export function WhatsAppHealth() {
  const q = useQuery({
    queryKey: ['admin-whatsapp'],
    queryFn: api.adminWhatsApp,
    refetchInterval: 15_000,
  });
  const d = q.data;
  if (!d) return null;
  const ok = d.switchedOn && d.recent.some((r) => r.outcome === 'verified');
  const verdict = !d.switchedOn
    ? 'Off: the app secret or the WhatsApp number isn’t set on the server.'
    : !d.lastFromMeta
      ? 'Meta hasn’t sent anything yet. Messages to your number aren’t reaching the site: finish the Meta setup (your number in Production setup, webhook “messages” on, app published).'
      : ok
        ? 'Working: numbers are being verified.'
        : `Last heard from Meta ${time(d.lastFromMeta)}. See below what happened.`;
  return (
    <div className="flex flex-col gap-3 rounded-xl border-[1.5px] border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">WhatsApp number check</span>
        {ok ? (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-teal-text">
            <Check size={15} /> Working
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-blush-text">
            <Cross size={15} /> Not yet
          </span>
        )}
      </div>
      <p className="m-0 text-[13px] leading-snug">{verdict}</p>
      <p className="m-0 text-xs text-ink2">
        App secret {d.appSecretSet ? 'set' : 'missing'} · Verify token {d.verifyTokenSet ? 'set' : 'missing'}
      </p>
      {d.recent.length > 0 && (
        <ul className="m-0 p-0 list-none flex flex-col divide-y divide-line text-[13px]">
          {d.recent.slice(0, 10).map((r) => (
            <li key={`${r.at}-${r.outcome}`} className="flex flex-wrap gap-x-3 py-1.5">
              <span className="text-ink2 tabular-nums">{time(r.at)}</span>
              <span>{MEANING[r.outcome] ?? r.outcome}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

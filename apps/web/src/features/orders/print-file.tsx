import type { MessOrderLineDto } from '@ss/contracts';
import { useState } from 'react';
import { api, friendly } from '../../lib/api';
import { DownloadIcon } from '../../shared/ui/icons';

/**
 * Opens (and saves) a print job's file for the shop. The file needs the sign-in token, so it's
 * fetched first and handed over as a local link with the student's own file name.
 */
export function PrintFileButton({
  slug,
  line,
  label = 'Open file',
}: { slug: string; line: MessOrderLineDto; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!line.file) return null;
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError('');
          try {
            const url = await api.printFile(slug, line.file!);
            const a = document.createElement('a');
            a.href = url;
            a.download = line.fileName || line.file!;
            a.target = '_blank';
            a.rel = 'noopener';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
          } catch (e) {
            setError(friendly(e));
          } finally {
            setBusy(false);
          }
        }}
        className="press inline-flex items-center gap-1.5 h-9 self-start rounded-full bg-ink px-3.5 text-[13.5px] font-semibold text-bg cursor-pointer disabled:opacity-60"
      >
        <DownloadIcon size={15} /> {busy ? 'Opening…' : label}
      </button>
      {error && <span className="text-[12.5px] text-blush-text">{error}</span>}
    </span>
  );
}

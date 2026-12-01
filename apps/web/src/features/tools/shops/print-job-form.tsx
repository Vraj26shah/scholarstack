import { PRINT_FILE, type PrintJob, type PrintRates, printCopyPrice, printJobText } from '@ss/contracts';
import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { api, friendly } from '../../../lib/api';
import { useSession } from '../../../lib/session';
import { Button } from '../../../shared/ui/button';
import { Minus, Plus, Printer, Upload } from '../../../shared/ui/icons';
import { askToSignIn } from '../../auth/sign-in-prompt';
import { rupees } from '../../restaurant/shared';

const ACCEPT = 'application/pdf,image/jpeg,image/png';

/** Two choices side by side (B&W / Colour, one side / both sides). */
function Pair<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string, boolean?][];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 rounded-xl bg-sunk p-1">
      {options.map(([k, text, off]) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          disabled={off}
          onClick={() => onChange(k)}
          className={`h-10 rounded-lg text-[14px] font-semibold transition-colors disabled:opacity-40 ${value === k ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-ink2'}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/**
 * A printing shop's order form: send a PDF or photo (the server counts the pages), choose copies,
 * colour, sides and binding, and see the price from the shop's own rates before adding it.
 */
export function PrintJobForm({
  slug,
  rates,
  next,
  onAdd,
}: {
  slug: string;
  rates: PrintRates;
  /** Where sign-in comes back to. */
  next: string;
  onAdd: (job: PrintJob) => void;
}) {
  const { status, me } = useSession();
  const signedIn = status === 'ready' && !!me;
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ file: string; fileName: string; pages: number } | null>(null);
  const [pagesTyped, setPagesTyped] = useState(1);
  const [copies, setCopies] = useState(1);
  const [colour, setColour] = useState(false);
  const [doubleSided, setDoubleSided] = useState(false);
  const [binding, setBinding] = useState(false);
  const [problem, setProblem] = useState('');

  const upload = useMutation({
    mutationFn: async (f: File) => {
      if (f.size > PRINT_FILE.maxBytes) throw new Error('That file is too big. Use one under 15 MB.');
      const saved = await api.printUpload(slug, f);
      return { ...saved, fileName: f.name.slice(0, 120) };
    },
    onSuccess: (saved) => {
      setFile(saved);
      setPagesTyped(Math.max(1, saved.pages));
      setProblem('');
    },
    onError: (e) => setProblem(friendly(e)),
  });

  // When the PDF's pages couldn't be counted, the student says how many.
  const pages = file ? (file.pages > 0 ? file.pages : pagesTyped) : 0;
  const settings = { pages: pages || 1, colour, doubleSided, binding };
  const each = printCopyPrice(rates, settings);

  const pick = () => {
    if (!signedIn) {
      askToSignIn({
        title: 'Sign in to send your file',
        body: 'Your file goes only to the print shop, and is deleted a week after the order.',
        next,
      });
      return;
    }
    input.current?.click();
  };

  return (
    <section
      aria-label="Print a file"
      className="flex flex-col gap-4 rounded-2xl bg-surface p-4 sm:p-5 [box-shadow:inset_0_0_0_1px_var(--line)]"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-11 flex-none place-items-center rounded-xl bg-mist/50 text-teal-text">
          <Printer size={22} />
        </span>
        <div className="flex flex-col gap-0.5">
          <h3 className="m-0 text-[18px] font-bold text-ink">Print a file</h3>
          <p className="m-0 text-[13.5px] text-ink2">
            B&W {rupees(rates.bw)} a side
            {rates.colour ? ` · Colour ${rupees(rates.colour)}` : ''}
            {rates.bwDouble ? ` · Both sides ${rupees(rates.bwDouble)} a side` : ''}
            {rates.binding ? ` · Spiral ${rupees(rates.binding)}` : ''}
          </p>
        </div>
      </div>

      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) upload.mutate(f);
        }}
      />
      {file ? (
        <div className="flex items-center gap-3 rounded-xl bg-sunk px-3.5 py-3">
          <span aria-hidden="true" className="text-[22px]">
            📄
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14.5px] font-semibold text-ink">{file.fileName}</span>
            <span className="block text-[12.5px] text-ink2">
              {file.pages > 0
                ? `${file.pages} page${file.pages === 1 ? '' : 's'}`
                : 'Pages not counted: say how many below'}
            </span>
          </span>
          <button
            type="button"
            onClick={pick}
            className="border-0 bg-transparent p-0 text-[13.5px] font-semibold text-ink2 underline underline-offset-4 cursor-pointer"
          >
            Change
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={upload.isPending}
          className="press flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line bg-sunk/60 px-4 py-7 text-ink hover:border-teal cursor-pointer disabled:opacity-60"
        >
          <Upload size={24} />
          <span className="text-[15px] font-bold">
            {upload.isPending ? 'Uploading…' : 'Choose a PDF or photo'}
          </span>
          <span className="text-[12.5px] text-ink2">Up to 15 MB · PDF, JPG or PNG</span>
        </button>
      )}

      {file && (
        <div className="flex flex-col gap-3">
          {file.pages === 0 && (
            <label className="flex items-center justify-between gap-3 text-[14px] font-semibold text-ink">
              Pages in the file
              <input
                type="number"
                min={1}
                max={PRINT_FILE.maxPages}
                value={pagesTyped}
                onChange={(e) =>
                  setPagesTyped(
                    Math.max(1, Math.min(PRINT_FILE.maxPages, Math.floor(Number(e.target.value) || 1))),
                  )
                }
                className="h-10 w-24 rounded-xl border-[1.5px] border-line bg-surface px-3 text-right tabular-nums outline-none focus:border-teal"
              />
            </label>
          )}
          <Pair
            label="Colour"
            value={colour ? 'colour' : 'bw'}
            options={[
              ['bw', 'Black & white'],
              ['colour', 'Colour', !rates.colour],
            ]}
            onChange={(v) => setColour(v === 'colour')}
          />
          <Pair
            label="Sides"
            value={doubleSided ? 'double' : 'single'}
            options={[
              ['single', 'One side'],
              ['double', 'Both sides'],
            ]}
            onChange={(v) => setDoubleSided(v === 'double')}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[14px] font-semibold text-ink">Copies</span>
            <span className="inline-flex items-center rounded-xl border-[1.5px] border-line">
              <button
                type="button"
                aria-label="One copy less"
                onClick={() => setCopies((c) => Math.max(1, c - 1))}
                className="grid size-10 place-items-center border-0 bg-transparent text-ink cursor-pointer"
              >
                <Minus size={15} />
              </button>
              <span className="w-8 text-center text-[16px] font-bold tabular-nums" aria-live="polite">
                {copies}
              </span>
              <button
                type="button"
                aria-label="One more copy"
                onClick={() => setCopies((c) => Math.min(PRINT_FILE.maxCopies, c + 1))}
                className="grid size-10 place-items-center border-0 bg-transparent text-ink cursor-pointer"
              >
                <Plus size={15} />
              </button>
            </span>
          </div>
          {rates.binding > 0 && (
            <label className="flex items-center gap-2.5 text-[14px] text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={binding}
                onChange={(e) => setBinding(e.target.checked)}
                className="w-5 h-5 accent-[var(--teal)]"
              />
              Spiral binding (+{rupees(rates.binding)} a copy)
            </label>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line pt-3">
            <span className="text-[13.5px] text-ink2">
              {printJobText(settings)} · {copies} cop{copies === 1 ? 'y' : 'ies'}
              <strong className="block text-[20px] text-ink tabular-nums">{rupees(each * copies)}</strong>
            </span>
            <Button
              variant="brand"
              onClick={() => {
                onAdd({
                  file: file.file,
                  fileName: file.fileName,
                  pages: settings.pages,
                  copies,
                  colour,
                  doubleSided,
                  binding,
                });
                setFile(null);
                setCopies(1);
                setBinding(false);
              }}
            >
              Add to order
            </Button>
          </div>
        </div>
      )}
      {problem && (
        <p role="alert" className="m-0 text-[13.5px] text-blush-text">
          {problem}
        </p>
      )}
      <p className="m-0 text-[12px] leading-relaxed text-ink2">
        Only the shop sees your file. It's deleted a week after your order.
      </p>
    </section>
  );
}

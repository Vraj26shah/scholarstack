import { type PrintRates, printCopyPrice } from '@ss/contracts';
import { rupees } from './shared';

const FIELDS: { key: keyof PrintRates; label: string; hint: string }[] = [
  { key: 'bw', label: 'Black & white, per side', hint: 'One printed side of A4.' },
  { key: 'colour', label: 'Colour, per side', hint: '0 = no colour printing.' },
  { key: 'bwDouble', label: 'B&W both sides, per side', hint: '0 = same as one side.' },
  { key: 'binding', label: 'Spiral binding, per copy', hint: '0 = no binding.' },
];

/** A printing shop's prices: per side, both sides and binding. Shows what a sample job costs. */
export function PrintRatesEditor({
  value,
  onChange,
}: { value: PrintRates; onChange: (v: PrintRates) => void }) {
  const sample = printCopyPrice(value, { pages: 10, colour: false, doubleSided: false, binding: false });
  return (
    <div className="flex flex-col gap-4 max-w-[760px]">
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-1.5">
            <span className="text-[14px] font-bold text-ink">{f.label}</span>
            <span className="flex items-center gap-1.5 h-12 rounded-xl bg-surface border-[1.5px] border-line px-3 focus-within:border-teal">
              <span className="text-ink2 font-semibold">₹</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                className="w-full bg-transparent text-[16px] text-ink outline-none tabular-nums"
                value={value[f.key]}
                onChange={(e) =>
                  onChange({
                    ...value,
                    [f.key]: Math.max(0, Math.min(1000, Math.floor(Number(e.target.value) || 0))),
                  })
                }
              />
            </span>
            <span className="text-[12px] leading-snug text-ink2">{f.hint}</span>
          </label>
        ))}
      </div>
      <p className="m-0 text-[14px] text-ink2">
        Example: a 10-page file in black & white costs <strong className="text-ink">{rupees(sample)}</strong>{' '}
        a copy.
      </p>
    </div>
  );
}

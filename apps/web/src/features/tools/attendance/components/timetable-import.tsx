import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../../../shared/ui/button';
import { ArrowRight, Calendar, Check } from '../../../../shared/ui/icons';
import { newId, useToolState } from '../../core/storage';
import { ToolCard } from '../../core/ui';
import {
  type ImportRow,
  type PlannerState,
  type TimetableCourse,
  applyImport,
  campusToday,
  heldSoFar,
  importPreview,
  isDay,
  shortDay,
} from '../planner';

type Update = (fn: (s: PlannerState) => PlannerState) => void;

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Registered Timetable maker courses, read field by field (old saved copies may differ). */
export function useTimetableCourses(): TimetableCourse[] {
  const [raw] = useToolState<unknown>('timetable_courses', []);
  return useMemo(
    () =>
      (Array.isArray(raw) ? raw : []).flatMap((c) => {
        if (!c || typeof c !== 'object') return [];
        const o = c as Record<string, unknown>;
        const slots = Array.isArray(o.slots) ? o.slots.filter((s): s is string => typeof s === 'string') : [];
        if (typeof o.id !== 'string' || !slots.length || o.tentative === true) return [];
        const code = typeof o.code === 'string' ? o.code.trim().slice(0, 20) : '';
        const name = typeof o.name === 'string' && o.name.trim() ? o.name.trim() : code;
        return name ? [{ id: o.id, name: name.slice(0, 80), code, slots }] : [];
      }),
    [raw],
  );
}

/** Mon–Sat, with the number of classes on each day the course meets. */
function WeekStrip({ weekly }: { weekly: number[] }) {
  return (
    <span className="flex gap-1" aria-label={weekLabel(weekly)}>
      {DAYS.map((d, i) => {
        const n = weekly[i] ?? 0;
        return (
          <span
            key={DAY_NAMES[i]}
            aria-hidden="true"
            className={`grid place-items-center size-6 rounded-md text-[11px] font-bold tabular-nums ${n ? 'bg-brand text-white' : 'bg-sunk text-ink2/60'}`}
          >
            {n > 1 ? n : d}
          </span>
        );
      })}
    </span>
  );
}

function weekLabel(weekly: number[]) {
  const on = weekly.flatMap((n, i) => (n ? [`${DAY_NAMES[i]}${n > 1 ? ` (${n})` : ''}`] : []));
  return on.length ? `Classes on ${on.join(', ')}` : 'No classes in the grid';
}

const STATUS: Record<ImportRow['status'], { text: string; cls: string }> = {
  new: { text: 'New', cls: 'bg-teal/15 text-teal-text' },
  changed: { text: 'Changed', cls: 'bg-marigold-soft text-marigold-text' },
  same: { text: 'Added', cls: 'bg-sunk text-ink2' },
};

/**
 * Its own section: the student's registered courses from the Timetable maker, each with the days
 * it meets, ready to bring in. Picked courses become subjects that count their own classes from
 * the semester start and holidays; a second visit shows only what changed in the timetable.
 */
export function TimetableImport({
  state,
  update,
  onImported,
}: {
  state: PlannerState;
  update: Update;
  /** After importing: show the plan (the exam planner tab). */
  onImported?: () => void;
}) {
  const courses = useTimetableCourses();
  const today = campusToday();
  const { rows, gone } = useMemo(() => importPreview(state.subjects, courses), [state.subjects, courses]);
  const pending = rows.filter((r) => r.status !== 'same');
  const [pick, setPick] = useState<Set<string>>(() => new Set(pending.map((r) => r.course.id)));
  const [drop, setDrop] = useState<Set<string>>(() => new Set());
  const [done, setDone] = useState('');
  const [open, setOpen] = useState(false);

  // New or changed courses are ticked as they show up (the timetable may change in another tab).
  const pendingKey = pending.map((r) => r.course.id).join(',');
  useEffect(() => {
    setPick(new Set(pendingKey ? pendingKey.split(',') : []));
  }, [pendingKey]);

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  const chosen = pending.filter((r) => pick.has(r.course.id)).length + drop.size;
  const inSync = courses.length > 0 && pending.length === 0 && gone.length === 0;
  const hasStart = isDay(state.semesterStart);
  const room = 40 - state.subjects.length;

  const run = () => {
    const res = applyImport(state, rows, pick, drop, newId);
    update(() => res.state);
    setDrop(new Set());
    const parts = [
      res.added && `added ${res.added}`,
      res.updated && `updated ${res.updated}`,
      res.removed && `removed ${res.removed}`,
    ].filter(Boolean);
    setDone(parts.length ? `Done: ${parts.join(', ')}.` : 'Nothing to change.');
    setOpen(false);
    if (onImported && (res.added || res.updated)) onImported();
    else
      requestAnimationFrame(() =>
        document.getElementById('subjects')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
  };

  const head = (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <span className="grid place-items-center size-10 flex-none rounded-xl bg-brand text-white">
          <Calendar size={19} />
        </span>
        <h2 className="m-0 font-display font-extrabold text-[21px] sm:text-[24px] tracking-[-0.03em] leading-tight">
          Import from your timetable
        </h2>
      </div>
      <p className="m-0 text-[14px] leading-snug text-ink2">
        Each subject counts its own classes from your semester start, skipping Sundays and holidays. You only
        mark the classes you miss.
      </p>
    </div>
  );

  // No timetable yet: how it works, and the way there.
  if (!courses.length) {
    return (
      <ToolCard className="ring-2 ring-brand/15">
        {head}
        <ol className="m-0 p-0 list-none grid gap-2 sm:grid-cols-3">
          {[
            ['Make your timetable', 'Add your registered courses and slots in the Timetable maker.'],
            ['Come back here', 'Your courses show up in this section, with their days.'],
            ['Import', 'Pick the ones you want. Attendance then works itself out.'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-sunk p-3.5">
              <span className="grid place-items-center size-6 flex-none rounded-full bg-ink text-bg text-[12px] font-bold">
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold">{t}</span>
                <span className="block text-[13px] leading-snug text-ink2">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link
          to="/tools/timetable"
          className="self-start inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand text-white text-[15px] font-semibold no-underline press"
        >
          Open the Timetable maker <ArrowRight size={16} />
        </Link>
        <p className="m-0 text-[12px] text-ink2">
          Planned (tentative) courses are left out until you mark them registered.
        </p>
      </ToolCard>
    );
  }

  // Everything already in step: a short line, with the list a tap away.
  if (inSync && !open) {
    return (
      <ToolCard>
        <div className="flex items-center gap-3">
          <span className="grid place-items-center size-10 flex-none rounded-2xl bg-teal/15 text-teal-text">
            <Check size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[15px] font-semibold leading-tight">In step with your timetable</p>
            <p className="m-0 text-[13px] text-ink2">
              {courses.length} course{courses.length === 1 ? '' : 's'} imported
              {hasStart ? `, counted from ${shortDay(state.semesterStart)}` : ''}. Changes to your timetable
              show up here.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            See the courses
          </Button>
          <Link
            to="/tools/timetable"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[14px] font-semibold bg-sunk text-ink no-underline hover:bg-line"
          >
            Edit timetable <ArrowRight size={14} />
          </Link>
        </div>
      </ToolCard>
    );
  }

  return (
    <ToolCard className={pending.length || gone.length ? 'ring-2 ring-brand/15' : ''}>
      {head}

      <ul className="m-0 p-0 list-none flex flex-wrap gap-1.5 text-[12px]" aria-label="Before you import">
        <Ready ok text={`${courses.length} course${courses.length === 1 ? '' : 's'} in your timetable`} />
        <Ready
          ok={hasStart}
          text={
            hasStart ? `Semester started ${shortDay(state.semesterStart)}` : 'Add your semester start below'
          }
        />
        <Ready
          ok={state.holidays.length > 0}
          soft
          text={
            state.holidays.length
              ? `${state.holidays.length} holiday${state.holidays.length === 1 ? '' : 's'} left out`
              : 'No holidays added (optional)'
          }
        />
      </ul>

      {state.subjects.length > 0 && pending.length + gone.length > 0 && (
        <p className="m-0 text-[14px] font-semibold">
          {pending.length + gone.length} change{pending.length + gone.length === 1 ? '' : 's'} in your
          timetable since you last imported.
        </p>
      )}

      <ul className="m-0 p-0 list-none rounded-2xl ring-1 ring-line overflow-hidden">
        {rows.map((r) => {
          const fixed = r.status === 'same';
          const on = fixed || pick.has(r.course.id);
          const sessions = r.weekly.reduce((a, b) => a + b, 0);
          const held = hasStart
            ? heldSoFar(
                { id: '', name: '', kind: 'theory', labWeight: 1, weekly: r.weekly },
                state.semesterStart,
                today,
                state.holidays,
              )
            : 0;
          const s = STATUS[r.status];
          return (
            <li key={r.course.id} className="border-b border-line last:border-b-0">
              <label
                className={`flex items-center gap-3 px-3.5 py-3 ${fixed ? 'opacity-70' : 'cursor-pointer active:bg-sunk'}`}
              >
                <input
                  type="checkbox"
                  className="size-5 flex-none accent-[var(--color-brand)]"
                  checked={on}
                  disabled={fixed}
                  onChange={() => setPick((p) => toggle(p, r.course.id))}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-[15px] font-semibold">{r.course.name}</span>
                    <span className={`flex-none rounded-full px-2 py-0.5 text-[11px] font-bold ${s.cls}`}>
                      {s.text}
                    </span>
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <WeekStrip weekly={r.weekly} />
                    <span className="text-[12px] text-ink2">
                      {r.course.code && `${r.course.code} · `}
                      {sessions} a week
                      {hasStart && ` · ${held} held so far`}
                    </span>
                  </span>
                </span>
              </label>
            </li>
          );
        })}
        {gone.map((g) => (
          <li key={g.id} className="border-b border-line last:border-b-0 bg-sunk/50">
            <label className="flex items-center gap-3 px-3.5 py-3 cursor-pointer">
              <input
                type="checkbox"
                className="size-5 flex-none accent-[var(--color-brand)]"
                checked={drop.has(g.id)}
                onChange={() => setDrop((d) => toggle(d, g.id))}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{g.name}</span>
                <span className="block text-[12px] text-ink2">
                  No longer in your timetable. Tick to remove it here too.
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      {room < pending.filter((r) => r.status === 'new' && pick.has(r.course.id)).length && (
        <p className="m-0 text-[13px] text-blush-text">
          Only {room} more subject{room === 1 ? '' : 's'} fit (40 at most).
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="brand" onClick={run} disabled={chosen === 0}>
          {chosen === 0
            ? 'Nothing picked'
            : state.subjects.length === 0
              ? `Import ${chosen} subject${chosen === 1 ? '' : 's'}`
              : `Apply ${chosen} change${chosen === 1 ? '' : 's'}`}
        </Button>
        {open && inSync && (
          <Button variant="outline" onClick={() => setOpen(false)}>
            Done
          </Button>
        )}
        <Link
          to="/tools/timetable"
          className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full text-[14px] font-semibold text-ink no-underline hover:bg-sunk"
        >
          Edit timetable <ArrowRight size={14} />
        </Link>
      </div>
      {!hasStart && (
        <p className="m-0 text-[13px] text-ink2">
          You can import now; classes start counting once the semester start is added.
        </p>
      )}
      {done && !inSync && (
        <p role="status" className="m-0 text-[13px] font-semibold text-teal-text">
          {done}
        </p>
      )}
    </ToolCard>
  );
}

function Ready({ ok, soft, text }: { ok: boolean; soft?: boolean; text: string }) {
  return (
    <li
      className={`inline-flex items-center gap-1 rounded-full px-2.5 h-7 font-semibold ${ok ? 'bg-teal/15 text-teal-text' : soft ? 'bg-sunk text-ink2' : 'bg-blush/30 text-blush-text'}`}
    >
      {ok ? <Check size={13} /> : <span aria-hidden="true">•</span>}
      {text}
    </li>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../../../shared/ui/button';
import { Calendar, Plus } from '../../../../shared/ui/icons';
import { newId } from '../../core/storage';
import { ToolCard } from '../../core/ui';
import {
  type Exam,
  type PlannerState,
  RULE_TEXT,
  autoNeeds,
  campusToday,
  countingOf,
  isDay,
  isHoliday,
  markMissed,
  planFor,
  recordClass,
  shortDay,
  teachingDaysLeft,
  unmarkMissed,
  upcomingExam,
  weekdayOf,
  windowOf,
  windowStart,
} from '../planner';
import { PlanSubjectRow, verdict } from './plan-subject-row';
import { SemesterSetup } from './semester-setup';
import { useTimetableCourses } from './timetable-import';

type Update = (fn: (s: PlannerState) => PlannerState) => void;

export function ExamPlanner({
  state,
  update,
  onOpenTimetable,
}: {
  state: PlannerState;
  update: Update;
  /** Opens the separate "From my timetable" tab (optional; the planner works without it). */
  onOpenTimetable?: () => void;
}) {
  const today = campusToday();
  const courses = useTimetableCourses();
  const [picked, setPicked] = useState<string | null>(null);
  // A subject just added: it opens with its name ready, and the page brings it into view.
  const [fresh, setFresh] = useState<string | null>(null);
  useEffect(() => {
    if (!fresh) return;
    document
      .querySelector(`[data-subject="${fresh}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [fresh]);
  const exam: Exam | undefined = state.exams.find((e) => e.id === picked) ?? upcomingExam(state.exams, today);
  const plans = useMemo(() => (exam ? planFor(state, exam, today) : []), [state, exam, today]);

  const addSubject = () => {
    const id = newId();
    update((s) => ({
      ...s,
      subjects: [
        ...s.subjects,
        {
          id,
          name: `Subject ${s.subjects.length + 1}`,
          kind: 'theory',
          labWeight: 1,
          weekly: [0, 0, 0, 0, 0, 0],
          // Typed from VTOP by default: nobody has to make a timetable to use the planner.
          counting: 'vtop',
        },
      ],
    }));
    setFresh(id);
  };

  const known = plans.filter((p) => p.status !== 'empty' && p.status !== 'invalid');
  const safe = known.filter((p) => p.status === 'safe');
  const worst = [...known].sort((a, b) => {
    const rank = { risk: 0, recover: 1, safe: 2, empty: 3, invalid: 3 };
    return rank[a.status] - rank[b.status] || (a.canSkip ?? -1) - (b.canSkip ?? -1);
  })[0];
  const start = exam ? windowStart(state, exam) : '';
  const windowLabel = exam?.countFrom
    ? `since ${shortDay(exam.countFrom)}`
    : `since the semester start${state.semesterStart ? ` (${shortDay(state.semesterStart)})` : ''}`;

  return (
    <div className="flex flex-col gap-6">
      <SemesterSetup state={state} update={update} />

      {state.exams.length > 1 && (
        <div
          role="tablist"
          aria-label="Exam"
          className="flex gap-2 overflow-x-auto -mx-1 px-1 [scrollbar-width:none]"
        >
          {state.exams.map((e) => (
            <button
              key={e.id}
              type="button"
              role="tab"
              aria-selected={exam?.id === e.id}
              onClick={() => setPicked(e.id)}
              className={`flex-none flex flex-col items-start rounded-2xl px-4 py-2 text-left transition-colors ${exam?.id === e.id ? 'bg-ink text-bg' : 'bg-sunk text-ink hover:bg-line'}`}
            >
              <span className="text-[14px] font-bold leading-tight">{e.name}</span>
              <span className={`text-[12px] ${exam?.id === e.id ? 'opacity-75' : 'text-ink2'}`}>
                {shortDay(e.date) || 'Add date'}
              </span>
            </button>
          ))}
        </div>
      )}

      {exam && (
        <div className="rounded-[18px] bg-brand text-white p-6 flex flex-col gap-3" aria-live="polite">
          <span className="font-mono text-[12px] text-on-brand2">
            {exam.name}
            {isDay(exam.date) &&
              (exam.date > today
                ? ` · ${shortDay(exam.date)} · ${teachingDaysLeft(state, exam, today)} teaching days left`
                : ` · started ${shortDay(exam.date)}`)}
          </span>
          {known.length ? (
            <>
              <span className="font-display font-extrabold text-[clamp(48px,9vw,72px)] leading-none tracking-[-0.05em] tabular-nums">
                {safe.length}/{known.length}
              </span>
              <span className="text-[15px] font-semibold">
                subject{known.length === 1 ? '' : 's'} on track for above 75%
              </span>
              {worst && worst.status !== 'safe' && (
                <p className="m-0 text-[14px] leading-snug text-on-brand2">
                  <span className="font-semibold text-white">{worst.subject.name}:</span>{' '}
                  {verdict(worst, exam)}
                </p>
              )}
            </>
          ) : (
            <span className="text-[17px] font-semibold leading-snug">
              {isDay(exam.date)
                ? 'Add your subjects below to see where you stand.'
                : `Add the ${exam.name} date above.`}
            </span>
          )}
          <p className="m-0 border-t border-dashed border-white/20 pt-3 text-[13px] text-on-brand2">
            {RULE_TEXT[exam.kind]} Rounded, so exactly 75% isn’t enough.
            {isDay(start) && start > today && ` Counting starts ${shortDay(start)}.`}
          </p>
        </div>
      )}

      <ToolCard>
        <div id="subjects" className="flex flex-wrap items-center justify-between gap-3 scroll-mt-24">
          <h2 className="m-0 font-display font-extrabold text-[24px] tracking-[-0.03em] leading-none">
            Subjects{state.subjects.length ? ` (${state.subjects.length})` : ''}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={addSubject} disabled={state.subjects.length >= 40}>
              <Plus size={15} /> Add a subject
            </Button>
          </div>
        </div>
        {onOpenTimetable && !state.subjects.some((s) => s.courseId) && (
          <button
            type="button"
            onClick={onOpenTimetable}
            className="flex items-center gap-3 rounded-2xl bg-sunk px-4 py-3 text-left border-0 cursor-pointer hover:bg-line transition-colors"
          >
            <Calendar size={18} className="flex-none text-brand dark:text-mist" />
            <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink2">
              <strong className="text-ink">Optional:</strong>{' '}
              {courses.length
                ? `bring in your ${courses.length} subject${courses.length === 1 ? '' : 's'} from the Timetable maker, and classes count themselves.`
                : 'made your timetable in the Timetable maker? Import it and classes count themselves.'}
            </span>
            <span className="flex-none text-[13px] font-semibold text-teal-text">Open</span>
          </button>
        )}
        {state.subjects.length === 0 ? (
          <p className="m-0 text-ink2 leading-relaxed">
            Add each subject and type its classes held and attended from VTOP. You'll see how many classes you
            can skip or must attend before the exam, and your attendance marks.
          </p>
        ) : (
          exam && (
            <ul className="m-0 p-0 list-none -mb-4">
              {plans.map((p) => (
                <PlanSubjectRow
                  key={p.subject.id}
                  plan={p}
                  exam={exam}
                  windowLabel={windowLabel}
                  counting={countingOf(state, p.subject)}
                  needs={autoNeeds(state, p.subject, exam)}
                  missedDays={(state.absences[p.subject.id] ?? []).filter(
                    (d) => (!isDay(start) || d >= start) && d <= today,
                  )}
                  today={today}
                  classToday={
                    weekdayOf(today) === 6 || isHoliday(today, state.holidays)
                      ? 0
                      : (p.subject.weekly[weekdayOf(today)] ?? 0)
                  }
                  startOpen={fresh === p.subject.id}
                  onMissed={(day) => update((s) => markMissed(s, p.subject.id, day))}
                  onUnmissed={(day) => update((s) => unmarkMissed(s, p.subject.id, day))}
                  onCounting={(counting) =>
                    update((s) => ({
                      ...s,
                      subjects: s.subjects.map((x) => (x.id === p.subject.id ? { ...x, counting } : x)),
                    }))
                  }
                  onCounts={(c) =>
                    update((s) => ({
                      ...s,
                      counts: {
                        ...s.counts,
                        [p.subject.id]: { ...(s.counts[p.subject.id] ?? {}), [windowOf(exam)]: c },
                      },
                    }))
                  }
                  onRecord={(attended) => update((s) => recordClass(s, p.subject.id, attended, today))}
                  onChange={(next) =>
                    update((s) => ({ ...s, subjects: s.subjects.map((x) => (x.id === next.id ? next : x)) }))
                  }
                  onRemove={() =>
                    update((s) => {
                      const { [p.subject.id]: _gone, ...counts } = s.counts;
                      return { ...s, subjects: s.subjects.filter((x) => x.id !== p.subject.id), counts };
                    })
                  }
                />
              ))}
            </ul>
          )
        )}
        {state.subjects.length > 0 && state.subjects.length < 40 && (
          <Button variant="outline" size="sm" className="self-start mt-2" onClick={addSubject}>
            <Plus size={15} /> Add another subject
          </Button>
        )}
      </ToolCard>
    </div>
  );
}

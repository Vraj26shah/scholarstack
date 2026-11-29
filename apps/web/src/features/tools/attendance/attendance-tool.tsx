import { useEffect, useMemo } from 'react';
import { newId, useToolState } from '../core/storage';
import { Tabs, ToolHeader, field } from '../core/ui';
import { AttendanceResultPanel } from './components/attendance-result';
import { ExamPlanner } from './components/exam-planner';
import { RulesCard } from './components/rules-card';
import { SubjectForm } from './components/subject-form';
import { TimetableImport } from './components/timetable-import';
import { type PlannerState, readState } from './planner';
import { useSubjectDraft } from './use-subject-draft';

type Mode = 'plan' | 'timetable' | 'quick';

/**
 * Three separate ways in: the exam planner (CAT 1, CAT 2, Term End; works with numbers typed from
 * VTOP, no timetable needed), an optional import from the Timetable maker (classes then count
 * themselves from the days each course meets), and a one-subject quick check.
 */
export default function AttendanceTool() {
  const [modeRaw, setMode] = useToolState<unknown>('attendance_mode', 'plan');
  const mode: Mode = modeRaw === 'quick' || modeRaw === 'timetable' ? modeRaw : 'plan';
  // The Timetable maker's "Count my attendance from this" opens the import tab.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('from') === 'timetable') setMode('timetable');
  }, [setMode]);
  const go = (m: Mode) => {
    setMode(m);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [raw, setRaw] = useToolState<unknown>('attendance_planner', null);
  // The old saved list ("Your subjects") moves into the planner the first time it opens.
  const [legacy] = useToolState<unknown>('attendance_subjects', null);
  const state = useMemo(() => readState(raw, legacy), [raw, legacy]);
  const update = (fn: (s: PlannerState) => PlannerState) =>
    setRaw((prev: unknown) => fn(readState(prev, legacy)));

  const draft = useSubjectDraft();
  const saveToPlanner = () => {
    if (!draft.result) return;
    const id = newId();
    update((s) => ({
      ...s,
      subjects: [
        ...s.subjects,
        {
          id,
          name: draft.name.trim() || `Subject ${s.subjects.length + 1}`,
          kind: 'theory',
          labWeight: 1,
          weekly: [0, 0, 0, 0, 0, 0],
        },
      ],
      counts: { ...s.counts, [id]: { '': { attended: Number(draft.attended), held: Number(draft.total) } } },
    }));
    draft.clear();
    setMode('plan');
  };

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        title="Attendance calculator"
        lead="Where you stand for CAT 1, CAT 2 and Term End: how many classes you can skip, how many you must attend, and your attendance marks."
      />
      <Tabs<Mode>
        value={mode}
        onChange={setMode}
        items={[
          ['plan', 'Exam planner'],
          ['timetable', 'From timetable'],
          ['quick', 'Quick check'],
        ]}
      />
      {mode === 'plan' ? (
        <ExamPlanner state={state} update={update} onOpenTimetable={() => go('timetable')} />
      ) : mode === 'timetable' ? (
        <div className="flex flex-col gap-5">
          <p className="m-0 max-w-[620px] text-[14.5px] leading-relaxed text-ink2">
            <strong className="text-ink">Optional.</strong> Made your timetable in the Timetable maker? Bring
            your subjects in with the days they meet, and classes count themselves: you only mark the ones you
            miss. CAT and Term End stay in the Exam planner.
          </p>
          <TimetableImport state={state} update={update} onImported={() => go('plan')} />
          <label className="flex flex-col gap-1.5 max-w-[360px] text-[13px] font-semibold text-ink2">
            Semester started (classes are counted from this day)
            <input
              type="date"
              className={field}
              value={state.semesterStart}
              onChange={(e) => update((st) => ({ ...st, semesterStart: e.target.value }))}
            />
          </label>
          {state.subjects.some((x) => x.courseId) && (
            <button
              type="button"
              onClick={() => go('plan')}
              className="self-start inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand text-white text-[15px] font-semibold border-0 cursor-pointer press"
            >
              See my CAT and Term End plan
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_380px] items-start">
          <div className="min-w-0 flex flex-col gap-5">
            <SubjectForm draft={draft} onSave={saveToPlanner} saveLabel="Add to my exam planner" />
            <div className="hidden lg:block">
              <RulesCard />
            </div>
          </div>
          <div className="flex flex-col gap-5 lg:sticky lg:top-6">
            <AttendanceResultPanel result={draft.result} />
            <div className="lg:hidden">
              <RulesCard />
            </div>
          </div>
        </div>
      )}
      <Credit />
    </div>
  );
}

function Credit() {
  return (
    <p className="m-0 border-t border-line pt-5 text-[13px] leading-relaxed text-ink2 max-w-[720px]">
      An estimate: the count on VTOP and your faculty’s decision are final. The idea of planning from your
      timetable comes from{' '}
      <a
        href="https://github.com/prteek99/attendance_calculator"
        target="_blank"
        rel="noreferrer noopener"
        className="font-semibold text-teal-text hover:underline"
      >
        Prateek Kumar’s attendance calculator
      </a>
      , which many VIT Bhopal students use. Thank you, Prateek.
    </p>
  );
}

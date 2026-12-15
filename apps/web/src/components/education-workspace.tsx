"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useEducationState } from "@/lib/education-state";
import {
  getArtifactHref,
  getAllLessons,
  type LearningModule,
  type Lesson,
  learningModules,
} from "@/lib/education";

function moduleDisplayNumber(module: LearningModule) {
  return String(module.order + 1);
}

function moduleProgress(module: LearningModule, progress: ReturnType<typeof useEducationState>["state"]["progress"]) {
  const completed = module.lessons.filter((lesson) => progress[lesson.id]?.contentVersion === lesson.contentVersion && progress[lesson.id]?.status === "completed").length;
  return { completed, total: module.lessons.length, percent: module.lessons.length ? (completed / module.lessons.length) * 100 : 0 };
}

function currentLessonProgress(lesson: Lesson, progress: ReturnType<typeof useEducationState>["state"]["progress"]) {
  const record = progress[lesson.id];
  return record?.contentVersion === lesson.contentVersion ? record : undefined;
}

function statusLabel(status?: string) {
  if (status === "completed") return "Complete";
  if (status === "in_progress") return "In progress";
  return "Not started";
}

function ModuleGlyph({ module, large = false }: { module: LearningModule; large?: boolean }) {
  return (
    <span className={`grid ${large ? "size-12 text-base" : "size-9 text-xs"} place-items-center rounded-[0.8rem] border border-cyan-200/15 bg-cyan-200/[0.05] font-mono text-cyan-100`} aria-hidden="true">
      {moduleDisplayNumber(module)}
    </span>
  );
}

function SafeBoundary() {
  return (
    <div className="flex items-start gap-3 rounded-[0.95rem] border border-cyan-200/10 bg-cyan-200/[0.035] p-4 text-xs leading-5 text-zinc-400">
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-cyan-100/75" aria-hidden="true" />
      <p>Education and decision support only. No lesson, lab, or monitor snapshot is a personalized recommendation, return promise, or order instruction.</p>
    </div>
  );
}

export function EducationDashboard() {
  const { state, hydrated, persistenceError } = useEducationState();
  const allLessons = getAllLessons();
  const status = (lesson: Lesson) => currentLessonProgress(lesson, state.progress)?.status;
  const completed = allLessons.filter(lesson => status(lesson) === "completed").length;
  const nextLesson = allLessons.find(lesson => status(lesson) === "in_progress")
    ?? allLessons.find(lesson => status(lesson) !== "completed")
    ?? allLessons[0];
  const nextModule = learningModules.find(module => module.lessons.includes(nextLesson))!;
  const tools = [
    { label: "Practice labs", href: "/app/learn/labs", Icon: FlaskConical },
    { label: "Playbook", href: "/app/playbook", Icon: Target },
    { label: "Journal", href: "/app/journal", Icon: BookOpenCheck },
    { label: "Review", href: "/app/review", Icon: Check },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="type-display">Learn</h1>
        <Link href="/app/crypto-monitor" className="inline-flex min-h-11 items-center gap-2 text-sm text-cyan-200 hover:text-white">
          Market monitor <ArrowRight size={16} />
        </Link>
      </header>

      <section className="study-focus">
        <div>
          <h2>{nextLesson.title}</h2>
          <p>{nextLesson.objective}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button asChild size="lg">
              <Link href={`/app/learn/${nextModule.slug}/${nextLesson.slug}`}>
                {completed === allLessons.length ? "Review course" : completed || status(nextLesson) === "in_progress" ? "Continue learning" : "Start lesson"}
                <ArrowRight size={16} />
              </Link>
            </Button>
            <span className="inline-flex items-center gap-2 text-sm text-zinc-300">
              <Clock3 size={15} /> {nextLesson.estimatedMinutes} min
            </span>
          </div>
        </div>
        <div>
          <h3>Course progress</h3>
          <p><strong>{completed}</strong> of {allLessons.length} lessons</p>
          <div className="lesson-track" role="progressbar" aria-label="Lessons completed" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={allLessons.length}>
            {allLessons.map(lesson => <span key={lesson.id} data-status={status(lesson)} />)}
          </div>
          <p className="text-xs">
            {persistenceError ? "Local save unavailable" : hydrated ? "Saved in this browser for your account" : "Loading progress…"}
          </p>
        </div>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_18rem] xl:gap-16">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="type-card-title text-2xl">Curriculum</h2>
            <span className="text-sm text-zinc-400">{learningModules.length} modules</span>
          </div>
          {learningModules.map(module => {
            const progress = moduleProgress(module, state.progress);
            return (
              <Link key={module.id} href={`/app/learn/${module.slug}`} className="course-row">
                <span className="font-mono text-sm text-cyan-200">{module.number}</span>
                <div>
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>
                </div>
                <span className="whitespace-nowrap font-mono text-xs text-zinc-400">
                  {progress.completed} / {progress.total}<span className="sr-only"> lessons complete</span>
                </span>
                <ChevronRight className="size-4 text-zinc-400" aria-hidden="true" />
              </Link>
            );
          })}
        </section>
        <aside>
          <h2 className="type-card-title mb-4 text-2xl">Practice</h2>
          {tools.map(({ label, href, Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-3 border-t border-white/10 py-4 text-sm text-zinc-200 hover:text-cyan-200">
              <Icon className="size-4 text-cyan-200" />
              {label}
              <ArrowRight className="ml-auto size-4" />
            </Link>
          ))}
          <p className="mb-6 border-t border-white/10 pt-4 text-sm text-zinc-400">
            6 labs · {state.artifacts.length} saved record{state.artifacts.length === 1 ? "" : "s"}
          </p>
          <SafeBoundary />
        </aside>
      </div>
    </div>
  );
}

export function EducationModulePage({ module }: { module: LearningModule }) {
  const { state, hydrated } = useEducationState();
  const progress = moduleProgress(module, state.progress);
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-zinc-300"><Link href="/app/learn" className="hover:text-cyan-100">Learn</Link><ChevronRight className="size-3" aria-hidden="true" /><span>Module {moduleDisplayNumber(module)}</span></div>
      <section className="workspace-hero section-shell relative overflow-hidden rounded-[1.25rem] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"><div className="max-w-3xl"><div className="flex items-center gap-4"><ModuleGlyph module={module} large /><p className="text-xs uppercase tracking-[0.16em] text-cyan-100/75">Module {moduleDisplayNumber(module)}</p></div><h1 className="type-display mt-6 text-4xl text-white sm:text-5xl">{module.title}</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">{module.description}</p></div><div className="glass-surface rounded-[1rem] p-5 lg:w-64"><p className="text-xs uppercase tracking-[0.14em] text-zinc-300">Mastery</p><p className="mt-3 font-mono text-2xl text-white">{progress.completed}/{progress.total}</p><p className="mt-2 text-xs text-zinc-300">{hydrated ? "Progress saved locally" : "Loading progress"}</p><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><span className="block h-full rounded-full bg-cyan-200/70" style={{ width: `${progress.percent}%` }} /></div></div></div>
        <div className="mt-8 grid gap-3 border-t border-white/[0.06] pt-6 sm:grid-cols-2 lg:grid-cols-4">{module.topics.map((topic) => <div key={topic} className="rounded-[0.85rem] bg-black/20 p-3 text-xs text-zinc-400"><span className="mr-2 text-cyan-100/70">·</span>{topic}</div>)}</div>
      </section>
      <SafeBoundary />
      <section className="space-y-3">
        {module.lessons.map((lesson, index) => { const lessonState = currentLessonProgress(lesson, state.progress); return <Link key={lesson.id} href={`/app/learn/${module.slug}/${lesson.slug}`} className="glass-surface group flex flex-col gap-4 rounded-[1.05rem] p-5 transition hover:bg-[#0c1415] sm:flex-row sm:items-center"><span className="font-mono text-xs text-zinc-300">{index + 1}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-3"><h2 className="text-lg text-white">{lesson.title}</h2><span className={`rounded-full border px-2 py-1 text-[0.62rem] uppercase tracking-[0.1em] ${lessonState?.status === "completed" ? "border-emerald-200/15 bg-emerald-200/[0.04] text-emerald-100/80" : "border-white/10 bg-white/[0.02] text-zinc-300"}`}>{statusLabel(lessonState?.status)}</span></div><p className="mt-2 text-sm leading-6 text-zinc-300">{lesson.objective}</p></div><span className="flex items-center gap-2 text-xs text-zinc-300"><Clock3 className="size-3.5" aria-hidden="true" />{lesson.estimatedMinutes} min<ArrowRight className="ml-2 size-4 transition group-hover:translate-x-1 group-hover:text-cyan-100" aria-hidden="true" /></span></Link>; })}
      </section>
      <section className="glass-surface flex flex-col gap-4 rounded-[1.05rem] p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs uppercase tracking-[0.14em] text-zinc-300">Practical artifact</p><p className="mt-2 text-sm text-white">{module.artifactLabel}</p><p className="mt-1 text-xs text-zinc-300">Finish the module by making one decision or boundary explicit.</p></div><Link href={getArtifactHref(module.artifactType)} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-cyan-200/20 bg-cyan-200/[0.04] px-3 text-sm text-cyan-100 transition hover:bg-cyan-200/[0.1]">Open artifact<ArrowRight className="size-4" aria-hidden="true" /></Link></section>
    </div>
  );
}

function LessonNavigation({ module, lesson }: { module: LearningModule; lesson: Lesson }) {
  const index = module.lessons.findIndex((item) => item.id === lesson.id);
  const previous = index > 0 ? module.lessons[index - 1] : null;
  const next = index < module.lessons.length - 1 ? module.lessons[index + 1] : null;
  return <div className="flex flex-col gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between"><div>{previous ? <Link href={`/app/learn/${module.slug}/${previous.slug}`} className="inline-flex items-center gap-2 text-xs text-zinc-300 hover:text-cyan-100"><ChevronLeft className="size-3.5" />Previous lesson</Link> : <Link href={`/app/learn/${module.slug}`} className="inline-flex items-center gap-2 text-xs text-zinc-300 hover:text-cyan-100"><ChevronLeft className="size-3.5" />Module overview</Link>}</div><div>{next ? <Link href={`/app/learn/${module.slug}/${next.slug}`} className="inline-flex items-center gap-2 text-xs text-cyan-100 hover:text-white">Next lesson<ChevronRight className="size-3.5" /></Link> : <Link href={getArtifactHref(module.artifactType)} className="inline-flex items-center gap-2 text-xs text-cyan-100 hover:text-white">Open {module.artifactLabel}<ArrowRight className="size-3.5" /></Link>}</div></div>;
}

export function EducationLessonPage({ module, lesson }: { module: LearningModule; lesson: Lesson }) {
  const searchParams = useSearchParams();
  const { state, updateState, hydrated } = useEducationState();
  const storedProgress = currentLessonProgress(lesson, state.progress);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [exerciseAnswer, setExerciseAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [exerciseSubmitted, setExerciseSubmitted] = useState(false);
  const [studyNote, setStudyNote] = useState("");
  const [saved, setSaved] = useState(false);
  const score = lesson.quiz.reduce((total, question) => total + (answers[question.id] === question.answer ? 1 : 0), 0);
  const scorePercent = lesson.quiz.length ? Math.round((score / lesson.quiz.length) * 100) : 0;
  const exerciseCorrect = exerciseAnswer === lesson.exercise.answer;
  const lessonComplete = submitted && exerciseSubmitted && exerciseCorrect && scorePercent >= 67;
  const artifactHref = getArtifactHref(module.artifactType);
  const monitorMarket = searchParams.get("market");
  const monitorState = searchParams.get("state");
  const monitorTimeframe = searchParams.get("timeframe");
  const monitorFlipLevel = searchParams.get("flipLevel");
  const monitorCapturedAt = searchParams.get("capturedAt");
  const journalHref = monitorMarket
    ? `/app/journal?market=${encodeURIComponent(monitorMarket)}&state=${encodeURIComponent(monitorState ?? "descriptive")}&timeframe=${encodeURIComponent(monitorTimeframe ?? "selected")}&flipLevel=${encodeURIComponent(monitorFlipLevel ?? "not-supplied")}&capturedAt=${encodeURIComponent(monitorCapturedAt ?? "not-supplied")}`
    : "/app/journal";

  function markProgress(status: "in_progress" | "completed", quizScore?: number, countAttempt = true) {
    updateState((current) => ({
      ...current,
      progress: {
        ...current.progress,
        [lesson.id]: {
          lessonId: lesson.id,
          contentVersion: lesson.contentVersion,
          status,
          quizScore,
          attempts: (currentLessonProgress(lesson, current.progress)?.attempts ?? 0) + (countAttempt ? 1 : 0),
          completedAt: status === "completed" ? new Date().toISOString() : current.progress[lesson.id]?.completedAt,
        },
      },
    }));
  }

  function submitQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const completeAfterSubmit = exerciseSubmitted && exerciseCorrect && scorePercent >= 67;
    markProgress(completeAfterSubmit ? "completed" : "in_progress", scorePercent);
  }

  function saveStudyNote() {
    if (!studyNote.trim()) return;
    updateState((current) => ({ ...current, artifacts: [{ id: `note-${Date.now()}`, type: "study-note", title: `${lesson.title} study note`, body: studyNote.trim(), createdAt: new Date().toISOString() }, ...current.artifacts] }));
    setStudyNote("");
    setSaved(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300"><Link href="/app/learn" className="hover:text-cyan-100">Learn</Link><ChevronRight className="size-3" aria-hidden="true" /><Link href={`/app/learn/${module.slug}`} className="hover:text-cyan-100">Module {moduleDisplayNumber(module)}</Link><ChevronRight className="size-3" aria-hidden="true" /><span>{lesson.title}</span></div>
      <section className="workspace-hero section-shell relative overflow-hidden rounded-[1.25rem] p-6 sm:p-8"><div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.15em] text-cyan-100/75"><span className="font-mono">Module {moduleDisplayNumber(module)}</span><span className="text-zinc-400">/</span><span className="inline-flex items-center gap-2"><Clock3 className="size-3.5" aria-hidden="true" />{lesson.estimatedMinutes} min</span><span className="text-zinc-400">/</span><span>Content v{lesson.contentVersion}</span></div><h1 className="type-display mt-6 max-w-4xl text-4xl text-white sm:text-6xl">{lesson.title}</h1><p className="mt-5 max-w-3xl text-sm leading-6 text-zinc-300/80"><span className="mr-2 font-medium text-cyan-100">Objective</span>{lesson.objective}</p></section>
      <SafeBoundary />
      {monitorMarket ? <section className="rounded-[1.05rem] border border-cyan-200/15 bg-cyan-200/[0.035] p-5 sm:p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-xs uppercase tracking-[0.14em] text-cyan-100/70">Market monitor context attached</p><h2 className="mt-2 text-xl text-white">{monitorMarket}</h2><p className="mt-2 text-sm leading-6 text-zinc-400">The Market Monitor recorded a <span className="text-cyan-100">{monitorState ?? "descriptive"}</span> state on the <span className="font-mono text-zinc-300">{monitorTimeframe ?? "selected"}</span> timeframe. Treat this as a provider snapshot to annotate, not as a trade instruction.</p></div><div className="grid grid-cols-2 gap-3 text-xs lg:min-w-56"><div className="rounded-[0.75rem] bg-black/20 p-3"><p className="text-zinc-300">Flip level</p><p className="mt-2 font-mono text-zinc-200">{monitorFlipLevel ?? "Not supplied"}</p></div><div className="rounded-[0.75rem] bg-black/20 p-3"><p className="text-zinc-300">Captured</p><p className="mt-2 font-mono text-zinc-200">{monitorCapturedAt ? new Date(monitorCapturedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "Not supplied"}</p></div></div></div><Link href={journalHref} className="mt-4 inline-flex items-center gap-2 text-xs text-cyan-100 hover:text-white">Save as an annotated observation<ArrowRight className="size-3.5" aria-hidden="true" /></Link></section> : null}

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <article className="space-y-4">
          {lesson.sections.map((section) => <section key={section.heading} className="glass-surface rounded-[1.05rem] p-5 sm:p-6"><div className="flex items-center justify-between gap-4"><h2 className="type-card-title text-xl text-white">{section.heading}</h2><span className={`rounded-full border px-2 py-1 text-xs uppercase tracking-[0.08em] ${section.evidenceType === "fact" ? "border-cyan-200/20 text-cyan-50/90" : section.evidenceType === "rule" ? "border-amber-200/20 text-amber-50/90" : "border-white/15 text-zinc-300"}`}>{section.evidenceType}</span></div><p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-300">{section.body}</p>{section.sourceLabels?.length ? <p className="mt-4 border-t border-white/[0.08] pt-3 text-xs leading-5 text-zinc-300">Direct support: {section.sourceLabels.join(" · ")}</p> : null}</section>)}
          <section className="rounded-[1.05rem] border border-amber-200/15 bg-amber-200/[0.035] p-5 sm:p-6"><p className="text-xs uppercase tracking-[0.14em] text-amber-100/70">Worked example</p><p className="mt-4 text-sm leading-7 text-amber-50/80">{lesson.workedExample}</p></section>
        </article>
        <aside className="space-y-4">
          <div className="glass-surface rounded-[1.05rem] p-5"><p className="text-xs uppercase tracking-[0.14em] text-zinc-300">Common mistakes</p><ul className="mt-4 space-y-3">{lesson.commonMistakes.map((mistake) => <li key={mistake} className="flex items-start gap-2 text-sm leading-6 text-zinc-400"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-rose-200/70" />{mistake}</li>)}</ul></div>
          <div className="glass-surface rounded-[1.05rem] p-5"><p className="text-xs uppercase tracking-[0.14em] text-zinc-300">Next action</p><p className="mt-4 text-sm leading-6 text-zinc-300">{lesson.nextAction}</p><Link href={artifactHref} className="mt-5 inline-flex items-center gap-2 text-xs text-cyan-100 hover:text-white">Open {module.artifactLabel}<ArrowRight className="size-3.5" /></Link></div>
        </aside>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="glass-surface rounded-[1.05rem] p-5 sm:p-6"><div className="flex items-center gap-3"><Sparkles className="size-4 text-cyan-100" aria-hidden="true" /><h2 className="type-card-title text-xl text-white">Interactive exercise</h2></div><p className="mt-4 text-sm leading-6 text-zinc-400">{lesson.exercise.prompt}</p><div className="mt-4 space-y-2">{lesson.exercise.options.map((option) => <button key={option} type="button" aria-pressed={exerciseAnswer === option} onClick={() => { setExerciseAnswer(option); setExerciseSubmitted(false); }} className={`flex w-full items-start gap-3 rounded-[0.8rem] border p-3 text-left text-sm transition ${exerciseAnswer === option ? "border-cyan-200/30 bg-cyan-200/[0.08] text-cyan-50" : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:bg-white/[0.05]"}`}><span className={`mt-0.5 grid size-4 place-items-center rounded-full border text-[0.6rem] ${exerciseAnswer === option ? "border-cyan-100 bg-cyan-100 text-[#071012]" : "border-white/20 text-transparent"}`}><Check className="size-3" /></span>{option}</button>)}</div><Button type="button" variant="outline" className="mt-4" disabled={!exerciseAnswer || !hydrated} onClick={() => { setExerciseSubmitted(true); const completeAfterExercise = submitted && scorePercent >= 67 && exerciseCorrect; markProgress(completeAfterExercise ? "completed" : "in_progress", submitted ? scorePercent : undefined, false); }}>{exerciseSubmitted ? "Exercise checked" : "Check exercise"}</Button>{exerciseSubmitted ? <p className={`mt-3 rounded-[0.75rem] p-3 text-xs leading-5 ${exerciseCorrect ? "bg-emerald-200/[0.05] text-emerald-50/80" : "bg-amber-200/[0.05] text-amber-50/85"}`}>{exerciseCorrect ? "Correct. " : "Not quite. "}{lesson.exercise.explanation}</p> : null}</div>
        <form onSubmit={submitQuiz} className="glass-surface rounded-[1.05rem] p-5 sm:p-6"><div className="flex items-center gap-3"><BookOpenCheck className="size-4 text-cyan-100" aria-hidden="true" /><h2 className="type-card-title text-xl text-white">Objective quiz</h2></div><div className="mt-5 space-y-6">{lesson.quiz.map((question, index) => <fieldset key={question.id}><legend className="text-sm leading-6 text-zinc-300"><span className="mr-2 font-mono text-xs text-zinc-300">{index + 1}</span>{question.prompt}</legend><div className="mt-3 space-y-2">{question.options.map((option) => <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-[0.75rem] border p-3 text-sm transition ${answers[question.id] === option ? "border-cyan-200/25 bg-cyan-200/[0.06] text-cyan-50" : "border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:bg-white/[0.05]"}`}><input type="radio" name={question.id} value={option} checked={answers[question.id] === option} onChange={() => { setAnswers((current) => ({ ...current, [question.id]: option })); setSubmitted(false); }} className="mt-1 accent-cyan-200" />{option}</label>)}</div>{submitted ? <p className="mt-3 text-xs leading-5 text-zinc-300">{answers[question.id] === question.answer ? "Correct. " : "Review. "}{question.explanation}</p> : null}</fieldset>)}</div><div className="mt-6 flex flex-wrap items-center gap-3"><Button type="submit" disabled={!hydrated || Object.keys(answers).length !== lesson.quiz.length}>Check quiz</Button>{submitted ? <span className={`text-xs ${lessonComplete ? "text-emerald-100" : "text-amber-100"}`}>{score}/{lesson.quiz.length} · {scorePercent}%{lessonComplete ? " · lesson complete" : scorePercent < 67 ? " · reach 67% to finish" : !exerciseSubmitted ? " · check the exercise to finish" : " · answer the exercise correctly to finish"}</span> : null}</div>{storedProgress?.attempts ? <p className="mt-4 text-[0.68rem] text-zinc-300">Quiz attempts recorded: {storedProgress.attempts} · Retries remain reviewable.</p> : null}</form>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_0.85fr]">
        <div className="glass-surface rounded-[1.05rem] p-5 sm:p-6"><div className="flex items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-[0.14em] text-zinc-300">Save a practical note</p><p className="mt-2 text-sm text-zinc-300">What will you look for differently in the market monitor or your next review?</p></div><Target className="size-4 text-amber-100/70" aria-hidden="true" /></div><textarea value={studyNote} onChange={(event) => setStudyNote(event.target.value)} rows={4} maxLength={800} placeholder="Write one observation, assumption, or process rule..." className="mt-4 w-full resize-y rounded-[0.8rem] border border-white/10 bg-black/20 p-3 text-sm leading-6 text-white outline-none placeholder:text-zinc-400 focus:border-cyan-200/30" /><div className="mt-3 flex items-center justify-between gap-3"><span className="text-[0.68rem] text-zinc-300">{studyNote.length}/800</span><Button type="button" variant="outline" onClick={saveStudyNote} disabled={!hydrated || !studyNote.trim()}>Save note</Button></div>{saved ? <p className="mt-3 text-xs text-emerald-100/80">Study note saved to your local artifact record.</p> : null}</div>
        <div className="glass-surface rounded-[1.05rem] p-5 sm:p-6"><p className="text-xs uppercase tracking-[0.12em] text-zinc-300">Further reading & review</p><div className="mt-4 space-y-3">{lesson.sources.map((source) => <a key={source.href} href={source.href} target="_blank" rel="noreferrer" className="flex items-start gap-2 text-sm leading-5 text-cyan-100/85 hover:text-white"><ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /><span>{source.label}{source.scope ? <span className="mt-1 block text-xs text-zinc-300">{source.scope}</span> : null}</span></a>)}</div><p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-5 text-zinc-300">Content reviewed {lesson.lastReviewedAt}. These references provide background reading; authored practice rules and examples are labeled separately and are not attributed to a source unless a section says “Direct support.” Confirm current rules and data before relying on them.</p></div>
      </section>
      <LessonNavigation module={module} lesson={lesson} />
    </div>
  );
}

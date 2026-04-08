import { useState } from "react";
import { usePersist } from "./hooks/usePersist";
import { Btn, Toast } from "./components/ui";
import Dashboard from "./components/Dashboard";
import PlanPage from "./components/PlanPage";
import VocabPage from "./components/VocabPage";
import ReadingPage from "./components/ReadingPage";
import ListeningPage from "./components/ListeningPage";
import WritingPage from "./components/WritingPage";
import SpeakingPage from "./components/SpeakingPage";
import WrongBook from "./components/WrongBook";
import NotesPage from "./components/NotesPage";
import Achievements from "./components/Achievements";

const EXAM_DATES = {
  "CET-4": "2026-06-13",
  "CET-6": "2026-06-13",
  IELTS: "2026-12-31",
  TOEFL: "2026-12-31",
  GRE: "2026-12-31",
};

const NAV = [
  { key: "dashboard", label: "首页", icon: "🏠" },
  { key: "plan", label: "计划", icon: "🎯" },
  { key: "vocab", label: "词汇", icon: "📝" },
  { key: "listening", label: "听力", icon: "🎧" },
  { key: "reading", label: "阅读", icon: "📖" },
  { key: "writing", label: "写作", icon: "✍️" },
  { key: "speaking", label: "口语", icon: "🗣️" },
  { key: "wrong", label: "错题本", icon: "❌" },
  { key: "notes", label: "笔记", icon: "📒" },
  { key: "achievements", label: "成就", icon: "🏆" },
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function formatDate(input) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return input;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [darkMode, setDarkMode] = usePersist("el_dark_mode", false);
  const [selectedExam, setSelectedExam] = usePersist("el_exam", "CET-6");
  const [dailyTarget, setDailyTarget] = usePersist("el_daily_target", 90);
  const [studyMinutes, setStudyMinutes] = usePersist("el_study_minutes", 0);
  const [masteredIds, setMasteredIds] = usePersist("el_mastered_ids", []);
  const [wrongBook, setWrongBook] = usePersist("el_wrong_book", []);
  const [readingScores, setReadingScores] = usePersist("el_reading_scores", {});
  const [listeningScores, setListeningScores] = usePersist("el_listening_scores", {});
  const [writingScores, setWritingScores] = usePersist("el_writing_scores", []);
  const [speakingCount, setSpeakingCount] = usePersist("el_speaking_count", 0);
  const [checkIn, setCheckIn] = usePersist("el_checkin", { streak: 0, lastDate: "" });
  const [notes, setNotes] = usePersist("el_notes", [
    { id: 1, title: "写作结构", content: "Opening → Reason 1 → Reason 2 → Example → Conclusion", date: "2026-04-07" },
  ]);
  const [dailyLog, setDailyLog] = usePersist("el_daily_log", {});
  const [toast, setToast] = useState(null);

  const examDate = EXAM_DATES[selectedExam] || "2026-12-31";
  const daysLeft = Math.max(0, Math.ceil((new Date(examDate) - new Date()) / 86400000));

  function notify(msg, type = "success") {
    setToast({ msg, type });
    window.setTimeout(() => setToast(null), 2200);
  }

  function addStudyMinutes(delta) {
    setStudyMinutes(studyMinutes + delta);
    const today = todayStr();
    setDailyLog((prev) => ({
      ...prev,
      [today]: {
        minutes: (prev[today]?.minutes || 0) + delta,
        words: prev[today]?.words || 0,
      },
    }));
  }

  function addWrong(entry) {
    const duplicated = wrongBook.some((x) => x.type === entry.type && x.q === entry.q && x.yourAns === entry.yourAns);
    if (duplicated) return;
    setWrongBook([
      {
        ...entry,
        id: `${entry.type}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        date: formatDate(new Date().toISOString()),
      },
      ...wrongBook,
    ]);
  }

  function doCheckIn() {
    const today = todayStr();
    if (checkIn.lastDate === today) {
      notify("今天已经打卡过了", "error");
      return;
    }
    const nextStreak = checkIn.lastDate === yesterdayStr() ? checkIn.streak + 1 : 1;
    setCheckIn({ streak: nextStreak, lastDate: today });
    addStudyMinutes(5);
    notify("打卡成功！");
  }

  const scoreList = [...Object.values(readingScores), ...Object.values(listeningScores)];
  const avgAccuracy = scoreList.length ? Math.round(scoreList.reduce((a, b) => a + b, 0) / scoreList.length) : 0;
  const stats = {
    studyHours: (studyMinutes / 60).toFixed(1),
    masteredWords: masteredIds.length,
    wrongCount: wrongBook.length,
    accuracy: avgAccuracy,
    readingCount: Object.keys(readingScores).length,
    listeningCount: Object.keys(listeningScores).length,
    writingCount: writingScores.length,
    speakingCount,
  };

  const currentNav = NAV.find((x) => x.key === page);

  const pageContent = {
    dashboard: <Dashboard stats={stats} examDate={formatDate(examDate)} selectedExam={selectedExam} daysLeft={daysLeft} dailyLog={dailyLog} readingScores={readingScores} listeningScores={listeningScores} />,
    plan: <PlanPage selectedExam={selectedExam} setSelectedExam={setSelectedExam} dailyTarget={dailyTarget} setDailyTarget={setDailyTarget} />,
    vocab: <VocabPage masteredIds={masteredIds} setMasteredIds={(ids) => { setMasteredIds(ids); const today = todayStr(); setDailyLog((prev) => ({ ...prev, [today]: { minutes: prev[today]?.minutes || 0, words: (prev[today]?.words || 0) + 1 } })); }} addWrong={addWrong} addStudyMinutes={addStudyMinutes} notify={notify} />,
    reading: <ReadingPage readingScores={readingScores} setReadingScores={setReadingScores} addWrong={addWrong} addStudyMinutes={addStudyMinutes} />,
    listening: <ListeningPage listeningScores={listeningScores} setListeningScores={setListeningScores} addWrong={addWrong} addStudyMinutes={addStudyMinutes} />,
    writing: <WritingPage writingScores={writingScores} setWritingScores={setWritingScores} addStudyMinutes={addStudyMinutes} />,
    speaking: <SpeakingPage speakingCount={speakingCount} setSpeakingCount={setSpeakingCount} addStudyMinutes={addStudyMinutes} />,
    wrong: <WrongBook wrongBook={wrongBook} setWrongBook={setWrongBook} />,
    notes: <NotesPage notes={notes} setNotes={setNotes} />,
    achievements: <Achievements stats={stats} checkIn={checkIn} doCheckIn={doCheckIn} />,
  };

  return (
    <div className="app-layout" data-theme={darkMode ? "dark" : "light"}>
      <Toast toast={toast} />

      <aside className="sidebar">
        <div className="sidebar-logo">英语通</div>
        <div className="sidebar-nav">
          {NAV.map((n) => (
            <button
              key={n.key}
              className={`nav-btn ${page === n.key ? "active" : ""}`}
              onClick={() => setPage(n.key)}
            >
              <span className="nav-icon">{n.icon}</span> {n.label}
            </button>
          ))}
        </div>
        <div className="sidebar-footer">
          <Btn onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀️ 浅色模式" : "🌙 深色模式"}
          </Btn>
        </div>
      </aside>

      <main className="main-content">
        <header className="main-header">
          <div className="main-header-title">{currentNav?.icon} {currentNav?.label}</div>
          <div className="main-header-sub">
            目标：{selectedExam} · 考试日：{formatDate(examDate)} · 倒计时：{daysLeft}天
          </div>
        </header>
        <div className="page-content">
          {pageContent[page]}
        </div>
      </main>
    </div>
  );
}

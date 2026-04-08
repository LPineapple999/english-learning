import { useMemo } from "react";
import { Panel, StatCard } from "./ui";
import { BarChart, DonutChart, LineChart } from "./Charts";
import vocabData from "../data/vocab.json";

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(5, 10));
  }
  return days;
}

export default function Dashboard({ stats, examDate, selectedExam, daysLeft, dailyLog, readingScores, listeningScores }) {
  const days = useMemo(() => getLast7Days(), []);

  const timeData = useMemo(() => {
    return days.map((d) => {
      const full = new Date().getFullYear() + "-" + d;
      const entry = dailyLog[full];
      return { label: d.slice(3), value: entry?.minutes || 0 };
    });
  }, [days, dailyLog]);

  const scoreEntries = useMemo(() => {
    const all = [
      ...Object.entries(readingScores).map(([k, v]) => ({ id: k, value: v })),
      ...Object.entries(listeningScores).map(([k, v]) => ({ id: k, value: v })),
    ];
    return all.slice(-7).map((e, i) => ({ label: `#${i + 1}`, value: e.value }));
  }, [readingScores, listeningScores]);

  return (
    <div className="grid animate-in">
      <Panel>
        <div className="text-bold" style={{ fontSize: 15 }}>
          {selectedExam} 考试日 {examDate}，倒计时 <span className="text-accent">{daysLeft}</span> 天
        </div>
      </Panel>

      <div className="grid grid-auto">
        <StatCard label="学习时长" value={stats.studyHours + "h"} />
        <StatCard label="掌握词汇" value={stats.masteredWords} />
        <StatCard label="平均正确率" value={stats.accuracy + "%"} />
        <StatCard label="错题数" value={stats.wrongCount} />
      </div>

      <div className="grid grid-2">
        <Panel>
          <div className="text-bold text-sm" style={{ marginBottom: 8 }}>最近7天学习时长（分钟）</div>
          <BarChart data={timeData} />
        </Panel>
        <Panel>
          <div className="text-bold text-sm" style={{ marginBottom: 8 }}>词汇掌握进度</div>
          <DonutChart value={stats.masteredWords} max={vocabData.length} label={`${stats.masteredWords} / ${vocabData.length}`} />
        </Panel>
      </div>

      {scoreEntries.length >= 2 && (
        <Panel>
          <div className="text-bold text-sm" style={{ marginBottom: 8 }}>正确率趋势</div>
          <LineChart data={scoreEntries} />
        </Panel>
      )}
    </div>
  );
}

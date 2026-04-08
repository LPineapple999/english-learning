import { useState } from "react";
import { Btn, Panel } from "./ui";
import readingData from "../data/reading.json";

export default function ReadingPage({ readingScores, setReadingScores, addWrong, addStudyMinutes }) {
  const [active, setActive] = useState(null);
  const [ans, setAns] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const a = readingData.find((x) => x.id === active);

  if (!a) {
    return (
      <div className="grid animate-in">
        {readingData.map((p) => (
          <Panel key={p.id}>
            <div className="flex-between">
              <div>
                <div className="text-bold">{p.title}</div>
                <div className="text-sm text-sec" style={{ marginTop: 3 }}>
                  主题 {p.topic} · 难度 {"⭐".repeat(p.difficulty)}
                  {readingScores[p.id] != null && <span className="badge badge-green" style={{ marginLeft: 8 }}>已完成 {readingScores[p.id]}%</span>}
                </div>
              </div>
              <Btn primary onClick={() => { setActive(p.id); setAns({}); setSubmitted(false); }}>开始</Btn>
            </div>
          </Panel>
        ))}
      </div>
    );
  }

  function handleSubmit() {
    let c = 0;
    a.questions.forEach((q) => {
      if (ans[q.id] === q.answer) {
        c += 1;
      } else {
        const corr = q.options.find((o) => o.startsWith(`${q.answer}.`)) || q.answer;
        addWrong({ type: "阅读", q: q.q, yourAns: ans[q.id] || "未作答", correctAns: corr, knowledge: a.topic });
      }
    });
    setReadingScores({ ...readingScores, [a.id]: Math.round((c / a.questions.length) * 100) });
    setSubmitted(true);
    addStudyMinutes(20);
  }

  return (
    <div className="grid animate-in">
      <Btn onClick={() => setActive(null)}>← 返回</Btn>
      <Panel>
        <div className="text-bold" style={{ marginBottom: 6 }}>{a.title}</div>
        <div style={{ fontSize: 13, lineHeight: 1.85 }}>{a.passage}</div>
      </Panel>
      <Panel>
        {a.questions.map((q, i) => (
          <div key={q.id} style={{ marginBottom: i < a.questions.length - 1 ? 14 : 0 }}>
            <div className="text-bold" style={{ marginBottom: 6 }}>{i + 1}. {q.q}</div>
            <div className="grid gap-6">
              {q.options.map((opt) => {
                const sel = ans[q.id] === opt[0];
                const ok = opt[0] === q.answer;
                const bad = submitted && sel && !ok;
                const good = submitted && ok;
                const cls = good ? "correct" : bad ? "wrong" : sel ? "selected" : "";
                return (
                  <button
                    key={opt}
                    className={`option-btn ${cls}`}
                    onClick={() => setAns({ ...ans, [q.id]: opt[0] })}
                    disabled={submitted}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && <div className="text-sm text-sec" style={{ marginTop: 4 }}>解析：{q.explanation}</div>}
          </div>
        ))}
        <div style={{ marginTop: 12 }}>
          {!submitted ? (
            <Btn primary onClick={handleSubmit}>提交答案</Btn>
          ) : (
            <div className="flex-center gap-8">
              <span className="badge badge-green">正确率 {readingScores[a.id]}%</span>
              <Btn onClick={() => setActive(null)}>返回列表</Btn>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}

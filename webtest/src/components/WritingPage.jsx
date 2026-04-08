import { useState } from "react";
import { Btn, Panel } from "./ui";
import writingData from "../data/writing.json";

export default function WritingPage({ writingScores, setWritingScores, addStudyMinutes }) {
  const [tab, setTab] = useState("write");
  const [topicId, setTopicId] = useState(writingData.topics[0]?.id || 1);
  const [text, setText] = useState("");
  const [issues, setIssues] = useState([]);
  const [upgrades, setUpgrades] = useState([]);
  const [score, setScore] = useState(null);

  const topic = writingData.topics.find((x) => x.id === topicId) || writingData.topics[0];

  function checkGrammar() {
    const found = [];
    writingData.grammarRules.forEach((r) => {
      const reg = new RegExp(r.pattern, r.flags || "gi");
      const m = text.match(reg);
      if (m) found.push({ ...r, count: m.length });
    });
    setIssues(found);
  }

  function checkVocab() {
    const low = text.toLowerCase();
    setUpgrades(writingData.vocabUpgrades.filter((u) => low.includes(u.basic.toLowerCase())));
  }

  function doScore() {
    const words = text.split(/\s+/).filter(Boolean).length;
    const sent = text.split(/[.!?]+/).filter((s) => s.trim()).length;
    const link = /(moreover|however|furthermore|therefore|in addition)/i.test(text);
    const adv = writingData.vocabUpgrades.some((u) => u.advanced.some((a) => text.toLowerCase().includes(a.toLowerCase())));
    const c = Math.min(15, Math.max(4, Math.round(words / 14)));
    const s = Math.min(15, Math.max(4, (sent >= 4 ? 8 : 4) + (link ? 4 : 0)));
    const l = Math.min(15, Math.max(4, (adv ? 9 : 6) - Math.min(4, issues.length)));
    const total = c + s + l;
    setScore({ content: c, structure: s, language: l, total });
    setWritingScores([...writingScores, { id: Date.now(), score: total }]);
    addStudyMinutes(16);
  }

  return (
    <div className="grid animate-in">
      <Panel>
        <div className="tab-bar">
          <Btn primary={tab === "write"} onClick={() => setTab("write")}>✍️ 写作区</Btn>
          <Btn primary={tab === "templates"} onClick={() => setTab("templates")}>📋 模板</Btn>
          <Btn primary={tab === "phrases"} onClick={() => setTab("phrases")}>💡 短语</Btn>
        </div>
      </Panel>

      {tab === "write" && (
        <>
          <Panel>
            <select
              value={topicId}
              onChange={(e) => {
                const id = Number(e.target.value);
                setTopicId(id);
                const next = writingData.topics.find((x) => x.id === id);
                if (next) setText(next.outline);
              }}
            >
              {writingData.topics.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
            </select>
            <div className="text-sm text-sec" style={{ marginTop: 6 }}>{topic.prompt}</div>
          </Panel>

          <Panel>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="输入英文作文..."
              style={{ minHeight: 200 }}
            />
            <div className="text-sm text-sec" style={{ marginTop: 4 }}>字数：{text.split(/\s+/).filter(Boolean).length}</div>
            <div className="flex gap-8 flex-wrap" style={{ marginTop: 8 }}>
              <Btn onClick={checkGrammar}>🔍 语法检查</Btn>
              <Btn onClick={checkVocab}>📈 词汇升级</Btn>
              <Btn primary onClick={doScore}>⭐ 评分</Btn>
            </div>
          </Panel>

          {issues.length > 0 && (
            <Panel>
              <div className="text-bold text-sm" style={{ marginBottom: 6 }}>语法问题</div>
              {issues.map((i) => (
                <div key={i.rule} className="text-sm" style={{ marginBottom: 4, padding: "4px 0", borderBottom: "1px solid var(--border)" }}>
                  <span className="text-red">{i.rule}</span>（{i.count}处）：{i.tip}
                </div>
              ))}
            </Panel>
          )}

          {upgrades.length > 0 && (
            <Panel>
              <div className="text-bold text-sm" style={{ marginBottom: 6 }}>词汇升级建议</div>
              {upgrades.map((u) => (
                <div key={u.basic} className="text-sm" style={{ marginBottom: 4 }}>
                  <span className="text-red">{u.basic}</span> → <span className="text-green">{u.advanced.join(" / ")}</span>
                </div>
              ))}
            </Panel>
          )}

          {score && (
            <Panel>
              <div className="text-bold" style={{ marginBottom: 8 }}>评分结果</div>
              <div className="grid grid-auto">
                <div className="stat-card"><div className="stat-label">内容</div><div className="stat-value">{score.content}</div></div>
                <div className="stat-card"><div className="stat-label">结构</div><div className="stat-value">{score.structure}</div></div>
                <div className="stat-card"><div className="stat-label">语言</div><div className="stat-value">{score.language}</div></div>
                <div className="stat-card"><div className="stat-label">总分</div><div className="stat-value text-accent">{score.total}</div></div>
              </div>
            </Panel>
          )}
        </>
      )}

      {tab === "templates" && writingData.templates.map((tpl) => (
        <Panel key={tpl.id}>
          <div className="text-bold">{tpl.title}</div>
          <div className="text-sm text-sec" style={{ marginTop: 4 }}>结构：{tpl.structure}</div>
          <pre style={{ marginTop: 6, background: "var(--card-alt)", padding: 10, borderRadius: 8, border: "1px solid var(--border)", whiteSpace: "pre-wrap", fontSize: 12 }}>
            {tpl.skeleton}
          </pre>
          <Btn style={{ marginTop: 6 }} onClick={() => { setText(tpl.skeleton); setTab("write"); }}>载入模板</Btn>
        </Panel>
      ))}

      {tab === "phrases" && writingData.highScorePhrases.map((p) => (
        <Panel key={p.phrase}>
          <div className="text-bold">{p.phrase}</div>
          <div className="text-sm text-sec" style={{ marginTop: 4 }}>{p.cn}</div>
        </Panel>
      ))}
    </div>
  );
}

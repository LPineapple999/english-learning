import { useMemo, useState } from "react";
import { Btn, Panel, Pagination, ProgressBar, speak } from "./ui";
import vocabData from "../data/vocab.json";

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const PAGE_SIZE = 50;

export default function VocabPage({ masteredIds, setMasteredIds, addWrong, addStudyMinutes, notify }) {
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);

  // Quiz state
  const [quizMode, setQuizMode] = useState(null); // null | "choice" | "spelling" | "fill" | "reverse"
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);

  // Spelling mode
  const [spellInput, setSpellInput] = useState("");

  const filtered = useMemo(() => {
    if (tab === "mastered") return vocabData.filter((w) => masteredIds.includes(w.id));
    if (tab === "core") return vocabData.filter((w) => w.category === "core");
    if (tab === "high-freq") return vocabData.filter((w) => w.category === "high-freq");
    if (tab === "error-prone") return vocabData.filter((w) => w.category === "error-prone");
    return vocabData;
  }, [tab, masteredIds]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  // Quiz words
  const quizWords = useMemo(() => shuffle(vocabData).slice(0, 10), [quizSeed]);
  const quizWord = quizWords[quizIndex];

  const choiceOptions = useMemo(() => {
    if (!quizWord) return [];
    const wrong = shuffle(vocabData.filter((x) => x.id !== quizWord.id)).slice(0, 3).map((x) => x.meaning);
    return shuffle([quizWord.meaning, ...wrong]);
  }, [quizWord]);

  const reverseOptions = useMemo(() => {
    if (!quizWord) return [];
    const wrong = shuffle(vocabData.filter((x) => x.id !== quizWord.id)).slice(0, 3).map((x) => x.word);
    return shuffle([quizWord.word, ...wrong]);
  }, [quizWord]);

  // Fill-in-the-blank: use example sentence
  const fillSentence = useMemo(() => {
    if (!quizWord || !quizWord.example) return null;
    const regex = new RegExp(`\\b${quizWord.word}\\b`, "gi");
    if (!regex.test(quizWord.example)) return null;
    return quizWord.example.replace(regex, "______");
  }, [quizWord]);

  function startQuiz(mode) {
    setQuizMode(mode);
    setQuizSeed(Date.now());
    setQuizIndex(0);
    setQuizScore(0);
    setAnswered(false);
    setSelected("");
    setSpellInput("");
  }

  function nextQuestion() {
    if (quizIndex >= 9) {
      setQuizMode(null);
      addStudyMinutes(10);
      notify(`测验完成！得分 ${quizScore + (answered && selected === "correct" ? 1 : 0)}/10`);
    } else {
      setQuizIndex((i) => i + 1);
      setAnswered(false);
      setSelected("");
      setSpellInput("");
    }
  }

  function handleChoiceAnswer(opt) {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    const ok = opt === quizWord.meaning;
    if (ok) {
      setQuizScore((s) => s + 1);
      if (!masteredIds.includes(quizWord.id)) setMasteredIds([...masteredIds, quizWord.id]);
    } else {
      addWrong({ type: "词汇", q: `${quizWord.word} 的含义是？`, yourAns: opt, correctAns: quizWord.meaning, knowledge: quizWord.category });
    }
  }

  function handleReverseAnswer(opt) {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    const ok = opt === quizWord.word;
    if (ok) {
      setQuizScore((s) => s + 1);
      if (!masteredIds.includes(quizWord.id)) setMasteredIds([...masteredIds, quizWord.id]);
    } else {
      addWrong({ type: "词汇", q: `"${quizWord.meaning}" 对应的单词是？`, yourAns: opt, correctAns: quizWord.word, knowledge: quizWord.category });
    }
  }

  function handleSpellingSubmit() {
    setAnswered(true);
    const ok = spellInput.trim().toLowerCase() === quizWord.word.toLowerCase();
    if (ok) {
      setQuizScore((s) => s + 1);
      setSelected("correct");
      if (!masteredIds.includes(quizWord.id)) setMasteredIds([...masteredIds, quizWord.id]);
    } else {
      setSelected("wrong");
      addWrong({ type: "拼写", q: `拼写 "${quizWord.meaning}"`, yourAns: spellInput, correctAns: quizWord.word, knowledge: quizWord.category });
    }
  }

  function handleFillSubmit() {
    setAnswered(true);
    const ok = spellInput.trim().toLowerCase() === quizWord.word.toLowerCase();
    if (ok) {
      setQuizScore((s) => s + 1);
      setSelected("correct");
      if (!masteredIds.includes(quizWord.id)) setMasteredIds([...masteredIds, quizWord.id]);
    } else {
      setSelected("wrong");
      addWrong({ type: "填空", q: fillSentence || quizWord.example, yourAns: spellInput, correctAns: quizWord.word, knowledge: quizWord.category });
    }
  }

  function renderQuiz() {
    if (!quizWord) return null;

    return (
      <Panel>
        <div className="flex-between" style={{ marginBottom: 10 }}>
          <span className="text-sm text-sec">第 {quizIndex + 1}/10 题</span>
          <span className="badge badge-accent">得分 {quizScore}</span>
        </div>
        <ProgressBar value={quizIndex + 1} max={10} />

        {quizMode === "choice" && (
          <div style={{ marginTop: 14 }}>
            <div className="flex-center gap-8" style={{ marginBottom: 6 }}>
              <span className="text-xl">{quizWord.word}</span>
              <button className="speak-btn" onClick={() => speak(quizWord.word)} title="发音">🔊</button>
            </div>
            <div className="text-accent text-sm" style={{ marginBottom: 10 }}>{quizWord.phonetic}</div>
            <div className="grid gap-6">
              {choiceOptions.map((o) => {
                const ok = o === quizWord.meaning;
                const bad = answered && o === selected && !ok;
                const cls = answered ? (ok ? "correct" : bad ? "wrong" : "") : (o === selected ? "selected" : "");
                return <button key={o} className={`option-btn ${cls}`} onClick={() => handleChoiceAnswer(o)} disabled={answered}>{o}</button>;
              })}
            </div>
          </div>
        )}

        {quizMode === "reverse" && (
          <div style={{ marginTop: 14 }}>
            <div className="text-xl" style={{ marginBottom: 10 }}>{quizWord.meaning}</div>
            <div className="text-sm text-sec" style={{ marginBottom: 10 }}>选择对应的英文单词</div>
            <div className="grid gap-6">
              {reverseOptions.map((o) => {
                const ok = o === quizWord.word;
                const bad = answered && o === selected && !ok;
                const cls = answered ? (ok ? "correct" : bad ? "wrong" : "") : (o === selected ? "selected" : "");
                return <button key={o} className={`option-btn ${cls}`} onClick={() => handleReverseAnswer(o)} disabled={answered}>{o}</button>;
              })}
            </div>
          </div>
        )}

        {quizMode === "spelling" && (
          <div style={{ marginTop: 14 }}>
            <div className="text-xl" style={{ marginBottom: 4 }}>{quizWord.meaning}</div>
            <div className="text-sm text-accent" style={{ marginBottom: 10 }}>{quizWord.phonetic} · {quizWord.pos}</div>
            <div className="flex gap-8">
              <input
                type="text"
                value={spellInput}
                onChange={(e) => setSpellInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !answered && handleSpellingSubmit()}
                placeholder="输入英文单词..."
                disabled={answered}
                autoFocus
              />
              {!answered && <Btn primary onClick={handleSpellingSubmit}>提交</Btn>}
            </div>
            {answered && (
              <div style={{ marginTop: 8 }}>
                {selected === "correct"
                  ? <span className="badge badge-green">正确！</span>
                  : <><span className="badge badge-red">错误</span><span className="text-sm" style={{ marginLeft: 8 }}>正确答案：<strong>{quizWord.word}</strong></span></>
                }
              </div>
            )}
          </div>
        )}

        {quizMode === "fill" && (
          <div style={{ marginTop: 14 }}>
            <div className="text-sm text-sec" style={{ marginBottom: 4 }}>根据句意填入正确的单词</div>
            <div style={{ fontSize: 15, lineHeight: 1.8, marginBottom: 10, padding: "8px 12px", background: "var(--card-alt)", borderRadius: 8 }}>
              {fillSentence || quizWord.example}
            </div>
            <div className="text-sm text-sec" style={{ marginBottom: 6 }}>提示：{quizWord.meaning} ({quizWord.phonetic})</div>
            <div className="flex gap-8">
              <input
                type="text"
                value={spellInput}
                onChange={(e) => setSpellInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !answered && handleFillSubmit()}
                placeholder="填入单词..."
                disabled={answered}
                autoFocus
              />
              {!answered && <Btn primary onClick={handleFillSubmit}>提交</Btn>}
            </div>
            {answered && (
              <div style={{ marginTop: 8 }}>
                {selected === "correct"
                  ? <span className="badge badge-green">正确！</span>
                  : <><span className="badge badge-red">错误</span><span className="text-sm" style={{ marginLeft: 8 }}>正确答案：<strong>{quizWord.word}</strong></span></>
                }
              </div>
            )}
          </div>
        )}

        {answered && (
          <div style={{ marginTop: 10 }}>
            <Btn primary onClick={nextQuestion}>{quizIndex >= 9 ? "完成" : "下一题"}</Btn>
          </div>
        )}
      </Panel>
    );
  }

  return (
    <div className="grid animate-in">
      <Panel>
        <div className="tab-bar">
          {[
            ["all", `全部(${vocabData.length})`],
            ["core", "核心"],
            ["high-freq", "高频"],
            ["error-prone", "易错"],
            ["mastered", `已掌握(${masteredIds.length})`],
          ].map(([k, l]) => (
            <Btn key={k} primary={tab === k} onClick={() => { setTab(k); setPage(1); }}>{l}</Btn>
          ))}
        </div>
        <div className="tab-bar" style={{ marginTop: 8 }}>
          <Btn primary={quizMode === "choice"} onClick={() => startQuiz("choice")}>📝 选择题</Btn>
          <Btn primary={quizMode === "spelling"} onClick={() => startQuiz("spelling")}>⌨️ 拼写</Btn>
          <Btn primary={quizMode === "fill"} onClick={() => startQuiz("fill")}>📄 填空</Btn>
          <Btn primary={quizMode === "reverse"} onClick={() => startQuiz("reverse")}>🔄 反向</Btn>
        </div>
      </Panel>

      {quizMode && renderQuiz()}

      {!quizMode && (
        <>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          {pageItems.map((w) => (
            <Panel key={w.id}>
              <div className="flex-between">
                <div>
                  <div className="flex-center gap-6">
                    <span className="text-bold">{w.word}</span>
                    <button className="speak-btn" onClick={() => speak(w.word)} title="发音">🔊</button>
                    <span className="badge badge-accent">{w.exam}</span>
                  </div>
                  <div className="text-sm text-accent" style={{ marginTop: 2 }}>{w.phonetic} · {w.pos}</div>
                  <div style={{ marginTop: 4 }}>{w.meaning}</div>
                  {w.example && <div className="text-sm text-sec" style={{ marginTop: 3, fontStyle: "italic" }}>{w.example}</div>}
                </div>
                <Btn
                  primary={!masteredIds.includes(w.id)}
                  disabled={masteredIds.includes(w.id)}
                  small
                  onClick={() => { if (!masteredIds.includes(w.id)) setMasteredIds([...masteredIds, w.id]); }}
                >
                  {masteredIds.includes(w.id) ? "✓ 已掌握" : "掌握"}
                </Btn>
              </div>
            </Panel>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

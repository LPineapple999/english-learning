import { useEffect, useState } from "react";
import { Btn, Panel, speak } from "./ui";
import speakingData from "../data/speaking.json";

export default function SpeakingPage({ speakingCount, setSpeakingCount, addStudyMinutes }) {
  const [active, setActive] = useState(null);
  const [running, setRunning] = useState(false);
  const [timer, setTimer] = useState(0);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => setTimer((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const item = speakingData.find((x) => x.id === active);

  return (
    <div className="grid animate-in">
      {speakingData.map((s) => (
        <Panel key={s.id}>
          <div className="flex-between">
            <div>
              <div className="flex-center gap-6">
                <span className="badge badge-accent">{s.type}</span>
                <button className="speak-btn" onClick={() => speak(s.prompt)} title="朗读题目">🔊</button>
              </div>
              <div style={{ marginTop: 6 }}>{s.prompt}</div>
            </div>
            <Btn primary={active === s.id} onClick={() => { setActive(s.id); setRunning(false); setTimer(0); setShowSample(false); }}>
              {active === s.id ? "已选择" : "选择"}
            </Btn>
          </div>
          {active === s.id && (
            <div style={{ marginTop: 8, padding: "8px 0", borderTop: "1px solid var(--border)" }}>
              <div className="text-sm text-sec">提示：{s.tips}</div>
            </div>
          )}
        </Panel>
      ))}

      {item && (
        <Panel>
          <div className="flex-center gap-10">
            <Btn
              primary
              danger={running}
              onClick={() => {
                if (running) {
                  setRunning(false);
                  setSpeakingCount(speakingCount + 1);
                  addStudyMinutes(8);
                } else {
                  setTimer(0);
                  setRunning(true);
                }
              }}
            >
              {running ? "⏹ 结束练习" : "▶ 开始练习"}
            </Btn>
            <span className="text-bold text-accent" style={{ fontSize: 20, fontVariantNumeric: "tabular-nums" }}>
              {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}
            </span>
          </div>

          <div style={{ marginTop: 10 }}>
            <Btn small onClick={() => setShowSample(!showSample)}>
              {showSample ? "隐藏示范" : "查看示范答案"}
            </Btn>
            {showSample && (
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 13, lineHeight: 1.8, padding: "8px 12px", background: "var(--card-alt)", borderRadius: 8 }}>
                  {item.sampleAnswer}
                </div>
                <Btn small style={{ marginTop: 6 }} onClick={() => speak(item.sampleAnswer, 0.9)}>🔊 朗读示范</Btn>
              </div>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

import { Btn, Panel } from "./ui";

const EXAMS = ["CET-4", "CET-6", "IELTS", "TOEFL", "GRE"];

export default function PlanPage({ selectedExam, setSelectedExam, dailyTarget, setDailyTarget }) {
  return (
    <div className="grid animate-in">
      <Panel>
        <div className="text-bold" style={{ marginBottom: 8 }}>选择考试类型</div>
        <div className="tab-bar">
          {EXAMS.map((e) => (
            <Btn key={e} primary={selectedExam === e} onClick={() => setSelectedExam(e)}>{e}</Btn>
          ))}
        </div>
      </Panel>
      <Panel>
        <div className="text-bold">每日目标：<span className="text-accent">{dailyTarget}</span> 分钟</div>
        <input
          type="range"
          min={30}
          max={180}
          step={15}
          value={dailyTarget}
          onChange={(e) => setDailyTarget(Number(e.target.value))}
          style={{ marginTop: 8 }}
        />
        <div className="flex-between text-sm text-sec" style={{ marginTop: 4 }}>
          <span>30分钟</span>
          <span>180分钟</span>
        </div>
      </Panel>
    </div>
  );
}

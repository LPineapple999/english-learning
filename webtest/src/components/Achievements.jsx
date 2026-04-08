import { Btn, Panel } from "./ui";

export default function Achievements({ stats, checkIn, doCheckIn }) {
  const list = [
    { name: "词汇入门", done: stats.masteredWords >= 20, desc: "掌握20词", icon: "📚" },
    { name: "词汇达人", done: stats.masteredWords >= 100, desc: "掌握100词", icon: "🎓" },
    { name: "阅读进阶", done: stats.readingCount >= 2, desc: "完成2篇阅读", icon: "📖" },
    { name: "听力进阶", done: stats.listeningCount >= 2, desc: "完成2套听力", icon: "🎧" },
    { name: "写作启动", done: stats.writingCount >= 1, desc: "完成1次写作评分", icon: "✍️" },
    { name: "口语坚持", done: stats.speakingCount >= 3, desc: "完成3次口语", icon: "🗣️" },
    { name: "连续打卡7天", done: checkIn.streak >= 7, desc: "连续7天", icon: "🔥" },
    { name: "学习10小时", done: parseFloat(stats.studyHours) >= 10, desc: "累计学习10小时", icon: "⏰" },
  ];

  const unlocked = list.filter((a) => a.done).length;

  return (
    <div className="grid animate-in">
      <Panel>
        <div className="flex-between">
          <div>
            <div className="text-bold">连续打卡 <span className="text-accent">{checkIn.streak}</span> 天</div>
            <div className="text-sm text-sec" style={{ marginTop: 2 }}>已解锁 {unlocked}/{list.length} 个成就</div>
          </div>
          <Btn primary onClick={doCheckIn}>📅 今日打卡</Btn>
        </div>
      </Panel>

      <div className="grid grid-auto">
        {list.map((a) => (
          <Panel key={a.name}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28 }}>{a.icon}</div>
              <div className="text-bold" style={{ marginTop: 4 }}>{a.name}</div>
              <div className="text-xs text-sec" style={{ marginTop: 2 }}>{a.desc}</div>
              <div style={{ marginTop: 6 }}>
                {a.done
                  ? <span className="badge badge-green">已解锁</span>
                  : <span className="badge" style={{ background: "var(--card-alt)", color: "var(--text-sec)" }}>未解锁</span>
                }
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

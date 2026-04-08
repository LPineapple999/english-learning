import { Btn, Panel } from "./ui";

export default function WrongBook({ wrongBook, setWrongBook }) {
  return (
    <div className="grid animate-in">
      <Panel>
        <div className="flex-between">
          <div className="text-bold">错题本（{wrongBook.length}）</div>
          <Btn danger small onClick={() => setWrongBook([])} disabled={wrongBook.length === 0}>清空</Btn>
        </div>
      </Panel>

      {wrongBook.length === 0 ? (
        <Panel>
          <div className="text-sec" style={{ textAlign: "center", padding: 20 }}>暂无错题，继续加油！</div>
        </Panel>
      ) : (
        wrongBook.map((w) => (
          <Panel key={w.id}>
            <div className="flex-between">
              <span className="badge badge-accent">{w.type}</span>
              <span className="text-xs text-sec">{w.date}</span>
            </div>
            <div style={{ marginTop: 6 }}>{w.q}</div>
            <div className="text-sm text-red" style={{ marginTop: 4 }}>你的答案：{w.yourAns}</div>
            <div className="text-sm text-green" style={{ marginTop: 3 }}>正确答案：{w.correctAns}</div>
          </Panel>
        ))
      )}
    </div>
  );
}

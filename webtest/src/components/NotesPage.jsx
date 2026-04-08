import { useState } from "react";
import { Btn, Panel } from "./ui";

function formatDate(input) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return input;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function NotesPage({ notes, setNotes }) {
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  function createNote() {
    const n = { id: Date.now(), title: "新笔记", content: "", date: formatDate(new Date().toISOString()) };
    setNotes([n, ...notes]);
    setEditId(n.id);
    setTitle(n.title);
    setContent("");
  }

  function saveNote(id) {
    setNotes(notes.map((x) => x.id === id ? { ...x, title: title || x.title, content, date: formatDate(new Date().toISOString()) } : x));
    setEditId(null);
  }

  return (
    <div className="grid animate-in">
      <Panel>
        <div className="flex-between">
          <div className="text-bold">学习笔记（{notes.length}）</div>
          <Btn primary onClick={createNote}>+ 新建</Btn>
        </div>
      </Panel>

      {notes.map((n) => (
        <Panel key={n.id}>
          {editId === n.id ? (
            <>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="笔记标题" style={{ marginBottom: 8 }} />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="笔记内容..." style={{ minHeight: 120 }} />
              <div className="flex gap-8" style={{ marginTop: 8 }}>
                <Btn primary onClick={() => saveNote(n.id)}>保存</Btn>
                <Btn onClick={() => setEditId(null)}>取消</Btn>
              </div>
            </>
          ) : (
            <>
              <div className="flex-between">
                <div className="text-bold">{n.title}</div>
                <span className="text-xs text-sec">{n.date}</span>
              </div>
              <div className="text-sm text-sec" style={{ marginTop: 5, whiteSpace: "pre-wrap" }}>{n.content || "（空）"}</div>
              <div className="flex gap-8" style={{ marginTop: 8 }}>
                <Btn small onClick={() => { setEditId(n.id); setTitle(n.title); setContent(n.content); }}>编辑</Btn>
                <Btn small danger onClick={() => setNotes(notes.filter((x) => x.id !== n.id))}>删除</Btn>
              </div>
            </>
          )}
        </Panel>
      ))}
    </div>
  );
}

export function Btn({ children, onClick, primary, danger, disabled, small, className = "" }) {
  const cls = [
    "btn",
    primary && !danger && "btn-primary",
    danger && "btn-danger",
    small && "btn-sm",
    className,
  ].filter(Boolean).join(" ");
  return (
    <button className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Panel({ children, className = "" }) {
  return <div className={`panel ${className}`}>{children}</div>;
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
      {toast.msg}
    </div>
  );
}

export function StatCard({ label, value }) {
  return (
    <div className="panel stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

export function ProgressBar({ value, max = 100 }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn btn-sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>上一页</button>
      <span className="page-info">{page} / {totalPages}</span>
      <button className="btn btn-sm" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>下一页</button>
    </div>
  );
}

export function speak(text, rate = 1) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

"use client";

export default function TypingIndicator({ typers = [] }) {
  if (!typers || typers.length === 0) return null;

  const names = typers.map((t) => t.name || t.username || "Someone").join(", ");
  const text = typers.length > 1 ? `${names} are typing...` : `${names} is typing...`;

  return (
    <div
      title={text}
      className="flex items-center gap-2.5 px-4 py-2.5 my-1 max-w-fit rounded-full pc-msg-received text-slate-200 text-xs animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-slate-200 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-2 h-2 rounded-full bg-[#D9232E] animate-bounce [animation-delay:-0.15s]" />
        <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" />
      </div>
      <span className="font-medium text-slate-200">{text}</span>
    </div>
  );
}

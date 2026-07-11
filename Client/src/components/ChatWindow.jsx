function renderAnswerWithCitations(answer, onCiteClick) {
  const parts = answer.split(/(\[chunk:\d+\])/g);
  return parts.map((part, i) => {
    const match = part.match(/\[chunk:(\d+)\]/);
    if (!match) return <span key={i}>{part}</span>;
    const chunkRef = Number(match[1]);
    return (
      <button
        key={i}
        onClick={() => onCiteClick(chunkRef)}
        className="inline-block mx-0.5 px-1.5 py-0.5 bg-highlighter/30 hover:bg-highlighter/50 border border-highlighter/60 rounded-sm font-mono text-xs text-ink align-middle transition-colors"
      >
        {chunkRef}
      </button>
    );
  });
}

function GroundednessBadge({ groundedness }) {
  if (!groundedness) return null;
  const isHigh = groundedness.confidence === "high";
  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs font-sans px-2 py-1 rounded-sm border mt-3 ${isHigh ? "text-grounded border-grounded/40 bg-grounded/5" : "text-ungrounded border-ungrounded/40 bg-ungrounded/5"}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {isHigh ? "Grounded in sources" : "Low confidence"} —{" "}
      {groundedness.reason}
    </div>
  );
}

export default function ChatWindow({ messages, onCiteClick }) {
  return (
    <div className="flex flex-col gap-6">
      {messages.length === 0 && (
        <div className="font-display text-inkmute text-lg italic pt-8">
          Upload a PDF, then ask it a question. Every answer cites exactly where
          it came from.
        </div>
      )}
      {messages.map((msg, i) => (
        <div key={i} className="flex flex-col gap-2">
          {msg.role === "user" ? (
            <div className="self-end bg-ink text-paper font-sans text-sm px-4 py-2 rounded-sm max-w-[80%]">
              {msg.text}
            </div>
          ) : (
            <div className="bg-card border border-line rounded-sm px-4 py-3 max-w-[85%]">
              <p className="font-sans text-sm text-ink leading-relaxed">
                {renderAnswerWithCitations(msg.text, onCiteClick)}
              </p>
              <GroundednessBadge groundedness={msg.groundedness} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function SourcePanel({ sources, activeChunkRef }) {
  if (!sources || sources.length === 0) {
    return (
      <div className="text-sm text-inkmute font-sans px-1">
        Sources will appear here once you ask a question.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {sources.map((source) => {
        const isActive = source.chunkRef === activeChunkRef;
        return (
          <div
            key={source.chunkRef}
            id={`source-${source.chunkRef}`}
            className={`bg-card border rounded-sm p-4 transition-all duration-300 ${isActive ? "border-highlighter shadow-[0_0_0_2px_rgba(242,183,5,0.4)] -translate-y-0.5" : "border-line"}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs bg-ink text-paper px-1.5 py-0.5 rounded-sm">
                chunk:{source.chunkRef}
              </span>
              {source.pageNumber && (
                <span className="text-xs text-inkmute font-sans">
                  page {source.pageNumber}
                </span>
              )}
            </div>
            <p className="font-sans text-sm text-ink leading-relaxed line-clamp-4">
              {source.content}
            </p>
          </div>
        );
      })}
    </div>
  );
}

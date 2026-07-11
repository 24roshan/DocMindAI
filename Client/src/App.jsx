import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import SourcePanel from "./components/SourcePanel";
import UploadButton from "./components/UploadButton";
import { askQuestion } from "./api";
// build-cache-buster-v3

export default function App() {
  const [messages, setMessages] = useState([]);
  const [sources, setSources] = useState([]);
  const [activeChunkRef, setActiveChunkRef] = useState(null);
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);

  async function handleAsk(e) {
    e.preventDefault();
    if (!input.trim() || asking) return;
    const question = input.trim();
    setInput("");
    setAsking(true);
    setMessages((prev) => [...prev, { role: "user", text: question }]);

    try {
      const result = await askQuestion(question);
      setSources(result.sources);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: result.answer,
          groundedness: result.groundedness,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Something went wrong answering that. Try again.",
          groundedness: null,
        },
      ]);
    } finally {
      setAsking(false);
    }
  }

  function handleCiteClick(chunkRef) {
    setActiveChunkRef(chunkRef);
    document
      .getElementById(`source-${chunkRef}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="border-b border-line px-6 py-4 flex items-center justify-between">
        <h1 className="font-display text-xl">
          DocMind <span className="text-inkmute italic">AI</span>
        </h1>
        <UploadButton onUploaded={() => setMessages([])} />
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_360px] gap-0 max-w-6xl mx-auto w-full">
        <section className="flex flex-col px-6 py-6">
          <div className="flex-1 overflow-y-auto">
            <ChatWindow messages={messages} onCiteClick={handleCiteClick} />
          </div>
          <form onSubmit={handleAsk} className="mt-6 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about your document…"
              className="flex-1 border border-line bg-card rounded-sm px-3 py-2 text-sm font-sans outline-none focus:border-ink"
            />
            <button
              type="submit"
              disabled={asking}
              className="bg-ink text-paper font-sans text-sm px-4 py-2 rounded-sm disabled:opacity-50"
            >
              {asking ? "Thinking…" : "Ask"}
            </button>
          </form>
        </section>

        <aside className="border-l border-line px-5 py-6">
          <h2 className="font-mono text-xs uppercase tracking-wide text-inkmute mb-3">
            Sources
          </h2>
          <SourcePanel sources={sources} activeChunkRef={activeChunkRef} />
        </aside>
      </main>
    </div>
  );
}

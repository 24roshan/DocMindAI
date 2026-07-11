import { useRef, useState } from "react";
import { uploadDocument } from "../api";

export default function UploadButton({ onUploaded }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [filename, setFilename] = useState(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus("uploading");
    setFilename(file.name);
    try {
      const result = await uploadDocument(file);
      setStatus("done");
      onUploaded(result);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => inputRef.current?.click()}
        className="font-sans text-sm px-3 py-1.5 bg-ink text-paper rounded-sm hover:bg-ink/90 transition-colors"
      >
        Upload PDF
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="hidden"
      />
      {status === "uploading" && (
        <span className="text-xs text-inkmute font-sans">
          Processing {filename}…
        </span>
      )}
      {status === "done" && (
        <span className="text-xs text-grounded font-sans">
          {filename} indexed
        </span>
      )}
      {status === "error" && (
        <span className="text-xs text-ungrounded font-sans">
          Failed to process {filename}
        </span>
      )}
    </div>
  );
}

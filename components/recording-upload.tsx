"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, AudioLines, Check, Upload } from "lucide-react";

export function RecordingUpload({
  inputId,
  accept,
  fileName,
  prompt,
  details,
  disabled,
  onFile,
}: {
  inputId: string;
  accept: string;
  fileName?: string;
  prompt: string;
  details: string;
  disabled?: boolean;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <>
      <input
        ref={input}
        id={inputId}
        className="sr-only"
        type="file"
        accept={accept}
        aria-label={prompt}
        tabIndex={-1}
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file && !disabled) onFile(file);
        }}
      />
      <div
        className={`dropzone${dragging && !disabled ? " dragging" : ""}${fileName ? " has-file" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file && !disabled) onFile(file);
        }}
      >
        <div className="upload-art" aria-hidden="true">
          <span className="upload-art-back">
            <AudioLines size={24} />
          </span>
          <span className="upload-art-front">
            {fileName ? <Check size={27} /> : <Upload size={27} />}
          </span>
        </div>
        <strong>{fileName || prompt}</strong>
        <span className="dropzone-meta">{details}</span>
        <button
          type="button"
          className="choose-button"
          disabled={disabled}
          onClick={() => input.current?.click()}
        >
          {fileName ? "Choose another file" : "Choose a file"}
          <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

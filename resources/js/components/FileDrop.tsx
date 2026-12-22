import { useCallback, useRef, useState } from 'react';
import { formatBytes } from '../lib/hash';

interface Props {
    onFile: (file: File) => void;
    fileName?: string | null;
    fileSize?: number | null;
    hint?: string;
    disabled?: boolean;
}

export function FileDrop({ onFile, fileName, fileSize, hint, disabled }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const handleFiles = useCallback(
        (files: FileList | null) => {
            if (disabled) return;
            const file = files?.[0];
            if (file) onFile(file);
        },
        [onFile, disabled],
    );

    return (
        <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                handleFiles(event.dataTransfer.files);
            }}
            className={`group relative flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 ${
                dragging
                    ? 'border-brand-400 bg-brand-50'
                    : 'border-ink-300 bg-ink-50/60 hover:border-brand-300 hover:bg-brand-50/40'
            } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
        >
            <span className="grid size-14 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-ink-200 transition group-hover:scale-105">
                <svg viewBox="0 0 24 24" fill="none" className="size-7 text-brand-600" aria-hidden>
                    <path
                        d="M14 3v5h5M7 3h7l5 5v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M12 11v6m0 0-2.5-2.5M12 17l2.5-2.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>

            {fileName ? (
                <span className="flex flex-col items-center gap-1">
                    <span className="max-w-xs truncate text-sm font-medium text-ink-900">{fileName}</span>
                    {fileSize != null && <span className="text-xs text-ink-500">{formatBytes(fileSize)}</span>}
                </span>
            ) : (
                <span className="flex flex-col items-center gap-1">
                    <span className="text-sm font-medium text-ink-800">
                        <span className="text-brand-600">Choose a PDF</span> or drag it here
                    </span>
                    {hint && <span className="text-xs text-ink-500">{hint}</span>}
                </span>
            )}

            <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(event) => handleFiles(event.target.files)}
            />
        </button>
    );
}

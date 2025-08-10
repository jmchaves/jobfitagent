"use client";
import { useCallback } from "react";

type Props = {
  url: string;
  onUrlChange: (v: string) => void;
  resumeFileName: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  canSubmit: boolean;
  isLoading: boolean;
  error: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
};

export default function JobInputForm(props: Props) {
  const {
    url,
    onUrlChange,
    resumeFileName,
    fileInputRef,
    onFileChange,
    canSubmit,
    isLoading,
    error,
    onSubmit,
    onClear,
  } = props;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      onSubmit(e);
    },
    [onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-4 rounded-lg shadow">
      <div className="grid grid-cols-1 gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Job Posting URL</span>
          <input
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-md border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            disabled={isLoading}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Resume PDF</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={onFileChange}
            className="block w-full text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
            disabled={isLoading}
          />
          {resumeFileName && (
            <span className="text-xs text-gray-600">Loaded: {resumeFileName}</span>
          )}
        </label>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={!canSubmit || isLoading}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {isLoading ? "Running..." : "Run Agent"}
          </button>
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
            disabled={isLoading}
          >
            Clear
          </button>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}



"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import type { AgentOutput } from "./types/agent";
import JobInputForm from "./components/JobInputForm";
import CoverageCard from "./components/CoverageCard";
import ScoreCard from "./components/ScoreCard";
import DownloadPanel from "./components/DownloadPanel";

export default function Page() {
  const [url, setUrl] = useState("");
  const [resumeFileName, setResumeFileName] = useState<string>("");
  const [resumePdfBase64, setResumePdfBase64] = useState<string | null>(null);
  const [result, setResult] = useState<AgentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const canSubmit = useMemo(() => {
    return url.trim().length > 0 && !!resumePdfBase64;
  }, [url, resumePdfBase64]);

  const onFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeFileName(file.name);
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF resume (.pdf).");
      setResumePdfBase64(null);
      return;
    }
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);
      setResumePdfBase64(base64);
    } catch (err) {
      setError("Failed to read PDF file.");
      setResumePdfBase64(null);
    }
  }, []);

  const onSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url || undefined, resumePdfBase64: resumePdfBase64 || undefined }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload?.success === false) {
        const friendly = payload?.error || (typeof payload === "string" ? payload : null);
        throw new Error(friendly || `Request failed with ${res.status}`);
      }
      const data: AgentOutput = payload;
      setResult(data);
    } catch (err: any) {
      setError(err?.message || "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }, [url, resumePdfBase64]);

  // downloads handled inside DownloadPanel

  const onClear = useCallback(() => {
    setUrl("");
    setResumeFileName("");
    setResumePdfBase64(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">JobFit Agent</h1>
      <p className="text-sm text-gray-600">
        Upload your resume PDF and provide a job posting URL. This app extracts a concise profile from your
        resume, analyzes the job description, and generates a tailored cover letter and resume bullets, along
        with a keyword coverage score.
      </p>
      <JobInputForm
        url={url}
        onUrlChange={(v) => setUrl(v)}
        resumeFileName={resumeFileName}
        fileInputRef={fileInputRef}
        onFileChange={onFileChange}
        canSubmit={canSubmit}
        isLoading={isLoading}
        error={error}
        onSubmit={onSubmit}
        onClear={onClear}
      />

      {result && (
        <section className="space-y-4">
          <CoverageCard
            coverage={result.score.coverage}
            covered={result.score.covered}
            total={result.score.total}
          />

          {/* Score shown inline after Coverage */}
          <ScoreCard
            coverage={result.score.coverage}
            covered={result.score.covered}
            total={result.score.total}
          />

          <DownloadPanel coverLetter={result.coverLetter} bullets={result.bullets} />
        </section>
      )}
    </main>
  );
}



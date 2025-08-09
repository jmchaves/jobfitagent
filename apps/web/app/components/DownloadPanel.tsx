"use client";

type Props = {
  coverLetter: string;
  bullets: string;
};

export default function DownloadPanel({ coverLetter, bullets }: Props) {
  const download = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-medium">Cover Letter</h2>
          <button
            onClick={() => download("cover_letter.md", coverLetter)}
            className="rounded-md border px-3 py-1 text-sm hover:bg-gray-50"
          >
            Download
          </button>
        </div>
        <pre className="whitespace-pre-wrap text-sm">{coverLetter}</pre>
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-medium">Resume Bullets</h2>
          <button
            onClick={() => download("resume_bullets.md", bullets)}
            className="rounded-md border px-3 py-1 text-sm hover:bg-gray-50"
          >
            Download
          </button>
        </div>
        <pre className="whitespace-pre-wrap text-sm">{bullets}</pre>
      </div>
    </div>
  );
}



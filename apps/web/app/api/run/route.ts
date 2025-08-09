
import { NextResponse } from "next/server";
import { z } from "zod";
import { runJobFitAgent, extractProfileFromResumeText } from "@jobfit/agent";
// pdf-parse has no official TS types; import dynamically to avoid type issues

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  url: z.string().url(),
  resumePdfBase64: z.string().min(1, "Missing resume PDF"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { url, resumePdfBase64 } = BodySchema.parse(body);
    const pdfParse = (await import("pdf-parse/lib/pdf-parse")).default as any;
    const buffer = Buffer.from(resumePdfBase64, "base64");
    const parsed = await pdfParse(buffer);
    const resumeText: string = parsed?.text || "";
    if (!resumeText || resumeText.trim().length === 0) {
      throw new Error("Failed to extract text from PDF resume.");
    }

    const profile = await extractProfileFromResumeText(resumeText);
    const data = await runJobFitAgent({ url }, profile);

    return NextResponse.json(data, { status: 200 });
  } catch (err: any) {
    const status = err?.name === "ZodError" ? 400 : 500;
    const error = err?.message || "Internal error";
    const issues = err?.issues || err?.cause?.issues;
    return NextResponse.json({ success: false, error, issues }, { status });
  }
}

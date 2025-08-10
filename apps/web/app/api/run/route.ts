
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

    // Validate body and map field errors to friendly messages
    const parsedBody = BodySchema.safeParse(body);
    if (!parsedBody.success) {
      const issuePaths = parsedBody.error.issues.map((i) => String(i.path?.[0] ?? ""));
      if (issuePaths.includes("resumePdfBase64")) {
        return NextResponse.json({ success: false, error: "unable to read the resume" }, { status: 400 });
      }
      if (issuePaths.includes("url")) {
        return NextResponse.json({ success: false, error: "unable to read the job link" }, { status: 400 });
      }
      return NextResponse.json({ success: false, error: "invalid request" }, { status: 400 });
    }

    const { url, resumePdfBase64 } = parsedBody.data;

    // Parse resume PDF safely
    let resumeText = "";
    try {
      const pdfParse = (await import("pdf-parse/lib/pdf-parse")).default as any;
      const buffer = Buffer.from(resumePdfBase64, "base64");
      const parsed = await pdfParse(buffer);
      resumeText = parsed?.text || "";
      if (!resumeText || resumeText.trim().length === 0) {
        throw new Error("no text");
      }
    } catch {
      return NextResponse.json({ success: false, error: "unable to read the resume" }, { status: 400 });
    }

    // Build profile from resume text
    let profile;
    try {
      profile = await extractProfileFromResumeText(resumeText);
    } catch {
      return NextResponse.json({ success: false, error: "unable to read the resume" }, { status: 400 });
    }

    // Run main agent; map job-link-related failures to friendly message
    try {
      const data = await runJobFitAgent({ url }, profile);
      return NextResponse.json(data, { status: 200 });
    } catch (err: any) {
      const msg = String(err?.message || "").toLowerCase();
      const looksLikeJobLinkFailure =
        msg.includes("failed to fetch url") ||
        msg.includes("fetch failed") ||
        msg.includes("you must provide either a job url") ||
        msg.includes("invalid url") ||
        msg.includes("enotfound") ||
        msg.includes("err_invalid_url");

      if (looksLikeJobLinkFailure) {
        return NextResponse.json({ success: false, error: "unable to read the job link" }, { status: 400 });
      }

      return NextResponse.json({ success: false, error: "Internal error" }, { status: 500 });
    }
  } catch {
    return NextResponse.json({ success: false, error: "Internal error" }, { status: 500 });
  }
}

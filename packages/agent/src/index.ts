// packages/agent/src/index.ts
import { fetchJob } from "./tools/fetchJob";
import extractJob from "./chains/extract";
import writeCoverLetter from "./chains/coverLetter";
import writeBullets from "./chains/bullets";
import { scoreFit } from "./scoring/score";
import { Job, Profile, OutputSchema, AgentOutput } from "./schema";
export { default as extractProfileFromResumeText } from "./chains/profileFromResume";

/**
 * Main agent runner.
 * 1. Fetch job description text (from URL or pasted text)
 * 2. Extract structured job fields
 * 3. Generate tailored cover letter
 * 4. Generate tailored resume bullets
 * 5. Compute keyword coverage score
 * 6. Return validated output
 */
export async function runJobFitAgent(
  jobInput: { url?: string; text?: string },
  profile: Profile
): Promise<AgentOutput> {
  // Step 1: Fetch raw job text
  const raw = await fetchJob(jobInput);

  // Step 2: Extract structured job info
  const job = await extractJob({ text: raw.text, source: raw.source });

  // Step 3 & 4: Generate cover letter and bullets in parallel
  const [coverLetter, bullets] = await Promise.all([
    writeCoverLetter({ job, profile }),
    writeBullets({ job, profile }),
  ]);

  // Step 5: Compute fit score
  const score = scoreFit(job, profile);

  // Step 6: Validate output schema
  return OutputSchema.parse({
    job,
    coverLetter,
    bullets,
    score,
  });
}

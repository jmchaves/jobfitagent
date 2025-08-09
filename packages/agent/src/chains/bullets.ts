// packages/agent/src/chains/bullets.ts
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { Job, Profile } from "../schema";

/**
 * Generates 4–6 STAR-style resume bullets tailored to the job and profile.
 * - 1 line each
 * - Use metrics when possible
 * - No bold or italics
 */
export default async function writeBullets(input: { job: Job; profile: Profile }): Promise<string> {
  const { job, profile } = input;

  const prompt = new PromptTemplate({
    template: `
You are an expert resume writer. Create 4–6 bullet points tailored to the given job and candidate profile.

Guidelines:
- STAR method: Situation, Task, Action, Result
- 1 line per bullet
- Include relevant metrics where possible
- Naturally weave in these job keywords: {keywords}
- No bold or italics
- Output as plain text bullets starting with "• "

Job:
Title: {title}
Requirements: {requirements}

Candidate:
Summary: {summary}
Skills: {skills}
Projects: {projects}

Write the bullets now:
    `,
    inputVariables: ["title", "requirements", "keywords", "summary", "skills", "projects"],
  });

  const model = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.3,
    apiKey: process.env.OPENAI_API_KEY,
  });

  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  const result = await chain.invoke({
    title: job.title,
    requirements: job.requirements.slice(0, 8).join("; "),
    keywords: job.keywords.slice(0, 6).join(", "),
    summary: profile.summary,
    skills: profile.skills.join(", "),
    projects: profile.projects.map((p) => `${p.name} (${p.impact})`).join("; "),
  });

  return result.trim();
}

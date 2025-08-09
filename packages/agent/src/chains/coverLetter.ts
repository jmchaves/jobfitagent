// packages/agent/src/chains/coverLetter.ts
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { Job, Profile } from "../schema";
import { trimToWords } from "../utils/trim";

/**
 * Generates a concise, professional cover letter based on the job and profile.
 * - 2 short paragraphs + 3 metric-driven bullets
 * - ≤ 220 words
 * - No greeting or sign-off
 */
export default async function writeCoverLetter(input: { job: Job; profile: Profile }): Promise<string> {
  const { job, profile } = input;

  const prompt = new PromptTemplate({
    template: `
You are an expert career writer. Write a concise, tailored cover letter.

Guidelines:
- ≤ 220 words total
- 2 short paragraphs
- Then 3 bullet points highlighting the candidate's most relevant achievements
- Use metrics where possible
- No greeting or sign-off
- No bold or italics
- Keep it professional yet personable

Job:
Title: {title}
Company: {company}
Top Requirements: {requirements}

Candidate:
Summary: {summary}
Skills: {skills}
Projects: {projects}

Write the letter now:
    `,
    inputVariables: ["title", "company", "requirements", "summary", "skills", "projects"],
  });

  const model = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.3,
    apiKey: process.env.OPENAI_API_KEY,
  });

  const chain = prompt.pipe(model).pipe(new StringOutputParser());

  const result = await chain.invoke({
    title: job.title,
    company: job.company || "the company",
    requirements: job.requirements.slice(0, 8).join("; "),
    summary: profile.summary,
    skills: profile.skills.join(", "),
    projects: profile.projects.map((p) => `${p.name} (${p.impact})`).join("; "),
  });

  return trimToWords(result, 220);
}

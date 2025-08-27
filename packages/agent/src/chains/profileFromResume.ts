import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";
import { ProfileSchema, Profile } from "../schema";

/**
 * Extracts a structured candidate profile from raw resume text.
 * Output is validated against ProfileSchema.
 */
export default async function extractProfileFromResumeText(resumeText: string): Promise<Profile> {
  const SOP: any = StructuredOutputParser as any;
  const parser: any = SOP.fromZodSchema(ProfileSchema as any);

  const formatInstructions = parser.getFormatInstructions();

  const prompt = new PromptTemplate({
    template: `
You are an expert resume analyst. Given the raw text of a candidate resume, extract a concise structured profile.

Return fields:
- name: candidate's full name
- summary: 1–2 sentence professional summary from the resume
- skills: array of core skills/technologies explicitly present in the resume
- projects: array of notable projects or roles. For each include:
  - name: project/product/team name or role title
  - impact: brief impact/result statement if present (can be empty)
  - tech: array of technologies used
- achievements: optional array of noteworthy awards/certifications

Resume text:
"""{resumeText}"""

{formatInstructions}

Rules:
- Only use information present in the resume text. Do not invent details.
- Keep arrays reasonably sized (≤ 12 items each).
- Deduplicate overlapping items.
    `,
    inputVariables: ["resumeText"],
    partialVariables: { formatInstructions },
  });

  const model = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0,
    apiKey: process.env.OPENAI_API_KEY,
  });

  const chain = (prompt as any).pipe(model as any).pipe(parser as any);

  const profile = (await (chain as any).invoke({ resumeText })) as Profile;
  return profile;
}



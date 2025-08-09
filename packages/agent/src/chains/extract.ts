// packages/agent/src/chains/extract.ts
import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";
import { JobSchema, Job } from "../schema";

/**
 * Extracts structured job data from raw text using LangChain + OpenAI.
 */
export default async function extractJob(input: { text: string; source: string }): Promise<Job> {
  const parser = StructuredOutputParser.fromZodSchema(JobSchema);

  const formatInstructions = parser.getFormatInstructions();

  const prompt = new PromptTemplate({
    template: `
You are an expert job description analyst.
Extract the following structured fields from the provided text:
- title
- company (if present)
- responsibilities (array)
- requirements (array)
- niceToHave (array)
- keywords (array of important skills/tech/terms)
- location (if present)

Source: {source}

Job description text:
"""{text}"""

{formatInstructions}

Rules:
- Do not fabricate details not in the text.
- Return arrays even if empty.
- Deduplicate similar items.
    `,
    inputVariables: ["source", "text"],
    partialVariables: { formatInstructions },
  });

  const model = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0,
    apiKey: process.env.OPENAI_API_KEY,
  });

  const chain = prompt.pipe(model).pipe(parser);

  return await chain.invoke({
    source: input.source,
    text: input.text,
  });
}

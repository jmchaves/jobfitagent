// packages/agent/src/schema.ts
import { z } from "zod";

/** Job description structured fields extracted by the agent */
export const JobSchema = z.object({
  title: z.string().min(1, "Missing job title"),
  company: z.string().optional(),
  responsibilities: z.array(z.string()).default([]),
  requirements: z.array(z.string()).default([]),
  niceToHave: z.array(z.string()).optional().default([]),
  keywords: z.array(z.string()).default([]),
  location: z.string().optional(),
});

/** Candidate profile provided by the user (uploaded profile.json) */
export const ProfileSchema = z.object({
  name: z.string().min(1),
  summary: z.string().min(1),
  skills: z.array(z.string()).min(1),
  projects: z
    .array(
      z.object({
        name: z.string(),
        impact: z.string().optional(),
        tech: z.array(z.string()).default([]),
      })
    )
    .default([]),
  achievements: z.array(z.string()).optional().default([]),
});

export type Job = z.infer<typeof JobSchema>;
export type Profile = z.infer<typeof ProfileSchema>;

/** Coverage score for simple, transparent fit measurement */
export const ScoreSchema = z.object({
  coverage: z.number().min(0).max(100),
  covered: z.number().min(0),
  total: z.number().min(0),
});

export type Score = z.infer<typeof ScoreSchema>;

/** Final agent output contract */
export const OutputSchema = z.object({
  job: JobSchema,
  coverLetter: z.string().min(1),
  bullets: z.string().min(1),
  score: ScoreSchema,
});

export type AgentOutput = z.infer<typeof OutputSchema>;

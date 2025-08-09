// packages/agent/test/agent.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { runJobFitAgent } from "../src";
import type { Profile } from "../src/schema";

// --- Mock chains to avoid real LLM calls ---
vi.mock("../src/chains/extract", () => {
  return {
    default: vi.fn(async () => ({
      title: "Senior Frontend Engineer",
      company: "Acme Inc",
      responsibilities: [
        "Build React components",
        "Collaborate with designers",
      ],
      requirements: [
        "Experience with React and TypeScript",
        "Familiarity with testing",
        "Knowledge of performance optimization",
      ],
      niceToHave: ["Next.js", "GraphQL"],
      keywords: ["React", "TypeScript", "testing", "performance"],
      location: "Remote",
    })),
  };
});

vi.mock("../src/chains/coverLetter", () => {
  return {
    default: vi.fn(async () => `Para 1. Para 2.
• Impact bullet 1
• Impact bullet 2
• Impact bullet 3`),
  };
});

vi.mock("../src/chains/bullets", () => {
  return {
    default: vi.fn(async () => `• Shipped React feature improving CTR by 12%
• Cut bundle by 35% via code-splitting
• Raised test coverage to 92%
• Reduced P95 latency by 28%`),
  };
});

// --- Mock fetchJob to avoid Playwright ---
vi.mock("../src/tools/fetchJob", () => {
  return {
    fetchJob: vi.fn(async (_: { url?: string; text?: string }) => ({
      source: "pasted",
      text:
        "Senior Frontend Engineer role. React, TypeScript, testing, performance.",
      html: "<html></html>",
    })),
  };
});

describe("runJobFitAgent", () => {
  const profile: Profile = {
    name: "Javier Muñoz",
    summary:
      "Full-stack engineer (React/Next.js, TypeScript, Rails). Performance & UX focused.",
    skills: ["react", "typescript", "next.js", "testing", "performance"],
    projects: [
      {
        name: "MapyBird",
        impact: "10k MAU, 250ms P95 search",
        tech: ["next.js", "supabase", "s3"],
      },
    ],
    achievements: ["Cut infra cost 22%"],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("composes outputs and returns a valid result", async () => {
    const out = await runJobFitAgent({ text: "dummy" }, profile);

    expect(out.job.title).toBe("Senior Frontend Engineer");
    expect(out.coverLetter.length).toBeGreaterThan(10);
    expect(out.bullets).toContain("•");
    expect(out.score.total).toBeGreaterThan(0);
    expect(out.score.coverage).toBeGreaterThanOrEqual(0);
    expect(out.score.coverage).toBeLessThanOrEqual(100);
  });

  it("scores keyword coverage based on skills vs requirements", async () => {
    const out = await runJobFitAgent({ text: "dummy" }, profile);

    // Requirements mocked: React/TypeScript, testing, performance
    // Skills include react, typescript, testing, performance -> should cover most/all
    expect(out.score.total).toBe(3);
    expect(out.score.covered).toBeGreaterThanOrEqual(2);
    expect(out.score.coverage).toBeGreaterThanOrEqual(66);
  });
});

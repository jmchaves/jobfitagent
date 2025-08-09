// packages/agent/src/scoring/score.ts
import { Job, Profile, Score } from "../schema";

/**
 * Calculates a simple keyword coverage score between job requirements and profile skills.
 * - Case-insensitive match
 * - Counts a requirement as "covered" if any skill substring is found in it
 */
export function scoreFit(job: Job, profile: Profile): Score {
  const req = new Set(job.requirements.map((r) => r.toLowerCase()));
  const skills = new Set(profile.skills.map((s) => s.toLowerCase()));

  let covered = 0;
  req.forEach((requirement) => {
    for (const skill of skills) {
      if (requirement.includes(skill)) {
        covered++;
        break;
      }
    }
  });

  const total = req.size;
  const coverage = total > 0 ? Math.round((covered / total) * 100) : 0;

  return {
    coverage,
    covered,
    total,
  };
}

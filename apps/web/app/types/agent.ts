export type AgentOutput = {
  job: {
    title: string;
    company?: string;
    responsibilities: string[];
    requirements: string[];
    niceToHave?: string[];
    keywords: string[];
    location?: string;
  };
  coverLetter: string;
  bullets: string;
  score: {
    coverage: number;
    covered: number;
    total: number;
  };
};



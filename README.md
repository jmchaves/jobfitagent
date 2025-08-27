## JobFit Agent

An AI-powered tool that tailors your resume and cover letter to a specific job post. Upload a resume PDF, paste a job URL, and get:

- A concise profile extracted from your resume
- A tailored cover letter
- Tailored resume bullet points
- A keyword coverage score with a visual progress bar


## Live demo

Visit the hosted app: [jobfitagent.netlify.app](https://jobfitagent.netlify.app/)


## Features

- Next.js 15 app with a clean, presentation-ready UI
- Resume text extraction in the API using `pdf-parse`
- Agent logic (LangChain + OpenAI) in a separate package
- Modular, reusable React components
- TypeScript end-to-end


## Tech stack

- Web: Next.js 15, React 18, Tailwind CSS, TypeScript
- Agent: LangChain, OpenAI SDK, Zod
- Monorepo: pnpm workspaces


## Monorepo layout

```
jobfit-agent/
  apps/
    web/              # Next.js app (UI + API)
  packages/
    agent/            # Agent logic (fetch job, extract, generate, score)
```


## Prerequisites

- Node.js 18+
- pnpm 8+
- An OpenAI API key


## Quick start

1) Install dependencies

```bash
pnpm install
```

2) Set environment variables for the web app

Create `apps/web/.env.local` with:

```bash
OPENAI_API_KEY=your_openai_api_key
# Optional (defaults to gpt-4o-mini)
OPENAI_MODEL=gpt-4o-mini
```

3) Run the dev server

```bash
pnpm dev
```

Open `http://localhost:3000`.


## Usage

1) Paste a Job URL

2) Upload your resume PDF (required)

3) Click “Run Agent”

The app will:
- Extract text from your resume (server-side)
- Build a structured profile from your resume text
- Fetch and parse the job description
- Generate a tailored cover letter and resume bullets
- Compute a keyword coverage score and display it inline


## API

The UI calls `POST /api/run`.

Request body:

```json
{
  "url": "https://example.com/job-post",
  "resumePdfBase64": "<base64-encoded-pdf>"
}
```

Response body (simplified):

```json
{
  "job": {
    "title": "...",
    "responsibilities": ["..."],
    "requirements": ["..."],
    "niceToHave": ["..."],
    "keywords": ["..."]
  },
  "coverLetter": "...",
  "bullets": "...",
  "score": { "coverage": 85, "covered": 17, "total": 20 }
}
```


## Developing

- Run the web app in dev mode:

```bash
pnpm --filter @jobfit/web dev
```

- Build all workspaces:

```bash
pnpm build
```

- Lint all workspaces:

```bash
pnpm lint
```

- Run agent tests:

```bash
pnpm --filter @jobfit/agent test
```


## Notable implementation details

- The server-side resume parsing uses `pdf-parse`. To avoid a known issue where the package references an internal test PDF, the API imports `pdf-parse` via a subpath that skips its debug logic:
  - `import("pdf-parse/lib/pdf-parse")`

- The UI is composed of small components for clarity and reuse:
  - `JobInputForm` (URL + PDF upload + Run/Clear actions)
  - `CoverageCard` (summary)
  - `ScoreCard` (progress bar + metrics)
  - `DownloadPanel` (cover letter and bullets with downloads)


## Troubleshooting

- OPENAI_MODEL is undefined
  - Ensure the env is set in `apps/web/.env.local`. The code defaults to `gpt-4o-mini` if not provided.

- pdf-parse tries to open `./test/data/05-versions-space.pdf`
  - This repo already avoids the issue by importing the stable subpath (`pdf-parse/lib/pdf-parse`). If you modify the import and hit `ENOENT`, revert to the subpath import.

- Buffer() deprecation warning
  - The app uses `Buffer.from()` for resume decoding. If you still see a warning, run the server with `NODE_OPTIONS=--trace-deprecation` to identify the dependency and update/patch it.


## License

MIT



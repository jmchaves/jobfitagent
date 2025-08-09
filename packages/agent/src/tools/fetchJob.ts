// packages/agent/src/tools/fetchJob.ts
import * as cheerio from "cheerio";

/**
 * Fetches and cleans job description text.
 * Supports either direct pasted text or a job URL.
 */
export async function fetchJob(input: { url?: string; text?: string }) {
  if (input.text && input.text.trim().length > 0) {
    return {
      source: "pasted",
      text: normalizeText(input.text),
    };
  }

  if (!input.url) {
    throw new Error("You must provide either a job URL or job text.");
  }

  // Fetch raw HTML directly using the global fetch available in Node 18+
  const response = await fetch(input.url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9",
    },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
  }
  const html = await response.text();

  const $ = cheerio.load(html);

  // Remove non-content elements
  $("script, style, noscript").remove();

  const bodyText = $("body").text();
  return {
    source: input.url,
    text: normalizeText(bodyText),
    html,
  };
}

/** Collapse multiple spaces/newlines and trim */
function normalizeText(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

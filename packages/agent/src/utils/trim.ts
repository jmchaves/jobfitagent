// packages/agent/src/utils/trim.ts

/**
 * Trims a string to a maximum number of words.
 * Preserves whole words and trims trailing spaces.
 */
export function trimToWords(input: string, maxWords = 220): string {
    const words = input.trim().split(/\s+/);
    if (words.length <= maxWords) {
      return input.trim();
    }
    return words.slice(0, maxWords).join(" ").trim();
  }
  
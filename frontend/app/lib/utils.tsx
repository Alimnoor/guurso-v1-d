/**
 * Universal cn() helper — no dependencies, works with Tailwind CSS v4.
 * Merges strings, arrays, and objects conditionally.
 */
export function cn(...inputs: any[]): string {
  return inputs
    .flat(Infinity) // flatten nested arrays
    .filter(Boolean) // remove falsy values (false, null, undefined, 0, "")
    .map((input) => {
      if (typeof input === "string") return input.trim();
      if (typeof input === "object") {
        return Object.entries(input)
          .filter(([_, value]) => Boolean(value))
          .map(([key]) => key.trim())
          .join(" ");
      }
      return "";
    })
    .join(" ")
    .replace(/\s+/g, " ") // normalize spaces
    .trim();
}

/** Takes out details that could identify a child before a question leaves the server. A safety net, not a guarantee. */
export function redact(text: string, names: string[]): string {
  let clean = text
    .replace(/\S+@\S+\.\S+/g, "[removed]")
    // Phone, CNIC and B-Form numbers, with or without dashes. Covers Urdu digits too.
    .replace(/[+\d۰-۹٠-٩](?:[\s-]?[\d۰-۹٠-٩]){6,}/g, "[removed]");
  for (const name of names.flatMap((n) => n.split(/\s+/)).filter((n) => n.length > 2))
    clean = clean.replace(new RegExp(`(?<!\\p{L})${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "giu"), "[removed]");
  return clean;
}

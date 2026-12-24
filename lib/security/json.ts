/**
 * JSON for an inline <script type="application/ld+json">. Escapes "<", ">", "&" and the two JavaScript line
 * separators so CMS text such as an article title containing "</script>" can never end the script element.
 */
export function jsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

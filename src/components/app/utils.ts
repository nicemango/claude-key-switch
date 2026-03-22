/**
 * Masks an API key for display, showing only the prefix and last 4 chars.
 * e.g. "sk-ant-abc123xyz789" → "sk-ant-••••••••••89"
 */
export function maskApiKey(key: string): string {
  if (!key) return "";
  // Find the prefix (up to and including second dash, e.g. "sk-" or "sk-ant-")
  const parts = key.split("-");
  let prefix = "";
  if (parts.length >= 3) {
    prefix = `${parts[0]}-${parts[1]}-`;
  } else if (parts.length === 2) {
    prefix = `${parts[0]}-`;
  } else {
    prefix = key.slice(0, 3);
  }

  const remainder = key.slice(prefix.length);
  if (remainder.length <= 4) {
    return `${prefix}${"•".repeat(remainder.length)}`;
  }
  const lastFour = remainder.slice(-4);
  const masked = "•".repeat(Math.min(remainder.length - 4, 12));
  return `${prefix}${masked}${lastFour}`;
}

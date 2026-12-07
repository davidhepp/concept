/** Preserve node-postgres's current certificate verification without legacy SSL aliases. */
export function databaseUrl(
  connectionString: string | undefined,
): string | undefined {
  if (!connectionString) return connectionString;
  const url = new URL(connectionString);
  const mode = url.searchParams.get("sslmode");
  if (
    mode &&
    ["prefer", "require", "verify-ca"].includes(mode) &&
    url.searchParams.get("uselibpqcompat") !== "true"
  ) {
    url.searchParams.set("sslmode", "verify-full");
    return url.toString();
  }
  return connectionString;
}

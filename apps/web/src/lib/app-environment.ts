export type AppEnvironment = "local" | "production";

/** Laptop writes local. The live site writes production. The browser does not choose this. */
export function appEnvironment(): AppEnvironment {
  const raw = process.env.APEXFUN_ENVIRONMENT;
  if (raw === "local" || raw === "production") return raw;
  if (process.env.VERCEL_ENV === "production") return "production";
  return "local";
}

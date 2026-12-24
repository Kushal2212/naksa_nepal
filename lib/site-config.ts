const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();

/**
 * Vercel exposes the production domain as VERCEL_PROJECT_PRODUCTION_URL and the
 * per-deployment host as VERCEL_URL. Both are bare hostnames, so add a scheme.
 * This keeps canonical URLs correct on the first deploy, before a custom domain
 * is attached and before NEXT_PUBLIC_SITE_URL is set.
 */
const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
  process.env.NEXT_PUBLIC_VERCEL_URL?.trim() ||
  process.env.VERCEL_URL?.trim() ||
  "";

const withScheme = (value: string) =>
  /^https?:\/\//i.test(value) ? value : `https://${value}`;

const resolved = explicit || (vercelHost ? withScheme(vercelHost) : "");

if (!resolved && process.env.NODE_ENV === "production") {
  console.warn(
    "[naksa] No public origin detected. Set NEXT_PUBLIC_SITE_URL before building; " +
      "canonical URLs, robots.txt and sitemap.xml will use https://naksa.example."
  );
}

/**
 * Set NEXT_PUBLIC_SITE_URL in production (Vercel: Project → Settings →
 * Environment Variables). On Vercel the deployment host is used as a fallback so
 * a first deploy is never indexed under a placeholder domain.
 */
export const siteUrl = (resolved || "https://naksa.example").replace(/\/$/, "");

export const siteName = "Naksa";
export const siteDescription =
  "Learn Nepal's seven provinces, 77 districts, 753 local levels, headquarters and provincial capitals on a map you can read.";

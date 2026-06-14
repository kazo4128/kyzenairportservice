const DEFAULT_SITE_URL = "https://kyzenairportservice.com";

export function getSiteUrl() {
  const nextAuthUrl = process.env.NEXTAUTH_URL?.replace(/\/$/, "");
  if (nextAuthUrl?.includes("localhost")) {
    return nextAuthUrl;
  }

  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    nextAuthUrl ||
    DEFAULT_SITE_URL;

  return configured.replace(/\/$/, "");
}

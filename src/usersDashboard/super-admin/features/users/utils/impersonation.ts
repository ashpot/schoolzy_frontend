// The token must only ever be sent to a Schoolzy school domain.
const ALLOWED_SUFFIX = ".schoolzy.com.ng";

export function isSchoolDomain(domain: string): boolean {
  const host = domain.trim().toLowerCase();
  return host.endsWith(ALLOWED_SUFFIX) && !/[/?#@:\s]/.test(host);
}

// TODO: confirm with the backend dev how the school app receives the one-time token.
// Placeholder: a URL fragment (never sent to servers or logged in access logs).
export function openSchoolSite(domain: string, token: string, sessionUuid: string): boolean {
  if (!isSchoolDomain(domain)) return false;
  const hash = new URLSearchParams({ impersonation_token: token, session: sessionUuid }).toString();
  window.open(`https://${domain.trim().toLowerCase()}/#${hash}`, "_blank", "noopener,noreferrer");
  return true;
}
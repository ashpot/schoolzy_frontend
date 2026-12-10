// Keys come from the real plans (GET platform/plans/).
// TODO: the create example in the API doc uses "sms" and "email"; existing plans use *_notifications. Confirm with the backend.
export const TOGGLE_FEATURES: { key: string; label: string }[] = [
  { key: "results", label: "Results" },
  { key: "attendance", label: "Attendance" },
  { key: "finance", label: "Finance" },
  { key: "fee_payment_tracking", label: "Fee payment tracking" },
  { key: "cbt", label: "Computer-based tests" },
  { key: "parent_portal", label: "Parent portal" },
  { key: "sms_notifications", label: "SMS notifications" },
  { key: "email_notifications", label: "Email notifications" },
  { key: "priority_support", label: "Priority support" },
  { key: "phone_support_24_7", label: "24/7 phone support" },
  { key: "dedicated_account_manager", label: "Dedicated account manager" },
  { key: "api_access", label: "API access" },
  { key: "integrations", label: "Integrations" },
  { key: "multi_branch", label: "Multi-branch" },
  { key: "custom_domain", label: "Custom domain" },
];

// Shown as limits, not as checkmarks
export const LIMIT_KEYS = ["students", "staff"] as const;

export const MANAGED_KEYS = new Set<string>([...LIMIT_KEYS, ...TOGGLE_FEATURES.map((f) => f.key)]);

const LABELS = new Map(TOGGLE_FEATURES.map((f) => [f.key, f.label]));

// Unknown keys (new features added by the backend) still show, humanised.
export function featureLabel(key: string): string {
  const known = LABELS.get(key);
  if (known) return known;
  const text = key.replace(/_/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
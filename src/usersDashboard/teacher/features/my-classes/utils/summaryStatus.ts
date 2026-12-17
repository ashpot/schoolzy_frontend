// Backend sends the status text. Only "Needs Improvement" has been seen, so match by keyword.
export function summaryStatusStyle(status: string) {
  const s = status.toLowerCase();
  if (s.includes("excellent")) return "bg-green-50 text-green-700";
  if (s.includes("good")) return "bg-blue-50 text-blue-700";
  if (s.includes("fair") || s.includes("average") || s.includes("needs")) return "bg-amber-50 text-amber-700";
  return "bg-red-50 text-danger";
}
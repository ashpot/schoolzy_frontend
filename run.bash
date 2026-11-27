cd "$(git rev-parse --show-toplevel)" && [ -f package.json ] && [ -d src ] || { echo "❌ Not in project root"; return 1 2>/dev/null; }
D="src/usersDashboard/super-admin/features/debug"
mkdir -p "$D/pages"
touch "$D/probes.ts" "$D/runProbe.ts" "$D/pages/EndpointProbePage.tsx"
echo "✅ 3 files scaffolded"
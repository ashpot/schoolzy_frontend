cd "$(git rev-parse --show-toplevel)" && [ -f package.json ] && [ -d src ] || { echo "❌ Not in project root"; return 1 2>/dev/null; }
D="src/usersDashboard/super-admin/features/users"
mkdir -p "$D"/{types,utils,hooks}
touch "$D/types/api.ts" \
      "$D/utils/mapUsers.ts" \
      "$D/utils/mockDelay.ts" \
      "$D/hooks/fetchUsers.ts"
echo "✅ 4 files scaffolded"
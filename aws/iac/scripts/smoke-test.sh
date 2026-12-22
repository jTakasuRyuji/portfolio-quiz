#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IAC_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

API_BASE="${1:-$(cd "${IAC_DIR}" && terraform output -raw api_base_url)}"
echo "Running smoke tests against: ${API_BASE}"

echo "[1/4] Checking /api/health..."
curl -fsS --retry 3 --retry-delay 2 --retry-connrefused "${API_BASE}/api/health" | jq .

echo "[2/4] Verifying clean 0-item DynamoDB state..."
COUNT="$(curl -fsS "${API_BASE}/api/quiz-sets" | jq -r '.count')"
if [ "${COUNT}" != "0" ]; then
  echo "Expected clean DB count=0, got ${COUNT}" >&2
  exit 1
fi
echo "Confirmed clean 0-item state."

echo "[3/4] Verifying bundled demo endpoint (/api/demo)..."
DEMO_ID="$(curl -fsS "${API_BASE}/api/demo" | jq -r '.item.id')"
echo "Demo loaded: ${DEMO_ID}"

echo "[4/4] Importing XML sample & testing DELETE..."
IMPORTED_ID="$(curl -fsS -X POST "${API_BASE}/api/quiz-sets/import-sample" \
  -H 'Content-Type: application/json' \
  -d '{"sampleKey":"cloud-basics-xml"}' | jq -r '.item.id')"
echo "Imported sample: ${IMPORTED_ID}"

curl -fsS -X DELETE "${API_BASE}/api/quiz-sets/${IMPORTED_ID}" | jq .

FINAL_COUNT="$(curl -fsS "${API_BASE}/api/quiz-sets" | jq -r '.count')"
if [ "${FINAL_COUNT}" != "0" ]; then
  echo "Expected final DB count=0 after delete, got ${FINAL_COUNT}" >&2
  exit 1
fi
echo "All LocalStack smoke tests passed!"

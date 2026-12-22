#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IAC_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
APP_DIR="$(cd "${IAC_DIR}/../app" && pwd)"

echo "[1/4] Packaging AWS Lambda artifact..."
(cd "${APP_DIR}" && npm run build:lambda)

echo "[2/4] Waiting for LocalStack health endpoint (http://localhost:4566)..."
for i in $(seq 1 30); do
  if curl -sf "http://localhost:4566/_localstack/health" >/dev/null 2>&1; then
    echo "LocalStack is ready."
    break
  fi
  if [ "${i}" -eq 30 ]; then
    echo "ERROR: LocalStack did not become ready in time. Run 'docker compose up -d' first." >&2
    exit 1
  fi
  sleep 2
done

echo "[3/4] Initializing & applying Terraform against LocalStack..."
cd "${IAC_DIR}"
terraform init -input=false
terraform apply -auto-approve -var-file="localstack.tfvars"

echo "[4/4] Deployment summary:"
terraform output

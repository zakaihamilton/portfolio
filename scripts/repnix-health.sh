#!/bin/sh
set -eu

repo_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
semgrep_bin=$(command -v semgrep 2>/dev/null || true)
wrapper="$repo_root/scripts/repnix-bin/semgrep"

if [ -n "$semgrep_bin" ] && [ "$semgrep_bin" != "$wrapper" ]; then
  export REPNIX_SEMGREP_BINARY="$semgrep_bin"
  export PATH="$repo_root/scripts/repnix-bin:$PATH"
fi

cd "$repo_root"
exec pnpm run health:repnix "$@"

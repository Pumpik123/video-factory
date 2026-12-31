#!/usr/bin/env bash
# Печатает файлы роликов для рендера: указанный вручную, изменённые в коммите или самый новый.
set -euo pipefail

if [ -n "${INPUT:-}" ]; then
  files="videos/$(basename "$INPUT" .json).json"
else
  files=""
  if [ -n "${HEAD_SHA:-}" ]; then
    # Pull request: только ролики, которые правили в самой ветке, а не пришедшие слиянием из соседней
    files=$(git log --first-parent --no-merges --format= --name-only --diff-filter=AMR "$BASE..$HEAD_SHA" -- 'videos/*.json' | sort -u)
  elif [ -n "${BASE:-}" ] && git cat-file -e "$BASE^{commit}" 2>/dev/null; then
    files=$(git diff --name-only --diff-filter=AMR "$BASE" HEAD -- 'videos/*.json')
  fi
  [ -n "$files" ] || files=$(ls videos/*.json | sort | tail -1)
fi

while read -r file; do
  if ! [[ "$file" =~ ^videos/[a-z0-9-]+\.json$ ]]; then
    echo "Имя файла может содержать только a-z, 0-9 и дефис: $file" >&2; exit 1
  fi
  [ -f "$file" ] || { echo "Нет такого ролика: $file" >&2; exit 1; }
  echo "$file"
done <<< "$files"

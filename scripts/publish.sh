#!/usr/bin/env bash
# Кладёт готовые MP4 в Releases. Повторный рендер заменяет файл в том же релизе.
set -euo pipefail

# GitHub иногда отвечает 500: из-за одного такого ответа не терять двадцать минут рендера
again() {
  local n
  for n in 1 2 3 4; do
    "$@" && return 0
    echo "Попытка $n не удалась: ${*:1:3}" >&2; sleep $((n * 10))
  done
  "$@"
}

for mp4 in out/*.mp4; do
  slug=$(basename "$mp4" .mp4)
  title=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1], encoding="utf-8")).get("title") or sys.argv[2])' "videos/$slug.json" "$slug")
  tag=$slug
  flags=(--latest)
  if [ "$PREVIEW" = true ]; then
    tag="preview-$slug"; title="Проба: $title"; flags=(--prerelease)
  fi
  url="https://github.com/$GH_REPO/releases/download/$tag/$slug.mp4"
  notes="**[Скачать MP4]($url)**

Голос: $(cat "out/$slug.engine")"
  if gh release view "$tag" >/dev/null 2>&1; then
    again gh release upload "$tag" "$mp4" --clobber
    again gh release edit "$tag" --title "$title" --notes "$notes"
  else
    gh release create "$tag" "$mp4" --target "$SHA" --title "$title" --notes "$notes" "${flags[@]}"
  fi
  echo "### [Скачать $slug.mp4]($url)" >> "$GITHUB_STEP_SUMMARY"
done

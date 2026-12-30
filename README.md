# video-factory

Облачная сборка роликов: 2D-персонажи на 3D-фоне. Компьютер не нужен, всё рендерит GitHub Actions.

## Как получить видео

1. В папке `videos/` появляется или меняется файл ролика (`.json`). Рендер стартует сам.
2. Через несколько минут готовый MP4 лежит в [Releases](../../releases).

**Запустить заново вручную:** вкладка [Actions → Собрать видео](../../actions/workflows/render.yml) → **Run workflow**. Кнопка видна в браузере на телефоне; если её нет, включите в меню браузера «Версия для ПК».

Ролик из pull request публикуется как «Проба» и не заменяет основной.

## Файл ролика

Пример: [`videos/000-test.json`](videos/000-test.json). Имя файла: только `a-z`, `0-9` и дефис.

| Поле | Значения |
|---|---|
| `format` | `vertical` (Shorts, TikTok), `horizontal` (YouTube), `square` |
| `theme` | `space` (другие темы добавляются в `src/`) |
| `voice.engine` | `auto` (Edge-TTS, при сбое Piper), `edge`, `piper`, `qwen` (живой голос по образцу, сборка дольше), `none` (без голоса) |
| `voice.name` | голос Edge, например `ru-RU-SvetlanaNeural`; для `qwen` имя образца из `voices/`, например `rasskazchik` |
| `voice.speed` | скорость речи: 1 = обычная, 0.88 = чуть медленнее |
| `voice.backup` | голос Piper, по умолчанию `ru_RU-dmitri-medium` |
| `music` | `true` или `false`, тихий синтезированный фон |

Длительность складывается из озвучки сцен. Поля сцены в `scenes`:

| Поле | Значения |
|---|---|
| `text` | фраза: она звучит и идёт в субтитры |
| `say` | как произнести, если отличается от `text` (например, числа словами) |
| `seconds` | минимальная длина сцены (обязательна, если нет `text`) |
| `camera` | `push`, `pull`, `orbit`, `rise`, `shake`, `still` |
| `background.type` | `planet`, `clouds` (падение сквозь облака), `ocean` (раскалённый океан), `stars` |
| `background.planet` | `jupiter`, `saturn`, `earth`, `mars`, `moon`, `neptune`, `sun` |
| `background.size`, `moons`, `asteroids`, `lightning` | размер планеты (1 = обычный), число спутников и астероидов, молнии в облаках |
| `background.depth`, `probe` | темнота облаков от 0 до 1; `true`, чтобы мимо пролетел зонд |
| `character.type` | `astronaut`, `rocket`, `satellite`, `probe` |
| `character.pose`, `face`, `color` | `float`/`wave`/`fall`/`squash` (сплющивает); `happy`/`surprised`/`scared`; цвет деталей, например `#ff7a3d` |
| `character.fire`, `scale` | `true` для огненного следа; размер (1 = обычный) |

## Устройство

`scripts/prepare.py` проверяет файл, озвучивает и считает тайминги → Remotion и Three.js (`src/`) рисуют кадры → `scripts/publish.sh` кладёт MP4 в Releases.

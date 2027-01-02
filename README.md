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
| `theme` | `space` или `home` (мультсериал, см. ниже) |
| `voice.engine` | `auto` (Edge-TTS, при сбое Piper), `edge`, `piper`, `qwen` (живой голос по образцу, сборка дольше), `none` (без голоса) |
| `voice.name` | голос Edge, например `ru-RU-SvetlanaNeural`; для `qwen` имя образца из `voices/`, например `rasskazchik` |
| `voice.speed` | скорость речи: 1 = обычная, 0.88 = чуть медленнее |
| `voice.backup` | голос Piper, по умолчанию `ru_RU-dmitri-medium` |
| `music` | `true` или `false`, тихий синтезированный фон; в `home` можно задать громкость числом, например `0.45` |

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

## Мультсериал про вещи

Пример: [`videos/002-phone.json`](videos/002-phone.json), `"theme": "home"`. Герои и их голоса описаны в [`cast.json`](cast.json).

| Поле сцены | Значения |
|---|---|
| `shot` | готовая постановка из `src/home/shots.tsx`: `dying`, `flashback`, `charge`, `sprint`, `lecture`, `toaster`, `pillow`, `dark`; холодильник (`src/home/frida.tsx`): `fourteen`, `inside`, `rounds`, `magnets`, `coldair`, `milkdoor`, `midnight`, `fifteen`; у остальных роликов-знакомств сцены названы по герою, например `tony-dial` (`src/home/<герой>.tsx`) |
| `lines` | реплики: `who` (герой), `text` (субтитр), `say` (как произнести), `style` (как сыграть), `gap` (пауза до), `gain` (громкость), `tempo` (темп, 1 = как записано), `cut` (оборвать последнее слово через столько секунд), `robot` (голос робота) |
| `music` | `sad`, `sneaky`, `run`, `happy`, `none` |
| `sfx` | звуки: `name`, `line`, `at` (`start`/`end`), `shift`, `gain`; список в `scripts/sound.py` |
| `tail` | пауза в конце сцены, секунды |
| `parts` | в какие версии серии входит сцена: `part1`, `part2`, `full` |
| `card` | строки надписи на чёрном экране, для сцены `card` |

Поле ролика `duck` задаёт, насколько музыка и звуки стихают под репликами: `0.85` = почти до тишины. Поле `flow: true` ведёт одну музыкальную тему через соседние сцены с одинаковым `music`, без перезапуска на каждой склейке.

Ролики-знакомства идут цепочкой, каждый заканчивается намёком на следующего героя: `003-toaster` → Фрида → `005-microwave` → `006-router` → `007-laptop` → `008-alarm` → `009-washer`. Затем идёт первый новичок, робот-пылесос Кевин: `010-vacuum`, в конце намёк на датчик дыма Стива. После него: `011-smoke` (Стив) → `012-treadmill` (Грета) → `013-kettle` (Долорес) → `014-mirror` (Винсент) → `015-elevator` (Отис). В конце последнего герои впервые едут вместе. Общий ролик `016-alive` знакомит сразу со всеми четырнадцатью, его сцены лежат в `src/home/alive.tsx`. Серия 2, `017-rules` («Rule Number One»): суд над Кевином и первое появление пульта Реми, сцены в `src/home/rules.tsx`. Серия 3, `018-witness` («The Sock Witness»): Реми рассказывает, кто уронил носок, сцены в `src/home/witness.tsx`.

Модели Стива, Греты, Долорес, Винсента и Отиса лежат в `src/home/newcomers.tsx`, сцены в файлах по имени героя.

Серия собирается в трёх версиях из одного файла: `python scripts/prepare.py videos/018-witness.json --part part1` (или `part2`, `full`). Без `--part` в ролик попадают все сцены подряд. Имена готовых файлов: `release` из файла серии и версия, например `S01E03_part1`.

`dying: true` у реплики: голос к концу замедляется и садится, как у прибора с севшей батарейкой.

Отобранные дубли реплик лежат в `voices/takes/`. Если текст, стиль или голос изменились, сервер запишет реплику заново.

### Лица

Лица рисует код (`src/home/faces.ts`). Чтобы заменить их картинками, положите в `public/faces/<герой>/` прозрачные PNG 512 x 512, где глаза и рот всегда на одном месте:

- `face-<эмоция>.png`: лицо целиком, пока герой молчит;
- `eyes-<эмоция>.png`: только глаза и брови, пока герой говорит;
- `mouth-M.png`, `mouth-e.png`, `mouth-A.png`, `mouth-O.png`, `mouth-E.png`, `mouth-F.png`: рот закрыт, чуть открыт, широко открыт, круглый, растянут, зубы на губе.

Эмоции: `calm`, `joy`, `anger`, `sad`, `fear`, `surprise`, `sarcasm`, `hurt`, `tired`, `special`.

## Устройство

`scripts/prepare.py` проверяет файл, озвучивает и считает тайминги → Remotion и Three.js (`src/`) рисуют кадры → `scripts/publish.sh` кладёт MP4 в Releases.

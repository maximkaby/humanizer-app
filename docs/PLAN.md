# План разработки Humanizer

Обновлено: 2026-12-10.

## Принятые решения

- **Поставщик AI для MVP — ZeroGPT Business API.** Один ключ даёт хуманайзер, детектор, грамматику, перефразирование и генерацию писем. Оплата по факту использования, без подписки.
  - Детектор стоит $0.042 за 1000 слов, хуманайзер $0.25 за 1000 входных слов.
  - Хуманайзер внутри ZeroGPT — это Undetectable.ai. Модель `v11sr` для английского, `v2` для остальных языков.
- **Основной язык текстов — английский.**
- **Платформа: пока только iPhone** (решение 2026-12-10). Дизайн в стиле iOS 26 Liquid Glass: системный таб-бар и стеклянные кнопки навигации (HUM-29).
- **Приложение не обращается к ZeroGPT напрямую.** Все запросы идут через наш сервер, по двум причинам:
  - API-ключ нельзя хранить в приложении;
  - ZeroGPT пускает запросы только с IP из whitelist.
- **Приложение знает только наш контракт `/v1/*`.** Поставщика меняем на сервере без обновления в сторах. Запасные варианты: WriteHuman, Undetectable Business, своя модель (например, `abacusai/Smaug-Humanizer-Dial`).
- **Позиционирование: «звучит как человек» / «естественный стиль».** Формулировки вроде «обмани Turnitin» не используем (риск отказа в App Store и Google Play).

---

## Часть 1. Сервер (прокси к ZeroGPT)

### Инфраструктура
- [ ] VPS со **статическим IP** (Hetzner или DigitalOcean, ~$5 в месяц). IP прописать в whitelist ZeroGPT.
- [x] Node + TypeScript, NestJS на адаптере Fastify (решено 11.12.2026, сначала был чистый Fastify). Код в этом репозитории, `apps/server` (монорепо на Turborepo, решено 11.12.2026). Общие типы — `packages/contract`.
- [ ] Секреты только в переменных окружения: `ZEROGPT_API_KEY`, ключ LLM для «In-Depth Analysis».
- [x] Healthcheck (`GET /health`), логи (pino, без текста пользователя), Dockerfile. Инструкция с Caddy для HTTPS — `apps/server/README.md`.
- [ ] Поднять на VPS и включить HTTPS.

### Контракт `/v1/*`
За основу взяты форматы Sapling, Undetectable и StealthGPT, свой формат не придумываем.

| Эндпоинт | Запрос | Ответ | Поставщик |
|---|---|---|---|
| `POST /v1/detect` | `{ text }` | `{ score, verdict, ai_words, total_words, sentences: [{ text, label }], feedback }` | ZeroGPT `POST /api/detect/detectText` |
| `POST /v1/humanize` | `{ content, readability, purpose, strength, language }` | `{ id, output, wordsSpent }` | ZeroGPT `POST /api/transform/humanize` (`skipRealtime: 1`) |
| `POST /v1/grammar` | `{ text }` | `{ text }` | ZeroGPT, grammar and spell check |
| `POST /v1/paraphrase` | `{ text, tone, language }` | `{ text }` | ZeroGPT, paraphrase |
| `POST /v1/email` | `{ points, tone, type, language }` | `{ text }` | ZeroGPT, email generator |
| `POST /v1/analysis` | `{ text, score, sentences }` | `{ summary }` | LLM: один абзац «In-Depth Analysis» |

- Ответы в camelCase, ровно в форме типов `@humanizer/contract` (решено 11.12.2026 вместо snake_case). Перефразирование у ZeroGPT берёт `tone`, а не уровень: highSchool → Simple, college → Standard, doctorate → Academic, journalist → Formal, marketing → Creative.
- Ошибки отдаём как `{ error: { code, message } }`. Коды:
  - `400` — неверный запрос;
  - `401` — не авторизован;
  - `402` — закончились слова;
  - `413` — слишком длинный текст;
  - `429` — превышен лимит запросов;
  - `500` — ошибка сервера.
- Перевод ответов: `AiService` в `apps/server/src/ai/ai.service.ts`. Он переименовывает поля (`content` → `string`, `readability` → `humanizerReadability`), разбирает обёртку `{ code, success, message, data }` и превращает `h` + `sentences` в метки предложений.
- Модель хуманайзера сервер выбирает сам: английский → `v11sr`, остальные языки → `v2`.

### Лимиты и защита
- [x] Общий rate limit: 60 запросов в минуту с одного IP.
- [ ] Rate limit по устройству или пользователю.
- [ ] Без аккаунта: до 100 слов. Бесплатный аккаунт: дневная квота слов. Платный: месячная квота. (Точные цифры решим вместе с пейволлом.)
- [x] Максимальная длина текста на запрос: `MAX_TEXT_CHARS`, по умолчанию 10 000 символов (413).

### Что выяснили по живым ответам ZeroGPT (11.12.2026)
Ответы сохранены в `apps/server/test/fixtures/zerogpt/`, скрипт записи — `apps/server/scripts/record-fixtures.ts`.
- [x] `/api/detect/detectText`: `sentences` приходит **пустым**, `h` — массив строк с ИИ-предложениями. Все предложения сервер получает сам, разбивая текст, и помечает те, что есть в `h`. Есть `fakePercentage` (78.7), `textWords`, `aiWords`, `feedback`. **Процента по предложению нет**, поле `score` не заполняем.
- [x] `/api/transform/humanize` (`skipRealtime: 1`) отвечает синхронно за ~6 с: `data.output`, плюс `readability`, `model`, `strength`, `status: "done"`.
- [x] Перефразирование: `/api/transform/paraphrase`, тело `{ string, skipRealtime: 1, tone }`, ответ в `data.message` (и `message_html` с подсветкой изменений). Уровней readability у него нет, только `tone`: Standard, Academic, Fluent, Formal, Simple, Creative, Engineer, Doctor, Lawyer, Teenager.
- [x] `/api/image/aiImageDetect`: `metadata` — массив `[метка, пояснение]`, а не строка.
- [ ] `/api/detect/textPlagiarism` 11.12 дважды вернул HTTP 200 с `success: false`: у ZeroGPT не ответил Copyscape (~58 с). В тексте ошибки ZeroGPT отдаёт свои логин и ключ Copyscape, поэтому сервер никогда не пересылает сообщения ZeroGPT клиенту. Записать успешный ответ повторно.
- [ ] Коллекция запросов на ошибки 402, 413 и 429.

### Как ответ ZeroGPT ложится на `DetectionResult`
Формат в приложении — `src/lib/ai/types.ts`, мок — `src/lib/ai/mock.ts`. Сервер отдаёт `/v1/detect` сразу в camelCase.

| Поле `DetectionResult` | Откуда |
|---|---|
| `aiScore` | `fakePercentage` из ZeroGPT, округлить до целого |
| `verdict` | считаем по `aiScore`: < 30 `human`, 30–70 `mixed`, ≥ 70 `ai` (`src/lib/ai/verdict.ts`) |
| `aiWords`, `totalWords` | из ответа ZeroGPT, если есть; иначе считаем по словам на сервере |
| `sentences[].text`, `.label` | `sentences` + `h` (предложения из `h` → `ai`, остальные → `human`) |
| `sentences[].score` | только если API его отдаёт (см. выше), не выдумываем |
| `checkedAt` | время на сервере, ISO 8601 |
| `analysis` | **не** из `/v1/detect`: отдельный `ai.analyze()` → `/v1/analysis` (LLM). Экран отчёта вызывает его сам, если анализа ещё нет, и сохраняет в историю (`setDetectionAnalysis`) |

Не из API вообще:
- **Detailed Scores** — локальный анализатор (2.2, HUM-8), функция `getDetailedScores` в `src/features/detector/detailedScores.ts`. Сейчас это заглушка от общей оценки. Готовые значения можно хранить в `HistoryItem.detailedScores`.
- **Моки** для разработки: `src/features/history/mockHistory.ts`. Первая проверка скопирована со скриншотов отчёта ZeroGPT (09.12.2026), в ней есть проценты у предложений — это может не совпасть с реальным API.

### Как ответ ZeroGPT по картинке ложится на `ImageDetectionResult`
Запрос ZeroGPT: `POST https://api.zerogpt.com/api/image/aiImageDetect`, заголовок `ApiKey`, тело `multipart/form-data` с полем `file`. Внутри ZeroGPT это детектор Undetectable. Проверено 10.12.2026 на фото из GPT Image: ответ пришёл за несколько секунд, `result` 99. Наш сервер отдаёт это как `/v1/detect-image`.

| Поле `ImageDetectionResult` | Откуда (`data.result_details.*`) |
|---|---|
| `aiScore` | `data.result` (0–100) |
| `verdict` | по `aiScore`, те же пороги, что у текста |
| `watermark` | `synthid` = `[label, confidence]`, например `["OpenAI GPT-Image-2 SynthID", 99.99]` → `{ found: true, label, confidence }`; `["No SynthID detected", 0]` → `{ found: false }` |
| `c2pa` | `c2pa.status`: `"Absent"` → `{ found: false }`, другое → `{ found: true, issuer }` |
| `classifier` | `ml_model` = `["AI Generated", 97.46]`; может прийти `null` |
| `sourceModel` | `source_model` = `{label: "GPT Image", confidence: 97.77}` |
| `textCheck` | `ocr` = `["OCR did not detect AI", 0]` → `{ aiDetected: false }` |
| `screenRecapture` | `warnings[type=screen_recapture].metrics.is_screen` |
| `metadata` | `metadata[0]`: `"No Information Detected"` → `{ found: false }`, другое → `{ found: true, label }` |
| `detectionStep` | `detection_step`: 3 — прошли все проверки, меньше — ZeroGPT остановился раньше |
| — | Поле не пришло, `null` или не того типа → в ответе его нет, приложение пишет «Не проверялось» (решено 12.12.2026) |
| `checkedAt` | время на сервере |
| `analysis` | **не** из ZeroGPT: у них `analysis_results` приходит `null` со статусом `pending`, а запроса, чтобы забрать его позже, нет. Делаем сами: `ai.analyzeImage()` → `/v1/analysis-image`, визуальная LLM смотрит на картинку и сигналы |

Что учесть:
- `heatmap_url` — подписанная ссылка, живёт ~5 минут. Если показывать тепловую карту, сервер скачивает её сразу и отдаёт свою ссылку.
- `file_url` — ZeroGPT хранит копию загруженной картинки у себя. Нужно упомянуть в политике приватности.
- Список генераторов не документирован; `source_model` показываем как есть.

---

## Часть 2. Функции приложения (по скриншотам ZeroGPT и конкурентов)

### 2.1 Отчёт детектора (экран «Analysis Report»)

| Блок | Что показываем | Откуда данные |
|---|---|---|
| **Общая оценка** | «96% AI Generated», цвет по зоне | `fakePercentage` из ZeroGPT |
| **Вердикт** | Зоны: < 30% — человек, 30–70% — «есть признаки ИИ» (неуверенность модели, а не смесь), > 70% — ИИ | Считаем из оценки |
| **Detailed Scores** | Writing Style, Vocabulary Patterns, Sentence Structure, Burstiness Index, Perplexity | **Считаем сами**, ZeroGPT их не отдаёт (см. 2.2) |
| **Sentence Breakdown** | Список предложений с меткой «Likely AI» / «Likely Human» | `sentences` + `h` из ZeroGPT. Процента по каждому предложению API не даёт: показываем метку, процент не выдумываем |
| **Подсветка в тексте** | ИИ-предложения выделены фоном | То же |
| **In-Depth Analysis** | 1 абзац: почему текст похож или не похож на ИИ | `POST /v1/analysis`, дешёвая LLM, доли цента |
| **Share / Download / Delete** | Поделиться, сохранить PDF, удалить из истории | Share: системное меню «Поделиться». Download: PDF генерируем на устройстве. Delete: убираем из `historySlice` |

- [ ] Привести мок `src/lib/ai/mock.ts` к новому формату ответа детектора.
- [ ] Сейчас мок считает `aiScore` как долю ИИ-предложений. Заменить на общую оценку документа.

### 2.2 Локальный анализатор (Detailed Scores)
Работает на TypeScript прямо в приложении, бесплатно. Каждая шкала объяснимая: по нажатию подсвечиваем слова или фразы, которые на неё повлияли.

| Шкала | Как считаем |
|---|---|
| Vocabulary Patterns | Доля слов из словаря «ИИ-клише» (*utilize, seamless, robust, cutting-edge, landscape, furthermore, delve…*) |
| Sentence Structure | Повторяющиеся начала предложений и однотипные конструкции |
| Burstiness Index | Разброс длины предложений: низкий разброс = похоже на ИИ |
| Writing Style | Шаблоны: «In today's…», вводные связки, канцелярит, тройные перечисления |
| Perplexity | Честно считается только через LLM с logprobs. На MVP либо не показываем, либо добавим позже через LLM на сервере |

- [ ] Шкалы показываем как «признаки», согласованные с общей оценкой, чтобы они не противоречили ей (например, 10% ИИ при 90% Vocabulary).

### 2.3 Хуманайзер
- [ ] Параметры: Readability, Purpose, Strength (Quality / Balanced / More Human).
- [ ] Подсветка изменённых слов: сравниваем исходный и переписанный текст по словам (diff) библиотекой `diff`. Она на чистом JS и работает в Expo Go.
- [ ] Кнопка «Проверить результат», которая прогоняет переписанный текст через `/v1/detect`.
- [ ] Позже: «другие варианты» для отдельного предложения, как у RealWrite.

### 2.4 Онбординг
- [ ] Экран «Sound like a human» со **статичным примером**: ИИ-текст, 96%, шкалы и кнопка. Цифры заранее заданы, живой анализ на онбординге не нужен.

### 2.5 Остальные инструменты
- [ ] Paraphrase (внутри вкладки Humanize) подключить к `/v1/paraphrase`.
- Решение 2026-12-10: старый дизайн удаляем целиком. Grammar, Email Writer, Solver и главный экран с карточками убираем, `/v1/grammar` и `/v1/email` не делаем. Новый дизайн — по записи приложения ZeroGPT: вкладки Text, Visual, Audio, Humanize, Plagiarism. Задачи ведутся в Linear (команда HUM).

### 2.6 Светлая и тёмная тема
Сейчас есть только тёмная тема: `Colors` в `src/constants/theme.ts` — статичный объект, в `app.json` стоит `userInterfaceStyle: "dark"`. `Colors.*` используется примерно в 100 местах.
- [ ] Светлая палитра с теми же ключами, что у тёмной (`background`, `surface`, `text`, `accent` и т.д.). Проверить контраст акцентных цветов на светлом фоне.
- [ ] Хук `useTheme()` выбирает палитру. Стили, которые зависят от цвета, перевести с `Colors.*` на значения из хука.
- [ ] По умолчанию тема следует системной. В настройках выбор «Системная / Светлая / Тёмная» хранится в `settingsSlice` так же, как язык (`null` — как в системе).
- [ ] `app.json`: `userInterfaceStyle: "automatic"`. Статус-бар, фон навигации и сплэш тоже меняются вместе с темой.
- [ ] Делать до отчёта детектора и хуманайзера, чтобы новые экраны сразу писались под обе темы.

---

## Часть 3. Подключение приложения к серверу
- [x] `apps/mobile/src/lib/ai/http.ts`: реализация `AiClient` через `fetch`, адрес из `EXPO_PUBLIC_API_URL`.
- [x] `apps/mobile/src/lib/ai/index.ts`: сервер, если задан `EXPO_PUBLIC_API_URL`, иначе мок. Анализ (In-Depth Analysis) пока на моке.
- [ ] Обработка ошибок 402 (закончились слова → пейволл), 413 и 429 в UI.

## Часть 4. Качество
- [ ] Набор из 20–30 английских ИИ-текстов (GPT, Claude, Gemini).
- [ ] Прогон: хуманайзер ZeroGPT → проверка в GPTZero, Pangram, Originality. Цель — ниже серой зоны (< 40%) без потери смысла.
- [ ] Повторять после смены модели или параметров.

---

## Задачи на стороне владельца проекта
- [ ] Регистрация в ZeroGPT, пополнение баланса API на $10–20, API-ключ.
- [ ] VPS со статическим IP, прописать IP в whitelist ZeroGPT.
- [x] Решить, где лежит код сервера: `apps/server` в этом репозитории.

## Позже (после теста рынка)
- При объёме > ~116 тыс. слов в месяц сравнить с WriteHuman. Запросить у Undetectable тариф Business (оптовая цена, white-label).
- Свой хуманайзер на открытой модели (`abacusai/Smaug-Humanizer-Dial`, `jialinyyzz/humanizer`) на арендованном GPU.
- Свой детектор (desklib на CPU) вместо ZeroGPT.

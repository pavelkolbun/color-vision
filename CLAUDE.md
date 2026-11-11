# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Веб-приложение Color Vision of Life (магазин алмазной мозаики): Next.js 16 App Router, React 19, Tailwind v4, TypeScript (`strict: false`). Проект растёт в продакшн-веб: со временем моки заменяются реальным API.

## Команды

- `npm run dev` — dev-сервер на :3000
- `npm run lint` — это `tsc --noEmit` (ESLint нет)
- `npm run format` / `npm run format:check` — Prettier
- `npm run build` — перед завершением крупных изменений: ловит ошибки SSR/пререндера, которые `tsc` не видит

## Архитектура

- Всё состояние и бизнес-логика — в `src/context/AppContext.tsx` (клиентский провайдер в `src/app/layout.tsx`). Шапка, футер, нижняя навигация и модалки живут в layout, страницы в `src/app/**/page.tsx` только монтируют компонент раздела.
- URL — источник истины для навигации. `activeTab`, `selectedProductModal` вычисляются из `pathname`; `setActiveTab`/`openProductPage` делают `router.push`. Соответствие разделов и путей — только в `src/lib/routes.ts`; новый раздел = запись там + `page.tsx`.
- Данные — моки из `src/data/mockData.ts`, сохраняются в `localStorage` (ключи `cvl_*`) через `usePersistentState`. Никогда не читать `localStorage`/`window` при рендере или в инициализаторе `useState` — это ломает SSR и гидрацию; только в эффектах и обработчиках.
- Компоненты с хуками/контекстом помечены `'use client'`. Метаданные страниц (`metadata`, `generateMetadata`) — в серверных `page.tsx`. `params` в Next 16 — Promise.
- Раскладка `src/`: `api/` — запросы к бэкенду (пока моки с той же сигнатурой, что у будущего запроса), по файлу на домен; `lib/` — константы, справочники и чистые функции без побочных эффектов; `data/mockData.ts` — начальные мок-данные для состояния.
- При замене моков на API держать запросы в `src/api`, не в компонентах UI. Контракт бэкенда — OpenAPI в `doc/api.json` (папка в .gitignore, есть только локально).

## Стили

- Только утилиты Tailwind в `className`. `src/app/globals.css` — для `@theme`, базовых стилей и анимаций.
- Брендовые значения выносить в `@theme` и использовать токены; не добавлять новых hex (`bg-[#f8f9fc]`) прямо в разметку. Шрифты уже токены: `font-sans` (Plus Jakarta Sans), `font-display` (Unbounded), подключены через `next/font`.
- Порядок классов наводит `prettier-plugin-tailwindcss` — не сортировать вручную.

## Требования

- ТЗ: `doc/tz.txt` (текст, UTF-8; `doc/` в .gitignore, есть только локально). Целевой стек в ТЗ — React Native + Laravel; для веба берём оттуда функциональность и правила, не стек. Для экранов предусматривать состояния из ТЗ: загрузка, ошибка, пусто, нет сети, недоступно, повтор.
- Тексты интерфейса — на русском.

## Figma

- Макеты в Figma — только для чтения. Не редактировать их ни при каких условиях: никаких `use_figma`, `send_code_to_figma`, `html_to_figma`, `upload_assets`, `add_code_connect_map`, `send_code_connect_mappings`, `create_new_file` и других инструментов, изменяющих файлы Figma. Разрешены только чтение: `get_design_context`, `get_screenshot`, `get_metadata`, `get_variable_defs`, `search_design_system` и т.п.

# Що має знати продакт-менеджер при розробці ШІ-агентів

Доповідь у вигляді вертикальної презентації: reveal.js (scroll view), React, TypeScript, Vite.

**Дивитися: https://fearless-lark.github.io/ai-agents-for-product-managers/**

```bash
npm install
npm run dev      # http://127.0.0.1:5180
npm run check    # перевірка типів
npm run build    # статична збірка в dist/
npm run deploy   # збірка й публікація на GitHub Pages
```

У режимі `dev` доступна панель [Agentation](https://www.npmjs.com/package/agentation) для коментарів просто на слайдах. Щоб коментарі отримував агент, запустіть поруч `npx agentation-mcp@1.3.2 server`. У збірку панель не потрапляє.

## Де що лежить

- `src/slides/` — слайди за розділами, порядок задають масиви наприкінці файлів
- `src/components/AgentFlow.tsx` — інтерактивна схема флоу агента
- `src/components/ToolMap.tsx` — схема інструментів
- `src/components/Rail.tsx` — навігація справа; новий блок починає слайд із полем `section`
- `src/components/ui.tsx` — каркас слайда, чат, картки, таблиця
- `src/styles.css` — кольори, шрифти й розмітка

Магазин, діалоги й цифри у кейсі вигадані. Шрифт Montserrat має ліцензію SIL OFL.

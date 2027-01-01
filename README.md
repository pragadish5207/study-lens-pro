# Study-Lens Pro

An offline-first, privacy-first AI study tutor and exam prep companion built by **Pragadishwar ([pragadish5207](https://github.com/pragadish5207))**.

**Live App:** [https://study-lens-pro.vercel.app/](https://study-lens-pro.vercel.app/)

## Features

- **Hybrid AI Modes**
  - **Offline Mode (Privacy Mode):** Runs local in-browser models via `@mlc-ai/web-llm` in a Web Worker. Notes, chats, and downloaded weights stay on your device.
  - **Fast Mode (Online Mode):** Serverless `/api/fast-chat` powered by Gemini with hourly Upstash Redis rate limiting (Guest 20/hr, Google Sign-In 50/hr, Admin Unlimited) and optional BYOK Gemini API key bypass.
- **4 Study Modes**
  - **Concept Guide:** Fresher-friendly, one-topic-at-a-time breakdowns with worked examples and quick understanding checks.
  - **Practice Drills:** Progressive `Easy → Medium → Hard` numerical/practical problems and `Very Hard` theory challenges with step-by-step feedback.
  - **Cheat Sheet:** Concise, high-yield formulas, shortcuts, and common exam traps.
  - **Mock Exam:** Exam-style quizzes that track missed topics for revision.
- **Knowledge Memory Bank:** Save notes, upload `.txt`/`.md` files, tag weak topics, search/filter, and export JSON locally in `localStorage`.

## More by Pragadishwar

- **[Legal-Lens Pro](https://legal-lens-dun.vercel.app/)** — AI-powered contract and legal document risk analyzer.
- **[Zero to SEO](https://pragadish5207.github.io/zero-to-seo/)** — Practical SEO guide and toolkit.

## Author

Built by **Pragadishwar** ([@pragadish5207](https://github.com/pragadish5207)).

## Local Development

```bash
npm install
npm run dev
npm run build
```

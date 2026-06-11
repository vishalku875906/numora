# CalcVerse — Enterprise Architecture & Delivery Spec

> **CalcVerse — The Calculator Universe.** The largest calculator ecosystem: 2895+ working calculators today, designed to scale to unlimited tools, 10M+ users and 100M+ calculations.

This document is the **complete blueprint** for the production platform. The shipped ZIP is a fully working **static front-end** (every calculator runs offline now) plus a **client-side simulation** of accounts/admin/analytics. Everything that needs a server (real OAuth, payments, LLM/AI, Postgres/Redis/Elasticsearch, public API, 100k–1M live SEO pages) is fully specified here so a team (or you) can stand up the backend.

---

## 1. What is delivered now vs. what needs a backend

| Capability | In the ZIP (works offline) | Needs backend |
|---|---|---|
| 2895+ calculators, formula engine, validation, charts, tables | ✅ | — |
| Export: PDF, Excel/CSV, JSON, XML, Print | ✅ | — |
| Premium UI: glassmorphism, neumorphism, M3, light/dark/auto, animations, skeletons | ✅ | — |
| Homepage: hero, search, AI assistant, trending/popular/recent, category grid | ✅ | — |
| Advanced tool pages: formula, explanation, examples, FAQ, related, reviews, ratings, share | ✅ | — |
| No-code calculator builder (fields + formula + save) | ✅ (local) | persistence/sharing |
| Accounts: signup/login, OTP, social buttons, favorites, history, collections, dashboard | ✅ (localStorage demo) | real auth/DB |
| Admin panel: tools, pages/policies, users, settings, analytics + module specs | ✅ (localStorage demo) | real control + DB |
| SEO: meta, OpenGraph/Twitter, JSON-LD (WebApplication/Breadcrumb/FAQ), sitemap, robots, canonical | ✅ | 100k–1M programmatic pages |
| Multilingual UI scaffold (9 languages, RTL) | ✅ | full content auto-translation |
| Monetization: AdSense slots, premium gating UI, pricing page | ✅ (placeholders) | live ads + payments |
| AI: offline assistant (find tool / explain) + voice (Web Speech API) | ✅ | LLM generators |
| Public/Private REST + GraphQL API, webhooks | 📄 spec only | implement |
| Security: JWT, OAuth, RBAC, 2FA, encryption, audit logs, rate limiting, DDoS | 📄 spec only | implement |

---

## 2. Tech stack

**Frontend (production target):** Next.js (App Router) + React + TypeScript + TailwindCSS, SSR/ISR for SEO, PWA.
**Backend:** Node.js + NestJS (modular), REST + GraphQL (Apollo).
**Data:** PostgreSQL (primary), Redis (cache/sessions/rate-limit), Elasticsearch (calculator + content search).
**Storage:** AWS S3 (uploads, generated PDFs, og-images).
**AI:** LLM provider (OpenAI/Anthropic) behind an `ai-service`; Web Speech API on the client for voice.
**Infra:** Docker images, Kubernetes (HPA), CDN (CloudFront/Cloudflare), CI/CD (GitHub Actions).

> The **shipped static build** is framework-free vanilla JS/CSS so it loads instantly on every device and works with no server. The Next.js version reuses the same calculator engine and design tokens.

---

## 3. High-level architecture

```mermaid
flowchart LR
  U[Users: mobile / tablet / desktop] -->|HTTPS| CDN[CDN + WAF/DDoS]
  CDN --> FE[Next.js SSR/ISR + PWA]
  FE -->|REST/GraphQL| GW[API Gateway / NestJS]
  GW --> AUTH[Auth service: JWT/OAuth/2FA]
  GW --> CALC[Calculator service + formula engine]
  GW --> AI[AI service: generators + chat]
  GW --> CMS[Blog/CMS service]
  GW --> PAY[Billing: Stripe/Razorpay]
  GW --> ANALYTICS[Analytics service]
  CALC --> PG[(PostgreSQL)]
  AUTH --> PG
  CMS --> PG
  GW --> REDIS[(Redis cache/sessions)]
  CALC --> ES[(Elasticsearch)]
  AI --> LLM[(LLM provider)]
  GW --> S3[(AWS S3)]
  ANALYTICS --> CH[(ClickHouse/PG events)]
```

---

## 4. Database schema (ER diagram)

```mermaid
erDiagram
  USERS ||--o{ CALCULATIONS : performs
  USERS ||--o{ FAVORITES : has
  USERS ||--o{ COLLECTIONS : owns
  USERS ||--o{ REVIEWS : writes
  USERS ||--o{ SESSIONS : opens
  USERS ||--o{ SUBSCRIPTIONS : buys
  ROLES ||--o{ USERS : grants
  CATEGORIES ||--o{ CALCULATORS : groups
  CALCULATORS ||--o{ CALC_FIELDS : defines
  CALCULATORS ||--o{ CALCULATIONS : produces
  CALCULATORS ||--o{ REVIEWS : receives
  COLLECTIONS ||--o{ COLLECTION_ITEMS : contains
  CALCULATORS ||--o{ COLLECTION_ITEMS : referenced
  POSTS ||--o{ COMMENTS : has
  AUTHORS ||--o{ POSTS : writes
  POSTS }o--o{ TAGS : tagged
  PLANS ||--o{ SUBSCRIPTIONS : sold
  USERS ||--o{ API_KEYS : issues
  USERS ||--o{ AUDIT_LOGS : triggers
  LANGUAGES ||--o{ TRANSLATIONS : provides
  CALCULATORS ||--o{ TRANSLATIONS : localized
```

### Core tables (columns + indexes)

- **users**(id PK, email UNIQUE, name, password_hash, provider, role_id FK, two_factor_secret, status, created_at) — idx(email), idx(role_id)
- **roles**(id PK, name, permissions JSONB) — RBAC: `user`, `pro`, `admin`, `superadmin`
- **sessions**(id PK, user_id FK, refresh_token_hash, ip, ua, expires_at) — idx(user_id), TTL in Redis
- **categories**(id PK, slug UNIQUE, name, icon, description, sort) — idx(slug)
- **calculators**(id PK, slug UNIQUE, category_id FK, name, intro, formula, options JSONB, faqs JSONB, status, version, created_at) — idx(slug), idx(category_id), ES-indexed(name, keywords)
- **calc_fields**(id PK, calculator_id FK, key, type, label, config JSONB, conditional JSONB, sort) — idx(calculator_id)
- **calculations**(id PK, user_id FK NULL, calculator_id FK, inputs JSONB, results JSONB, created_at) — idx(user_id), idx(calculator_id), partition by month (100M+ rows)
- **favorites**(user_id FK, calculator_id FK, created_at) — PK(user_id, calculator_id)
- **collections**(id PK, user_id FK, name, created_at); **collection_items**(collection_id FK, calculator_id FK)
- **reviews**(id PK, calculator_id FK, user_id FK, rating INT, body, status, created_at) — idx(calculator_id)
- **posts**(id PK, slug, author_id FK, title, body, status, published_at), **tags**, **post_tags**, **comments**, **authors**
- **plans**(id PK, code, price_cents, interval, features JSONB); **subscriptions**(id PK, user_id FK, plan_id FK, status, provider_ref, current_period_end)
- **api_keys**(id PK, user_id FK, key_hash, scopes, rate_limit, last_used_at)
- **audit_logs**(id PK, actor_id FK, action, target, meta JSONB, ip, created_at) — idx(actor_id, created_at)
- **languages**(code PK, name, rtl BOOL); **translations**(id PK, language_code FK, entity_type, entity_id, field, value)
- **events**(id, type, user_id, calculator_id, country, device, ts) — analytics (ClickHouse or partitioned PG)

**Scale:** partition `calculations`/`events` by month; read replicas; Redis for hot reads; Elasticsearch for search; S3 for blobs. Targets: 10M+ users, 100M+ calculations.

---

## 5. Calculator engine

- **Schema-driven:** each calculator = metadata + ordered `fields` + `formula` + `faqs` + `options`.
- **Field types:** text, number, email, dropdown, radio, checkbox, date, time, slider, range, upload, multi-select.
- **Dynamic/conditional fields:** `config.showIf` rules; **validation:** min/max/required/regex.
- **Formula engine:** safe expression evaluator (whitelisted Math + field keys). The static build uses a sandboxed `Function`; production uses a parsed AST evaluator (no `eval`).
- **Outputs:** KPIs, charts (line/bar/pie/gauge/progress), breakdown tables; **export:** PDF/Excel/CSV/JSON/XML/Print.
- **Scales to unlimited** because calculators are data, not code (the no-code builder + admin create them).

---

## 6. AI ecosystem (`ai-service`)

| Feature | Now (offline) | Production |
|---|---|---|
| Chat assistant | rule-based over tool registry | LLM with tool/function calling |
| Voice assistant | Web Speech API (STT+TTS) | + server transcription fallback |
| Calculator generator | — | prompt → calculator schema JSON |
| Formula generator | — | prompt → validated formula |
| Explanation generator | template | LLM step-by-step |
| Article writer | — | SEO blog drafts |
| FAQ generator | static FAQs | LLM-generated, reviewed |

Guardrails: output schema validation, rate limits, moderation, human review before publishing AI content.

---

## 7. SEO strategy

- Per-page dynamic meta, canonical, OpenGraph + Twitter, JSON-LD (**WebApplication + BreadcrumbList + FAQPage**), auto **sitemap.xml** + **robots.txt** (all in the static build).
- **Programmatic SEO to 100k–1M pages:** generate pages for calculator × locale × use-case/value variants (e.g. “EMI for ₹20,00,000 at 8.5%”), each with unique meta + structured data, served via Next.js ISR and a sharded sitemap index.
- Core Web Vitals: SSR/ISR, image optimization, code-splitting, CDN, prefetch.

---

## 8. Security

JWT access + refresh (rotating), OAuth (Google/Apple/Facebook), OTP (email/SMS), optional **2FA (TOTP)**; **RBAC** via roles/permissions; encryption in transit (TLS) + at rest (KMS); **audit logs**; **rate limiting** (Redis token bucket) + **DDoS** protection at CDN/WAF; input validation, CSP, CSRF, secret management.

---

## 9. Monetization

Google AdSense slots (placed in build), affiliate blocks, sponsored listings, **Premium membership** (ad-free + premium calculators), **paid calculators**, **API plans** (Free/Pro/Enterprise), enterprise/white-label. Billing via Stripe/Razorpay + webhooks → `subscriptions`.

---

## 10. Admin panel modules

Dashboard · Calculator Manager · Formula Manager · User Manager · SEO Manager · Blog Manager · AI Manager · Revenue Manager · Ad Manager · Analytics Manager · Translation Manager · API Manager · Security Manager · Settings Manager. (All present in the static admin as working tabs or spec panels.)

---

## 11. Production folder structure

```
calcverse/
  apps/
    web/                 # Next.js front-end (reuses design tokens + engine)
    api/                 # NestJS backend
  packages/
    calc-engine/         # shared formula engine + field types
    ui/                  # design system (glass/neu/M3 tokens, components)
    config/              # eslint/tsconfig/tailwind preset
  services/
    ai-service/  cms-service/  analytics-service/  billing-service/
  infra/
    docker/  k8s/  terraform/  github-actions/
  db/ migrations/  seeds/
```

---

## 12. User & UX flows

- **Discover → use:** search/AI/category → tool page → input → result → export/share/save.
- **Account:** signup/login/OTP/social → favorites/history/collections/dashboard → (optional) upgrade.
- **Builder:** add fields → keys → formula → test → save → (prod) publish.
- **Admin:** login → manage tools/pages/users/SEO/AI/revenue → audit.

---

## 13. Development roadmap

1. **Phase 0 (shipped):** static front-end, 2895+ tools, premium UI, client-side accounts/admin/builder, SEO, PWA.
2. **Phase 1:** NestJS API + Postgres + auth (JWT/OAuth/OTP), migrate accounts/favorites/history server-side.
3. **Phase 2:** Admin → real control (DB-backed tools/pages/policies), Elasticsearch search, Redis cache.
4. **Phase 3:** AI service (LLM generators + chat), CMS/blog, multilingual auto-translation.
5. **Phase 4:** Billing + monetization, public/private API + GraphQL + webhooks, programmatic SEO (100k–1M).
6. **Phase 5:** Analytics service, security hardening (2FA/RBAC/audit/rate-limit/WAF), K8s autoscale, observability.

---

## 14. Run the static build

Any static host or local server:

```
npx serve .        # or: python3 -m http.server 8080
```

Then open `index.html`. Admin at `admin.html` (default password **admin123** — change in Settings).

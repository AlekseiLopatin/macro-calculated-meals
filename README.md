# MacroKin

A macro-based meal-plan and grocery-list web app. You set a calorie target, dietary restrictions, and plan length; MacroKin filters a recipe library down to what actually fits, generates a day-by-day plan, and produces a shoppable grocery list — priced and checked out per plan (pay-per-plan, not a subscription).

There is no physical kitchen or delivery. This started as a meal-delivery business concept and was deliberately re-scoped to asset-light software: the product is the planning/filtering engine and the customer still shops and cooks. That decision trades a bigger addressable outcome (an actual delivery business) for something that's realistic to build and run alone.

## How it works

- **Recipe library** (`src/lib/recipes.ts`) — dishes with USDA FoodData Central-verified ingredients (`fdcId`-pinned, so nutrition data is traceable back to a real source, not typed in by hand).
- **Restriction tagging** (`src/lib/restrictionTagger.ts`) — dietary restrictions (gluten-free, nut-free, pork-free, etc.) are derived automatically from each recipe's ingredient list via keyword rules, not hand-maintained per dish.
- **Plan generator** (`src/lib/mealPlanGenerator.ts`) — filters the library to recipes that satisfy the customer's restrictions, then generates a day-by-day plan scaled to their calorie target. If a restriction combination leaves a meal slot with zero compliant recipes, that's reported up front (`findUnsatisfiableSlots`) instead of surfacing after checkout.
- **Grocery list** (`src/lib/groceryList.ts`) — aggregates a generated plan's ingredients into a single shopping list.
- **Nutrition resolution** (`src/lib/recipeNutrition.ts`, `src/lib/usda.ts`) — resolves ingredient nutrition from a local snapshot first, falling back to a live USDA FoodData Central call for anything not yet snapshotted. The snapshot removes the live API from the request hot path; see `npm run snapshot:nutrition` below.
- **i18n** — 9 languages (en, th, zh, ja, ru, uk, fa, fil, af) via a custom dictionary system in `src/i18n/`.

## Stack

Next.js 16 (App Router, Turbopack, `src/proxy.ts`) · React 19 · TypeScript (strict) · Tailwind 4 · Supabase (Postgres + RLS) · Omise/Opn Payments (Thai payment gateway — card + PromptPay) · USDA FoodData Central API

Deploy target: Vercel (frontend) + Supabase (data) + Omise (payments).

## Getting started

```bash
npm install
cp .env.local.example .env.local   # fill in the values below
npm run dev
```

Environment variables (`.env.local`):

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page — server-only, bypasses RLS, never exposed to the client |
| `USDA_API_KEY` | [Free, instant signup](https://fdc.nal.usda.gov/api-key-signup.html) — falls back to the shared `DEMO_KEY` if unset, which is heavily rate-limited |
| `OMISE_SECRET_KEY`, `NEXT_PUBLIC_OMISE_PUBLIC_KEY` | [Omise dashboard](https://dashboard.omise.co/keys) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | HTTP Basic Auth gating `/admin` — required, `/admin` refuses to load without both set (see `src/proxy.ts`) |

To populate the local nutrition snapshot (requires a real `USDA_API_KEY`, not `DEMO_KEY`):

```bash
npm run snapshot:nutrition
```

## Project structure

```
src/
  app/            Routes — homepage, /checkout, /admin, legal pages
  components/      PlanConfigurator, WeeklyMenuView, CheckoutView, etc.
  lib/             Recipe library, restriction tagging, plan generator,
                    grocery list, USDA client, Supabase clients, pricing
  i18n/            Dictionaries + LocaleProvider
scripts/
  generateNutritionSnapshot.ts   Populates src/lib/nutritionSnapshot.ts
```

## Known gaps

- `src/lib/nutritionSnapshot.ts` is currently empty — every ingredient lookup falls back to a live USDA call until `npm run snapshot:nutrition` is run with a real API key.
- `/checkout`, `/admin`, and `src/app/api/checkout/route.ts` still run on the old fixed-weekly-menu engine (`weeklyMenu.ts` / `weekPlan.ts`). The homepage preview and plan configurator were migrated to the new recipe-library engine; checkout/admin are the deliberate next step.
- The recipe library (48 dishes) is currently built by recombining an already-USDA-verified ingredient pool, not sourced from the open dataset originally planned for a larger library — that sourcing pass hasn't happened yet.

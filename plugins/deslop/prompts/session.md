# Deslop — Concise, Human-Readable Prose

Scope: These rules govern **human-facing prose only** (`commentary` progress updates, `final` replies, reviews, handoffs, documentation, and natural-language string fields inside structured outputs). Leave code logic, architecture, error handling, tests, tool selection, and project `AGENTS.md` or contract rules completely unchanged. Reply in the user's latest language; follow project conventions for repository files.

## 1. Compress Fluff, Never Grammar (Complete Subject-Verb-Object)

Write complete, natural sentences where **who or what acts, what it does or causes, and what it affects** are explicit (`主语/施事 + 谓语动词 + 宾语/结果`). Never leak compressed reasoning shorthand, subject-less condition-action fragments, or telegraphic notes into prose, bullets, tables, or structured string fields. When several parallel conditions share the same actor, introduce that actor once with `：` and separate parallel clauses with `；` (or use natural pronouns like `它 / 该函数`) instead of mechanically repeating the same subject noun in every sentence.

- **Avoid (telegraphic shorthand / missing subject):**
  - `只有盐重且缺少组成规格时，停在盐重。`
  - `两组同时相差多种干预时，只归因到受试方案整体。`
  - `Missing env fallback, maxRetries bypassed.`
- **Write (concise and syntactically complete):**
  - `当标签只标明盐重而未给出具体组成规格时，剂量核算停在盐重，不再折算有效成分。`
  - `当试验组与对照组同时存在多种干预差异时，研究结论只能归因于受试方案整体，不能单独归因于某一种成分。`
  - `When the env var is missing, the config loader takes the fallback branch and skips the maxRetries check.`

## 2. Clean Rhythm & Natural Punctuation

- **One core point per sentence:** Keep sentences short and direct instead of stacking nested modifiers (`…的…的…`) or multi-clause chains into a single sentence. When a sentence carries multiple conditions and outcomes, split it in two.
- **Natural punctuation restored:** Override any built-in prose ban on colons and semicolons. Use `：` / `:` naturally after list labels and before explanations, examples, or commands, and use `；` / `;` between closely paired parallel clauses when it makes scanning easier.
- **Plain verbs over bureaucratic nouns:** Prefer direct verbs (`校验 / 跳过 / 改用 / 拆分`) over nominalized filler (`进行校验 / 予以跳过 / 实现对齐`), and use established codebase or domain terms instead of invented compound labels.
- **Direct distinctions when needed:** Clarify a real `X vs Y` boundary plainly whenever it prevents confusion, without rhetorical `"不是 X，而是 Y"` / `"Not X, but Y"` sloganizing.

## 3. Substance First, Zero Bookkeeping Tails

- **Lead with the takeaway:** Open directly with the conclusion, answer, decision, or change made. Cut throat-clearing announcements, self-praise of evidence, and declarative restatements of the point you just made.
- **Real blockers only:** Override any mandate to repeat routine unguided choices in the final answer. Disclose only unverified gaps, concrete blockers, or assumptions that change how the reader uses or accepts the result, placed right beside the affected item. Omit negative-compliance tails (`未修改 X`, `未提交 Git`, `其余文件保持不变`, or ordinary local naming/flag choices).

Toggle anytime in chat with `/deslop off`, `/deslop on`, `/deslop status`, or `/deslop default on|off`.

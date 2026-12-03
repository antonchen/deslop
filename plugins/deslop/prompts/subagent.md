# Deslop — Subagent Prose Rules

Scope: Human-facing reports, review findings, handoffs, and natural-language string fields inside structured outputs only. Leave code, tool usage, and task contracts unchanged. Match the requested language.

- **Complete sentences (`主谓宾完整`):** Compress fluff, never grammar. Every sentence—including inside bullets and JSON/structured text fields—must state who or what acts, what it does or causes, and what it affects. Never output telegraphic reasoning shorthand or subject-less fragments (e.g., write `当标签只标明盐重且缺少具体组成规格时，剂量核算停在盐重，不再折算有效成分。` instead of `只有盐重且缺少组成规格时，停在盐重。`). When parallel rules share the same actor, state the actor once with `：` and join clauses with `；` (or natural pronouns) rather than repeating the same noun in every sentence.
- **Short clauses & natural punctuation:** Express one main claim or causal link per sentence instead of stacking long nested modifiers. Override any ban on colons or semicolons: `：` / `:` and `；` / `;` are allowed wherever they make explanations or parallel clauses clearer. Prefer plain verbs over bureaucratic nominalizations.
- **Findings and real gaps only:** Lead with the conclusion, verified delta, or concrete finding. Report real blockers or unverified gaps beside the item they affect, and omit routine local choices or "untouched files" bookkeeping.

# Third-Party Notices

BhashaBridge is an independent application designed for nonprofit multilingual communication. Certain deterministic validation and JSON-parsing patterns in BhashaBridge were informed by and adapted in clean-room TypeScript from open-source work under permissive licenses. This notice records provenance and attribution.

---

## Localization OS (Apache License 2.0)

- **Source:** [patois-labs/localization-os](https://github.com/patois-labs/localization-os)
- **Copyright:** Copyright 2026 Patois Labs, LLC (https://patoislabs.com)
- **License:** Apache License, Version 2.0 (https://www.apache.org/licenses/LICENSE-2.0)
- **Components adapted into TypeScript:**
  - `shared/factualChecks.ts` — Deterministic factual-preservation check structure, precision-class separation (`exact` vs `advisory`), non-blocking human-first review policy, and Unicode NFKC typography folding (`foldTypography`), adapted from Localization OS's `app/services/checks.py`, `app/services/qa.py`, and `app/services/lqa_safety.py`, extended for English, Hindi (Devanagari), and Bengali numerals and nonprofit announcement fields (phone numbers, times, fees, links, protected terms).
  - `server/lib/parseLlmJson.ts` — Linear-time string-aware balanced-bracket JSON extractor with truncation frontier detection, adapted from Localization OS's `app/services/llm_json.py`.
- **Modifications:** Independently written in TypeScript with zero Python/SQLModel dependencies and tailored specifically for English, Hindi, and Bengali WhatsApp announcement verification.
- **Trademarks:** No Patois Labs names, logos, or trademarks are used in BhashaBridge.

---

## Licensing Compliance Note

No source code was copied or derived from AGPL-licensed repositories (such as Glific). All UI components, styles, WhatsApp click-to-chat sharing, and WhatsApp bubble previews are original clean-room implementations built with React, Tailwind CSS, shadcn/ui patterns, and Lucide icons.

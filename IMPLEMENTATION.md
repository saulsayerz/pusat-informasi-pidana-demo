# Approved plan implementation

The approved December 2026 plan extends the existing frontend demo. Catalogue, metadata and reader exports now live in separate modules while the old import path and hash routes remain supported. All legal text, changes and statistics remain labelled sample/simulation data.

- Home totals use the same public catalogue as search, including published local records.
- Catalogue browse links apply existing subject/theme, kind and year URL filters.
- Global accessibility Sheet saves normal/large text and high contrast locally, resets defaults, links to the statement and restores trigger focus after dismissal. Storage failure keeps preferences for the session with an explanation.
- Data warehouse Grafik/Tabel tabs, count and CSV share the existing filtered result array. Shared tabs now use a light semantic surface and readable inactive text. Result count changes are announced.
- Metadata and article pages retain existing behavior following review.
- Local `docs/PRD.md` records inventory, primary disability personas and optional reader contracts. That source-material folder remains excluded by the repository's existing ignore rule.

## Verification evidence

Browser evidence is saved locally under `artifacts/implementation-review/`: desktop/mobile renders of home, catalogue, metadata, articles and data, plus a filtered CSV.

Checked home, catalogue, metadata, article list and data at 320, 390, 768 and 1440 CSS pixels: no page-wide overflow. Catalogue year browse restored on refresh. Accessibility preferences persisted after refresh, reset correctly, and closing the panel restored trigger focus. Article detail opened successfully and reflowed with 200% text at 320 pixels with reduced motion enabled. Filtering Data Pidana from 2023 produced 2 entries, 2 table body rows and the same 2 CSV records; a 2099 filter produced zero results. Browser console showed development informational logs only during those checks.

This is a targeted engineering and visual review, not WCAG certification, a full assistive technology audit or testing with disabled participants. Text enlargement was checked through root text sizing; browser chrome zoom was not independently exercised.

## PDF deliverables

Latest package: `artifacts/icjr-final-v6/ICJR — Lima PDF A4 — Revisi Terbaru.zip`. Profil Team remains four pages, removes education cohort years, preserves ITB and major, adds BCA — Infra — Oktober 2026–sekarang and the official BCA mark, and lists five Fajar roles newest first. All PDF pages were rendered. The four other final PDFs were compared directly against v5 and are byte identical. ZIP membership is exactly five PDFs with no ODT. Build scripts, render evidence and verification files are retained in that version folder. Existing untracked artifacts were preserved.

Reader integration checks: KUHP now demonstrates Buku → Bab → Bagian → Paragraf → Pasal and initial/revised simulated versions. The version timeline and selector retain available section IDs. Missing sections display a notice and focus the first available leaf. Mobile Accordion navigation closes its Sheet on selection. Unit citation copy and structured author/editor/update/reference/comment/citation display were exercised. Legacy unit IDs and initial sample prose remain supported. Reader reflow was checked at all four widths; desktop/mobile renders are in the evidence folder. The final production build and `git diff --check` pass. Browser console: zero errors and warnings during the recorded session.

## Catalogue polish follow-up

Replaced the oversized browse box with a compact native disclosure. Expanded groups align labels in a fixed desktop column and wrap choices with consistent 44px targets; mobile stacks labels above choices. Active choices have both a check mark and selected styling. Browse links preserve other applied filters, toggle a selected value off, and move focus to results after activation. Removed unused imports/helpers left from the page split. Verified keyboard disclosure operation and no horizontal overflow at 320, 390, 768, and 1440px, including the expanded state at 200% text/high contrast. Combined filters and toggling were exercised; empty results render correctly. Build and whitespace checks pass. New render evidence: `artifacts/implementation-review/catalog-polish-*.png`.

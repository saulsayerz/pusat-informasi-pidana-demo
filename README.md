# Demo Pusat Informasi Pidana

Static, client-side demo intended for GitHub Pages at
<https://saulsayerz.github.io/pusat-informasi-pidana-demo/>. To preview locally,
run:

```sh
python3 -m http.server 8000 --directory site
```

Then open <http://localhost:8000/>. Try the public reader at `#/kuhp`, the
regulation search at `#/peraturan`, the CMS conversion example at
`#/cms/konversi`, the Data Pidana sample at `#/data/warehouse`, and the work
schedule at `#/jadwal`. The optional `#/peta-relevansi` lab illustrates a
question-to-regulation bubble map using in-browser keyword matching against the
demo catalog. It does not invoke an AI model or send or store prompts. These
are demo routes with illustrative content.

The Pages workflow publishes only the `site/` directory and requires no
external build or package installation. Before the first run, a repository
coordinator must enable GitHub Pages and select GitHub Actions as its source.
The workflow's `configure-pages` step has `enablement: false`; it does not enable
Pages through the API. The workflow supports manual `workflow_dispatch` as well
as pushes to `main`.

This is a tender-work-plan demo, not a project status report or production
system. Dates describe planned work, not verified completion. Demo content is
illustrative and must not be treated as real or production-verified data.

All local `docs/` material (including source files and evidence) is deliberately
ignored by Git and excluded from the public Pages artifact. Do not add links to
private/local documents or publish them in this repository.

The schedule module contract is `renderSchedule(route) -> { title, html }` for
`#/jadwal`, plus `renderScheduleStrip(route) -> html` (or an empty string) for
functional routes. Import `site/schedule.css` from the app shell stylesheet.

The schedule page describes planned work, not completion: CMS work is planned
through October, integration in a staging or approved isolated test environment
through October, real-data UAT in November, and public launch in early 2028.
See `#/jadwal` in the demo for the full planned timeline and example test
criteria.

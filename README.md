# Demo Pusat Informasi Pidana

Static, client-side demo intended for GitHub Pages at
<https://saulsayerz.github.io/pusat-informasi-pidana-demo/>. To preview locally, run:

```sh
python3 -m http.server 8000 --directory site
```

Open `http://localhost:8000/#/peta-relevansi` to use the Peta Relevansi workspace. It provides a local, deterministic legal graph demo with a prompt composer, follow-up analysis, interactive legal reference and relationship details, and an accessible graph explorer. Analysis uses curated example records in the browser; it does not send prompts to a server or invoke an AI model.

The graph's source links point to regulation-level official records. Article-level text and current legal status are not asserted unless the interface explicitly provides a verified record. Treat the examples as illustrative and check official sources before relying on legal information.

The Pages workflow publishes only `site/`, without a build or package install. Local `docs/` planning material is intentionally ignored by Git and excluded from the public artifact.

This is a tender-work-plan demo, not a production system. Content is illustrative and is not legal advice.

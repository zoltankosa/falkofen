# Falkofen weboldal

- Szöveg: `content/<nyelv>.mjs`. Közös adatok (elérhetőségek, nyelvek, domain): `content/site.mjs`.
- Építés: `node build.mjs` → `docs/`. Nincs külső függőség.
- Nyelvek: `content/hu.mjs`, `ro.mjs`, `en.mjs`, `de.mjs`, azonos szerkezettel. Szövegváltozáskor mind a négyet frissíteni kell.
- GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `docs`.
- Élesítés előtt: elérhetőségek, impresszum, adatvédelem, képengedélyek, majd `draft: false`.
- Pecsétek: szöveg a `tools/badges.json`-ban, majd `node tools/badge-masks.mjs <maszkok>` és `python3 tools/badge-render.py <maszkok> <kimenet>`; a `.webp` képek helye `static/img/badge/`.

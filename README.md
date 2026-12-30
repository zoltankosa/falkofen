# Falkofen weboldal

- Szöveg: `content/hu.mjs`. Közös adatok (elérhetőségek, nyelvek, domain): `content/site.mjs`.
- Építés: `node build.mjs` → `docs/`. Nincs külső függőség.
- Új nyelv: másold a `hu.mjs`-t `ro.mjs` / `en.mjs` / `de.mjs` néven, fordítsd le, és vedd fel a `languages` listába.
- GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `docs`.
- Élesítés előtt: elérhetőségek, impresszum, adatvédelem, képengedélyek, majd `draft: false`.

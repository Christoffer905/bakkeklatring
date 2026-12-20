# Bakkeklatring 3D

Et Hill Climb-inspirert bilspill i nettleseren, laget med three.js. Spill det på
https://christoffer905.github.io/bakkeklatring/

## Mapper

| Mappe / fil | Hva |
|---|---|
| `src/shell.html` | HTML og CSS: menyer, HUD, innstillinger |
| `src/core.js` | Fysikk, kjøretøy, baneprofiler og terrenget på fjellbanen |
| `src/game/*.js` | Spillmodulene: grafikk, verden, figurer, lyd, menyer og hovedløkka. De deler ett felles skop og settes sammen i nummerrekkefølge |
| `vendor/three/` | three.js r170 (MIT-lisens), lagret lokalt |
| `tools/build.mjs` | Byggeskriptet |
| `index.html`, `assets/` | **Bygget** – ikke rediger disse direkte |

## Bygge og teste

```sh
node tools/build.mjs          # lager index.html og assets/core.<hash>.js + assets/game.<hash>.js
python3 -m http.server 8000   # åpne http://localhost:8000
```

Byggefilene får et nytt navn hver gang innholdet endres, så nettleseren henter alltid siste versjon.

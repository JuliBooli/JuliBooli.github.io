# Julian’s portfolio

GitHub Pages serves this repository from the root of `gh-pages`. The home page,
`projects/` and `features/` (the Game of Life rules) each have an independent
`index.html`. Missing paths use `404.html`. All pages share `style.css`. The home
page runs the Game of Life in `life.js`. `assets/` holds Julian’s GitHub avatar,
which is also the favicon, and the original Game of Life screenshot.

Run `python3 -m http.server 8000` from the repository root and open
http://localhost:8000/. Visit /404.html directly to preview the custom error page.
No build or package installation is required.

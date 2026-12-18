# Conway’s Game of Life

The full-screen field starts paused with an R-pentomino between the hands.
Tap or click to toggle a cell, or drag to paint live cells. Choose X/Y to
add or remove a cell by keyboard. Coordinates start at 1 in the top left.
Editing pauses playback. Step advances one generation. Clear empties the
field and Reset restores the seed. Edges never wrap. Resizing keeps the
pattern centered and crops cells that fall outside the new field.

Serve the root with `python3 -m http.server 8000` and open
http://localhost:8000/. Preview the error page at /404.html.
No build or package installation is required. Run `node --test` to check
the shared model in `model.mjs`.

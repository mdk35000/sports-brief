# Daily Sports Brief

Michael's daily sports page (Cowboys, Mavericks, Baylor): https://mdk35000.github.io/sports-brief/

- `data.json` is today's edition. A scheduled Claude task rewrites it each morning (instructions in `tools/daily_prompt.md`).
- `index.html` is the page. It is built from `template.html` with `python3 tools/build.py` and reads `data.json` when it opens.
- `archive/` holds the last 7 editions.

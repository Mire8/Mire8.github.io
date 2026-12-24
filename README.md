# mire8.github.io

My personal website, live at https://mire8.github.io/. Plain HTML, CSS and JavaScript with three.js for the 3D parts. There is no build step.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Where things are

- `index.html` holds every page as real text. The address after `#` decides which one shows.
- `js/main.js` handles loading, moving between pages, the menu, the phone demo and the contact form.
- `js/lang.js` switches the language. The page is written in English, and each file in `lang/` pairs an English text with its translation. Anything missing there stays English.
- `js/scene.js` draws the project cards, the coffee pot and the threads.
- `js/name.js` draws the name for both the loading screen and the 3D scene.
- `bench/` is the payment model on the M-Pesa and Chapa page.
- `old/` is the website I had before this one. It is still here because it is one of the projects on the new site. The branch `old-website` keeps it exactly as it was.
- `mihretab-melak-cv*.pdf` are the three CVs. After changing the CV text in `index.html`, open the page at `#cv`, `#cv-flutter` or `#cv-odoo`, press Print it, save as PDF and replace the file.

The Chinese font only holds the characters used in `lang/zh.json`. New characters fall back to the visitor's own font until it is cut again.

If a device can't run WebGL, the site shows the list of work instead.

Fonts: Melak, cut from Mona Sans by GitHub and Degarism, and Noto Sans in Ethiopic, Arabic and Simplified Chinese. All are under the SIL Open Font License. three.js is under the MIT license.

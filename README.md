# mire8.github.io

My personal website, live at https://mire8.github.io/. Plain HTML, CSS and JavaScript with three.js for the 3D parts. There is no build step.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Where things are

- `index.html` is the first screen. Every other page has its own folder, such as `tarik/index.html`, so each one has its own address, title and preview picture.
- `js/main.js` moves between pages. It fetches the next page's file and swaps it in, so there is no reload. It also runs the menu, theme, clock and language button.
- `js/home.js` runs the first screen: loading, the 3D scene and the two ways to browse. It only loads there.
- `js/pages/` holds what a single page needs, like the receipt till on the Odoo page.
- `js/places.js` is the list of pages, for the menu, the search and the 3D cards.
- `js/lang.js` switches the language. The page is written in English, and each file in `lang/` pairs an English text with its translation. Anything missing there stays English.
- `js/scene.js` draws the project cards, the coffee pot and the threads.
- `js/name.js` draws the name for both the loading screen and the 3D scene.
- `bench/` is the payment model on the M-Pesa and Chapa page.
- `medb/app/` is the built demo of [medb](https://github.com/Mire8/medb), with sample data and no backend.
- `mihretab-melak-cv*.pdf` are the three CVs. After changing the CV text in `cv/index.html`, open `/cv/`, `/cv/#flutter` or `/cv/#odoo`, press Print it, save as PDF and replace the file.

The Chinese font only holds the characters used in `lang/zh.json`. New characters fall back to the visitor's own font until it is cut again.

A computer without a graphics chip gets a still picture and the list of work instead of the 3D scene. Add `?3d` to the address to see the 3D there anyway.

`old/` is the website I had before this one.

Fonts: Melak, cut from Mona Sans by GitHub and Degarism, and Noto Sans in Ethiopic, Arabic and Simplified Chinese. All are under the SIL Open Font License. three.js is under the MIT license.

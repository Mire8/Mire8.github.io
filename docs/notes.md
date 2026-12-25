# Notes

Things I want to remember about how this site works.

## Why every page is its own file

The first version had all pages in one `index.html` and switched between them with `#`. A search engine only saw one page that way, and every shared link had the same picture. Now each page is a real file. When you click around, `js/main.js` fetches the next file and swaps the page in, so the animations still work and nothing reloads.

## Why some computers don't get the 3D

Without a graphics chip the browser draws the 3D scene on the processor, and the page freezes. `js/home.js` asks the browser what draws its 3D. If that is software, you get a still picture and the list. Add `?3d` to the address to force the 3D.

Lighthouse 13.9.1, phone settings, first page, on a test machine without a graphics chip:

| | Before | After |
| --- | --- | --- |
| Performance | 59 | 100 |
| Blocking time | 95 s | 0.06 s |
| Speed index | 12.3 s | 2.1 s |
| Downloaded | 617 KB | 188 KB |

Those numbers are from before the change below, and most of the gain came from skipping the 3D.

## Why the 3D waits for you

Building the scene takes the browser a moment, and doing that during loading made everything stutter. Now the first screen is a still picture of the same thing. The scene is built at the first movement, tap or key press, or after nine seconds, and then takes the picture's place. The loading threads are separate strips that only move, which the graphics chip does by itself, so they keep gliding even when the page is busy.

## The styles inside the front page

`index.html` carries the part of `css/style.css` it needs, so nothing has to arrive before the first view. When you open a page from there, `js/main.js` fetches the whole `css/style.css` first. Every other page links to it as usual. So a change to the header, menu or first screen has to go into both files.

The coffee pot is in `index.html` too, in three sizes, so the browser finds it before any script runs.

GitHub Pages tells browsers to keep files for ten minutes, and that can't be changed there. Speed tests mention it, but it doesn't count in the score.

## Tax rules in the till

VAT is 15%. Withholding is 3% from 20,000 birr of goods or 10,000 of services, and 30% when the buyer doesn't have the seller's tax number. Cash stops at 50,000 birr. Those are the rates from July 2026. The till works out withholding on the price before VAT. They are at the top of `js/pages/odoo.js`.

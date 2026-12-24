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

Most of that comes from skipping the 3D, so a phone with a graphics chip will not see the same jump.

## Tax rules in the till

VAT is 15%. Withholding is 3% from 20,000 birr of goods or 10,000 of services, and 30% when the buyer doesn't have the seller's tax number. Cash stops at 50,000 birr. Those are the rates from July 2026. The till works out withholding on the price before VAT. They are at the top of `js/pages/odoo.js`.

import { ROOT } from './kit.js';

// Every page of the site, in the order the Next button walks through them. `at` is the part of the picture that matters.
export const PLACES = [
  { id: 'payments', name: 'M-Pesa and Chapa in Odoo', title: 'M-Pesa and Chapa payments in Odoo, Mihretab Melak', line: 'Payments for Omotic PLC, 2025', words: 'Payments for Omotic PLC, 2025', img: 'payments', at: '90% 6%' },
  { id: 'tarik', name: 'Tarik', title: 'Tarik, a streaming app in Flutter, Mihretab Melak', line: 'Streaming app for Twinkle PLC, 2025', words: 'Streaming app for Twinkle PLC, 2025', img: 'tarik', at: '50% 38%' },
  { id: 'odoo', name: 'Odoo 18 for Ethiopia', title: 'Odoo 18 for Ethiopia: VAT, withholding, invoices, Mihretab Melak', line: 'Tax rules and invoices for Twinkle PLC', words: 'Tax rules and invoices for Twinkle PLC', img: 'odoo', at: '46% 0%' },
  { id: 'certificates', name: 'Odoo certificates', title: 'Odoo 18 and 19 certificates and technical diploma, Mihretab Melak', line: 'Two functional, one technical', words: 'Two functional, one technical versions 18 and 19 diploma latam', img: 'cert', at: '24% 0%' },
  { id: 'baynetu', name: 'Baynetu', title: 'Baynetu, a planner for social media posts, Mihretab Melak', line: 'Planner for social media posts', words: 'Planner for social media posts beyaynet beyaynetu telegram schedule go svelte web', img: 'baynetu', at: '34% 40%' },
  { id: 'medb', name: 'medb', title: 'medb, a betting site design for Ethiopia, Mihretab Melak', line: 'Betting site, my own idea', words: 'Betting site, my own idea sports casino react web', img: 'medb', at: '46% 40%' },
  { id: 'gebeya', name: 'Gebeya', title: 'Gebeya, a shop app for Addis Ababa, Mihretab Melak', line: 'Shop app, my own idea', words: 'Shop app, my own idea', img: 'gebeya', at: '66% 46%' },
  { id: 'fetan', name: 'Fetan', title: 'Fetan, a food delivery app, Mihretab Melak', line: 'Food delivery, my own idea', words: 'Food delivery, my own idea', img: 'fetan', at: '62% 66%' },
  { id: 'tikete', name: 'Tikete', title: 'Tikete, an event ticket app, Mihretab Melak', line: 'Event tickets, my own idea', words: 'Event tickets, my own idea', img: 'tikete', at: '46% 4%' },
  { id: 'first', name: 'My old website', title: 'My old website, Mihretab Melak', line: 'Where the last version still lives', words: 'Where the last version still lives', img: 'first', at: '56% 30%' },
  { id: 'profile', name: 'Profile', title: 'Profile, Mihretab Melak, Flutter and Odoo developer in Addis Ababa', line: 'Where I’ve worked and what I use', words: 'about bio jobs skills experience', img: 'next-profile', at: '' },
  { id: 'process', name: 'How I work', title: 'How I work, Mihretab Melak', line: 'Six steps, from the first call to live', words: 'steps process workflow', img: 'next-process', at: '' },
  { id: 'questions', name: 'Questions', title: 'Questions about price, versions and time zones, Mihretab Melak', line: 'Price, versions and time zones', words: 'faq price', img: 'next-questions', at: '' },
  { id: 'contact', name: 'Contact', title: 'Contact Mihretab Melak, Flutter and Odoo developer in Addis Ababa', line: 'Email, WhatsApp, Telegram or a call', words: 'email phone whatsapp telegram qr', img: 'next-contact', at: '' },
  { id: 'cv', name: 'My CV', title: 'CV, Mihretab Melak, Flutter and Odoo developer in Addis Ababa', line: 'Three versions, ready to print', words: 'resume print pdf', img: 'next-cv', at: '' }
].map((p, i) => ({ ...p, pic: `${ROOT}img/${p.img}.webp`, thumb: `${ROOT}img/${p.img}${i < 10 ? '-small' : ''}.webp`, focus: p.at.split(' ').map(n => parseFloat(n) / 100) }));

// The first ten are projects.
export const WORK = PLACES.slice(0, 10);

// What the address after # on the first page means.
export const VIEWS = { home: 'hero', work: 'spiral', slider: 'slider' };

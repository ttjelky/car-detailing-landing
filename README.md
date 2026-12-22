<div align="center">

# GRAFIT

**A website concept for a car detailing studio in Kyiv.**

Poster aesthetics: outlined numbers, film grain, oversized type and sections that slide over one another. Designed and built from scratch — no frameworks, no build step.

[Live site](https://ttjelky.github.io/car-detailing-landing/) · [Case study](https://ttjelky.github.io/portfolio/en/work/grafit/)

<img src="docs/desktop.jpg" width="100%" alt="GRAFIT — first screen" />

<img src="docs/mobile-hero.jpg" width="220" alt="First screen on a phone" />
&nbsp;
<img src="docs/mobile-works.jpg" width="220" alt="Works on a phone" />

</div>

**Design & development:** [Oleksii Bezklynskyi](https://ttjelky.github.io/portfolio/) — I build websites for local businesses. Photos: Unsplash.

---

## Для розробника (UA)

Концепт сайту для студії автодетейлінгу в Києві. Постерна естетика (контурні номери, зернистість, «зім'ятий папір»), гігантська типографіка Inter Tight, аркуші секцій, що наїжджають один на одного.

## Що всередині

- **Hero-триптих** «Принципи Графіту» 01 / 02 / 03 — на телефоні гортається свайпом
- **Послуги** з прев'ю-фото, що летить за курсором; клік відмічає послугу у формі
- **Роботи**: кейс із повзунком «до / після» + сітка постерів
- **Процес, пакети, відгуки, форма запису** (фронтенд-демо з валідацією й тостом)
- Анімації появи (маска слів, clip-path фото), лічильники, перемикач «Менше анімації» + `prefers-reduced-motion`
- Без фреймворків і збірки: `index.html`, `styles.css`, `main.js`

## Запуск

```bash
python3 -m http.server 5178
```

Відкрийте http://localhost:5178. Для хостингу підійде будь-який статичний (GitHub Pages, Netlify, Vercel).

## Фото

Фото авто — з [Unsplash](https://unsplash.com) (Unsplash License). Бренд, адреса, ціни й відгуки — вигадані для концепту.

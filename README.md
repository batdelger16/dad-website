# Хиад Төмөрийн Жааваа — biography website

Bilingual (Mongolian / English) website with five sections:
1. Нүүр (Home): introduction, CV, list of works, e-book list, photos
2. Судалгааны бүтээл (Research): all works grouped by language and type, plus conference photos and videos
3. Цагааннуур Дөрвөд
4. Бумбын мэдлэг
5. Видео (Videos)

## How to change the website (no coding)

Every text has a Mongolian box and an English box. If one is empty, the site shows the other language.

1. Go to https://app.pagescms.org and sign in (or open the invite email).
2. Open **dad-website**. On the left you'll see: General, 1. Нүүр, List of works, 2. Судалгааны бүтээл, 3. Цагааннуур Дөрвөд, 4. Бумбын мэдлэг, 5. Видео.
3. Change any text, click **Upload** to add photos, or paste a YouTube link for a video.
   - Menu names and group names can be renamed in each section.
   - Groups and items can be added, removed or dragged into a new order.
   - To add a book or paper, open **List of works** and click **+**. Choose its language and type, and it appears in the right place automatically.
4. Click **Save**. The live website updates in 1 to 2 minutes. If you still see the old version, refresh the page.

Videos: upload them to YouTube as **Unlisted**, then copy the link from the Share button.

## For the technically curious

- Content lives in `content/*.json` (one file per section, plus `works.json` for all publications).
- Photos are stored in `uploads/`.
- `.pages.yml` tells the editor which fields to show.
- The page is `index.html`, `assets/style.css` and `assets/site.js`. There is no build step.
- After changing `assets/site.js` or `assets/style.css`, bump the `?v=` number in `index.html` so browsers load the new version.

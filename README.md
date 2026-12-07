# Dad's biography website

A simple website with a life story, photo gallery and videos.

## How to change the website (no coding)

Every text has a Mongolian box and an English box. If one is empty, the site shows the other language.

1. Go to https://app.pagescms.org and sign in (or open the invite email).
2. Open **Dad's website**.
3. Change any text, click **Upload** to add photos, or paste a YouTube link for a video.
4. Click **Save**. The live website updates in 1 to 2 minutes. If you still see the old version, refresh the page.

Videos: upload them to YouTube as **Unlisted**, then copy the link from the Share button.

## For the technically curious

- All words, photos and video links live in `content/site.json`.
- Photos are stored in `uploads/`.
- `.pages.yml` tells the editor which fields to show.
- The page itself is `index.html`, `assets/style.css` and `assets/site.js`. There is no build step.

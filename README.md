# 200Team website (فريق 200)

A one-page bilingual company website (English and Arabic). It's plain HTML, CSS and JavaScript, with no build step, so it runs on any static host.

```
200team-website/
├── index.html            ← all the text and sections (edit this)
├── assets/css/style.css  ← colours, fonts, layout
├── assets/js/main.js     ← language switch, menu, animations (no need to edit)
├── assets/fonts/         ← self-hosted fonts (Sora, IBM Plex Sans, IBM Plex Sans Arabic)
├── assets/img/           ← favicon and animated logo files
└── assets/video/         ← project videos and their poster images
```

## Editing text

Every piece of text appears twice, next to each other:

```html
<span lang="en">Start a project</span><span lang="ar">ابدأ مشروعك</span>
```

Edit both. The language button shows one and hides the other. Each section in `index.html` starts with a comment block like `SECTION: SERVICES`, so search for the one you want.

A few things are set in attributes instead:

| What | Where |
| --- | --- |
| Browser tab title | `data-en` and `data-ar` on `<title>` |
| Search description | `data-en` and `data-ar` on `<meta name="description">` |

## Placeholders to replace

Search `index.html` for `[` to find them all:

- In the contact section: `[963XXXXXXXXX]` (WhatsApp, digits only in the link), `[+963 XXX XXX XXX]` (the number as shown), and `[your-page]` for Facebook and LinkedIn
- The three client reviews: `[Client name]`, `[Role, Company]` and the bracketed text. Only publish real words from real clients, with their permission. Change the letter in each avatar circle to the client's initial. Delete any review you don't have yet; the cards fill the row either way.

The FAQ answers are demo content. Change them to match your real work. The four projects (Dental Plus, Bazar, Luqmat Beit and Edfaali) are real. To show a tech stack or client name on one, add `<ul class="tags"><li>…</li></ul>` or `<p class="case-meta">…</p>` under its feature list.

## Adding things

- **A service, project, review, contact channel or FAQ:** copy one whole block (`<li class="service">`, `<article class="case">`, `<figure class="review">`, an `<li>` inside `contact-methods`, or `<details class="faq">`) and paste it right after the one you copied. Project images alternate sides automatically.
- **A project with a video:** see *Project videos* below.
- **A real screenshot for a project:** inside that project's `<div class="case-visual">`, replace the `<div class="mock …">…</div>` with `<img src="assets/img/project-1.jpg" alt="">`. A 4:3 image works best.

## Project videos

Each project shows a poster image with a play button. Clicking it opens the video in a player window (Esc, the × button or a click outside closes it). Nothing is downloaded until a visitor presses play, so the videos don't slow the page down.

Every video has two versions in `assets/video/`:

| File | Who gets it |
| --- | --- |
| `NAME-1080.mp4` (about 0.8 to 1 Mbit/s) | computers with a large screen |
| `NAME-720.mp4` (about 0.5 Mbit/s) | phones, small windows, and slow or data-saving connections |
| `NAME-poster-1280.webp`, `NAME-poster-640.webp` | the still image on the card |

The player picks the right one automatically, and the **HD** button lets a visitor switch without losing their place. The files are H.264 with the index at the start ("fast start"), so playback begins after the first few hundred KB and visitors can jump anywhere in the video. Every static host supports this; nothing on the server is needed.

To add a new video, put the original in a folder and run (needs [ffmpeg](https://ffmpeg.org)):

```sh
NAME=my-project
ffmpeg -i original.mp4 -vf scale=-2:1080 -c:v libx264 -preset slow -crf 23 -maxrate 2200k -bufsize 4400k \
  -pix_fmt yuv420p -g 60 -c:a aac -b:a 96k -movflags +faststart assets/video/$NAME-1080.mp4
ffmpeg -i original.mp4 -vf scale=-2:720 -c:v libx264 -preset slow -crf 24 -maxrate 1100k -bufsize 2200k \
  -profile:v main -pix_fmt yuv420p -g 60 -c:a aac -b:a 80k -movflags +faststart assets/video/$NAME-720.mp4
ffmpeg -ss 3 -i original.mp4 -frames:v 1 -vf scale=1280:-2 -quality 80 assets/video/$NAME-poster-1280.webp
ffmpeg -ss 3 -i original.mp4 -frames:v 1 -vf scale=640:-2 -quality 80 assets/video/$NAME-poster-640.webp
```

**Vertical (phone) videos**, like Luqmat Beit and Edfaali: use `scale=-2:1920` and `scale=-2:1280` in the two video commands, and add `data-portrait` to the project's `<button class="case-video">` so the player opens tall and narrow. Keep the poster 16:9 (1280×720) so the card matches the others.

(`-ss 3` is the second the poster is taken from.) Then copy a project block in `index.html`, change `data-video="assets/video/NAME"`, the image file names, the titles in `data-title-en` / `data-title-ar`, and the duration shown on the card.

## Logo animation

- **Intro:** on a visitor's first page view, the logo draws itself (the 2 is written, the first ring draws, the second ring draws already interlocked with it, and "Team" slides in), then the page appears. It lasts about 2 seconds, plays once per visit, can be skipped with a click or any key, and is skipped automatically for visitors who reduce motion in their device settings. To remove it, delete the `LOGO INTRO` block in `index.html`.
- **Header logo:** it redraws its rings when someone hovers over it.
- **Animated logo files** for use anywhere else: `assets/img/logo-animated.svg` (for white backgrounds) and `assets/img/logo-animated-dark.svg` (on night blue). Both loop and open in any browser, and the word "Team" is drawn as shapes, so it looks right even without the font installed.

## The logo

The header, footer and intro logo is a single SVG drawing that holds both the mark and the word "Team", so they always line up. The shape of the word is defined once, near the top of `index.html` (`id="logo-word"`).

## Colours and fonts

Edit the first block of `assets/css/style.css` (section **1. BRAND SETTINGS**). Every colour on the site comes from those variables.

## Language

- The site picks Arabic automatically for visitors whose browser is set to Arabic, and remembers the last choice.
- You can link straight to one language: `https://your-domain/?lang=ar` or `?lang=en`.

## Hosting

Upload the whole folder, keeping its structure, to any static host:

- **Netlify Drop:** drag the folder onto app.netlify.com/drop.
- **Cloudflare Pages** or **GitHub Pages:** push the folder to a repository and enable Pages.
- **Any shared hosting:** upload it to `public_html` with FTP.

To preview on your computer, open `index.html` in a browser. Everything, fonts included, is in the folder, so it works offline.

## Performance

The site is built to load fast. In Lighthouse (Google's speed test, mobile setting) it scores 96 for performance and 100 for accessibility, best practices and SEO.

- **No outside requests:** fonts are self-hosted, and there are no frameworks or trackers.
- **Videos load only on play:** the project posters are small WebP images (10 to 50 KB) that load lazily as you scroll, and the video files are fetched only when someone presses play.
- **Small downloads:** about 150 KB for an English visit (most of it two font files) and about 230 KB in Arabic. Hosts like GitHub Pages compress the text files automatically.
- **Only what's needed:** the Arabic fonts download only when Arabic is on screen, and the two fonts used at the top of the page are preloaded.
- **Fast first paint:** the headline and text show immediately. Only the code card animates.

To keep it fast: keep videos in the two sizes described above, add photos as `.webp` or `.jpg` no wider than 1600 px, add `loading="lazy"` to images below the top of the page, and avoid adding heavy scripts such as chat widgets.

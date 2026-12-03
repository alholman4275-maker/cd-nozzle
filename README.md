# CD Nozzle Lab website, version 2

This is the project website for **Design and Implementation of a Compressible Flow Lab using a Converging-Diverging Nozzle**. It is a Tennessee Tech ME 4420 senior design project by John Goins, Zachary Fisher, Allyson Holman and Raj Patel.

**Live address:** https://alholman4275-maker.github.io/cd-nozzle/

The printed QR code points to this address. Keep the repository name `cd-nozzle` and publish to the same place so the code keeps working. The file `img/qr-code.svg` is the same QR code that was printed.

The site is one static page made of plain HTML, CSS and JavaScript:

- There is no build step and no framework.
- Nothing loads from other websites.
- Every path is relative, so the folder works on GitHub Pages and on a laptop with no internet. To use it offline, double-click `index.html`. This is a good backup for a presentation.

## What is in this folder

| Path | What it holds |
|---|---|
| `index.html` | The whole page. All of the text is here. |
| `css/site.css` | Colors, fonts and layout (minified). |
| `js/site.js` | Extras: the phone menu, results chart, video player, schlieren steps and counters (minified). The page still works with JavaScript turned off. |
| `source/` | Readable copies of `site.css` and `site.js`. The page does not load these. |
| `lab/simulator.html` | The CD Nozzle Flow Simulator (virtual lab). |
| `data/` | The exit-pressure runs. `pressure.js` feeds the chart, and the CSV is the download. |
| `downloads/` | The report, the poster and the STL files. |
| `video/` | The nine clips (MP4) and their poster frames (WebP). |
| `img/` | Photos, diagrams, logos, the QR code, the share image and the app icon. |
| `fonts/` | PT Sans and Arvo, with their SIL Open Font License texts. |
| `favicon.ico` | The browser tab icon. |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are. Keep it. Mac and Windows hide it because its name starts with a dot. |

## Publish it on GitHub Pages (replace the old site)

The repository is `alholman4275-maker/cd-nozzle`. Uploading to this same repository keeps the same address.

**Before you start:**

- Unzip `cd-nozzle-site-v2.zip`.
- Double-click `index.html` inside the unzipped folder to preview the site on your computer.
- Pick a time when nobody is presenting from the live site. Between steps 3 and 5, the live page shows missing pictures for a few minutes.

**Steps:**

1. Go to https://github.com/alholman4275-maker/cd-nozzle and sign in.
2. Check where the site is published from. Open **Settings**, then **Pages**, and look under **Build and deployment**.
   - These steps assume it says **Deploy from a branch**, `main`, `/ (root)`.
   - If the folder shows `/docs` instead, do the same steps inside the `docs` folder.
3. Remove the old `img` and `video` folders. This also takes the AI-made nozzle cutaway picture off the live site.
   1. On the repository's main page, click the `img` folder.
   2. Click the **...** menu at the top right and choose **Delete directory**.
   3. Click **Commit changes**, then click **Commit changes** again in the box that opens.
   4. Do the same for the `video` folder.
   5. Leave `.nojekyll` where it is.
4. Upload the new files.
   1. Go back to the repository's main page.
   2. Click **Add file**, then **Upload files**.
   3. Open the unzipped folder and select everything inside it: `index.html`, `favicon.ico`, `README.md`, and the folders `css`, `data`, `downloads`, `fonts`, `img`, `js`, `lab`, `source` and `video`.
   4. Drag the selection onto the GitHub page.
   5. Wait until every file shows in the list.

   This is 84 files and about 45 MB. The browser allows 100 files and 25 MB per file in one upload, so a single upload is enough.

   If the repository already has a `README.md` you want to keep, leave ours out.
5. In the commit message box, type something like `Website version 2`. Keep **Commit directly to the main branch** selected and click **Commit changes**.
6. Click the **Actions** tab. A run called **pages build and deployment** starts. It usually turns green within 1 to 3 minutes.
7. Scan the printed QR code with your phone, or open the address above.
   - If you still see the old page, refresh it. GitHub Pages can show the old copy for up to 10 minutes.

**To go back to the old site:**

1. Delete the new folders the same way as in step 3.
2. Upload the contents of the old `cd-nozzle-site.zip`.

### Another way: GitHub Desktop

This way swaps the whole site in a single commit.

1. Clone the repository.
2. In the cloned folder, delete everything except the hidden `.git` folder and `.nojekyll`.
3. Copy in the contents of the unzipped folder.
4. Click **Commit to main**, then **Push origin**.

## Check it after it is live

- **On a phone:** scan the QR code, open the menu, play a video, and tap the chart.
- **Accessibility:** go to https://wave.webaim.org/ and enter the site address.
- **Speed:** in Chrome, right-click the page and choose **Inspect**. Open **Lighthouse**, choose **Mobile**, and click **Analyze page load**.

## Change text

1. Open `index.html` in a text editor such as VS Code, Notepad, or TextEdit in plain-text mode.
2. Use Find to locate the sentence, change it, and save. Each section starts with a comment like `<!-- ===================== 12 · VIDEOS ===================== -->`.
3. Upload only `index.html` again: **Add file**, **Upload files**, then **Commit changes**.

Keep these rules when you edit:

- Every picture needs alt text that says what it shows. Use `alt=""` only when the picture is decoration.
- Do not add `autoplay` to the videos.
- Keep American spelling, such as color and gray.

## Change the look or the scripts

`css/site.css` and `js/site.js` are minified, which means squeezed onto a few long lines so the page loads faster. To change them:

1. Edit the readable copy in `source/`.
2. Copy it over the file in `css/` or `js/`.

The readable copy works exactly the same. It only adds about 4 KB to the download.

## When the final report is ready

A reminder is set for Dec 9.

1. Name the finished PDF `CD-Nozzle-Final-Report.pdf`.
2. Open the `downloads` folder on GitHub and upload the PDF there. It replaces the draft.
3. In `index.html`, find `Final report (draft)` and change it to `Final report`. Also update the size shown next to it (`PDF, 2.6 MB`).
4. When the lab handout is finished, find `Work in progress: draft procedure` and remove that line or reword it.

## Add a video

1. **Keep the original.** Make a web copy with ffmpeg, a free tool. The copy only changes size and compression, with no stabilization and no flicker reduction:

   ```
   ffmpeg -i ORIGINAL.mov -map 0:v:0 -vf "scale=-2:720:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -profile:v high -crf 26 -maxrate 2500k -bufsize 5000k -movflags +faststart -map_metadata -1 -an video/NEWCLIP.mp4
   ```

   - `-map_metadata -1` removes the phone's location data.
   - `-an` removes the sound, because the clips on the site are silent.
   - Keep the file under 25 MB. Under 8 MB is better.

2. **Make a poster frame:**

   ```
   ffmpeg -ss 2 -i video/NEWCLIP.mp4 -frames:v 1 -c:v libwebp -quality 70 video/NEWCLIP.webp
   ```

3. **Add the clip to the page.**
   1. In `index.html`, search for `<ul class="gallery">`.
   2. Copy one whole `<li id="v-...">` ... `</li>` block.
   3. In the copy, change:
      - the `id`
      - both file names
      - `data-w` and `data-h`, plus the `width` and `height` of the image (the video's size in pixels)
      - the length, such as `0:12`
      - the title, in both places
      - the bullet points
      - the Engineer's notes

4. The flashing-lights warning above the gallery covers every clip, so the new clip does not need its own warning.

## Fonts and colors

- **Fonts:** PT Sans for text and Arvo for headings. Both are hosted in `fonts/` under the SIL Open Font License.
- **Colors:**

  | Color | Used for |
  |---|---|
  | Purple `#753BBD` | Links and buttons |
  | Deep purple `#2A1747` | Dark sections |
  | Gold `#FFD100` | Accents |
  | `#4B2E83` | Browser theme color |

## Test results (Dec 3, 2026, before upload)

| Check | Result |
|---|---|
| Lighthouse, mobile, on a server that compresses files like GitHub Pages | Performance 99, Accessibility 100, Best Practices 100, SEO 100 |
| Lighthouse, desktop | 100, 100, 100, 100 |
| axe-core accessibility | 0 errors on the page, with the menu open, with a video open, and on the simulator |
| Text contrast | Every text color meets WCAG AA (4.5:1). Body text is 17.4:1. |
| CSS and JavaScript | 16 KB compressed together, just over the 15 KB target |
| Phone layout | No sideways scrolling at 360 px. Tap targets are at least 44 px. The phone header is 60 px or less. |
| JavaScript off, reduced motion, offline | All work. |

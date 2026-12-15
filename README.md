# V Kamala Kannan: Portfolio

Plain HTML, CSS and JavaScript. No build tools or dependencies.

## Run
Open `index.html` in a browser. Optional: in VS Code, right-click `index.html` and choose "Open with Live Server".

## Deploy on Vercel
This site is configured for zero-build static deployment on Vercel (`vercel.json`, `.vercelignore`, and `404.html`).
1. Import this GitHub repository in [Vercel](https://vercel.com/new).
2. Keep **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** as `.` (root).
3. Click **Deploy**.

## Add your photo
Replace `assets/images/profile.jpg` with your photo (portrait, about 4:5, e.g. 800x1000). Keep the same file name.

## Edit your details
- Text, links, email, phone: `index.html` (search for the section id, e.g. `id="contact"`).
- Skills: the `skills` object at the top of `js/script.js`.
- Colours and fonts: variables at the top of `css/style.css` (`--accent`, `--bg`, `--display`).

## Update sections
- Projects: copy an `<article class="project">` block in the `#projects` section. To link a project, add `<a href="URL" target="_blank" rel="noopener">View code</a>` inside `.p-body`.
- Experience: add an `<li>` in the `.timeline` list.
- Certifications, achievements: add an `<li>` in `.certs` or `.ach`.
- Research: edit the `#research` section. Add a publication there only once it is actually published.

## Scroll animation
The hero scroll scene is drawn in code (`js/animations.js`), so no video frames are needed. Change `.scrub { height: 420vh }` in `css/style.css` to make it play slower or faster.

Reduced-motion settings in the visitor's OS are respected.

## Resume download
The real PDF is `assets/documents/Kamal_Kannan_Resume.pdf`. Replace it with the same file name to update. Any link with `data-resume` opens the cinematic modal and then downloads the file after the visitor clicks.

## Achievements and certifications
- Featured cards: the `.doc-card` articles in the `#achievements` section of `index.html`.
- Full index by category: the `items` array at the top of the certification block in `js/script.js` (`c` is the category, `f:1` marks featured).

## Visual system (crimson cinematic theme)
- Colours and fonts: variables at the top of the last block in `css/style.css` (`--accent`, `--accent2`, `--heavy`).
- Site-wide particles, cursor light, scene backgrounds, journey line and the pinned horizontal projects showcase: the last block in `js/animations.js`. On screens under 901px wide, or with reduced motion, projects show as a normal grid.
- Project artwork: `assets/images/*.svg` are illustrations, not screenshots. To use a real screenshot, replace the `<img src>` in that project card and remove the "Illustrative artwork" caption.
- Skills: edit the `skills` object in `js/script.js`.

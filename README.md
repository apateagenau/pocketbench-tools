# PocketBench

[Open PocketBench](https://apateagenau.github.io/pocketbench-tools/)

Fifty free tools for everyday work. Photos, documents and text stay in your browser. No account required.

- [Shrink a photo to a size limit](https://apateagenau.github.io/pocketbench-tools/compress-image.html), resize it or change its format.
- [Combine PDFs](https://apateagenau.github.io/pocketbench-tools/merge-pdf.html), extract selected pages or turn photos into a PDF.
- Convert Word DOCX files to image-based PDFs or extract PDF text into Word. Scans remain images.
- Make QR codes, count words, split bills and count days.

Convert quantities, edit text, compare lists and process CSV or JSON without sending data to a server.

Choose a language to get started. The site offers twenty languages.

[English](https://apateagenau.github.io/pocketbench-tools/index.html) · [简体中文](https://apateagenau.github.io/pocketbench-tools/zh-index.html) · [हिन्दी](https://apateagenau.github.io/pocketbench-tools/hi-index.html) · [Español](https://apateagenau.github.io/pocketbench-tools/es-index.html) · [العربية](https://apateagenau.github.io/pocketbench-tools/ar-index.html) · [Français](https://apateagenau.github.io/pocketbench-tools/fr-index.html) · [Português](https://apateagenau.github.io/pocketbench-tools/pt-index.html) · [বাংলা](https://apateagenau.github.io/pocketbench-tools/bn-index.html) · [Bahasa Indonesia](https://apateagenau.github.io/pocketbench-tools/id-index.html) · [اردو](https://apateagenau.github.io/pocketbench-tools/ur-index.html)

## Development

The site runs directly from docs. Use Node 24, npm ci and node build.cjs to regenerate the HTML. Edit the browser logic and styles in docs. The website uses no remote conversion services. Set SITE_BASE to an HTTPS address ending in a slash before building for a different host. After installing Chromium with npx playwright install chromium, run CI=true node suite.cjs on Linux. Report problems with the tool name, language and browser. Please leave private files out of reports.
## Cloudflare Pages

Connect only this repository. Use main as the production branch, node cloudflare.cjs as the build command and cloud-dist as the output directory. Set POCKETBENCH_URL to the confirmed HTTPS production address ending in a slash. The checked-in docs directory remains usable on GitHub Pages and offline. The Cloudflare build generates clean links and checks every canonical URL. The private dashboard is outside the repository.

Run node verify-info.cjs to check the language and mobile width of the About, Privacy and Contact destinations.

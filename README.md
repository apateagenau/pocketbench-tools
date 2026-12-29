# PocketBench

[Open PocketBench](https://pocketbench-tools.pages.dev/)

Fifty free tools for everyday work. Photos, documents and text stay in your browser. No account required.

- [Shrink a photo to a size limit](https://pocketbench-tools.pages.dev/compress-image), resize it or change its format.
- [Combine PDFs](https://pocketbench-tools.pages.dev/merge-pdf), extract selected pages or turn photos into a PDF.
- Convert Word DOCX files to image-based PDFs or extract PDF text into Word. Scans remain images.
- Compress video in real time using browser-supported MP4 or WebM recording. Keep the tab active and compare the output size before sharing.
- Shrink scanned PDFs using JPEG pages or export individual pages to JPG. Keep the original for searchable text, links and forms.
- Fit a signature onto a white JPEG canvas or check completed years on a specific date.
- Make QR codes, count words, split bills and count days.

Convert quantities, edit text, compare lists and process CSV or JSON without sending data to a server.

Choose a language to get started. The site offers twenty languages.

[English](https://pocketbench-tools.pages.dev/) · [简体中文](https://pocketbench-tools.pages.dev/zh-index) · [हिन्दी](https://pocketbench-tools.pages.dev/hi-index) · [Español](https://pocketbench-tools.pages.dev/es-index) · [العربية](https://pocketbench-tools.pages.dev/ar-index) · [Français](https://pocketbench-tools.pages.dev/fr-index) · [Português](https://pocketbench-tools.pages.dev/pt-index) · [বাংলা](https://pocketbench-tools.pages.dev/bn-index) · [Bahasa Indonesia](https://pocketbench-tools.pages.dev/id-index) · [اردو](https://pocketbench-tools.pages.dev/ur-index)

## Development

The site runs directly from docs. Use Node 24, npm ci and node build.cjs to regenerate the HTML. Edit the browser logic and styles in docs. The website uses no remote conversion services. Set SITE_BASE to an HTTPS address ending in a slash before building for a different host. After installing Chromium with npx playwright install chromium, run CI=true node suite.cjs on Linux. Report problems with the tool name, language and browser. Please leave private files out of reports.
## Cloudflare Pages

Connect only this repository. Use main as the production branch, node cloudflare.cjs as the build command and cloud-dist as the output directory. Set POCKETBENCH_URL to the confirmed HTTPS production address ending in a slash. The checked-in docs directory remains usable on GitHub Pages and offline. The Cloudflare build generates clean links and checks every canonical URL. The private dashboard is outside the repository.

Run node verify-info.cjs to check the language and mobile width of the About, Privacy and Contact destinations.

Run node media-test.cjs for sample audio, video and scanned PDF checks. After the Cloudflare build, run node check-release.cjs and node test-ads.cjs to check internal routes, mobile layouts and ad placement without contacting ad networks.

## Release security

The production build emits HTTPS and framing policies through Cloudflare Pages and adds a content security policy to each application page. Keep user inputs out of generated script blocks. Trusted scripts load local converters. Ad-supported pages also trust Google's client and its descendants. The downloadable offline build has no advertising scripts.

Run node security-test.cjs after building cloud-dist. Set LOCAL_RELEASE=1 when running node suite.cjs to exercise the production headers and pages with requests intercepted locally. The fixture substitutes an empty response for the ad script. No test should request or interact with real ads.

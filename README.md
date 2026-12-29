# badhon1512.github.io

Personal website of Md Badhon Miah. Plain HTML, CSS and JavaScript, with no build step.

## Preview

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Update

| To change | Edit |
| --- | --- |
| Text, papers, jobs, projects | `index.html` |
| Colours and layout | `css/style.css` (colours are at the top) |
| News | `index.html`: the text inside each `<template>` is what opens on click; photos are in `assets/news/` |
| Agentic AI | `index.html`, section `agents`: each `<li>` is one step of the robot |
| Skills graph | the two lists at the top of `js/skills.js` |
| AI view of the photos | `js/vision.js`: detections of DETR ResNet-50; when a photo changes, its boxes must change too |
| Cartoons of the photos | `*-cartoon.webp` next to each photo; a new photo needs its own cartoon |
| Paper videos | `assets/video/`: MP4 for the site, GIF for sharing; titles and texts are in `js/site.js` |
| Pictures | `assets/art/`: papers use the GIF, and the SVG when a visitor has animations turned off |
| Mini-game texts | the lists at the top of `js/game.js` |
| AI summaries | `index.html`, in the blocks with the class `ai` |
| Photo | Replace `assets/badhon-miah.jpg` with another square image |
| Data in the language model figure | `js/embeddings.js`, computed once from an open model; the file explains each field |
| CV | Replace `assets/Md_Badhon_Miah_CV.pdf`, keeping the filename |

## Publish

In the GitHub repository, go to Settings > Pages and deploy from the `main` branch, root folder.
The site is then served at https://badhon1512.github.io. Every push to `main` updates it.

The font, Schibsted Grotesk, is under the SIL Open Font License (`assets/fonts/OFL.txt`).

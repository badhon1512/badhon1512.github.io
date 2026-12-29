# badhon1512.github.io

Personal website of Md Badhon Miah. Plain HTML, CSS and JavaScript, with no build step.

## Preview

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Update

| To change | Edit |
| --- | --- |
| Text, papers, jobs, projects | `index.html` |
| Colours and layout | `css/style.css` (colours are at the top) |
| CV | Replace `assets/Md_Badhon_Miah_CV.pdf`, keeping the filename |
| CV preview image | `pdftoppm -r 80 -f 1 -l 1 -singlefile -png assets/Md_Badhon_Miah_CV.pdf assets/cv-preview` |

## Publish

In the GitHub repository, go to Settings > Pages and deploy from the `main` branch, root folder.
The site is then served at https://badhon1512.github.io. Every push to `main` updates it.

The font, Schibsted Grotesk, is under the SIL Open Font License (`assets/fonts/OFL.txt`).

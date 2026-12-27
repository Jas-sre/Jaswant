# Jaswant Portfolio

My name is Jaswant Sreram P. I’m a first-year Computer Science and Engineering (Core) student at Shiv Nadar University Chennai. This portfolio brings together the software I’ve built, the work I’ve done with teammates, and what I’m learning along the way.

## Features

- **Interactive 3D hero.** A reflective JS monogram rotates and tilts with the pointer. A dotted globe marks Chennai and slows its rotation as the pointer approaches.
- **Scroll-driven scenes.** The camera moves past the monogram into About, where a reflective infinity sculpture responds to pointer movement. A background line connects the section headings as visitors scroll.
- **Project showcase.** Two project cards pair a visual demo with a description of my contribution and links to the code. They appear side by side on desktop and stack on smaller screens.
- **Education and achievements.** The Academics section covers my degree and school milestones. Achievements includes a preview of my CS50 Python certificate and a link to the original credential.
- **Accessibility.** The page includes keyboard-accessible links, a skip-to-content shortcut, reduced-motion styles, and a styled monogram fallback for browsers without WebGL.

## Featured projects

| Project | My contribution | What it does |
| --- | --- | --- |
| Smart PDF Analyser | Solo project | Searches uploaded PDFs, extracts key terms using TF-IDF, and ranks relevant passages using BM25. [Try the app](https://smart-pdf-analyser.streamlit.app/) · [Source code](https://github.com/Jas-sre/smart-pdf-analyser) |
| BillShield | Designed the website from the workflow idea with my teammates | Places recurring bills and subscriptions on a timeline to show their effect on a simulated 30-day cash-flow forecast. [Try the app](https://jas-sre.github.io/BillShield/) · [Source code](https://github.com/Jas-sre/BillShield) |

## Technology

The site uses HTML, CSS, and vanilla JavaScript. Three.js renders the chrome monogram and its reflections. Canvas 2D powers the globe, infinity sculpture, and cursor wake. SVG supplies the favicon and scroll path. The Three.js files ship with the repository, so local development requires only a static HTTP server.

## Run locally

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/Jas-sre/Jaswant.git
cd Jaswant
python3 -m http.server 8000 --bind 127.0.0.1
```

Open **http://127.0.0.1:8000/** in your browser. Serving the folder over HTTP lets the browser load the local JavaScript modules. Refresh the page after editing a file. Press Ctrl+C in the terminal to stop the server.

## Repository guide

| File | Purpose |
| --- | --- |
| `index.html` | Page title, navigation, biography, education, project descriptions, credential, and contact links |
| `style.css` | Layout, typography, responsive cards, hover states, and reduced-motion styles |
| `scene.js` | Three.js renderer, reflective JS geometry, lighting, particles, and camera movement |
| `interactions.js` | Chennai globe, cursor wake, and content reveal behavior |
| `chapters.js` | Infinity sculpture, scroll path, floating panel transforms, and heading highlights |
| `favicon.svg` | JS monogram shown in the browser tab |
| `cs50p-preview.jpg` and `cs50p.pdf` | Certificate preview and local PDF copy |
| `vendor/` | Bundled Three.js module, room environment helper, and upstream license |

## Deploy on Vercel

Import this GitHub repository into Vercel and select the following settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | Other |
| Root directory | Repository root |
| Build command | Leave empty |
| Output directory | `.` |

Deploy the project and open the production URL. Future pushes to the connected production branch trigger a new deployment.

## Contact

[Email](mailto:jassre2008@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jaswant-sreram-p) · [GitHub](https://github.com/Jas-sre)

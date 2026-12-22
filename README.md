<div align="center">

<img src="assets/icon.png" width="130" alt="The Bureau's seal: an eye in a circle">

# Bureau of Impossible Requests

**A short mystery game for the browser. A strange government office already knows your name. Find out why.**

[**Play it now**](https://bureau-of-impossible-requests.pages.dev/) · nothing to install, no account

![The Bureau's front steps in the rain, with the title below](docs/title.jpg)

</div>

You sign the register at a strange office and find that you signed it once before, in 1871. Three departments each hold one piece of the answer: when, why, and what if.

It is an office that takes applications for things nobody can grant: an afternoon back, an apology from yourself, permission to have been on time yesterday. You fill in the form. You wait. Somebody reads it, and a decision comes back.

Everything is drawn like an engraving: a 3D building made of ink lines, with people in it who are drawn by code, one frame at a time.

| | |
| --- | --- |
| ![The main hall](docs/reception.jpg) | ![The Department of Temporal Affairs](docs/temporal.jpg) |
| ![The canteen and its lost property shelf](docs/canteen.jpg) | ![A form, with the office cat sitting on it](docs/form.jpg) |

## What is in it

- **A complete short story**, with a beginning, a secret and an ending.
- **15 impossible requests** in three departments. Many decisions change with your answers.
- **Your own character**: build, face, hair, clothes and more, drawn from the choices you make.
- **Ten lost things** to find, and a shelf in the canteen to put them on.
- **Blotter**, the office cat, who will sit on your form.
- **Other people.** Visitors who are playing now appear in the building. You can greet them, wave, stamp each other's cards, share a bench, and leave notes on the board.
- **A certificate** of your request and its decision, to save or share.

Only the story and one request are needed to finish. The rest is there if you like it.

## How to play

Follow the slip marked **Next**. It says what to do, and a red marker shows you where.

| | Computer | Phone |
| --- | --- | --- |
| Walk | `W` `A` `S` `D`, arrow keys, or click the floor | Tap the floor |
| Hurry | Hold `Shift` | |
| Use or talk | `E`, or click the label | Tap the label |
| Your papers | `Tab` | Folio |
| Turn a page | `←` `→`, or Next | Swipe, or Next |
| Wave | `V` | Greet somebody, then choose it |
| Help | `H` | Help |
| Sound on or off | `M` | The sound button |

Your progress is saved in your browser.

## Privacy

Other visitors see your character, your four-digit queue number and where you are standing. They never see your name or anything you write on a form: both stay in your browser. Greetings and notes are chosen from fixed lists, so nobody can send you text of their own. You can turn off meeting other visitors in Help.

## Run it on your computer

There is no build step. With [Node.js](https://nodejs.org) installed:

```bash
git clone https://github.com/ArjunKH2004/bureau-of-impossible-requests.git
```

```bash
cd bureau-of-impossible-requests
```

```bash
npm start
```

Then open <http://localhost:8080>. This runs the game for one person. To try it with the live room, start each of these in its own terminal and open <http://localhost:8788>:

```bash
npx wrangler@4 dev -c server/wrangler.toml --port 8790
```

```bash
npx wrangler@4 pages dev --port 8788
```

## Put it online

The site and its live room run on [Cloudflare](https://www.cloudflare.com). You need Node.js 22 or later and a Cloudflare account. Run these in the project folder, in order:

```bash
npx wrangler@4 login
```

```bash
npx wrangler@4 deploy -c server/wrangler.toml
```

```bash
npx wrangler@4 pages project create bureau-of-impossible-requests --production-branch main
```

```bash
npx wrangler@4 pages deploy --branch main
```

The second command creates the live room. The last one puts up the website and connects the two. If you use another project name, change it in `wrangler.toml` as well. To update later, repeat the last command, and the second one too if `server/` changed.

Any host for static files will also do, but then there are no other visitors.

## How it works

- **No framework and no build.** Plain JavaScript modules, with [three.js](https://threejs.org) included in `vendor/`.
- **The engraving** is a renderer of its own (`js/engrave.js`). It shades with hatching instead of grey, inks the edges, and prints the result on paper.
- **The people** are drawn by a small pen program (`js/pen/`). Staff are drawn ahead of time and stored in `assets/sprites/`. Your character is drawn in your browser by the same code.
- **The live room** is one Cloudflare Durable Object (`server/worker.js`). It passes on where people stand and stores one note per person. It checks every field against short fixed lists, and drops anything else.

| Path | What it holds |
| --- | --- |
| `js/main.js` | The main loop: movement, camera, rooms, the cat, saves |
| `js/engrave.js`, `js/cutaway.js` | The engraving, and fading what stands in front of you |
| `js/build.js`, `rooms.js`, `reception.js`, `art.js` | The building and everything printed in it |
| `js/story.js`, `requests.js`, `docs.js` | Dialogue, applications and decisions, documents |
| `js/lost.js`, `certificate.js` | Lost property and stamps, the certificate |
| `js/look.js`, `js/pen/` | Your appearance, and the pen that draws every character |
| `js/guide.js`, `ui.js`, `pages.js` | The Next slip and marker, dialogue, paper, and pages that turn instead of scrolling |
| `js/others.js`, `cloud.js` | Other visitors, and the connection to the live room |
| `js/audio.js` | Sound effects and music, with the volumes at the top |
| `functions/`, `server/` | The live room on Cloudflare |
| `tools/` | Drawing the staff, and scripted playthroughs |

### Working on it

The tools need [Playwright](https://playwright.dev). `bake` redraws staff pictures after a change in `js/pen/`. `play.mjs` walks through parts of the game and saves screenshots to the folder in `OUT`:

```bash
npm run bake -- ottery cat
```

```bash
OUT=/tmp node tools/play.mjs request
```

`fit.mjs` opens every document at the screen sizes you give it and reports anything cut off:

```bash
node tools/fit.mjs 1280x720 390x700
```

## Credits

Made by **K H Arjun**: [Webpage](https://kharjun.com/) · [Instagram](https://www.instagram.com/a.rjunnn._/) · [LinkedIn](https://www.linkedin.com/in/kharjun/) · [Behance](https://www.behance.net/arjunkh/)

- [three.js](https://github.com/mrdoob/three.js), MIT licence.
- Fonts: Cormorant Garamond, IBM Plex Mono, IM Fell Double Pica SC, La Belle Aurore and Libre Baskerville, from Google Fonts under the SIL Open Font License.
- Music: "Shalour City" from *Pokémon X* and *Pokémon Y* (`assets/audio/theme.mp3`). It belongs to its owners and is not covered by any licence of this project. Replace it before you reuse the game.

This project has no licence yet. Until one is added, please ask before reusing the code or the art.

# Bureau of Impossible Requests

A browser game set in an engraved government office. No build step: serve the folder and open `index.html`.

```bash
npm start
```

| Path | What it holds |
| --- | --- |
| `js/main.js` | loop, movement, camera, rooms, saves |
| `js/engrave.js` | the engraving renderer (hatching, line weight, paper) |
| `js/build.js`, `rooms.js`, `reception.js`, `art.js` | architecture and printed matter |
| `js/figure.js` | sprite playback, idle behaviour, floor shadows |
| `js/cutaway.js` | obstacles in front of the visitor fade to 25% |
| `js/guide.js` | the Next slip, marker and welcome leaflet |
| `js/others.js` | other live visitors and the shared noticeboard |
| `js/cloud.js` | connects to the live server when hosted outside claude.ai |
| `functions/live.js`, `server/` | the multiplayer server (Cloudflare) |
| `js/audio.js`, `assets/audio/` | sound effects, the desk bell, and the looped music (levels at the top of the file) |
| `js/look.js` | visitor customization (Form R-1) |
| `js/pen/` | draws every character, frame by frame |
| `js/story.js`, `docs.js`, `requests.js` | dialogue, documents, applications and decisions |
| `assets/sprites/` | staff sheets, written by `node tools/bake.mjs [id]` |
| `tools/play.mjs` | scripted playthroughs: `node tools/play.mjs open ending look` |

Characters are redrawn for every frame; appearance choices are redrawn in the browser through the same code.

## Put it online with multiplayer (Cloudflare)

Needs Node.js 22 or later and a free Cloudflare account. Run these in this folder, in order.

```bash
npx wrangler@4 login
npx wrangler@4 deploy -c server/wrangler.toml
npx wrangler@4 pages project create bureau-of-impossible-requests --production-branch main
npx wrangler@4 pages deploy --branch main
```

The first `deploy` creates the live room (who is here, and the notes); the last puts up the website and connects it to the room. To update later, repeat the last command, and the second one too if `server/` changed.

Without the server the game runs as single-player.

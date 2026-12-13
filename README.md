# Rift Arena

A responsive, landscape-first, browser-based 2D fighting game built directly on the pixel-art assets in this repository. It uses the Canvas 2D API and has no runtime dependencies, build step, account system, or backend.

## Run locally

From the repository root, serve the files over HTTP:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. A static host such as GitHub Pages can serve the same files. Use an HTTP server rather than opening `index.html` as a `file://` URL so browsers can load the sprite sheets and backgrounds consistently.

## Play

**Arcade:** player versus CPU, with Standard, Veteran, and Elite difficulty.

**Versus:** two local players on one keyboard.

### Player 1

| Action | Keyboard |
|---|---|
| Move | A / D |
| Jump | W |
| Crouch | S |
| Quick strike | F |
| Heavy strike | G |
| Kick | H |
| Special projectile | J |
| Guard | K |

### Player 2

| Action | Keyboard |
|---|---|
| Move | Arrow keys |
| Quick / heavy / kick | Numpad 1 / 2 / 3 (or number row 1 / 2 / 3) |
| Special projectile | Numpad 0 (or number row 0) |
| Guard | Enter |

`Esc` pauses/resumes. `R` restarts the match. Mobile devices display touch movement and combat controls in landscape orientation for Arcade mode. Local Versus uses both keyboard layouts; the fullscreen control is available in the top bar.

## Gameplay systems

- Capped delta-time animation loop with movement, gravity, jumping, stage bounds, facing, and player body separation.
- Sprite-sheet animation using the FreeKnight 120×80 frame sheets for idle, run, jump, crouch, attacks, hit reactions, and knockouts.
- Startup, active, and recovery windows for each attack, with range checks, damage, hit-stun, knockback, launch, guard reduction, combo count, hit-stop, screen shake, and impact particles.
- Meter gain through combat and a meter-costing ranged special attack.
- CPU behavior with adjustable reaction time, attack selection, approach/spacing, and defensive responses.
- Best-of-three rounds, 99-second timer, round announcements, match result, rematch, pause, synthesized optional sound effects, and forest/glacial stages.

## Asset paths used

- `FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/` — Player 1 animation sheets.
- `FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/` — Player 2 animation sheets.
- `Free Pixel Art Forest/Preview/Background.png` — The Wilds stage.
- `Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti/` — Frostfall stage layers.
- `Freebuttons/Freebuttons/` — pixel button states, menu indicators, and mobile control textures.

The rest of the repository's asset packs are preserved and untouched. Missing or unsupported optional sprite sheets fall back to a simple drawn fighter so the game loop remains functional.

## Project files

- `index.html` — game entry point and interface.
- `src/styles.css` — responsive interface and mobile layout.
- `src/game.js` — rendering, combat simulation, input, AI, rounds, and sound.

## Notes

This is an original game implementation inspired by classic 2D fighting games; it does not use Mortal Kombat characters, branding, or proprietary code.

## Deploy to Render

This repository includes a Render Blueprint file named render.yaml. The service is a **Static Site**; the game does not require a Node/Python web server, database, environment variables, or a paid compute instance.

### Deploy using the Blueprint (recommended)

1. Merge the game pull request into main.
2. Sign in to https://dashboard.render.com/.
3. Select **New → Blueprint** and connect Princemicah001/Game.
4. Select the main branch. Render detects render.yaml and proposes the rift-arena static site.
5. Review and apply the Blueprint. Render runs bash scripts/build.sh, then publishes dist/.
6. Open the onrender.com URL shown on the new Static Site.

The build script copies only the HTML, CSS, game engine, the two character palettes' required sprite sheets, and the stage images into dist/. The original asset library stays in the Git repository but is not all uploaded to the public site.

### Manual Static Site settings

When creating a Static Site manually, use:

| Setting | Value |
|---|---|
| Repository | Princemicah001/Game |
| Branch | main |
| Root Directory | Leave blank |
| Build Command | bash scripts/build.sh |
| Publish Directory | dist |

Every commit to main triggers a fresh build and deploy. The Blueprint also enables automatic pull-request previews.

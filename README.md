# Rift Arena

Rift Arena is a landscape-first, browser-based side-view fighting game with rigged 3D fighters, embedded character animations, a fixed orthographic camera and the repository's existing dark-fantasy 2D stage artwork. The combat simulation remains a lightweight fixed-step JavaScript system; online Versus uses a Node.js WebSocket service.

## Run locally

Serve the repository root over HTTP:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. A static host can serve the same files. Use HTTP instead of `file://` so sprite sheets and backgrounds load consistently.

## Game modes

- **Arcade:** choose a fighter and challenge the CPU on Standard, Veteran, or Elite difficulty.
- **Versus:** two local players share one keyboard.
- **Online:** find a live opponent through WebSocket matchmaking; each player selects a different fighter and plays from their own device.
- **Match format:** Best of 3 or Best of 5.
- **Round rules:** players switch their starting sides after every round. The first fighter to win the required number of rounds takes the match.

## Fighter roster

| Fighter | Style | Signature ability |
|---|---|---|
| The Vanguard | Balanced breaker | **Rift Breaker** — a close-range ground rupture with launch and knockback. |
| The Warden | Defensive control | **Frost Lance** — a ranged bolt that slows movement on impact. |
| Grimtooth | Rush and mobility | **Venom Rush** — a fast lunge that applies damage over time. |
| Bonekeeper | Endurance and drain | **Soul Siphon** — a soul projectile that restores the user's health and drains opponent meter. |
| Azure Blade | Sword and mobility | **Blue Tempest** — a rapid blue-blade combination with close-range knockback. |

Fighters have distinct rigged 3D character models, embedded melee/movement/reaction clips, maximum health, movement speed, damage and defence modifiers. Signature abilities consume Rift meter, earned by landing hits or defending. The original sprite sheets remain available for selection previews and as a fallback if WebGL or model loading is unavailable.

## Controls

### Player 1
| Action | Key |
|---|---|
| Move | A / D |
| Jump | W |
| Crouch | S |
| Dash | Double-tap A or D |
| Quick strike | F |
| Low body shot | Hold S + F |
| Heavy strike | G |
| Kick | H |
| Signature ability | J |
| Guard / parry | Hold K to guard; tap K to parry |
| Dodge / evade | L or double-tap a direction |

### Player 2
| Action | Key |
|---|---|
| Move | Arrow keys |
| Quick / heavy / kick | Numpad 1 / 2 / 3 (or number row 1 / 2 / 3) |
| Signature ability | Numpad 0 (or number row 0) |
| Dodge / evade | Right Shift |
| Guard / parry | Hold Enter to guard; tap Enter to parry |

`Esc` pauses/resumes. `R` restarts the match. Mobile gameplay requests fullscreen and locks to landscape where supported. The touch pad uses the Gilded Night UI pack's normal, hover and pressed button sprites, plus sword and shield icons. Directional and combat controls use pointer capture, larger landscape hit areas and brief attack-input buffering so taps during recovery are not lost. Fighter selection prevents mirror matches in both Arcade and local Versus.


### Combat combinations

Movement and attacks can be pressed together. Examples: **W + F** for an aerial punch, **W + G** for a leaping sword strike, **W + H** for a flying kick, **S + F** for a low body shot, **S + H** for a piercing thrust, and **↑ + F** for an uppercut. Heavy and kick inputs chain into different follow-up strikes when timed before the combo window expires. Tap guard just before impact to parry; holding guard reduces incoming damage. Use **L** or **Right Shift** to evade, or double-tap a direction for a dash.

## Gameplay systems

- Fixed 60 Hz combat updates, gravity, jumping, crouching, stage bounds and fighter spacing.
- Online input snapshots are relayed over a persistent WebSocket connection; local input is sampled immediately and remote input is applied as it arrives. This is low-latency relay networking, not a zero-latency or server-authoritative rollback netcode implementation.
- Rigged 3D fighter models with layered idle, walk, run, jump, punch, kick, sword slash/stab/spin, block, dodge, hit and death animations; character-specific visual scaling and independently tuned hurtboxes; original 2D animation sheets remain the fallback.
- Foot-pixel alignment for sprite fallback, fixed ground coordinates, AABB attack/hurt boxes, attack startup/active/recovery windows, damage, guard mitigation, hit-stun, launch, knockback and combo input buffering.
- Double-tap directional dash, a dedicated dodge/evade input, movement during attacks, buffered aerial attacks, directional sword variants, chained punch/kick strings and distinct monster attack sheets for the 2D fallback.
- Character-specific special attacks, projectile movement, poison damage over time, slow effects, healing and meter drain.
- CPU spacing, approach, guard decisions, punish windows, low attacks, special usage, retreat behaviour, reaction times and difficulty profiles.
- 99-second rounds, round wins, best-of-three/five match completion, side switching, pause, rematch, hit-stop, impact particles and screen shake.
- Local OGG impact samples and a looping gameplay music bed. Character voice performances and recorded announcer lines remain a separate audio-production task; see `assets/audio/CREDITS.md`.
- Three selectable environments: The Wilds, Frostfall and Ember Hills.

## Assets used

- `FreeKnight_v1/Colour1` and `Colour2` — Vanguard and Warden.
- `Monsters_Creatures_Fantasy/Goblin` and `Skeleton` — Grimtooth and Bonekeeper.
- `Free Pixel Art Forest`, `Glacial-mountains-parallax-background_vnitti_v3` and `Free Pixel Art Hill` — selectable arenas.
- `pixelartvfx-dark-fantasy-ui-kit-cc0` — dark-fantasy menus, champion slots, dialogue panels, and health/mana/HUD bars.
- `gilded-night-ui-free-starter-1.0.2` — touch-control button states and sword/shield action icons.
- `Free Pixel Effects Pack` — animated weapon-impact, arcane-hit and freezing VFX.

The Render build copies only the runtime source and selected character, environment and UI assets into `dist/`. The rest of the asset library remains in the repository and is not needlessly published. The RPG interface includes a three-zone title screen, multiplayer gate, four-champion codex, audio/settings and controls pages, fighter selection, match HUD, pause workspace and result screen. Panels, buttons, health bars, slots and HUD plates use the supplied PixelArtVFX and Gilded Night sprite packs with 9-slice scaling; the interface is connected to the real roster, stages, matchmaking, match state and audio controls.

## Deploy to Render

The repository includes `render.yaml` for a **Render Node Web Service**. The service serves the built game and keeps the `/ws` WebSocket endpoint on the same origin. The build script copies the PixelArtVFX and Gilded Night sprites needed by the live interface and mobile controls.

1. Connect the repository's `main` branch.
2. In Render, select **New → Blueprint** and connect `Princemicah001/Game`.
3. Apply the detected `rift-arena-multiplayer` Web Service. This is a new service because the existing Static Site cannot host WebSockets.
4. Render runs the build, installs `ws`, and starts `server.js`. Once deployed, use the new Web Service URL for online play (you can attach your existing custom domain to it).

Manual Web Service settings:

| Setting | Value |
|---|---|
| Runtime | Node |
| Branch | `main` |
| Root directory | Blank |
| Build command | `bash scripts/build.sh && npm install --omit=dev` |
| Start command | `node server.js` |
| Health check | `/health` |

The same Node service serves the static game files and the `/ws` WebSocket endpoint. No database, secrets or environment variables are required. Render free web services can spin down after inactivity; use an always-on paid instance for consistently available matchmaking and lower cold-start delays.

## External art / UI sources

Additional packs worth considering are listed in the project discussion. Check each pack's licence before adding its files to the repository or redistributing them in a game build.

## Credits and licence notes

The forest artwork is by **Eder Muniz**; its licence permits commercial game use but requires credit and prohibits redistributing the source asset pack separately. The hill artwork is also by Eder Muniz and prohibits redistribution of the source pack as a standalone asset. The effects pack is public domain. Keep the original licence/readme files in the repository and credit Eder Muniz in the published game's credits.

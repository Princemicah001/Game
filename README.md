# Rift Arena

Rift Arena is a landscape-first, browser-based 2D fighting game built with the Canvas 2D API. It has no runtime dependencies, build framework, backend, or account requirement for local play.

## Run locally

Serve the repository root over HTTP:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. A static host can serve the same files. Use HTTP instead of `file://` so sprite sheets and backgrounds load consistently.

## Game modes

- **Arcade:** choose a fighter and challenge the CPU on Standard, Veteran, or Elite difficulty.
- **Versus:** two local players share one keyboard.
- **Match format:** Best of 3 or Best of 5.
- **Round rules:** players switch their starting sides after every round. The first fighter to win the required number of rounds takes the match.

## Fighter roster

| Fighter | Style | Signature ability |
|---|---|---|
| The Vanguard | Balanced breaker | **Rift Breaker** — a close-range ground rupture with launch and knockback. |
| The Warden | Defensive control | **Frost Lance** — a ranged bolt that slows movement on impact. |
| Grimtooth | Rush and mobility | **Venom Rush** — a fast lunge that applies damage over time. |
| Bonekeeper | Endurance and drain | **Soul Siphon** — a soul projectile that restores the user's health and drains opponent meter. |

Fighters have individual sprite sheets, maximum health, movement speed, damage and defence modifiers. Signature abilities consume Rift meter, earned by landing hits or defending.

## Controls

### Player 1
| Action | Key |
|---|---|
| Move | A / D |
| Jump | W |
| Crouch | S |
| Quick strike | F |
| Heavy strike | G |
| Kick | H |
| Signature ability | J |
| Guard | K |

### Player 2
| Action | Key |
|---|---|
| Move | Arrow keys |
| Quick / heavy / kick | Numpad 1 / 2 / 3 (or number row 1 / 2 / 3) |
| Signature ability | Numpad 0 (or number row 0) |
| Guard | Enter |

`Esc` pauses/resumes. `R` restarts the match. Touch movement and combat controls appear on mobile in landscape mode. Fullscreen is available from the top bar.

## Gameplay systems

- Delta-time movement, gravity, jumping, crouching, stage bounds and fighter spacing.
- Per-character animation sheets, attack startup and recovery, contact checks, damage, guard mitigation, hit-stun, launch, knockback and combo count.
- Character-specific special attacks, projectile movement, poison damage over time, slow effects, healing and meter drain.
- CPU spacing, approach, attack selection, defence, reaction times and difficulty profiles.
- 99-second rounds, round wins, best-of-three/five match completion, side switching, pause, rematch, hit-stop, impact particles, screen shake and synthesized sound effects.
- Three selectable environments: The Wilds, Frostfall and Ember Hills.

## Assets used

- `FreeKnight_v1/Colour1` and `Colour2` — Vanguard and Warden.
- `Monsters_Creatures_Fantasy/Goblin` and `Skeleton` — Grimtooth and Bonekeeper.
- `Free Pixel Art Forest`, `Glacial-mountains-parallax-background_vnitti_v3` and `Free Pixel Art Hill` — selectable arenas.
- `gilded-night-ui-free-starter-1.0.2` — live 16×16 pixel UI: nine-slice panels, buttons, framed health/mana bars, slots and sword/shield icons.
- `Free Pixel Effects Pack` — animated weapon-impact, arcane-hit and freezing VFX.

The Render build copies only the runtime source and selected character, environment and UI assets into `dist/`. The rest of the asset library remains in the repository and is not needlessly published. The live interface uses the supplied Gilded Night sprite assets directly, not stretched Freebuttons artwork.

## Deploy to Render

The repository includes `render.yaml` for a **Render Static Site**. The build script copies the Gilded Night sprites needed by the live interface.

1. Merge the game pull request into `main`.
2. In Render, select **New → Blueprint** and connect `Princemicah001/Game`.
3. Apply the detected `rift-arena` service.
4. Render runs `bash scripts/build.sh` and publishes `dist/`.

Manual Static Site settings:

| Setting | Value |
|---|---|
| Branch | `main` |
| Root directory | Blank |
| Build command | `bash scripts/build.sh` |
| Publish directory | `dist` |

No server, database, secrets or environment variables are needed for the current local/CPU game. A future online multiplayer mode should use a separate WebSocket game service while keeping this client as a Static Site.

## External art / UI sources

Additional packs worth considering are listed in the project discussion. Check each pack's licence before adding its files to the repository or redistributing them in a game build.

## Credits and licence notes

The forest artwork is by **Eder Muniz**; its licence permits commercial game use but requires credit and prohibits redistributing the source asset pack separately. The hill artwork is also by Eder Muniz and prohibits redistribution of the source pack as a standalone asset. The effects pack is public domain. Keep the original licence/readme files in the repository and credit Eder Muniz in the published game's credits.

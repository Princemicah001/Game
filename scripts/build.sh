#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"

# Fail the deployment early if gameplay, renderer or server JavaScript is malformed.
echo "Checking Rift Arena source syntax..."
node --check "$ROOT_DIR/src/game.js"
node --input-type=module --check < "$ROOT_DIR/src/arena3d.js"
node --check "$ROOT_DIR/server.js"
bash -n "$ROOT_DIR/scripts/build.sh"

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/src"

cp "$ROOT_DIR/index.html" "$DIST_DIR/index.html"
cp "$ROOT_DIR/src/game.js" "$DIST_DIR/src/game.js"
cp "$ROOT_DIR/src/reference-ui.css" "$DIST_DIR/src/reference-ui.css"
cp "$ROOT_DIR/src/styles.css" "$DIST_DIR/src/styles.css"
cp "$ROOT_DIR/src/arena3d.js" "$DIST_DIR/src/arena3d.js"

# Local CC0 combat audio samples and gameplay music.
mkdir -p "$DIST_DIR/assets/audio"
cp "$ROOT_DIR"/assets/audio/*.ogg "$DIST_DIR/assets/audio/"
cp "$ROOT_DIR/assets/audio/CREDITS.md" "$DIST_DIR/assets/audio/CREDITS.md"
mkdir -p "$DIST_DIR/assets/3d"
cp "$ROOT_DIR/assets/3d/KAYKIT-LICENSE.txt" "$DIST_DIR/assets/3d/KAYKIT-LICENSE.txt"
cp "$ROOT_DIR/assets/3d/KAYKIT-SKELETONS-LICENSE.txt" "$DIST_DIR/assets/3d/KAYKIT-SKELETONS-LICENSE.txt"
cp "$ROOT_DIR/assets/3d/README.md" "$DIST_DIR/assets/3d/README.md"

# PixelArtVFX dark-fantasy UI — 9-slice buttons, panels, slots and fight bars.
UI_SOURCE="$ROOT_DIR/pixelartvfx-dark-fantasy-ui-kit-cc0"
UI_TARGET="$DIST_DIR/pixelartvfx-dark-fantasy-ui-kit-cc0"
UI_FILES=(
  buttons/ui-btn-secondary.png
  buttons/ui-btn-confirm.png
  buttons/ui-btn-danger.png
  panels/ui-dialog-panel.png
  panels/ui-hud-banner.png
  bars/ui-hp-bar.png
  bars/ui-mp-bar.png
  slots/ui-slot-normal.png
  slots/ui-slot-selected.png
)
for FILE in "${UI_FILES[@]}"; do
  [[ -f "$UI_SOURCE/$FILE" ]] || { echo "Missing PixelArtVFX UI asset: $FILE" >&2; exit 1; }
  mkdir -p "$UI_TARGET/$(dirname "$FILE")"
  cp "$UI_SOURCE/$FILE" "$UI_TARGET/$FILE"
done

# Gilded Night control sprites and combat icons used by the mobile fight pad.
GILDED_SOURCE="$ROOT_DIR/gilded-night-ui-free-starter-1.0.2"
GILDED_TARGET="$DIST_DIR/gilded-night-ui-free-starter-1.0.2"
for FILE in frames/panel_night.png frames/divider.png controls/button_normal.png controls/button_hover.png controls/button_pressed.png controls/bar_frame.png controls/bar_health.png controls/bar_mana.png controls/slot.png icons/sword.png icons/shield.png; do
  [[ -f "$GILDED_SOURCE/$FILE" ]] || { echo "Missing touch-control UI sprite: $GILDED_SOURCE/$FILE" >&2; exit 1; }
  mkdir -p "$GILDED_TARGET/$(dirname "$FILE")"
  cp "$GILDED_SOURCE/$FILE" "$GILDED_TARGET/$FILE"
done

# FreeKnight sheets — Vanguard and Warden.
SHEETS=(Idle Run Jump Crouch Attack Attack2 AttackCombo AttackComboNoMovement Dash Roll Fall CrouchAttack Hit Death)
for COLOUR in Colour1 Colour2; do
  SOURCE_DIR="$ROOT_DIR/FreeKnight_v1/$COLOUR/NoOutline/120x80_PNGSheets"
  TARGET_DIR="$DIST_DIR/FreeKnight_v1/$COLOUR/NoOutline/120x80_PNGSheets"
  mkdir -p "$TARGET_DIR"
  for SHEET in "${SHEETS[@]}"; do
    SOURCE_FILE="$SOURCE_DIR/_${SHEET}.png"
    [[ -f "$SOURCE_FILE" ]] || { echo "Missing character sheet: $SOURCE_FILE" >&2; exit 1; }
    cp "$SOURCE_FILE" "$TARGET_DIR/"
  done
done

# Animated monsters — Grimtooth and Bonekeeper.
MONSTER_ROOT="$ROOT_DIR/Monsters_Creatures_Fantasy"
for CHARACTER in Goblin Skeleton; do
  SOURCE_DIR="$MONSTER_ROOT/$CHARACTER"
  TARGET_DIR="$DIST_DIR/Monsters_Creatures_Fantasy/$CHARACTER"
  mkdir -p "$TARGET_DIR"
  if [[ "$CHARACTER" == "Goblin" ]]; then
    CHARACTER_SHEETS=("Idle.png" "Run.png" "Attack.png" "Take Hit.png" "Death.png")
  else
    CHARACTER_SHEETS=("Idle.png" "Walk.png" "Attack.png" "Take Hit.png" "Death.png" "Shield.png")
  fi
  for SHEET in "${CHARACTER_SHEETS[@]}"; do
    SOURCE_FILE="$SOURCE_DIR/$SHEET"
    [[ -f "$SOURCE_FILE" ]] || { echo "Missing character sheet: $SOURCE_FILE" >&2; exit 1; }
    cp "$SOURCE_FILE" "$TARGET_DIR/"
  done
done

# Additional monster attacks used by the sprite fallback renderer.
for VERSION in "Monster_Creatures_Fantasy(Version 1.2)" "Monster_Creatures_Fantasy(Version 1.3)"; do
  for CHARACTER in Goblin Skeleton; do
    SOURCE_DIR="$ROOT_DIR/$VERSION/$CHARACTER"
    TARGET_DIR="$DIST_DIR/$VERSION/$CHARACTER"
    mkdir -p "$TARGET_DIR"
    if [[ "$VERSION" == *"1.2"* ]]; then
      FILES=("Attack2.png")
    elif [[ "$CHARACTER" == "Goblin" ]]; then
      FILES=("Attack3.png" "Bomb_sprite.png")
    else
      FILES=("Attack3.png" "Sword_sprite.png")
    fi
    for FILE in "${FILES[@]}"; do
      [[ -f "$SOURCE_DIR/$FILE" ]] || { echo "Missing monster attack: $SOURCE_DIR/$FILE" >&2; exit 1; }
      cp "$SOURCE_DIR/$FILE" "$TARGET_DIR/"
    done
  done
done

# Azure Blade sprite atlas.
mkdir -p "$DIST_DIR/assets/characters"
cp "$ROOT_DIR/assets/characters/azure-atlas.png" "$DIST_DIR/assets/characters/azure-atlas.png"

# Three playable environments.
FOREST_SOURCE="$ROOT_DIR/Free Pixel Art Forest/Preview/Background.png"
FOREST_TARGET="$DIST_DIR/Free Pixel Art Forest/Preview"
mkdir -p "$FOREST_TARGET"
[[ -f "$FOREST_SOURCE" ]] || { echo "Missing forest background: $FOREST_SOURCE" >&2; exit 1; }
cp "$FOREST_SOURCE" "$FOREST_TARGET/"

GLACIER_ROOT="$ROOT_DIR/Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti"
GLACIER_TARGET="$DIST_DIR/Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti"
for FILE in background_glacial_mountains.png Layers/clouds_mg_1.png; do
  [[ -f "$GLACIER_ROOT/$FILE" ]] || { echo "Missing glacier asset: $GLACIER_ROOT/$FILE" >&2; exit 1; }
  mkdir -p "$GLACIER_TARGET/$(dirname "$FILE")"
  cp "$GLACIER_ROOT/$FILE" "$GLACIER_TARGET/$FILE"
done

HILLS_SOURCE="$ROOT_DIR/Free Pixel Art Hill/PREVIEWS/Hills Free (update 3.0).png"
HILLS_TARGET="$DIST_DIR/Free Pixel Art Hill/PREVIEWS"
mkdir -p "$HILLS_TARGET"
[[ -f "$HILLS_SOURCE" ]] || { echo "Missing hill background: $HILLS_SOURCE" >&2; exit 1; }
cp "$HILLS_SOURCE" "$HILLS_TARGET/"

# Animated hit, arcane and frost effects from the repository effects pack.
EFFECT_SOURCE="$ROOT_DIR/Free Pixel Effects Pack"
EFFECT_TARGET="$DIST_DIR/Free Pixel Effects Pack"
mkdir -p "$EFFECT_TARGET"
for FILE in 10_weaponhit_spritesheet.png 5_magickahit_spritesheet.png 19_freezing_spritesheet.png; do
  [[ -f "$EFFECT_SOURCE/$FILE" ]] || { echo "Missing combat effect: $EFFECT_SOURCE/$FILE" >&2; exit 1; }
  cp "$EFFECT_SOURCE/$FILE" "$EFFECT_TARGET/"
done

echo "Rift Arena static build ready: $DIST_DIR"

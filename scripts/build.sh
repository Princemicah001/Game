#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"

rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/src"

cp "$ROOT_DIR/index.html" "$DIST_DIR/index.html"
cp "$ROOT_DIR/src/game.js" "$DIST_DIR/src/game.js"
cp "$ROOT_DIR/src/styles.css" "$DIST_DIR/src/styles.css"

# Pixel UI kit — menu accents and mobile button textures.
mkdir -p "$DIST_DIR/Freebuttons/Freebuttons"
cp "$ROOT_DIR"/Freebuttons/Freebuttons/*.png "$DIST_DIR/Freebuttons/Freebuttons/"

# FreeKnight sheets — two colourways used by Vanguard and Warden.
SHEETS=(Idle Run Jump Crouch Attack Attack2 AttackCombo AttackComboNoMovement Hit Death)
for COLOUR in Colour1 Colour2; do
  SOURCE_DIR="$ROOT_DIR/FreeKnight_v1/$COLOUR/NoOutline/120x80_PNGSheets"
  TARGET_DIR="$DIST_DIR/FreeKnight_v1/$COLOUR/NoOutline/120x80_PNGSheets"
  mkdir -p "$TARGET_DIR"
  for SHEET in "${SHEETS[@]}"; do
    SOURCE_FILE="$SOURCE_DIR/_${SHEET}.png"
    if [[ ! -f "$SOURCE_FILE" ]]; then
      echo "Missing required character sheet: $SOURCE_FILE" >&2
      exit 1
    fi
    cp "$SOURCE_FILE" "$TARGET_DIR/"
  done
done

# Animated fantasy creatures — Grimtooth and Bonekeeper.
MONSTER_ROOT="$ROOT_DIR/Monsters_Creatures_Fantasy"
for CHARACTER in Goblin Skeleton; do
  SOURCE_DIR="$MONSTER_ROOT/$CHARACTER"
  TARGET_DIR="$DIST_DIR/Monsters_Creatures_Fantasy/$CHARACTER"
  mkdir -p "$TARGET_DIR"
  if [[ "$CHARACTER" == "Goblin" ]]; then
    SHEETS=("Idle.png" "Run.png" "Attack.png" "Take Hit.png" "Death.png")
  else
    SHEETS=("Idle.png" "Walk.png" "Attack.png" "Take Hit.png" "Death.png" "Shield.png")
  fi
  for SHEET in "${SHEETS[@]}"; do
    SOURCE_FILE="$SOURCE_DIR/$SHEET"
    if [[ ! -f "$SOURCE_FILE" ]]; then
      echo "Missing required character sheet: $SOURCE_FILE" >&2
      exit 1
    fi
    cp "$SOURCE_FILE" "$TARGET_DIR/"
  done
done

# Three playable arenas.
FOREST_SOURCE="$ROOT_DIR/Free Pixel Art Forest/Preview/Background.png"
FOREST_TARGET="$DIST_DIR/Free Pixel Art Forest/Preview"
mkdir -p "$FOREST_TARGET"
if [[ ! -f "$FOREST_SOURCE" ]]; then
  echo "Missing forest background: $FOREST_SOURCE" >&2
  exit 1
fi
cp "$FOREST_SOURCE" "$FOREST_TARGET/"

GLACIER_ROOT="$ROOT_DIR/Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti"
GLACIER_TARGET="$DIST_DIR/Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti"
mkdir -p "$GLACIER_TARGET/Layers"
for FILE in background_glacial_mountains.png Layers/clouds_mg_1.png; do
  if [[ ! -f "$GLACIER_ROOT/$FILE" ]]; then
    echo "Missing glacier asset: $GLACIER_ROOT/$FILE" >&2
    exit 1
  fi
  mkdir -p "$GLACIER_TARGET/$(dirname "$FILE")"
  cp "$GLACIER_ROOT/$FILE" "$GLACIER_TARGET/$FILE"
done

HILLS_SOURCE="$ROOT_DIR/Free Pixel Art Hill/PREVIEWS/Hills Free (update 3.0).png"
HILLS_TARGET="$DIST_DIR/Free Pixel Art Hill/PREVIEWS"
mkdir -p "$HILLS_TARGET"
if [[ ! -f "$HILLS_SOURCE" ]]; then
  echo "Missing hill background: $HILLS_SOURCE" >&2
  exit 1
fi
cp "$HILLS_SOURCE" "$HILLS_TARGET/"

echo "Rift Arena static build ready: $DIST_DIR"

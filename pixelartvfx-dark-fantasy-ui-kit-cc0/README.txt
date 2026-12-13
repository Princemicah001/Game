PixelArtVFX Dark Fantasy Pixel UI Kit (CC0 1.0 Universal)
https://pixelartvfx.com/free-assets/ui-kit/

Contents: 36 transparent pixel-art PNG UI sprites across 6 categories + manifest.json (9-Slice margins).
License: CC0 1.0 Universal — free for commercial and personal games, no attribution required.

Engine 9-Slice Setup (Nearest / Point filtering, zero anti-aliasing):
- Godot 4: Use NinePatchRect, set Texture Filter = Nearest, enter manifest margin.left/right/top/bottom into Patch Margin.
- Unity: Import Sprite with Filter Mode = Point (no filter), open Sprite Editor, set Border L/R/T/B, set Image Type = Sliced.
- Phaser 3: this.add.nineslice(x, y, 'ui-dialog-panel', 0, 240, 120, 12, 12, 12, 12);
- CSS: border-image-source: url('ui-dialog-panel.png'); border-image-slice: 12 fill; image-rendering: pixelated;

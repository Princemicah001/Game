# 3D fighter assets

Rift Arena uses rigged KayKit characters loaded from pinned upstream revisions. Each GLB contains its mesh, textures, skeleton and animation clips; the game uses a fixed orthographic side camera and restricts combat movement to the horizontal fighting plane.

## Adventurers

- Creator: Kay Lousberg / KayKit
- Pack: Adventurers Character Pack 1.0
- License: Creative Commons Zero 1.0 (CC0)
- Upstream: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
- Pinned revision: 672074b73ba276876a19e8816ecdc5241817ab47
- License text: ./KAYKIT-LICENSE.txt

## Skeletons

- Creator: Kay Lousberg / KayKit
- Pack: Character Pack: Skeletons 1.0
- License: Creative Commons Zero 1.0 (CC0)
- Upstream: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0
- Pinned revision: 15b62b9bad122f72926c10fb14d622c73819fa54
- License text: ./KAYKIT-SKELETONS-LICENSE.txt

## Runtime model mapping

- Vanguard: Knight
- Warden: Mage
- Grimtooth: Rogue
- Bonekeeper: Skeleton_Warrior

The GLBs are loaded from pinned jsDelivr GitHub CDN URLs in `src/arena3d.js`. A network connection is required to download a selected fighter model on first use. The original sprite renderer remains available as a fallback if WebGL or model loading is unavailable.

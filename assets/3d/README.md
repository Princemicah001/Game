# 3D fighter assets

Rift Arena loads the four rigged KayKit Adventurers characters from the pinned upstream revision below. Each GLB contains its mesh, textures, skeleton and animation clips; the game uses a fixed orthographic side camera and restricts combat movement to the horizontal fighting plane.

- Creator: Kay Lousberg / KayKit
- Pack: Adventurers Character Pack 1.0
- License: Creative Commons Zero 1.0 (CC0)
- Upstream: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
- Pinned revision: 672074b73ba276876a19e8816ecdc5241817ab47
- License text: ./KAYKIT-LICENSE.txt

Runtime model mapping:
- Vanguard: Knight
- Warden: Mage
- Grimtooth: Rogue
- Bonekeeper: Barbarian

The models are loaded from the pinned jsDelivr GitHub CDN URL in src/arena3d.js. A network connection is therefore required to download the 3D models on first use. The existing sprite renderer remains the fallback if WebGL or model loading is unavailable.

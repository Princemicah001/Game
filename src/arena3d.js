import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

(() => {
  "use strict";
  const W = 1280, GROUND = 585, MODEL_HEIGHT = 3.05;
  const ADVENTURERS = "https://cdn.jsdelivr.net/gh/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0@672074b73ba276876a19e8816ecdc5241817ab47/addons/kaykit_character_pack_adventures/Characters/gltf/";
  const SKELETONS = "https://cdn.jsdelivr.net/gh/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0@15b62b9bad122f72926c10fb14d622c73819fa54/addons/kaykit_character_pack_skeletons/Characters/gltf/";
  const MODEL_FILES = {
    vanguard: ADVENTURERS + "Knight.glb",
    warden: ADVENTURERS + "Mage.glb",
    goblin: ADVENTURERS + "Rogue.glb",
    skeleton: SKELETONS + "Skeleton_Warrior.glb"
  };
  const CLIPS = {
    idle: "Idle",
    run: "Running_A",
    jump: "Jump_Full_Short",
    fall: "Jump_Full_Long",
    light: "Unarmed_Melee_Attack_Punch_A",
    crouchLight: "Unarmed_Melee_Attack_Punch_B",
    heavy: "1H_Melee_Attack_Chop",
    kick: "Unarmed_Melee_Attack_Kick",
    special: "Spellcast_Shoot",
    block: "Blocking",
    hurt: "Hit_A",
    death: "Death_A"
  };
  const ROLE_BY_STATE = (player) => {
    if (player.state === "ko") return "death";
    if (player.state === "hurt") return "hurt";
    if (player.state === "fall") return "fall";
    if (player.state === "block") return "block";
    if (player.state === "jump") return "jump";
    if (player.state === "run" || player.state === "dash") return "run";
    if (player.state === "attack" && player.attack) return player.attack.type;
    return "idle";
  };

  const shell = document.querySelector(".arena-shell");
  if (!shell) return;
  const canvas = document.createElement("canvas");
  canvas.id = "game3dCanvas";
  canvas.setAttribute("aria-hidden", "true");
  shell.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 80);
  camera.position.set(0, 2.8125, 22);
  camera.lookAt(0, 2.8125, 0);
  scene.add(new THREE.HemisphereLight(0xd7e6fa, 0x29202a, 2.15));
  const key = new THREE.DirectionalLight(0xffdfbd, 3.1);
  key.position.set(-4, 9, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x78a8e3, 1.65);
  rim.position.set(5, 4, -5);
  scene.add(rim);

  const loader = new GLTFLoader();
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);
  let currentStage = "";
  const stagePalette = {
    forest: { floor: 0x27372d, trim: 0x7d9a62, crystal: 0x8bcf79 },
    glacier: { floor: 0x243746, trim: 0x78b8d2, crystal: 0x8fe7f5 },
    hills: { floor: 0x49312a, trim: 0xd18b4d, crystal: 0xffb45e }
  };
  function updateStage(stageId) {
    if (currentStage === stageId) return;
    currentStage = stageId;
    while (stageGroup.children.length) {
      const object = stageGroup.children.pop();
      stageGroup.remove(object);
      object.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(material => material.dispose());
          else child.material.dispose();
        }
      });
    }
    const palette = stagePalette[stageId] || stagePalette.forest;
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(16.2, 0.24, 3.2),
      new THREE.MeshStandardMaterial({ color: palette.floor, roughness: 0.88, metalness: 0.12 })
    );
    floor.position.set(0, -0.12, 0);
    floor.receiveShadow = true;
    stageGroup.add(floor);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(16.25, 0.055, 0.08),
      new THREE.MeshStandardMaterial({ color: palette.trim, emissive: palette.trim, emissiveIntensity: 0.18, metalness: 0.55, roughness: 0.38 })
    );
    trim.position.set(0, -0.005, 1.64);
    stageGroup.add(trim);
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.42, 3.7, 7),
        new THREE.MeshStandardMaterial({ color: palette.floor, roughness: 0.76, metalness: 0.18 })
      );
      pillar.position.set(side * 7.45, 1.82, -1.15);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      stageGroup.add(pillar);
      const crown = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.43, 0),
        new THREE.MeshStandardMaterial({ color: palette.crystal, emissive: palette.crystal, emissiveIntensity: 0.65, roughness: 0.25, metalness: 0.22 })
      );
      crown.position.set(side * 7.45, 3.9, -1.15);
      stageGroup.add(crown);
      const glow = new THREE.PointLight(palette.crystal, 1.2, 5, 2);
      glow.position.copy(crown.position);
      stageGroup.add(glow);
    }
  }
  const fighters = [null, null];
  const pending = [null, null];
  const shadows = [];
  const lastRoles = ["", ""];
  const lastAttack = [null, null];
  let active = false;
  let lastFrame = performance.now();

  function shadowFor(index) {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.57, 32),
      new THREE.MeshBasicMaterial({ color: 0x020405, transparent: true, opacity: 0.34, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(1, 0.31, 1);
    shadow.position.y = 0.012 + index * 0.001;
    scene.add(shadow);
    return shadow;
  }
  shadows.push(shadowFor(0), shadowFor(1));

  function resize() {
    const rect = shell.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.max(1, Math.floor(rect.width)), Math.max(1, Math.floor(rect.height)), false);
  }
  new ResizeObserver(resize).observe(shell);
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("orientationchange", resize, { passive: true });
  resize();

  async function createFighter(index, characterId) {
    const file = MODEL_FILES[characterId] || MODEL_FILES.vanguard;
    const gltf = await loader.loadAsync(file);
    const holder = new THREE.Group();
    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    bounds.getSize(size);
    const scale = MODEL_HEIGHT / Math.max(0.01, size.y);
    model.scale.setScalar(scale);
    model.position.y = -bounds.min.y * scale;
    model.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      if (object.material) {
        object.material.side = THREE.FrontSide;
        object.material.needsUpdate = true;
      }
    });
    holder.add(model);
    scene.add(holder);
    const mixer = new THREE.AnimationMixer(model);
    const clips = new Map(gltf.animations.map(clip => [clip.name, clip]));
    if (fighters[index]) {
      scene.remove(fighters[index].holder);
      fighters[index].mixer.stopAllAction();
    }
    fighters[index] = { id: characterId, holder, mixer, clips, current: null, currentName: "" };
    lastRoles[index] = "";
    lastAttack[index] = null;
  }

  function playRole(entry, role, restart = false) {
    const clipName = CLIPS[role] || CLIPS.idle;
    const clip = entry.clips.get(clipName) || entry.clips.get("Idle");
    if (!clip) return;
    if (entry.currentName === clip.name && !restart) return;
    const next = entry.mixer.clipAction(clip);
    next.reset();
    const oneShot = ["light", "heavy", "kick", "special", "hurt", "death", "fall"].includes(role);
    next.setLoop(oneShot ? THREE.LoopOnce : THREE.LoopRepeat, oneShot ? 1 : Infinity);
    next.clampWhenFinished = oneShot;
    next.fadeIn(0.11).play();
    if (entry.current && entry.current !== next) entry.current.fadeOut(0.11);
    entry.current = next;
    entry.currentName = clip.name;
  }

  async function syncFighters(game) {
    if (!game.players || game.players.length !== 2) {
      active = false;
      window.RiftArena3DActive = false;
      fighters.forEach(entry => { if (entry) entry.holder.visible = false; });
      return;
    }
    const tasks = game.players.map((player, index) => {
      if (fighters[index] && fighters[index].id === player.characterId) return Promise.resolve();
      if (!pending[index]) pending[index] = createFighter(index, player.characterId).finally(() => { pending[index] = null; });
      return pending[index];
    });
    await Promise.all(tasks);
    active = fighters.every(Boolean);
    window.RiftArena3DActive = active;
    fighters.forEach(entry => { if (entry) entry.holder.visible = active; });
  }

  function syncPose(player, index, dt) {
    const entry = fighters[index];
    if (!entry) return;
    const x = (player.x - W / 2) / 80;
    const height = Math.max(0, (GROUND - player.y) / 80);
    entry.holder.position.set(x, height, index === 0 ? 0.05 : -0.05);
    entry.holder.rotation.y = player.facing >= 0 ? Math.PI / 2 : -Math.PI / 2;
    entry.holder.visible = true;
    shadows[index].position.x = x;
    shadows[index].material.opacity = Math.max(0.12, 0.34 - height * 0.12);
    shadows[index].scale.set(1 - Math.min(0.28, height * 0.08), 0.31, 1);

    const role = ROLE_BY_STATE(player);
    const isAttack = ["light", "crouchLight", "heavy", "kick", "special"].includes(role);
    const restart = role !== lastRoles[index] || (isAttack && player.attack !== lastAttack[index]);
    if (restart) {
      lastRoles[index] = role;
      lastAttack[index] = player.attack || null;
      playRole(entry, role, true);
    }
    entry.mixer.update(dt);
  }

  async function frame(now) {
    const app = window.RiftArena;
    if (!app || !app.game) {
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
      return;
    }
    const game = app.game;
    updateStage(game.stage);
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (["fight", "intro", "roundEnd"].includes(game.phase)) {
      try { await syncFighters(game); }
      catch (error) {
        console.error("[Rift Arena 3D] Model loading failed; falling back to the 2D fighter art.", error);
        active = false;
        window.RiftArena3DActive = false;
      }
    }
    if (active && game.players && game.players.length === 2) {
      syncPose(game.players[0], 0, dt);
      syncPose(game.players[1], 1, dt);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

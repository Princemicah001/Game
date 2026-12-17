import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

(() => {
  "use strict";
  const W = 1280, GROUND = 585;
  const MODEL_HEIGHTS = { vanguard: 2.18, warden: 2.32, goblin: 1.78, skeleton: 2.06 };
  const ADVENTURERS = "https://cdn.jsdelivr.net/gh/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0@672074b73ba276876a19e8816ecdc5241817ab47/addons/kaykit_character_pack_adventures/Characters/gltf/";
  const SKELETONS = "https://cdn.jsdelivr.net/gh/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0@15b62b9bad122f72926c10fb14d622c73819fa54/addons/kaykit_character_pack_skeletons/Characters/gltf/";
  const MODEL_FILES = {
    vanguard: ADVENTURERS + "Knight.glb",
    warden: ADVENTURERS + "Mage.glb",
    goblin: ADVENTURERS + "Rogue.glb",
    skeleton: SKELETONS + "Skeleton_Warrior.glb"
  };
  const CLIPS = {
    idle: ["Idle"],
    walk: ["Walking_A", "Walking_B"],
    run: ["Running_A", "Running_B"],
    jump: ["Jump_Full_Short", "Jump_Start"],
    jumpIdle: ["Jump_Idle", "Jump_Full_Short"],
    fall: ["Jump_Full_Long", "Jump_Full_Short"],
    crouch: ["Crouching", "Walking_A"],
    light: ["Unarmed_Melee_Attack_Punch_A"],
    lightAlt: ["Unarmed_Melee_Attack_Punch_B", "Unarmed_Melee_Attack_Punch_A"],
    uppercut: ["Unarmed_Melee_Attack_Punch_B", "Unarmed_Melee_Attack_Punch_A"],
    heavy: ["1H_Melee_Attack_Chop"],
    swordHorizontal: ["1H_Melee_Attack_Slice_Horizontal", "1H_Melee_Attack_Chop"],
    swordDiagonal: ["1H_Melee_Attack_Slice_Diagonal", "1H_Melee_Attack_Chop"],
    swordStab: ["1H_Melee_Attack_Stab", "1H_Melee_Attack_Chop"],
    swordSpin: ["2H_Melee_Attack_Spin", "2H_Melee_Attack_Spinning", "1H_Melee_Attack_Slice_Horizontal"],
    dualChop: ["Dualwield_Melee_Attack_Chop", "1H_Melee_Attack_Chop"],
    dualSlice: ["Dualwield_Melee_Attack_Slice", "1H_Melee_Attack_Slice_Horizontal"],
    dualStab: ["Dualwield_Melee_Attack_Stab", "1H_Melee_Attack_Stab"],
    kick: ["Unarmed_Melee_Attack_Kick"],
    crouchLight: ["Unarmed_Melee_Attack_Punch_B", "Unarmed_Melee_Attack_Punch_A"],
    roundKick: ["Unarmed_Melee_Attack_Kick"],
    spinKick: ["Unarmed_Melee_Attack_Kick"],
    sweepKick: ["Unarmed_Melee_Attack_Kick"],
    flyingKick: ["Unarmed_Melee_Attack_Kick"],
    jumpSlash: ["1H_Melee_Attack_Jump_Chop", "1H_Melee_Attack_Chop"],
    airPunch: ["Unarmed_Melee_Attack_Punch_A"],
    special: ["Spellcast_Shoot", "Spellcast_Raise"],
    dodgeForward: ["Dodge_Forward", "Running_A"],
    dodgeBack: ["Dodge_Backward", "Dodge_Forward", "Running_A"],
    block: ["Blocking", "Block"],
    hurt: ["Hit_A", "Hit_B"],
    death: ["Death_A", "Death_B"]
  };
  const ROLE_BY_STATE = (player) => {
    if (player.state === "ko") return "death";
    if (player.state === "hurt") return "hurt";
    if (player.state === "fall") return "fall";
    if (player.blocking || player.state === "block") return "block";
    if (player.state === "dash") return player.dashDirection === player.facing ? "dodgeForward" : "dodgeBack";
    if (player.attack) return player.attack.type;
    if (!player.grounded) return player.vy < -80 ? "jump" : "jumpIdle";
    if (player.state === "crouch") return "crouch";
    if (Math.abs(player.vx) > 24 || player.state === "run") return "run";
    return "idle";
  };

  const shell = document.querySelector(".arena-shell");
  if (!shell) return;
  const canvas = document.createElement("canvas");
  canvas.id = "game3dCanvas";
  canvas.setAttribute("aria-hidden", "true");
  shell.appendChild(canvas);

  // Mobile GPUs can lose the WebGL context when MSAA and real-time shadows are
  // enabled together with two skinned GLB champions. Prefer a stable low-cost path.
  const coarseDevice = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches)
    || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !coarseDevice,
    powerPreference: coarseDevice ? "low-power" : "high-performance",
    failIfMajorPerformanceCaveat: false
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !coarseDevice;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 80);
  camera.position.set(0, 2.8125, 22);
  camera.lookAt(0, 2.8125, 0);
  scene.add(new THREE.HemisphereLight(0xd7e6fa, 0x29202a, 2.15));
  const key = new THREE.DirectionalLight(0xffdfbd, 3.1);
  key.position.set(-4, 9, 8);
  key.castShadow = !coarseDevice;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x78a8e3, 1.65);
  rim.position.set(5, 4, -5);
  scene.add(rim);

  const loader = new GLTFLoader();
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);
  let worldWidth = 16;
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
      const object = stageGroup.children[0];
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
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const aspect = width / height;
    worldWidth = Math.max(16, 9 * aspect);
    const viewHeight = worldWidth / aspect;
    camera.left = -worldWidth / 2;
    camera.right = worldWidth / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    stageGroup.scale.x = worldWidth / 16;
    const targetY = viewHeight * 0.3125;
    camera.position.set(0, targetY, 22);
    camera.lookAt(0, targetY, 0);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarseDevice ? 1.0 : 1.5));
    renderer.setSize(width, height, false);
  }
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    active = false;
    window.RiftArena3DActive = false;
    console.error("[Rift Arena 3D] WebGL context lost; keeping the 2D fighter fallback visible.");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    active = false;
    window.RiftArena3DActive = false;
    resize();
  });
  new ResizeObserver(resize).observe(shell);
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("orientationchange", resize, { passive: true });
  resize();

  function createWeapon(kind) {
    const group = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0xc8d5e2, metalness: 0.82, roughness: 0.24 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x38251b, roughness: 0.82 });
    const glow = new THREE.MeshStandardMaterial({
      color: kind === "staff" ? 0x80d9ed : 0xf0d58d,
      emissive: kind === "staff" ? 0x287f9d : 0x8b5820,
      emissiveIntensity: 0.72, metalness: 0.35, roughness: 0.28
    });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, kind === "staff" ? 1.2 : 0.34, 7), dark);
    handle.position.y = kind === "staff" ? 0.54 : 0.02;
    group.add(handle);
    if (kind === "staff") {
      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 1), glow);
      head.position.y = 1.2;
      group.add(head);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 6, 12), steel);
      collar.position.y = 0.99;
      group.add(collar);
    } else {
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.075, 0.1), steel);
      guard.position.y = 0.22;
      group.add(guard);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.78, 0.045), steel);
      blade.position.y = 0.65;
      group.add(blade);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 4), steel);
      tip.position.y = 1.14;
      group.add(tip);
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), glow);
      pommel.position.y = -0.19;
      group.add(pommel);
    }
    group.rotation.z = -0.18;
    group.scale.setScalar(kind === "staff" ? 0.82 : 0.88);
    return group;
  }

  function attachWeapons(model, characterId) {
    const bones = [];
    model.traverse(object => { if (object.isBone) bones.push(object); });
    const rightHand = bones.find(bone => /hand/i.test(bone.name) && /(right|_r|\.r|righthand)/i.test(bone.name));
    const leftHand = bones.find(bone => /hand/i.test(bone.name) && /(left|_l|\.l|lefthand)/i.test(bone.name));
    const kind = characterId === "warden" ? "staff" : "sword";
    if (rightHand) {
      const weapon = createWeapon(kind);
      weapon.position.set(0, -0.025, 0.035);
      weapon.rotation.x = Math.PI / 2;
      rightHand.add(weapon);
    }
    if (characterId === "goblin" && leftHand) {
      const offhand = createWeapon("sword");
      offhand.scale.setScalar(0.58);
      offhand.position.set(0, -0.015, 0.025);
      offhand.rotation.x = Math.PI / 2;
      leftHand.add(offhand);
    }
  }

  async function createFighter(index, characterId) {
    const file = MODEL_FILES[characterId] || MODEL_FILES.vanguard;
    const gltf = await loader.loadAsync(file);
    const holder = new THREE.Group();
    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    bounds.getSize(size);
    let meshCount = 0;
    model.traverse(object => { if (object.isMesh && object.geometry) meshCount++; });
    if (!meshCount || !Number.isFinite(size.y) || size.y <= 0.01) {
      throw new Error("The 3D champion asset is empty or has invalid dimensions: " + characterId);
    }
    const targetHeight = MODEL_HEIGHTS[characterId] || MODEL_HEIGHTS.vanguard;
    const scale = targetHeight / Math.max(0.01, size.y);
    model.scale.setScalar(scale);
    model.position.set(-((bounds.min.x + bounds.max.x) * 0.5) * scale, -bounds.min.y * scale, 0);
    attachWeapons(model, characterId);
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
    fighters[index] = { id: characterId, holder, model, mixer, clips, layers: { base: null, attack: null }, attackRef: null };
    lastRoles[index] = "";
    lastAttack[index] = null;
  }

  function findClip(entry, role) {
    const candidates = Array.isArray(CLIPS[role]) ? CLIPS[role] : [CLIPS[role] || role];
    for (const name of candidates) {
      const clip = entry.clips.get(name);
      if (clip) return clip;
    }
    return null;
  }

  function upperBodyOnly(clip) {
    const tracks = clip.tracks.filter(track => /(spine|chest|neck|head|shoulder|clavicle|arm|hand|finger)/i.test(track.name));
    return tracks.length ? new THREE.AnimationClip(clip.name + "__upper", clip.duration, tracks) : clip;
  }

  const FULL_BODY_ATTACKS = new Set(["kick", "roundKick", "spinKick", "sweepKick", "flyingKick", "jumpSlash", "swordSpin"]);

  function transitionLayer(entry, layerName, role, options = {}) {
    const layer = entry.layers[layerName];
    if (!role) {
      if (layer && layer.action) layer.action.fadeOut(0.12);
      entry.layers[layerName] = null;
      return;
    }
    const sourceClip = findClip(entry, role);
    if (!sourceClip) return;
    const clip = layerName === "attack" && !FULL_BODY_ATTACKS.has(role) ? upperBodyOnly(sourceClip) : sourceClip;
    if (layer && layer.name === clip.name && !options.restart) return;
    const next = entry.mixer.clipAction(clip);
    next.reset();
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.setEffectiveTimeScale(1);
    const oneShot = !!options.oneShot;
    next.setLoop(oneShot ? THREE.LoopOnce : THREE.LoopRepeat, oneShot ? 1 : Infinity);
    next.clampWhenFinished = oneShot;
    if (options.duration && options.duration > 0) next.setDuration(options.duration);
    next.fadeIn(0.09).play();
    if (layer && layer.action && layer.action !== next) layer.action.fadeOut(0.09);
    entry.layers[layerName] = { name: clip.name, action: next, role };
  }

  function getBaseRole(player) {
    if (player.state === "ko") return "death";
    if (player.state === "hurt" || player.stun > 0) return "hurt";
    if (player.blocking || player.state === "block") return "block";
    if (player.state === "dash") return player.dashDirection === player.facing ? "dodgeForward" : "dodgeBack";
    if (!player.grounded) return player.vy < -80 ? "jump" : "fall";
    if (player.state === "crouch") return "crouch";
    if (Math.abs(player.vx) > 24 || player.state === "run") return "run";
    return "idle";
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
    active = fighters.every(entry => !!entry && !!entry.model);
    fighters.forEach(entry => { if (entry) entry.holder.visible = active; });
  }

  function syncPose(player, index, dt) {
    const entry = fighters[index];
    if (!entry) return;
    const x = (player.x - W / 2) * worldWidth / W;
    const height = Math.max(0, (GROUND - player.y) / 80);
    entry.holder.position.set(x, height, index === 0 ? 0.05 : -0.05);
    const facingAngle = player.facing >= 0 ? Math.PI / 2 : -Math.PI / 2;
    const attackProgress = player.attack ? clamp(player.attack.elapsed / Math.max(0.01, player.attack.data.duration), 0, 1) : 0;
    const spinTurn = player.attack && (player.attack.type === "swordSpin" || player.attack.type === "spinKick")
      ? Math.sin(attackProgress * Math.PI) * 1.45 : 0;
    entry.holder.rotation.y = facingAngle + spinTurn;
    const runningLean = player.grounded && Math.abs(player.vx) > 80 ? -Math.sign(player.vx) * 0.035 : 0;
    const kickLean = player.attack && player.attack.type === "flyingKick" ? -0.24
      : player.attack && player.attack.type === "sweepKick" ? 0.18
      : player.attack && player.attack.type === "roundKick" ? Math.sin(attackProgress * Math.PI) * 0.2 : 0;
    const strikeLean = player.attack && player.attack.type === "uppercut" ? -0.12 : 0;
    const recoilLean = player.state === "hurt" ? -0.12 : 0;
    entry.holder.rotation.z = runningLean + kickLean + strikeLean + recoilLean;
    entry.holder.visible = true;
    shadows[index].position.x = x;
    shadows[index].material.opacity = Math.max(0.1, 0.34 - height * 0.12);
    const bodyScale = MODEL_HEIGHTS[player.characterId] || MODEL_HEIGHTS.vanguard;
    shadows[index].scale.set(0.72 + bodyScale * 0.13 - Math.min(0.2, height * 0.08), 0.31, 1);

    const baseRole = getBaseRole(player);
    const baseOneShot = ["hurt", "death", "dodgeForward", "dodgeBack"].includes(baseRole);
    const currentBaseRole = entry.layers.base && entry.layers.base.role;
    transitionLayer(entry, "base", baseRole, {
      oneShot: baseOneShot,
      restart: baseOneShot && baseRole !== currentBaseRole
    });

    if (player.attack) {
      const restartAttack = entry.attackRef !== player.attack;
      transitionLayer(entry, "attack", player.attack.type, {
        oneShot: true,
        restart: restartAttack,
        duration: player.attack.data.duration
      });
      entry.attackRef = player.attack;
    } else {
      if (entry.layers.attack) transitionLayer(entry, "attack", null);
      entry.attackRef = null;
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
    try {
      renderer.render(scene, camera);
      const context = renderer.getContext();
      const modelsReady = active && fighters.every(entry =>
        !!entry && !!entry.model && entry.holder.visible && entry.model.visible
      );
      window.RiftArena3DActive = modelsReady && !context.isContextLost();
    } catch (error) {
      active = false;
      window.RiftArena3DActive = false;
      console.error("[Rift Arena 3D] Render failed; switching to the 2D fighter fallback.", error);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

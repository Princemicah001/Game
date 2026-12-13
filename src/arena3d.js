import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Character, Library, catalogFromFiles } from "./three/character.js";

(() => {
  "use strict";
  const W = 1280;
  const H = 720;
  const GROUND = 585;
  const HEIGHT = 3.05;
  const CHARACTER_LOOKS = {
    vanguard: {
      parts: { hair: "hair_short", top: "top_tunic", bottom: "bottom_trousers", boots: "boots_tall" },
      colors: { skin: "#c9946d", hair: "#30231e", shirt: "#8b3430", trousers: "#282d38", boots: "#171b22", belt: "#a57b43", linen: "#d9c49a" },
      tool: "axe"
    },
    warden: {
      parts: { hair: "hair_short", top: "top_long", bottom: "bottom_trousers", boots: "boots_tall" },
      colors: { skin: "#d4b08c", hair: "#c8cbd0", shirt: "#315e83", trousers: "#263746", boots: "#182b3b", belt: "#9eb7c8", linen: "#dce7ef" },
      tool: null
    },
    goblin: {
      parts: { hair: "hair_short", top: "top_tunic", bottom: "bottom_trousers", boots: "boots_tall" },
      colors: { skin: "#8da95c", hair: "#29321f", shirt: "#526d2f", trousers: "#343b26", boots: "#24281c", belt: "#9b874e", linen: "#c6d69a" },
      tool: "axe"
    },
    skeleton: {
      parts: { hair: "hair_short", top: "top_tunic", bottom: "bottom_trousers", boots: "boots_tall" },
      colors: { skin: "#d2c9ad", hair: "#e0d9c5", shirt: "#62516f", trousers: "#302b3a", boots: "#1f2029", belt: "#b59c68", linen: "#e4d7b4" },
      tool: null
    }
  };
  const roleFor = (player) => {
    if (player.state === "ko") return "death";
    if (player.state === "hurt" || player.state === "fall") return "hurt";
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
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 80);
  camera.position.set(0, 2.8125, 22);
  camera.lookAt(0, 2.8125, 0);
  scene.add(new THREE.HemisphereLight(0xc9ddf3, 0x241d19, 2.0));
  const key = new THREE.DirectionalLight(0xffe2bd, 3.2);
  key.position.set(-4, 9, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -9;
  key.shadow.camera.right = 9;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -3;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x75a9df, 1.8);
  rim.position.set(5, 4, -5);
  scene.add(rim);

  const fighters = [null, null];
  const shadows = [null, null];
  const pendingFighters = [null, null];
  const lastRoles = ["", ""];
  const lastAttackRefs = [null, null];
  let library = null;
  let active = false;
  let booting = false;
  let lastFrame = performance.now();
  let resizeObserver = null;

  function makeShadow() {
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 32),
      new THREE.MeshBasicMaterial({ color: 0x020405, transparent: true, opacity: 0.34, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(1.0, 0.32, 1);
    mesh.position.y = 0.012;
    scene.add(mesh);
    return mesh;
  }
  shadows[0] = makeShadow();
  shadows[1] = makeShadow();

  function resize() {
    const rect = shell.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
  }
  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(shell);
  window.addEventListener("orientationchange", resize, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  resize();

  async function boot() {
    if (booting || library) return;
    booting = true;
    try {
      const catalog = await catalogFromFiles("/assets/3d/");
      library = new Library(catalog, new GLTFLoader());
    } catch (error) {
      console.error("[Rift Arena 3D] Asset catalog failed; keeping sprite renderer.", error);
      canvas.remove();
      window.RiftArena3DActive = false;
    } finally {
      booting = false;
    }
  }

  async function createFighter(index, id) {
    const look = CHARACTER_LOOKS[id] || CHARACTER_LOOKS.vanguard;
    const model = await Character.create(library, look);
    if (look.tool) await model.setTool(look.tool);
    model.setHeight(HEIGHT);
    model.holder.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    scene.add(model.holder);
    if (fighters[index]) {
      scene.remove(fighters[index].holder);
      fighters[index].dispose();
    }
    fighters[index] = { id, model, role: "" };
    lastRoles[index] = "";
    lastAttackRefs[index] = null;
  }

  async function syncFighters(game) {
    const players = game.players || [];
    if (players.length !== 2) {
      active = false;
      window.RiftArena3DActive = false;
      for (const item of fighters) if (item) item.model.holder.visible = false;
      return;
    }
    const tasks = players.map((player, i) => {
      if (fighters[i] && fighters[i].id === player.characterId) return Promise.resolve();
      if (pendingFighters[i]) return pendingFighters[i];
      pendingFighters[i] = createFighter(i, player.characterId).finally(() => { pendingFighters[i] = null; });
      return pendingFighters[i];
    });
    try {
      await Promise.all(tasks);
      active = fighters.every(Boolean);
      window.RiftArena3DActive = active;
      fighters.forEach(item => { if (item) item.model.holder.visible = active; });
    } catch (error) {
      console.error("[Rift Arena 3D] Fighter model failed; using original sprites.", error);
      active = false;
      window.RiftArena3DActive = false;
    }
  }

  function syncPose(player, index, dt) {
    const entry = fighters[index];
    if (!entry) return;
    const model = entry.model;
    const x = (player.x - W / 2) / 80;
    const height = Math.max(0, (GROUND - player.y) / 80);
    model.holder.position.set(x, height, index === 0 ? 0.04 : -0.04);
    model.holder.rotation.y = player.facing >= 0 ? Math.PI / 2 : -Math.PI / 2;
    model.holder.visible = true;
    shadows[index].position.x = x;
    shadows[index].material.opacity = Math.max(0.12, 0.34 - height * 0.12);
    shadows[index].scale.set(1 - Math.min(0.28, height * 0.08), 0.32, 1);

    const role = roleFor(player);
    const attackRef = player.attack || null;
    const changed = role !== lastRoles[index] || (role === "light" || role === "heavy" || role === "kick" || role === "special") && attackRef !== lastAttackRefs[index];
    if (changed) {
      lastRoles[index] = role;
      lastAttackRefs[index] = attackRef;
      model.playRole(role, { fade: 0.12, restart: true }).catch(error => console.warn("[Rift Arena 3D] Animation unavailable:", role, error));
    }
    model.update(dt);
  }

  async function tick(now) {
    requestAnimationFrame(tick);
    const app = window.RiftArena;
    if (!app || !app.game) return;
    const game = app.game;
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (game.phase === "fight" || game.phase === "intro" || game.phase === "roundEnd") {
      if (!library) await boot();
      if (library) await syncFighters(game);
    }
    if (active && game.players && game.players.length === 2) {
      syncPose(game.players[0], 0, dt);
      syncPose(game.players[1], 1, dt);
    }
    renderer.render(scene, camera);
  }

  requestAnimationFrame(tick);
})();

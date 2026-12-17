(() => {
  "use strict";

  const W = 1280;
  const H = 720;
  const GROUND = 585;
  const FRAME_W = 120;
  const FRAME_H = 80;
  const SPRITE_SCALE = 2.55;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const approach = (value, target, amount) => value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);
  const rand = (min, max) => min + Math.random() * (max - min);

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const ui = {
    hud: document.getElementById("hud"),
    health1: document.getElementById("healthP1"),
    health2: document.getElementById("healthP2"),
    meter1: document.getElementById("meterP1"),
    meter2: document.getElementById("meterP2"),
    timer: document.getElementById("roundTimer"),
    round: document.getElementById("roundLabel"),
    roundSub: document.getElementById("roundSub"),
    roundScore: document.getElementById("roundScore"),
    fighterName1: document.getElementById("fighterNameP1"),
    fighterName2: document.getElementById("fighterNameP2"),
    fighterSide1: document.getElementById("fighterSideP1"),
    fighterSide2: document.getElementById("fighterSideP2"),
    menu: document.getElementById("menuScreen"),
    pause: document.getElementById("pauseScreen"),
    result: document.getElementById("resultScreen"),
    announcer: document.getElementById("announcer"),
    controls: document.getElementById("touchControls"),
    difficulty: document.getElementById("difficultyBlock"),
    resultEyebrow: document.getElementById("resultEyebrow"),
    resultTitle: document.getElementById("resultTitle"),
    resultCopy: document.getElementById("resultCopy"),
    resultScore: document.getElementById("resultScore"),
    soundButton: document.getElementById("soundButton"),
    soundGlyph: document.querySelector(".sound-glyph"),
    networkStatus: document.getElementById("networkStatus"),
    connectionLabel: document.getElementById("connectionLabel"),
    controlHint: document.getElementById("controlHint"),
    playerPreview0: document.getElementById("playerPreview0"),
    playerPreview1: document.getElementById("playerPreview1"),
    pickerPanel0: document.getElementById("pickerPanel0"),
    pickerPanel1: document.getElementById("pickerPanel1"),
    pickerLabel1: document.getElementById("pickerLabel1"),
    pickerState0: document.getElementById("pickerState0"),
    pickerState1: document.getElementById("pickerState1"),
    activePickerLabel: document.getElementById("activePickerLabel"),
    assignmentTarget: document.getElementById("assignmentTarget"),
    stageSelectedLabel: document.getElementById("stageSelectedLabel"),
    winsToTake: document.getElementById("winsToTake"),
    playerName0: document.getElementById("playerName0"),
    playerName1: document.getElementById("playerName1"),
    playerTitle0: document.getElementById("playerTitle0"),
    playerTitle1: document.getElementById("playerTitle1"),
    playerAbility0: document.getElementById("playerAbility0"),
    playerAbility1: document.getElementById("playerAbility1"),
    playerAbilityCopy0: document.getElementById("playerAbilityCopy0"),
    playerAbilityCopy1: document.getElementById("playerAbilityCopy1")
  };

  const STAGES = {
    forest: {
      name: "THE WILDS", subtitle: "ANCIENT CANOPY",
      path: "Free Pixel Art Forest/Preview/Background.png",
      tint: "#253b36"
    },
    glacier: {
      name: "FROSTFALL", subtitle: "GLACIAL FRONTIER",
      path: "Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti/background_glacial_mountains.png",
      tint: "#6d8da5"
    },
    hills: {
      name: "EMBER HILLS", subtitle: "THE LAST SUNSET",
      path: "Free Pixel Art Hill/PREVIEWS/Hills Free (update 3.0).png",
      tint: "#bd8568"
    }
  };

  const ROSTER = {
    vanguard: {
      id: "vanguard", name: "THE VANGUARD", title: "RIFTBOUND SENTINEL", role: "BALANCED / BREAKER",
      description: "A disciplined sentinel who turns defence into a devastating close-range rupture.",
      combatStyle: "sword", hurtHeight: 132, hurtWidth: 25,
      palette: "#d46b52", frameWidth: 120, frameHeight: 80, scale: 3.2, anchor: 0.81,
      previewCrop: { x: 24, y: 20, w: 72, h: 54 },
      health: 100, speed: 1.0, power: 1.08, defense: 1.0,
      stats: { power: 78, guard: 66, speed: 65 },
      animations: { idle: "idle", run: "run", jump: "jump", crouch: "crouch", light: "light", heavy: "heavy", kick: "kick", special: "special", hurt: "hurt", death: "death", block: "idle", dash: "dash", roll: "roll", fall: "fall", crouchAttack: "crouchAttack" },
      files: {
        idle: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Idle.png",
        run: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Run.png",
        jump: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Jump.png",
        crouch: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Crouch.png",
        light: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Attack.png",
        heavy: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Attack2.png",
        kick: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_AttackCombo.png",
        special: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_AttackComboNoMovement.png",
        dash: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Dash.png",
        roll: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Roll.png",
        fall: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Fall.png",
        crouchAttack: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_CrouchAttack.png",
        hurt: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Hit.png",
        death: "FreeKnight_v1/Colour1/NoOutline/120x80_PNGSheets/_Death.png"
      },
      special: {
        key: "rift-breaker", label: "RIFT BREAKER", copy: "A crushing ground rupture that launches nearby opponents.",
        type: "melee", cost: 35, damage: 25, duration: 0.86, startup: 0.34, activeEnd: 0.58,
        reach: 188, stun: 0.68, knock: 285, lift: 35, meter: 0, colour: "#e6a36c"
      }
    },
    warden: {
      id: "warden", name: "THE WARDEN", title: "FROSTBOUND EXECUTOR", role: "DEFENCE / CONTROL",
      description: "An armoured keeper whose glacial magic slows the pace and controls space.",
      combatStyle: "sword", hurtHeight: 142, hurtWidth: 27,
      palette: "#67b4d4", frameWidth: 120, frameHeight: 80, scale: 3.2, anchor: 0.81,
      previewCrop: { x: 24, y: 20, w: 72, h: 54 },
      health: 110, speed: 0.91, power: 0.97, defense: 1.13,
      stats: { power: 66, guard: 91, speed: 54 },
      animations: { idle: "idle", run: "run", jump: "jump", crouch: "crouch", light: "light", heavy: "heavy", kick: "kick", special: "special", hurt: "hurt", death: "death", block: "idle" },
      files: {
        idle: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Idle.png",
        run: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Run.png",
        jump: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Jump.png",
        crouch: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Crouch.png",
        light: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Attack.png",
        heavy: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Attack2.png",
        kick: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_AttackCombo.png",
        special: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_AttackComboNoMovement.png",
        dash: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Dash.png",
        roll: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Roll.png",
        fall: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Fall.png",
        crouchAttack: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_CrouchAttack.png",
        hurt: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Hit.png",
        death: "FreeKnight_v1/Colour2/NoOutline/120x80_PNGSheets/_Death.png"
      },
      special: {
        key: "frost-lance", label: "FROST LANCE", copy: "A piercing ice bolt that slows its target on impact.",
        type: "projectile", cost: 35, damage: 17, duration: 0.8, startup: 0.3, activeEnd: 0.52,
        speed: 610, stun: 0.5, knock: 125, lift: 8, meter: 0, slow: 1.25, colour: "#a0e7f7"
      }
    },
    goblin: {
      id: "goblin", name: "GRIMTOOTH", title: "VENOM RAIDER", role: "RUSH / MOBILITY",
      description: "A vicious raider who closes distance quickly and leaves a lingering poison.",
      combatStyle: "dual", hurtHeight: 108, hurtWidth: 21,
      palette: "#91b95a", frameWidth: 150, frameHeight: 150, scale: 1.9, anchor: 0.73,
      previewCrop: { x: 20, y: 28, w: 110, h: 112 },
      health: 91, speed: 1.2, power: 0.93, defense: 0.9,
      stats: { power: 62, guard: 46, speed: 96 },
      animations: { idle: "idle", run: "run", jump: "run", crouch: "idle", light: "light", heavy: "heavy", kick: "kick", special: "special", hurt: "hurt", death: "death", block: "idle" },
      files: {
        idle: "Monsters_Creatures_Fantasy/Goblin/Idle.png",
        run: "Monsters_Creatures_Fantasy/Goblin/Run.png",
        light: "Monsters_Creatures_Fantasy/Goblin/Attack.png",
        heavy: "Monster_Creatures_Fantasy(Version 1.2)/Goblin/Attack2.png",
        kick: "Monster_Creatures_Fantasy(Version 1.3)/Goblin/Attack3.png",
        special: "Monster_Creatures_Fantasy(Version 1.3)/Goblin/Bomb_sprite.png",
        hurt: "Monsters_Creatures_Fantasy/Goblin/Take Hit.png",
        death: "Monsters_Creatures_Fantasy/Goblin/Death.png"
      },
      special: {
        key: "venom-rush", label: "VENOM RUSH", copy: "A fast lunge that poisons the opponent after contact.",
        type: "dash", cost: 30, damage: 19, duration: 0.68, startup: 0.12, activeEnd: 0.46,
        dashSpeed: 690, reach: 66, stun: 0.42, knock: 185, lift: 0, meter: 0,
        poison: 2.6, colour: "#a8d45d"
      }
    },
    skeleton: {
      id: "skeleton", name: "BONEKEEPER", title: "SOUL REVENANT", role: "DRAIN / ENDURANCE",
      description: "A tireless duellist that steals vitality from anyone caught by its soul fire.",
      combatStyle: "sword", hurtHeight: 124, hurtWidth: 24,
      palette: "#c6b58f", frameWidth: 150, frameHeight: 150, scale: 1.9, anchor: 0.73,
      previewCrop: { x: 18, y: 25, w: 114, h: 118 },
      health: 98, speed: 0.96, power: 1.0, defense: 1.02,
      stats: { power: 69, guard: 70, speed: 59 },
      animations: { idle: "idle", run: "run", jump: "run", crouch: "idle", light: "light", heavy: "heavy", kick: "kick", special: "special", hurt: "hurt", death: "death", block: "block" },
      files: {
        idle: "Monsters_Creatures_Fantasy/Skeleton/Idle.png",
        run: "Monsters_Creatures_Fantasy/Skeleton/Walk.png",
        light: "Monsters_Creatures_Fantasy/Skeleton/Attack.png",
        heavy: "Monster_Creatures_Fantasy(Version 1.2)/Skeleton/Attack2.png",
        kick: "Monster_Creatures_Fantasy(Version 1.3)/Skeleton/Attack3.png",
        special: "Monster_Creatures_Fantasy(Version 1.3)/Skeleton/Sword_sprite.png",
        hurt: "Monsters_Creatures_Fantasy/Skeleton/Take Hit.png",
        death: "Monsters_Creatures_Fantasy/Skeleton/Death.png",
        block: "Monsters_Creatures_Fantasy/Skeleton/Shield.png"
      },
      special: {
        key: "soul-siphon", label: "SOUL SIPHON", copy: "A soul orb that steals life and a little Rift energy.",
        type: "projectile", cost: 32, damage: 18, duration: 0.78, startup: 0.28, activeEnd: 0.5,
        speed: 535, stun: 0.42, knock: 145, lift: 0, meter: 0,
        heal: 12, drainMeter: 7, colour: "#c4b2e8"
      }
    },
    azure: {
      id: "azure", name: "AZURE BLADE", title: "SCARFBOUND SWORDSMAN", role: "SWORD / MOBILITY",
      description: "A swift swordswoman whose blue scarf marks every turn of her blade.",
      combatStyle: "sword", hurtHeight: 132, hurtWidth: 24,
      palette: "#2388ed", frameWidth: 47, frameHeight: 27, scale: 8.4, anchor: 0.8,
      previewCrop: { x: 0, y: 0, w: 47, h: 27 },
      health: 96, speed: 1.13, power: 1.02, defense: 0.95,
      stats: { power: 82, guard: 58, speed: 92 },
      animations: {
        idle: "idle", run: "run", jump: "jump", crouch: "relaxed",
        light: "light", heavy: "heavy", kick: "kick", special: "special",
        hurt: "hurt", death: "death", block: "block", dash: "dash",
        fall: "hurt", airAttack: "airAttack"
      },
      animationRanges: {
        run: { startRow: 0, frames: 5 },
        idle: { startRow: 1, frames: 10 },
        relaxed: { startRow: 2, frames: 5 },
        light: { startRow: 3, frames: 10 },
        heavy: { startRow: 3, frames: 10 },
        jump: { startRow: 4, frames: 5 },
        kick: { startRow: 5, frames: 10 },
        special: { startRow: 6, frames: 10 },
        airAttack: { startRow: 7, frames: 10 },
        dash: { startRow: 8, frames: 10 },
        block: { startRow: 9, frames: 5 },
        hurt: { startRow: 10, frames: 10 },
        death: { startRow: 11, frames: 5 }
      },
      files: {
        idle: "assets/characters/azure-atlas.png",
        run: "assets/characters/azure-atlas.png",
        jump: "assets/characters/azure-atlas.png",
        relaxed: "assets/characters/azure-atlas.png",
        light: "assets/characters/azure-atlas.png",
        heavy: "assets/characters/azure-atlas.png",
        kick: "assets/characters/azure-atlas.png",
        special: "assets/characters/azure-atlas.png",
        airAttack: "assets/characters/azure-atlas.png",
        dash: "assets/characters/azure-atlas.png",
        block: "assets/characters/azure-atlas.png",
        hurt: "assets/characters/azure-atlas.png",
        death: "assets/characters/azure-atlas.png"
      },
      special: {
        key: "blue-tempest", label: "BLUE TEMPEST",
        copy: "A rapid blue-blade combination that punishes opponents caught at close range.",
        type: "melee", cost: 35, damage: 24, duration: 0.92, startup: 0.22, activeEnd: 0.64,
        reach: 190, stun: 0.54, knock: 210, lift: 16, meter: 0, colour: "#229dff"
      }
    },

  };

  const imageCache = new Map();

  function loadImage(path) {
    if (imageCache.has(path)) return imageCache.get(path);
    const image = new Image();
    imageCache.set(path, image);
    image.decoding = "async";
    image.ready = false;
    image.onload = () => { image.ready = true; };
    image.onerror = () => { image.failed = true; };
    image.src = path;
    return image;
  }

  const STAGE_IMAGES = {
    forest: loadImage(STAGES.forest.path),
    glacier: loadImage(STAGES.glacier.path),
    hills: loadImage(STAGES.hills.path),
    glacierClouds: loadImage("Glacial-mountains-parallax-background_vnitti_v3/Glacial-mountains-parallax-background_vnitti/Layers/clouds_mg_1.png")
  };

  const EFFECT_SHEETS = {
    impact: loadImage("Free Pixel Effects Pack/10_weaponhit_spritesheet.png"),
    arcane: loadImage("Free Pixel Effects Pack/5_magickahit_spritesheet.png"),
    frost: loadImage("Free Pixel Effects Pack/19_freezing_spritesheet.png")
  };

  const characterSheets = {};
  Object.values(ROSTER).forEach(character => {
    characterSheets[character.id] = {};
    Object.entries(character.files).forEach(([key, path]) => {
      characterSheets[character.id][key] = loadImage(path);
    });
  });



  const ATTACKS = {
    light: { animation: "light", spriteAnimation: "light", duration: 0.42, startup: 0.075, activeEnd: 0.22, damage: 6, reach: 98, stun: 0.22, knock: 88, meter: 8, hitbox: { x: 22, y: -136, w: 82, h: 48 } },
    lightAlt: { animation: "lightAlt", spriteAnimation: "light", duration: 0.46, startup: 0.09, activeEnd: 0.26, damage: 7, reach: 104, stun: 0.25, knock: 98, meter: 9, hitbox: { x: 24, y: -132, w: 88, h: 52 } },
    uppercut: { animation: "uppercut", spriteAnimation: "heavy", duration: 0.62, startup: 0.13, activeEnd: 0.34, damage: 11, reach: 104, stun: 0.4, knock: 132, lift: 32, meter: 11, hitbox: { x: 22, y: -162, w: 86, h: 76 } },
    heavy: { animation: "heavy", spriteAnimation: "heavy", duration: 0.68, startup: 0.17, activeEnd: 0.43, damage: 13, reach: 124, stun: 0.39, knock: 156, lift: 14, meter: 12, hitbox: { x: 28, y: -158, w: 102, h: 72 } },
    swordHorizontal: { animation: "swordHorizontal", spriteAnimation: "heavy", duration: 0.66, startup: 0.13, activeEnd: 0.39, damage: 11, reach: 148, stun: 0.34, knock: 142, lift: 5, meter: 11, hitbox: { x: 18, y: -132, w: 132, h: 66 } },
    swordDiagonal: { animation: "swordDiagonal", spriteAnimation: "heavy", duration: 0.7, startup: 0.18, activeEnd: 0.44, damage: 14, reach: 136, stun: 0.42, knock: 170, lift: 18, meter: 13, hitbox: { x: 24, y: -164, w: 116, h: 78 } },
    swordStab: { animation: "swordStab", spriteAnimation: "heavy", duration: 0.62, startup: 0.12, activeEnd: 0.32, damage: 12, reach: 166, stun: 0.32, knock: 118, meter: 11, hitbox: { x: 30, y: -126, w: 150, h: 56 } },
    swordSpin: { animation: "swordSpin", spriteAnimation: "heavy", duration: 0.9, startup: 0.29, activeEnd: 0.61, damage: 17, reach: 154, stun: 0.54, knock: 210, lift: 24, meter: 17, hitbox: { x: 8, y: -144, w: 164, h: 92 } },
    dualChop: { animation: "dualChop", spriteAnimation: "heavy", duration: 0.58, startup: 0.11, activeEnd: 0.34, damage: 10, reach: 122, stun: 0.3, knock: 112, meter: 10, hitbox: { x: 20, y: -130, w: 112, h: 58 } },
    dualSlice: { animation: "dualSlice", spriteAnimation: "heavy", duration: 0.64, startup: 0.14, activeEnd: 0.39, damage: 12, reach: 134, stun: 0.34, knock: 134, lift: 8, meter: 12, hitbox: { x: 18, y: -142, w: 124, h: 70 } },
    dualStab: { animation: "dualStab", spriteAnimation: "heavy", duration: 0.61, startup: 0.12, activeEnd: 0.34, damage: 13, reach: 146, stun: 0.36, knock: 148, meter: 12, hitbox: { x: 26, y: -128, w: 136, h: 60 } },
    kick: { animation: "kick", spriteAnimation: "kick", duration: 0.52, startup: 0.105, activeEnd: 0.32, damage: 9, reach: 126, stun: 0.29, knock: 118, meter: 9, low: true, hitbox: { x: 24, y: -100, w: 116, h: 68 } },
    roundKick: { animation: "roundKick", spriteAnimation: "kick", duration: 0.65, startup: 0.16, activeEnd: 0.42, damage: 12, reach: 142, stun: 0.37, knock: 152, lift: 8, meter: 12, hitbox: { x: 20, y: -126, w: 132, h: 78 } },
    spinKick: { animation: "spinKick", spriteAnimation: "kick", duration: 0.78, startup: 0.23, activeEnd: 0.5, damage: 14, reach: 152, stun: 0.45, knock: 176, lift: 18, meter: 14, hitbox: { x: 12, y: -136, w: 144, h: 88 } },
    sweepKick: { animation: "sweepKick", spriteAnimation: "kick", duration: 0.58, startup: 0.13, activeEnd: 0.37, damage: 10, reach: 138, stun: 0.34, knock: 128, meter: 10, low: true, hitbox: { x: 22, y: -78, w: 132, h: 56 } },
    flyingKick: { animation: "flyingKick", spriteAnimation: "kick", duration: 0.72, startup: 0.095, activeEnd: 0.48, damage: 15, reach: 158, stun: 0.48, knock: 188, lift: 28, meter: 14, hitbox: { x: 22, y: -142, w: 146, h: 94 } },
    jumpSlash: { animation: "jumpSlash", spriteAnimation: "heavy", duration: 0.77, startup: 0.12, activeEnd: 0.49, damage: 16, reach: 150, stun: 0.48, knock: 190, lift: 22, meter: 15, hitbox: { x: 26, y: -166, w: 134, h: 88 } },
    airPunch: { animation: "airPunch", spriteAnimation: "light", duration: 0.48, startup: 0.08, activeEnd: 0.28, damage: 8, reach: 112, stun: 0.27, knock: 110, lift: 10, meter: 9, hitbox: { x: 22, y: -138, w: 94, h: 62 } },
    crouchLight: { animation: "crouchLight", spriteAnimation: "light", duration: 0.43, startup: 0.11, activeEnd: 0.26, damage: 8, reach: 112, stun: 0.28, knock: 110, meter: 10, low: true, hitbox: { x: 22, y: -78, w: 96, h: 46 } }
  };
  const DIFFICULTY = {
    normal: { reaction: 0.25, accuracy: 0.67, aggression: 0.55, guard: 0.22 },
    hard: { reaction: 0.17, accuracy: 0.79, aggression: 0.69, guard: 0.34 },
    expert: { reaction: 0.105, accuracy: 0.91, aggression: 0.78, guard: 0.49 }
  };

  const ACTIONS = ["left", "right", "up", "down", "jump", "light", "heavy", "kick", "special", "block", "dodge"];
  const keyboardHeld = new Set();
  const touchHeld = new Set();
  const keyBindings = {
    KeyA: [0, "left"], KeyD: [0, "right"], KeyW: [0, "jump"], KeyS: [0, "down"],
    KeyF: [0, "light"], KeyG: [0, "heavy"], KeyH: [0, "kick"], KeyJ: [0, "special"], KeyK: [0, "block"], KeyL: [0, "dodge"],
    ArrowLeft: [1, "left"], ArrowRight: [1, "right"], ArrowUp: [1, "jump"], ArrowDown: [1, "down"],
    Numpad1: [1, "light"], Numpad2: [1, "heavy"], Numpad3: [1, "kick"], Numpad0: [1, "special"], Enter: [1, "block"], ShiftRight: [1, "dodge"],
    Digit1: [1, "light"], Digit2: [1, "heavy"], Digit3: [1, "kick"], Digit0: [1, "special"]
  };

  function emptyInput() {
    const input = {};
    ACTIONS.forEach(action => input[action] = false);
    return input;
  }

  function readInput(index) {
    const input = emptyInput();
    ACTIONS.forEach(action => {
      if (touchHeld.has(index + ":" + action)) input[action] = true;
    });
    Object.keys(keyBindings).forEach(code => {
      const binding = keyBindings[code];
      if (binding[0] === index && keyboardHeld.has(code)) input[binding[1]] = true;
    });
    return input;
  }

  const game = {
    phase: "menu",
    mode: "cpu",
    stage: "forest",
    difficulty: "normal",
    bestOf: 3,
    winsNeeded: 2,
    selected: ["vanguard", "warden"],
    activePicker: 0,
    players: [],
    projectiles: [],
    particles: [],
    effects: [],
    timer: 99,
    round: 1,
    wins: [0, 0],
    introTimer: 0,
    roundEndTimer: 0,
    announcerTimer: 0,
    shake: 0,
    hitStop: 0,
    lastTime: 0,
    aiTimer: 0,
    aiInput: emptyInput(),
    soundOn: true,
    masterVolume: 0.7,
    codexCharacter: "vanguard",
    audio: null,
    elapsed: 0,
    backgroundOffset: 0,
    matchWinner: -1
  };
  try {
    const savedSettings = JSON.parse(localStorage.getItem("riftArenaSettings") || "{}");
    if (typeof savedSettings.soundOn === "boolean") game.soundOn = savedSettings.soundOn;
    if (Number.isFinite(savedSettings.masterVolume)) game.masterVolume = clamp(savedSettings.masterVolume, 0, 1);
  } catch (_) {}
  window.RiftArena = { game, roster: ROSTER };
  let netSocket = null;
  let netSeat = 0;
  let netRemoteInput = emptyInput();
  let netRemoteReceivedAt = 0;
  let netSequence = 0;
  let netStartAt = 0;
  let netLastSend = 0;
  let netSearching = false;

  function setNetworkStatus(message, state) {
    const status = state || "idle";
    if (ui.networkStatus) {
      ui.networkStatus.textContent = message;
      ui.networkStatus.dataset.state = status;
    }
    if (ui.connectionLabel) {
      const label = status === "connected" ? "LIVE ONLINE MATCH"
        : status === "searching" ? "FINDING RIVAL"
        : game.mode === "online" ? "ONLINE READY"
        : game.mode === "local" ? "LOCAL VERSUS" : "LOCAL COMBAT";
      ui.connectionLabel.innerHTML = "<i></i> " + label;
    }
    const lobbyCopy = document.getElementById("lobbyStatusCopy");
    if (lobbyCopy && game.mode === "online") lobbyCopy.textContent = message;
  }

  function closeOnlineConnection(notify) {
    if (netSocket && netSocket.readyState === WebSocket.OPEN && notify !== false) {
      netSocket.send(JSON.stringify({ type: "leave" }));
    }
    if (netSocket) {
      try { netSocket.close(); } catch (_) {}
    }
    netSocket = null;
    netSearching = false;
    netRemoteInput = emptyInput();
    netRemoteReceivedAt = 0;
    netLastSend = 0;
    const start = document.getElementById("startButton");
    if (start) start.querySelector("span").textContent = "ENTER THE ARENA";
  }

  function queueOnlineMatch() {
    if (netSearching) {
      if (netSocket && netSocket.readyState === WebSocket.OPEN) netSocket.send(JSON.stringify({ type: "cancel" }));
      closeOnlineConnection(false);
      setNetworkStatus("SEARCH CANCELLED", "idle");
      return;
    }
    const start = document.getElementById("startButton");
    netSearching = true;
    start.querySelector("span").textContent = "CANCEL SEARCH";
    if (netSocket && netSocket.readyState === WebSocket.OPEN) {
      netSocket.send(JSON.stringify({ type: "queue", fighter: game.selected[0], stage: game.stage, bestOf: game.bestOf }));
      setNetworkStatus("SEARCHING FOR AN OPPONENT…", "searching");
      return;
    }
    closeOnlineConnection(false);
    start.querySelector("span").textContent = "CANCEL SEARCH";
    setNetworkStatus("CONNECTING TO ARENA…", "searching");
    netSearching = true;
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const socketUrl = protocol + "//" + location.host + "/ws";
    let socket;
    try {
      socket = new WebSocket(socketUrl);
      netSocket = socket;
    } catch (error) {
      netSearching = false;
      setNetworkStatus("CONNECTION FAILED — TRY AGAIN", "error");
      start.querySelector("span").textContent = "FIND OPPONENT";
      return;
    }
    socket.addEventListener("open", () => {
      if (netSocket !== socket || socket.readyState !== WebSocket.OPEN) return;
      socket.send(JSON.stringify({
        type: "queue",
        fighter: game.selected[0],
        stage: game.stage,
        bestOf: game.bestOf
      }));
      setNetworkStatus("SEARCHING FOR AN OPPONENT…", "searching");
    });
    socket.addEventListener("message", event => {
      let message;
      try { message = JSON.parse(event.data); } catch (_) { return; }
      if (message.type === "queued") {
        setNetworkStatus(message.message || "SEARCHING FOR AN OPPONENT…", "searching");
      } else if (message.type === "match") {
        netSearching = false;
        netSeat = Number(message.seat) === 1 ? 1 : 0;
        netRemoteInput = emptyInput();
        netRemoteReceivedAt = performance.now();
        netSequence = 0;
        netStartAt = Number(message.startAt) || 0;
        game.mode = "online";
        game.selected = Array.isArray(message.fighters) ? message.fighters : game.selected;
        game.stage = STAGES[message.stage] ? message.stage : "forest";
        game.bestOf = Number(message.bestOf) === 5 ? 5 : 3;
        game.winsNeeded = Math.ceil(game.bestOf / 2);
        document.querySelectorAll("[data-mode]").forEach(button => button.classList.toggle("active", button.dataset.mode === "online"));
        document.querySelectorAll("[data-stage]").forEach(button => button.classList.toggle("active", button.dataset.stage === game.stage));
        document.querySelectorAll("[data-bestof]").forEach(button => button.classList.toggle("active", Number(button.dataset.bestof) === game.bestOf));
        updateSelectionUI();
        document.getElementById("startButton").querySelector("span").textContent = "ENTER THE ARENA";
        setNetworkStatus("CONNECTED · ROOM " + String(message.roomId || "").slice(-6).toUpperCase(), "connected");
        startMatch();
        setNetworkStatus("LIVE MATCH · P" + (netSeat + 1), "connected");
        requestMobileLandscape();
      } else if (message.type === "input") {
        netRemoteInput = message.input || emptyInput();
        netRemoteReceivedAt = performance.now();
      } else if (message.type === "cancelled") {
        netSearching = false;
        setNetworkStatus("SEARCH CANCELLED", "idle");
          } else if (message.type === "opponent-left") {
        netRemoteInput = emptyInput();
        if (game.phase === "fight" || game.phase === "intro") {
          game.resumePhase = game.phase;
          game.phase = "paused";
          ui.pause.hidden = false;
          ui.controls.hidden = true;
          updatePauseSummary();
          showPauseTab("overview");
        }
        setNetworkStatus("OPPONENT DISCONNECTED", "error");
      }
    });
    socket.addEventListener("error", () => {
      if (netSocket !== socket) return;
      netSearching = false;
      setNetworkStatus("SERVER UNAVAILABLE — RETRY", "error");
      start.querySelector("span").textContent = "FIND OPPONENT";
    });
    socket.addEventListener("close", () => {
      if (netSocket !== socket) return;
      if (netSearching) {
        netSearching = false;
        setNetworkStatus("CONNECTION LOST — RETRY", "error");
        start.querySelector("span").textContent = "FIND OPPONENT";
      }
    });
  }

  function sendOnlineInput(input) {
    if (game.mode !== "online" || !netSocket || netSocket.readyState !== WebSocket.OPEN) return;
    const now = performance.now();
    if (now - netLastSend < 15) return;
    netLastSend = now;
    netSocket.send(JSON.stringify({ type: "input", seq: ++netSequence, input }));
  }

  function leaveOnlineMatch() {
    if (game.mode === "online") closeOnlineConnection(true);
    setNetworkStatus("OFFLINE", "idle");
  }


  function makePlayer(index, characterId, roundNumber) {
    const character = ROSTER[characterId] || ROSTER.vanguard;
    const playerStartsLeft = roundNumber % 2 === 1 ? index === 0 : index === 1;
    return {
      id: index,
      characterId: character.id,
      character,
      x: playerStartsLeft ? 410 : 870,
      y: GROUND,
      vx: 0,
      vy: 0,
      facing: playerStartsLeft ? 1 : -1,
      health: character.health,
      maxHealth: character.health,
      meter: 0,
      rounds: 0,
      state: "idle",
      stateTime: 0,
      attack: null,
      stun: 0,
      invulnerable: 0,
      blocking: false,
      parryTimer: 0,
      grounded: true,
      previousInput: emptyInput(),
      bufferedAttack: null,
      attackBufferTimer: 0,
      hurtFlash: 0,
      combo: 0,
      comboTimer: 0,
      comboMoveTimer: 0,
      comboStep: { light: 0, heavy: 0, kick: 0 },
      dashDirection: 0,
      dustTimer: 0,
      freezeTimer: 0,
      poisonTimer: 0,
      poisonTick: 0,
      dashCooldown: 0,
      dashTimer: 0,
      lastTapDirection: 0,
      lastTapTime: -1,
      name: character.name,
      palette: character.palette
    };
  }



  function announce(text, duration) {
    ui.announcer.textContent = text;
    ui.announcer.classList.add("show");
    game.announcerTimer = duration || 0.85;
  }

  function clearOverlays() {
    ui.menu.hidden = true;
    ui.pause.hidden = true;
    ui.result.hidden = true;
  }

  function showMenuPage(pageId) {
    document.querySelectorAll(".menu-page").forEach(page => {
      page.hidden = page.id !== pageId;
    });
    if (pageId === "settingsScreen") syncAudioUI();
    if (pageId === "codexScreen") updateCodexUI();
  }

  function updateTitleUI() {
    const champion = ROSTER[game.selected[0]] || ROSTER.vanguard;
    const stage = STAGES[game.stage] || STAGES.forest;
    const setText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };
    setText("titleHeroName", champion.name);
    setText("titleHeroRole", champion.title);
    setText("titleHeroAbility", champion.special.label);
    setText("titleHeroDescription", champion.special.copy);
    setText("titleStageName", stage.name);
    setText("titleStageSubtitle", stage.subtitle);
    setText("lobbyFighterName", champion.name);
    setText("lobbyFighterAbility", champion.special.label);
    setText("lobbyStageName", stage.name);
    const stageArt = document.getElementById("titleStageArt");
    if (stageArt) stageArt.className = "title-world-art stage-" + game.stage;
    document.querySelectorAll("[data-title-stage]").forEach(button => {
      button.classList.toggle("active", button.dataset.titleStage === game.stage);
    });
  }

  function updateCodexUI() {
    const character = ROSTER[game.codexCharacter] || ROSTER.vanguard;
    const setText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };
    setText("codexName", character.name);
    setText("codexRole", character.title);
    setText("codexDescription", character.description);
    setText("codexAbility", character.special.label);
    setText("codexAbilityCopy", character.special.copy);
    ["power", "guard", "speed"].forEach(stat => {
      const element = document.getElementById("codex" + stat[0].toUpperCase() + stat.slice(1));
      if (element) element.style.width = character.stats[stat] + "%";
    });
    document.querySelectorAll("[data-codex]").forEach(button => {
      button.classList.toggle("active", button.dataset.codex === game.codexCharacter);
    });
    renderSelectionPreviews();
  }

  function syncAudioUI() {
    const volume = Math.round(game.masterVolume * 100);
    const soundButtons = [
      document.getElementById("settingsSoundToggle"),
      document.getElementById("pauseSoundToggle")
    ];
    soundButtons.forEach(button => {
      if (!button) return;
      button.classList.toggle("on", game.soundOn);
      button.setAttribute("aria-pressed", String(game.soundOn));
      const label = button.querySelector("b");
      if (label) label.textContent = game.soundOn ? "ON" : "OFF";
    });
    ["masterVolume", "pauseMasterVolume"].forEach(id => {
      const slider = document.getElementById(id);
      if (slider) slider.value = String(volume);
    });
    ["volumeValue", "pauseVolumeValue"].forEach(id => {
      const output = document.getElementById(id);
      if (output) output.textContent = volume + "%";
    });
    if (ui.soundGlyph) ui.soundGlyph.textContent = game.soundOn ? "SOUND ON" : "SOUND OFF";
    if (ui.soundButton) ui.soundButton.setAttribute("aria-label", game.soundOn ? "Mute sound" : "Enable sound");
  }

  function setSoundEnabled(enabled) {
    game.soundOn = !!enabled;
    if (game.soundOn) {
      playCombatMusic();
      playSound("start");
    } else {
      stopCombatMusic();
    }
    persistAudioSettings();
    syncAudioUI();
  }

  function setMasterVolume(value) {
    game.masterVolume = clamp(Number(value) / 100, 0, 1);
    if (game.music) game.music.volume = 0.24 * game.masterVolume;
    persistAudioSettings();
    syncAudioUI();
  }

  function persistAudioSettings() {
    try {
      localStorage.setItem("riftArenaSettings", JSON.stringify({
        soundOn: game.soundOn,
        masterVolume: game.masterVolume
      }));
    } catch (_) {}
  }

  function showPauseTab(tab) {
    const map = {
      overview: ["pauseOverview", "MATCH OVERVIEW"],
      settings: ["pauseSettings", "AUDIO SETTINGS"],
      controls: ["pauseControls", "COMBAT CONTROLS"]
    };
    const selected = map[tab] || map.overview;
    Object.entries(map).forEach(([key, value]) => {
      const panel = document.getElementById(value[0]);
      if (panel) panel.hidden = key !== tab;
    });
    document.querySelectorAll("[data-pause-tab]").forEach(button => {
      button.classList.toggle("active", button.dataset.pauseTab === tab);
    });
    const title = document.getElementById("pausePanelTitle");
    if (title) title.textContent = selected[1];
    syncAudioUI();
  }

  function updatePauseSummary() {
    const values = {
      pauseRoundValue: String(game.round).padStart(2, "0"),
      pauseScoreValue: game.wins.join(" : "),
      pauseStageValue: (STAGES[game.stage] || STAGES.forest).name
    };
    Object.entries(values).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    });
  }

  function prepareRound(roundNumber) {
    game.round = roundNumber;
    game.timer = 99;
    game.players = [
      makePlayer(0, game.selected[0], roundNumber),
      makePlayer(1, game.selected[1], roundNumber)
    ];
    game.projectiles = [];
    game.particles = [];
    game.effects = [];
    game.introTimer = netStartAt ? Math.max(0.1, (netStartAt - Date.now()) / 1000) : 3.15;
    netStartAt = 0;
    game.phase = "intro";
    game.aiTimer = 0.18;
    game.aiInput = emptyInput();
    ui.hud.hidden = false;
    ui.round.textContent = "ROUND " + roundNumber;
    ui.roundSub.textContent = "BEST OF " + game.bestOf;
    clearOverlays();
    announce(roundNumber > 1 ? "SIDES REVERSED · ROUND " + roundNumber : "ROUND " + roundNumber, 1.25);
    setTouchControls();
    updateHud();
  }

  function startMatch() {
    // Never allow mirror matches: keep the selected opponent distinct in both modes.
    if (game.selected[0] === game.selected[1]) {
      const roster = Object.keys(ROSTER);
      game.selected[1] = roster[(roster.indexOf(game.selected[0]) + 1) % roster.length];
      updateSelectionUI();
    }
    game.wins = [0, 0];
    game.winsNeeded = Math.ceil(game.bestOf / 2);
    game.matchWinner = -1;
    game.shake = 0;
    game.hitStop = 0;
    prepareRound(1);
    if (game.mode === "cpu") {
      ui.controlHint.textContent = "WASD MOVE  ·  F LIGHT  ·  G HEAVY  ·  H KICK  ·  J SIGNATURE  ·  K GUARD";
    } else if (game.mode === "online") {
      ui.controlHint.textContent = "ONLINE DUEL · WASD MOVE · F LIGHT · G HEAVY · H KICK · J SKILL · K GUARD";
    } else {
      ui.controlHint.textContent = "P1: WASD + F/G/H/J/K     P2: ARROWS + NUMPAD 1/2/3/0 + ENTER";
    }
    setTouchControls();
    playCombatMusic();
    playSound("start");
  }

  function setTouchControls() {
    const isTouch = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || (navigator.maxTouchPoints || 0) > 0;
    document.body.classList.toggle("touch-device", !!isTouch);
    const playablePhase = game.phase === "intro" || game.phase === "fight";
    ui.controls.hidden = !isTouch || !playablePhase;
  }

  async function requestMobileLandscape() {
    const isTouch = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || (navigator.maxTouchPoints || 0) > 0;
    if (!isTouch) return;

    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      }
    } catch (_) {
      // Fullscreen may be unavailable when the game is embedded in a browser shell.
    }

    try {
      const orientation = window.screen && window.screen.orientation;
      if (orientation && typeof orientation.lock === "function") {
        await orientation.lock("landscape");
      }
    } catch (_) {
      // Unsupported browsers fall back to the rotate-device prompt.
    }
  }

  function updateHud() {
    if (!game.players.length) return;
    const a = game.players[0];
    const b = game.players[1];
    ui.health1.style.width = clamp(a.health / a.maxHealth * 100, 0, 100) + "%";
    ui.health2.style.width = clamp(b.health / b.maxHealth * 100, 0, 100) + "%";
    ui.meter1.style.width = clamp(a.meter, 0, 100) + "%";
    ui.meter2.style.width = clamp(b.meter, 0, 100) + "%";
    ui.timer.textContent = String(Math.ceil(game.timer)).padStart(2, "0");
    ui.round.textContent = "ROUND " + game.round;
    ui.roundSub.textContent = "BEST OF " + game.bestOf;
    ui.roundScore.textContent = game.wins[0] + " : " + game.wins[1];
    ui.fighterName1.textContent = a.character.name;
    ui.fighterName2.textContent = b.character.name;
    const sigil1 = document.getElementById("fighterSigilP1");
    const sigil2 = document.getElementById("fighterSigilP2");
    if (sigil1) sigil1.textContent = a.character.name.replace(/[^A-Z]/gi, "").slice(0, 2);
    if (sigil2) sigil2.textContent = b.character.name.replace(/[^A-Z]/gi, "").slice(0, 2);
    ui.fighterSide1.textContent = "P1 · " + game.wins[0];
    ui.fighterSide2.textContent = (game.mode === "cpu" ? "CPU" : "P2") + " · " + game.wins[1];
    updatePauseSummary();
  }

  function updateSelectionUI() {
    const first = ROSTER[game.selected[0]];
    const second = ROSTER[game.selected[1]];
    const data = [first, second];
    for (let i = 0; i < 2; i++) {
      const c = data[i];
      document.getElementById("playerName" + i).textContent = c.name;
      document.getElementById("playerTitle" + i).textContent = c.title;
      document.getElementById("playerAbility" + i).textContent = c.special.label;
      document.getElementById("playerAbilityCopy" + i).textContent = c.special.copy;
      document.getElementById("power" + i).style.width = c.stats.power + "%";
      document.getElementById("guard" + i).style.width = c.stats.guard + "%";
      document.getElementById("speed" + i).style.width = c.stats.speed + "%";
    }
    ui.pickerPanel0.classList.toggle("active", game.activePicker === 0);
    ui.pickerPanel1.classList.toggle("active", game.activePicker === 1);
    ui.pickerState0.textContent = game.activePicker === 0 ? "SELECTING" : "READY";
    ui.pickerState1.textContent = game.activePicker === 1 ? "SELECTING" : "READY";
    ui.pickerLabel1.textContent = game.mode === "cpu" ? "CPU OPPONENT" : game.mode === "online" ? "MATCHMADE RIVAL" : "PLAYER TWO";
    ui.pickerState1.textContent = game.mode === "online" ? "SERVER ASSIGNED" : game.activePicker === 1 ? "SELECTING" : "READY";
    ui.pickerPanel1.disabled = game.mode === "online";
    ui.activePickerLabel.textContent = "P" + (game.activePicker + 1);
    ui.assignmentTarget.textContent = game.activePicker === 0 ? "PLAYER ONE" : (game.mode === "cpu" ? "CPU OPPONENT" : game.mode === "online" ? "MATCHMADE RIVAL" : "PLAYER TWO");
    const rosterTarget = document.getElementById("rosterAssignmentTarget");
    if (rosterTarget) rosterTarget.textContent = ui.assignmentTarget.textContent;
    ui.winsToTake.textContent = String(Math.ceil(game.bestOf / 2));
    document.querySelectorAll("[data-character]").forEach(card => {
      const id = card.dataset.character;
      const isP1 = game.selected[0] === id;
      const isP2 = game.selected[1] === id;
      card.classList.toggle("selected-p1", isP1);
      card.classList.toggle("selected-p2", isP2);
      const marker = card.querySelector("[data-marker]");
      if (marker) {
        marker.textContent = isP1 && isP2 ? "P1 / P2" : isP1 ? "P1" : isP2 ? (game.mode === "cpu" ? "CPU" : "P2") : "";
        marker.dataset.owner = isP2 && !isP1 ? "p2" : "p1";
      }
    });
    document.querySelectorAll("[data-bestof]").forEach(button => button.classList.toggle("active", Number(button.dataset.bestof) === game.bestOf));
    ui.stageSelectedLabel.textContent = STAGES[game.stage].name;
    updateTitleUI();
    updateCodexUI();
    renderSelectionPreviews();
  }

  function chooseCharacter(id) {
    if (!ROSTER[id]) return;
    const picker = game.activePicker;
    game.selected[picker] = id;
    if (game.selected[0] === game.selected[1]) {
      const roster = Object.keys(ROSTER);
      const next = roster[(roster.indexOf(id) + 1) % roster.length];
      game.selected[1 - picker] = next;
    }
    updateSelectionUI();
  }

  function setMode(mode) {
    if (mode !== "online" && game.mode === "online" && game.phase === "menu") leaveOnlineMatch();
    game.mode = mode;
    if (mode === "online") game.activePicker = 0;
    if (ui.connectionLabel) ui.connectionLabel.innerHTML = "<i></i> " + (mode === "online" ? "ONLINE READY" : mode === "local" ? "LOCAL VERSUS" : "LOCAL COMBAT");
    const lobbyCopy = document.getElementById("lobbyStatusCopy");
    if (lobbyCopy) lobbyCopy.textContent = mode === "online"
      ? "Your fighter and battleground will be sent to the live matchmaking queue."
      : mode === "local"
        ? "Two players share the keyboard: Player One uses WASD and Player Two uses the arrow keys."
        : "Choose a champion and challenge the arena guardian.";
    updateTitleUI();
    if (mode === "online") setNetworkStatus("READY TO FIND OPPONENT", "idle");
    else if (ui.networkStatus) setNetworkStatus("OFFLINE", "idle");
    document.querySelectorAll("[data-mode]").forEach(button => button.classList.toggle("active", button.dataset.mode === mode));
    ui.difficulty.hidden = mode !== "cpu";
    updateSelectionUI();
    setTouchControls();
  }

  function setStage(stage) {
    if (!STAGES[stage]) return;
    game.stage = stage;
    document.querySelectorAll("[data-stage]").forEach(button => button.classList.toggle("active", button.dataset.stage === stage));
    updateSelectionUI();
  }

  function getAnimation(player) {
    const animationMap = player.character.animations;
    if (player.state === "ko") return animationMap.death;
    if (player.state === "hurt") return animationMap.hurt;
    if (player.state === "fall") return animationMap.fall || animationMap.hurt;
    if (player.state === "dash") return animationMap.dash || animationMap.run;
    if (player.state === "attack" && player.attack) {
      if (!player.grounded && animationMap.airAttack && player.attack.data.spriteAnimation !== animationMap.kick) return animationMap.airAttack;
      return player.attack.data.spriteAnimation || animationMap.heavy;
    }
    if (player.state === "block") return animationMap.block || animationMap.idle;
    if (player.state === "crouch") return animationMap.crouch || animationMap.idle;
    if (player.state === "jump") return animationMap.jump || animationMap.run || animationMap.idle;
    if (player.state === "run") return animationMap.run || animationMap.idle;
    return animationMap.idle;
  }

  function getAnimationRange(character, animation, image) {
    const cols = Math.max(1, Math.floor(image.naturalWidth / character.frameWidth));
    const totalRows = Math.max(1, Math.floor(image.naturalHeight / character.frameHeight));
    const custom = character.animationRanges && character.animationRanges[animation];
    const startRow = custom ? custom.startRow : 0;
    const frames = custom ? custom.frames : Math.max(1, cols * (totalRows - startRow));
    return { cols, startRow, frames: Math.max(1, Math.min(frames, cols * (totalRows - startRow))) };
  }

  function getFrame(player, image, animation) {
    if (!image || !image.ready) return 0;
    const fw = player.character.frameWidth;
    const fh = player.character.frameHeight;
    const range = getAnimationRange(player.character, animation, image);
    const count = range.frames;
    const fps = animation === player.character.animations.run ? 11 : animation === player.character.animations.idle ? 6 : 8;
    if (player.state === "attack" && player.attack) {
      const progress = clamp(player.attack.elapsed / player.attack.data.duration, 0, 0.999);
      return Math.min(count - 1, Math.floor(progress * count));
    }
    if (player.state === "hurt" || player.state === "ko") {
      const progress = player.state === "ko" ? clamp(player.stateTime / 0.9, 0, 0.999) : clamp(player.stateTime / 0.3, 0, 0.999);
      return Math.min(count - 1, Math.floor(progress * count));
    }
    return Math.floor(game.elapsed * fps) % count;
  }

  function renderSelectionPreviews() {
    const targets = [
      [ui.playerPreview0, game.selected[0]],
      [ui.playerPreview1, game.selected[1]],
      [document.getElementById("titleHeroPreview"), game.selected[0]],
      [document.getElementById("codexHeroPreview"), game.codexCharacter],
      ...Array.from(document.querySelectorAll("[data-preview]")).map(canvas => [canvas, canvas.dataset.preview])
    ];
    for (const [preview, id] of targets) {
      if (!preview || preview.closest("[hidden]")) continue;
      const character = ROSTER[id];
      const sheets = characterSheets[id];
      const image = sheets && sheets.idle;
      const pctx = preview.getContext("2d");
      if (!pctx) continue;
      const width = preview.width, height = preview.height;
      pctx.clearRect(0, 0, width, height);
      const glow = pctx.createRadialGradient(width / 2, height * 0.82, 5, width / 2, height * 0.82, height * 0.75);
      glow.addColorStop(0, id === "warden" ? "rgba(84,157,184,.17)" : "rgba(192,143,79,.15)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      pctx.fillStyle = glow;
      pctx.fillRect(0, 0, width, height);
      if (!image || !image.ready) continue;
      const fw = character.frameWidth, fh = character.frameHeight;
      const idleAnimation = character.animations.idle || "idle";
      const range = getAnimationRange(character, idleAnimation, image);
      const frame = Math.floor(game.elapsed * 5) % range.frames;
      const sourceFrame = range.startRow * range.cols + frame;
      const crop = character.previewCrop;
      const scale = Math.min((width - 14) / crop.w, (height - 8) / crop.h);
      const dw = crop.w * scale, dh = crop.h * scale;
      const dx = (width - dw) / 2;
      const dy = Math.max(0, height - dh - 2);
      const sx = (sourceFrame % range.cols) * fw + crop.x;
      const sy = Math.floor(sourceFrame / range.cols) * fh + crop.y;
      pctx.imageSmoothingEnabled = false;
      pctx.drawImage(image, sx, sy, crop.w, crop.h, dx, dy, dw, dh);
    }
  }

  function drawBackground() {
    const image = STAGE_IMAGES[game.stage];
    const stage = STAGES[game.stage] || STAGES.forest;
    ctx.fillStyle = stage.tint;
    ctx.fillRect(0, 0, W, H);
    if (image && image.ready) {
      const scale = Math.max(W / image.naturalWidth, H / image.naturalHeight);
      const dw = image.naturalWidth * scale;
      const dh = image.naturalHeight * scale;
      const drift = game.stage === "forest" ? 8 : game.stage === "hills" ? 3 : 2;
      const dx = (W - dw) / 2 - game.backgroundOffset * drift;
      const dy = (H - dh) / 2;
      ctx.drawImage(image, dx, dy, dw, dh);
    } else {
      const gradient = ctx.createLinearGradient(0, 0, 0, H);
      gradient.addColorStop(0, stage.tint);
      gradient.addColorStop(0.65, "#28333b");
      gradient.addColorStop(1, "#161c20");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);
    }

    if (game.stage === "glacier" && STAGE_IMAGES.glacierClouds.ready) {
      const cloud = STAGE_IMAGES.glacierClouds;
      const cloudWidth = Math.max(W, cloud.naturalWidth * 2.2);
      const cloudHeight = cloudWidth * cloud.naturalHeight / cloud.naturalWidth;
      const offset = (game.elapsed * 6) % cloudWidth;
      ctx.globalAlpha = 0.35;
      ctx.drawImage(cloud, -offset, 70, cloudWidth, cloudHeight);
      ctx.drawImage(cloud, cloudWidth - offset, 70, cloudWidth, cloudHeight);
      ctx.globalAlpha = 1;
    }

    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(5,9,15,.08)");
    shade.addColorStop(0.5, "rgba(5,9,15,.04)");
    shade.addColorStop(1, "rgba(4,8,13,.68)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    const vignette = ctx.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, 800);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,.36)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  function drawArenaFloor() {
    const gradient = ctx.createLinearGradient(0, GROUND - 55, 0, H);
    gradient.addColorStop(0, "rgba(12,17,20,.05)");
    gradient.addColorStop(0.12, "rgba(11,15,17,.6)");
    gradient.addColorStop(1, "rgba(5,8,11,.9)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, GROUND - 55, W, H - GROUND + 55);

    ctx.fillStyle = "rgba(224,220,197,.12)";
    ctx.fillRect(0, GROUND, W, 2);
    ctx.fillStyle = "rgba(0,0,0,.32)";
    ctx.fillRect(0, GROUND + 2, W, 3);

    const floorGlow = ctx.createLinearGradient(0, GROUND + 4, 0, GROUND + 120);
    floorGlow.addColorStop(0, game.stage === "glacier" ? "rgba(121,183,213,.12)" : game.stage === "hills" ? "rgba(227,153,99,.12)" : "rgba(161,187,116,.1)");
    floorGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, GROUND + 4, W, 120);

    ctx.strokeStyle = "rgba(230,235,226,.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(75, GROUND + 36);
    ctx.lineTo(W - 75, GROUND + 36);
    ctx.stroke();

    ctx.strokeStyle = "rgba(226,232,238,.035)";
    for (let i = 0; i < 8; i++) {
      const x = 110 + i * 150;
      ctx.beginPath();
      ctx.moveTo(x, GROUND + 7);
      ctx.lineTo(x - 30, GROUND + 70);
      ctx.stroke();
    }
  }

  function drawShadow(player) {
    const lift = GROUND - player.y;
    ctx.save();
    ctx.globalAlpha = clamp(0.28 - lift / 850, 0.08, 0.28);
    ctx.fillStyle = "#020405";
    ctx.beginPath();
    ctx.ellipse(player.x, GROUND + 2, 46 - Math.min(15, lift / 12), 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFallbackFighter(player) {
    const h = 142;
    const top = player.y - h;
    const c = player.palette;
    ctx.save();
    ctx.translate(player.x, top);
    ctx.scale(player.facing, 1);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.fillRect(-22, 4, 44, 130);
    ctx.fillStyle = c;
    ctx.fillRect(-17, 25, 34, 53);
    ctx.fillStyle = "#d8b9a0";
    ctx.fillRect(-12, 0, 24, 28);
    ctx.fillStyle = "#263442";
    ctx.fillRect(-15, 78, 13, 55);
    ctx.fillRect(2, 78, 13, 55);
    ctx.fillStyle = "#9babb9";
    ctx.fillRect(12, 31, 13, 47);
    ctx.fillRect(-26, 34, 13, 43);
    ctx.restore();
  }

  const footPixelCache = new WeakMap();

  function getFrameFootPixel(image, sourceFrame, fw, fh) {
    let cache = footPixelCache.get(image);
    if (!cache) { cache = new Map(); footPixelCache.set(image, cache); }
    if (cache.has(sourceFrame)) return cache.get(sourceFrame);
    const cols = Math.max(1, Math.floor(image.naturalWidth / fw));
    const sx = (sourceFrame % cols) * fw;
    const sy = Math.floor(sourceFrame / cols) * fh;
    let footY = fh - 1;
    try {
      const probe = document.createElement("canvas");
      probe.width = fw; probe.height = fh;
      const probeCtx = probe.getContext("2d", { willReadFrequently: true });
      probeCtx.drawImage(image, sx, sy, fw, fh, 0, 0, fw, fh);
      const pixels = probeCtx.getImageData(0, 0, fw, fh).data;
      for (let y = fh - 1; y >= 0; y--) {
        let found = false;
        for (let x = 0; x < fw; x++) {
          if (pixels[(y * fw + x) * 4 + 3] > 12) { found = true; break; }
        }
        if (found) { footY = y; break; }
      }
    } catch (_) { footY = fh - 1; }
    cache.set(sourceFrame, footY);
    return footY;
  }

  function drawFighter(player) {
    if (window.RiftArena3DActive) return;
    drawShadow(player);
    const animation = getAnimation(player);
    const sheets = characterSheets[player.characterId];
    const image = sheets && sheets[animation];
    const fw = player.character.frameWidth;
    const fh = player.character.frameHeight;
    const scale = player.character.scale;
    const dw = fw * scale;
    const dh = fh * scale;

    if (!image || !image.ready) {
      drawFallbackFighter(player);
      return;
    }

    const range = getAnimationRange(player.character, animation, image);
    const frame = getFrame(player, image, animation);
    const sourceFrame = range.startRow * range.cols + frame;
    const sx = (sourceFrame % range.cols) * fw;
    const sy = Math.floor(sourceFrame / range.cols) * fh;

    ctx.save();
    if (player.hurtFlash > 0) ctx.globalAlpha = player.hurtFlash % 0.07 < 0.035 ? 0.55 : 1;
    if (player.invulnerable > 0 && Math.floor(game.elapsed * 18) % 2 === 0) ctx.globalAlpha *= 0.65;
    if (player.state === "attack" && player.attack && player.attack.data.projectile) {
      ctx.shadowColor = player.attack.data.colour || player.palette;
      ctx.shadowBlur = 18;
    }
    const footY = getFrameFootPixel(image, sourceFrame, fw, fh);
    ctx.translate(player.x, player.y - footY * scale);
    ctx.scale(player.facing, 1);
    ctx.drawImage(image, sx, sy, fw, fh, -dw / 2, 0, dw, dh);
    ctx.restore();

    if (player.blocking) {
      ctx.save();
      ctx.globalAlpha = 0.28 + Math.sin(game.elapsed * 12) * 0.08;
      ctx.strokeStyle = player.palette;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(player.x + player.facing * 25, player.y - 90, 43, 65, 0, -1.2, 1.2);
      ctx.stroke();
      ctx.restore();
    }

    if (player.poisonTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(game.elapsed * 13) * 0.12;
      ctx.fillStyle = "#a9db67";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(player.x + (i - 1) * 20, player.y - 26 - Math.sin(game.elapsed * 7 + i) * 6, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (player.combo > 1 && player.comboTimer > 0) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "bold 16px system-ui";
      ctx.fillStyle = "#f4d6a2";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 7;
      ctx.fillText(player.combo + " HIT", player.x, player.y - 200);
      ctx.restore();
    }
  }

  function spawnSpriteEffect(type, x, y, scale) {
    const image = EFFECT_SHEETS[type] || EFFECT_SHEETS.impact;
    if (!image || !image.ready) return;
    const frameWidth = 100;
    const frameHeight = 100;
    const columns = Math.max(1, Math.floor(image.naturalWidth / frameWidth));
    const rows = Math.max(1, Math.floor(image.naturalHeight / frameHeight));
    game.effects.push({
      type, image, x, y, elapsed: 0,
      frameWidth, frameHeight,
      frameCount: columns * rows,
      fps: type === "frost" ? 36 : 30,
      scale: scale || 1.15
    });
  }

  function drawSpriteEffects(dt) {
    for (let i = game.effects.length - 1; i >= 0; i--) {
      const effect = game.effects[i];
      if (!effect.image.ready) continue;
      effect.elapsed += dt;
      const frame = Math.floor(effect.elapsed * effect.fps);
      if (frame >= effect.frameCount) {
        game.effects.splice(i, 1);
        continue;
      }
      const columns = Math.floor(effect.image.naturalWidth / effect.frameWidth);
      const sx = (frame % columns) * effect.frameWidth;
      const sy = Math.floor(frame / columns) * effect.frameHeight;
      const progress = frame / effect.frameCount;
      ctx.save();
      ctx.globalAlpha = progress > 0.82 ? clamp((1 - progress) / 0.18, 0, 1) : 1;
      ctx.imageSmoothingEnabled = false;
      const size = 100 * effect.scale;
      ctx.drawImage(
        effect.image,
        sx, sy, effect.frameWidth, effect.frameHeight,
        effect.x - size / 2, effect.y - size / 2, size, size
      );
      ctx.restore();
    }
  }

  function addParticles(x, y, colour, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = rand(-Math.PI, Math.PI);
      const velocity = rand(speed * 0.35, speed);
      game.particles.push({
        x, y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - rand(20, 100),
        life: rand(0.18, 0.48),
        maxLife: 0.48,
        size: rand(2, 6),
        colour
      });
    }
  }

  function drawParticles(dt) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        game.particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.colour;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawProjectiles() {
    game.projectiles.forEach(projectile => {
      ctx.save();
      ctx.shadowColor = projectile.colour;
      ctx.shadowBlur = 24;
      const glow = ctx.createRadialGradient(projectile.x, projectile.y, 2, projectile.x, projectile.y, 22);
      glow.addColorStop(0, "#fff8dc");
      glow.addColorStop(0.25, projectile.colour);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(projectile.x - 3, projectile.y - 3, 6, 6);
      ctx.restore();
    });
  }

  function drawFightEffects() {
    if (game.phase === "intro" && game.introTimer < 0.9) {
      ctx.save();
      ctx.globalAlpha = clamp(1 - game.introTimer / 0.9, 0, 1);
      ctx.textAlign = "center";
      ctx.font = "italic 64px Georgia,serif";
      ctx.fillStyle = "#f5dfb7";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 20;
      ctx.fillText("FIGHT", W / 2, 300);
      ctx.restore();
    }
    if (game.phase === "roundEnd" || game.phase === "matchEnd") {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,.12)";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function render(dt) {
    ctx.save();
    if (game.shake > 0) {
      const strength = game.shake * 13;
      ctx.translate(rand(-strength, strength), rand(-strength, strength));
    }
    drawBackground();
    drawArenaFloor();
    if (game.players.length) {
      const sorted = game.players.slice().sort((a, b) => a.y - b.y);
      sorted.forEach(drawFighter);
    }
    drawProjectiles();
    drawSpriteEffects(dt);
    drawParticles(dt);
    drawFightEffects();
    ctx.restore();
    if (game.phase === "menu") renderSelectionPreviews();
  }

  const SOUND_BANK = {
    light: "assets/audio/brick-hit.ogg",
    crouchLight: "assets/audio/brick-hit.ogg",
    kick: "assets/audio/brick-hit.ogg",
    heavy: "assets/audio/brick-break.ogg",
    hit: "assets/audio/brick-hit.ogg",
    block: "assets/audio/paddle-hit.ogg",
    special: "assets/audio/laser.ogg",
    start: "assets/audio/ui-click.ogg",
    win: "assets/audio/brick-break.ogg"
  };

  function playSound(type) {
    if (!game.soundOn || game.masterVolume <= 0) return;
    const source = SOUND_BANK[type] || SOUND_BANK.hit;
    try {
      const sound = new Audio(source);
      sound.preload = "auto";
      sound.volume = (type === "special" || type === "win" ? 0.72 : 0.56) * game.masterVolume;
      sound.play().catch(() => {});
    } catch (_) {
      // Audio is optional; combat remains playable when a browser blocks media.
    }
  }

  function playCombatMusic() {
    if (!game.soundOn) return;
    try {
      if (!game.music) {
        game.music = new Audio("assets/audio/music-game.ogg");
        game.music.loop = true;
      }
      game.music.volume = 0.24 * game.masterVolume;
      if (game.music.paused) game.music.play().catch(() => {});
    } catch (_) {}
  }

  function stopCombatMusic() {
    if (game.music && !game.music.paused) game.music.pause();
  }

  function buildSpecialData(player) {
    const ability = player.character.special;
    return {
      ...ability,
      animation: player.character.animations.special,
      spriteAnimation: player.character.animations.special,
      projectile: ability.type === "projectile",
      special: true
    };
  }

  function resolveAttackMove(player, action, input) {
    if (action === "special") return "special";
    if (!player.grounded || input.jump) {
      if (action === "heavy") return "jumpSlash";
      if (action === "kick") return "flyingKick";
      return "airPunch";
    }
    if (action === "light") {
      if (input.down) return "crouchLight";
      if (input.up) return "uppercut";
      const moves = ["light", "lightAlt"];
      const step = player.comboMoveTimer > 0 ? player.comboStep.light : 0;
      player.comboStep.light = (step + 1) % moves.length;
      player.comboMoveTimer = 1.05;
      return moves[step % moves.length];
    }
    if (action === "heavy") {
      if (input.down) return "swordStab";
      if (input.up) return "swordDiagonal";
      const moves = player.character.combatStyle === "dual"
        ? ["dualChop", "dualSlice", "dualStab"]
        : ["heavy", "swordHorizontal", "swordDiagonal", "swordStab", "swordSpin"];
      const step = player.comboMoveTimer > 0 ? player.comboStep.heavy : 0;
      player.comboStep.heavy = (step + 1) % moves.length;
      player.comboMoveTimer = 1.12;
      return moves[step % moves.length];
    }
    if (action === "kick") {
      if (input.down) return "sweepKick";
      if (input.up) return "flyingKick";
      const moves = ["kick", "roundKick", "spinKick"];
      const step = player.comboMoveTimer > 0 ? player.comboStep.kick : 0;
      player.comboStep.kick = (step + 1) % moves.length;
      player.comboMoveTimer = 1.08;
      return moves[step % moves.length];
    }
    return action;
  }

  function startAttack(player, type) {
    if (player.state === "ko" || player.stun > 0 || player.attack || player.dashTimer > 0) return false;
    const data = type === "special" ? buildSpecialData(player) : ATTACKS[type];
    if (!data) return false;
    if (type === "special" && player.meter < data.cost) return false;
    if (type === "special") player.meter -= data.cost;
    player.attack = { type, data, elapsed: 0, hasHit: false, projectileFired: false, direction: player.facing, dashStarted: false };
    player.state = "attack";
    player.stateTime = 0;
    player.blocking = false;
    addParticles(player.x + player.facing * 18, player.y - 34, player.palette, type === "special" ? 10 : 5, type === "special" ? 140 : 90);
    playSound(type === "special" ? "special" : data.damage >= 13 ? "heavy" : data.spriteAnimation === "kick" ? "kick" : "light");
    updateHud();
    return true;
  }

  function attackInput(player, input) {
    const pressed = action => input[action] && !player.previousInput[action];
    const action = ["special", "heavy", "kick", "light"].find(pressed);
    if (action) startAttack(player, resolveAttackMove(player, action, input));
  }

  function applyHit(attacker, defender, data, isProjectile) {
    if (defender.invulnerable > 0 || defender.state === "ko") return;
    const incomingDirection = attacker.facing;
    const rawDamage = data.damage * attacker.character.power / defender.character.defense;
    const damage = Math.max(1, Math.round(rawDamage));
    const guarded = defender.blocking && defender.facing === -incomingDirection && defender.grounded;
    if (guarded && defender.parryTimer > 0) {
      defender.parryTimer = 0;
      defender.meter = clamp(defender.meter + 14, 0, 100);
      attacker.stun = Math.max(attacker.stun, 0.46);
      attacker.attack = null;
      attacker.blocking = false;
      attacker.state = "hurt";
      attacker.stateTime = 0;
      attacker.vx = -incomingDirection * 105;
      attacker.hurtFlash = 0.16;
      addParticles(defender.x - defender.facing * 24, defender.y - 104, "#c9f1ff", 15, 210);
      spawnSpriteEffect("impact", defender.x - defender.facing * 8, defender.y - 108, 1.18);
      game.hitStop = Math.max(game.hitStop, 0.065);
      game.shake = Math.max(game.shake, 0.2);
      playSound("block");
    } else if (guarded) {
      const blockedDamage = Math.max(1, Math.round(damage * 0.2));
      defender.health = Math.max(0, defender.health - blockedDamage);
      defender.meter = clamp(defender.meter + 8, 0, 100);
      attacker.meter = clamp(attacker.meter + 3, 0, 100);
      defender.stun = Math.max(defender.stun, 0.11);
      defender.state = "hurt";
      defender.stateTime = 0;
      defender.hurtFlash = 0.12;
      addParticles(defender.x - defender.facing * 24, defender.y - 98, "#9ed9ed", 8, 150);
      spawnSpriteEffect("impact", defender.x - defender.facing * 8, defender.y - 104, 0.92);
      game.shake = Math.max(game.shake, 0.12);
      playSound("block");
    } else {
      defender.health = Math.max(0, defender.health - damage);
      defender.meter = clamp(defender.meter + 4, 0, 100);
      attacker.meter = clamp(attacker.meter + (data.meter || 0), 0, 100);
      defender.stun = Math.max(defender.stun, data.stun || 0.2);
      defender.state = data.lift > 0 ? "fall" : "hurt";
      defender.stateTime = 0;
      defender.attack = null;
      defender.blocking = false;
      defender.hurtFlash = 0.24;
      defender.vx = incomingDirection * (data.knock || 100);
      if (data.lift > 0) { defender.vy = -data.lift * 2.2; defender.grounded = false; }
      if (data.slow) defender.freezeTimer = Math.max(defender.freezeTimer, data.slow);
      if (data.poison) {
        defender.poisonTimer = Math.max(defender.poisonTimer, data.poison);
        defender.poisonTick = 0.35;
      }
      if (data.heal) attacker.health = Math.min(attacker.maxHealth, attacker.health + data.heal);
      if (data.drainMeter) defender.meter = Math.max(0, defender.meter - data.drainMeter);
      attacker.combo = attacker.comboTimer > 0 ? attacker.combo + 1 : 1;
      attacker.comboTimer = 1.05;
      addParticles(defender.x - defender.facing * 20, defender.y - rand(74, 126), data.colour || attacker.palette, isProjectile ? 15 : 12, isProjectile ? 260 : 210);
      const effectType = data.slow ? "frost" : data.special && data.heal ? "arcane" : "impact";
      spawnSpriteEffect(effectType, defender.x - defender.facing * 7, defender.y - 105, data.special ? 1.3 : 1.08);
      game.shake = Math.max(game.shake, damage >= 15 ? 0.34 : 0.19);
      game.hitStop = Math.max(game.hitStop, damage >= 15 ? 0.07 : 0.035);
      playSound(damage >= 12 ? "heavy" : "hit");
    }
    updateHud();
  }

  function updateAttack(player, opponent, dt) {
    if (!player.attack) return;
    const attack = player.attack;
    attack.elapsed += dt;
    const data = attack.data;

    if (data.projectile && !attack.projectileFired && attack.elapsed >= data.startup) {
      attack.projectileFired = true;
      game.projectiles.push({
        owner: player.id,
        x: player.x + attack.direction * 58,
        y: player.y - 108,
        vx: attack.direction * (data.speed || 650),
        life: 2.1,
        direction: attack.direction,
        data,
        colour: data.colour || player.palette
      });
      addParticles(player.x + attack.direction * 55, player.y - 108, data.colour || player.palette, 12, 160);
    }

    if (data.type === "dash" && attack.elapsed >= data.startup && attack.elapsed <= data.activeEnd && !attack.hasHit) {
      player.x = clamp(player.x + attack.direction * data.dashSpeed * dt, 86, W - 86);
    }

    if (!attack.hasHit && attack.elapsed >= data.startup && attack.elapsed <= data.activeEnd && !data.projectile) {
      const hit = data.hitbox || { x: 24, y: -112, w: data.reach - 20, h: 62 };
      const hitLeft = attack.direction > 0 ? player.x + hit.x : player.x - hit.x - hit.w;
      const hitTop = player.y + hit.y;
      const hitRight = hitLeft + hit.w;
      const hitBottom = hitTop + hit.h;
      const defenderHeight = opponent.state === "crouch" ? 78 : (opponent.character.hurtHeight || 132);
      const hurtWidth = opponent.character.hurtWidth || 25;
      const hurtLeft = opponent.x - hurtWidth;
      const hurtRight = opponent.x + hurtWidth;
      const hurtTop = opponent.y - defenderHeight;
      const hurtBottom = opponent.y - 6;
      const overlaps = hitLeft < hurtRight && hitRight > hurtLeft && hitTop < hurtBottom && hitBottom > hurtTop;
      const crouchEvadesHigh = opponent.state === "crouch" && !data.low && hitBottom < opponent.y - 78;
      if (overlaps && !crouchEvadesHigh) {
        attack.hasHit = true;
        applyHit(player, opponent, data, false);
      }
    }

    if (attack.elapsed >= data.duration) {
      player.attack = null;
      if (player.stun <= 0 && player.state !== "hurt") player.state = player.grounded ? "idle" : (player.vy < 0 ? "jump" : "fall");
      player.stateTime = 0;
    }
  }

  function updateProjectiles(dt) {
    for (let i = game.projectiles.length - 1; i >= 0; i--) {
      const projectile = game.projectiles[i];
      projectile.x += projectile.vx * dt;
      projectile.life -= dt;
      const target = game.players[projectile.owner === 0 ? 1 : 0];
      if (!target) continue;
      const targetWidth = target.character.hurtWidth || 25;
      const targetHeight = target.character.hurtHeight || 132;
      const closeX = Math.abs(projectile.x - target.x) < targetWidth + 22;
      const closeY = Math.abs(projectile.y - (target.y - targetHeight * 0.72)) < Math.max(50, targetHeight * 0.58);
      if (closeX && closeY) {
        const source = game.players[projectile.owner];
        applyHit(source, target, projectile.data, true);
        addParticles(projectile.x, projectile.y, projectile.colour, 14, 190);
        game.projectiles.splice(i, 1);
      } else if (projectile.life <= 0 || projectile.x < -60 || projectile.x > W + 60) {
        game.projectiles.splice(i, 1);
      }
    }
  }

  function updateAI(dt) {
    const ai = game.aiInput;
    ai.jump = ai.light = ai.heavy = ai.kick = ai.special = false;
    if (game.mode !== "cpu" || game.phase !== "fight") {
      ACTIONS.forEach(action => ai[action] = false);
      return ai;
    }

    const cpu = game.players[1];
    const human = game.players[0];
    if (!cpu || !human || cpu.state === "ko") {
      ai.left = ai.right = ai.down = ai.block = false;
      return ai;
    }

    game.aiTimer -= dt;
    if (game.aiTimer > 0) return ai;
    const profile = DIFFICULTY[game.difficulty] || DIFFICULTY.normal;
    game.aiTimer = profile.reaction * rand(0.72, 1.28);
    ai.left = ai.right = ai.down = ai.block = false;

    const dx = human.x - cpu.x;
    const distance = Math.abs(dx);
    const toward = dx >= 0 ? "right" : "left";
    const away = dx >= 0 ? "left" : "right";
    const roll = Math.random();
    const humanThreat = !!(human.attack && human.attack.elapsed >= human.attack.data.startup * 0.7 && distance < 205);
    const humanRecovering = human.state === "hurt" || human.stun > 0.08;
    const cpuLowHealth = cpu.health / cpu.maxHealth < 0.3;

    // Defend against committed attacks, but do not turtle indefinitely.
    if (humanThreat && roll < profile.guard) {
      ai.block = true;
      if (roll < profile.guard * 0.22) ai.down = true;
      return ai;
    }
    if (humanThreat && roll < profile.guard + 0.16) {
      ai[away] = true;
      return ai;
    }

    // Punish recovery and guard low when the opponent turtles.
    if (distance < 158 && humanRecovering && roll < profile.accuracy) {
      if (cpu.meter >= cpu.character.special.cost && roll < profile.accuracy * 0.3) ai.special = true;
      else if (roll < 0.42) ai.heavy = true;
      else ai.light = true;
      return ai;
    }
    if (distance < 152 && human.blocking && roll < profile.accuracy) {
      if (roll < 0.55) { ai.down = true; ai.light = true; }
      else ai.kick = true;
      return ai;
    }

    // Reposition instead of swinging from outside the actual hit range.
    if (distance > 190) {
      ai[toward] = true;
      if (distance > 360 && roll < 0.18) ai.jump = true;
      if (cpu.meter >= cpu.character.special.cost && distance < 470 && roll < profile.accuracy * 0.24) {
        ai.special = true;
        ai[toward] = false;
      }
      return ai;
    }

    // Low-health CPU protects itself and looks for a counter window.
    if (cpuLowHealth && distance < 138 && roll < profile.guard * 0.65) {
      ai.block = true;
      return ai;
    }

    // Vary the pressure: quick confirms, heavy punishers and low sweeps.
    if (distance < 148 && roll < profile.accuracy) {
      if (cpu.meter >= cpu.character.special.cost && distance > 108 && roll < profile.accuracy * 0.28) {
        ai.special = true;
      } else if (roll < 0.34) {
        ai.light = true;
      } else if (roll < 0.57) {
        ai.kick = true;
      } else if (roll < 0.78) {
        ai.heavy = true;
      } else {
        ai.down = true;
        ai.light = true;
      }
      return ai;
    }

    // Close-range spacing prevents the CPU from walking through the player.
    if (distance < 78 && roll < 0.45) ai[away] = true;
    else if (roll < profile.aggression) ai[toward] = true;
    else if (roll < profile.aggression + 0.12) ai.jump = true;
    return ai;
  }

  function primeDefense(player, input, dt) {
    player.parryTimer = Math.max(0, player.parryTimer - dt);
    const canGuard = player.state !== "ko" && player.stun <= 0 && !player.attack && player.grounded && player.dashTimer <= 0;
    const blockPressed = input.block && !player.previousInput.block;
    if (canGuard && blockPressed) player.parryTimer = 0.16;
    player.blocking = !!(input.block && canGuard);
  }

  function updatePlayer(player, opponent, input, dt) {
    player.stateTime += dt;
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.hurtFlash = Math.max(0, player.hurtFlash - dt);
    player.comboTimer = Math.max(0, player.comboTimer - dt);
    player.comboMoveTimer = Math.max(0, player.comboMoveTimer - dt);
    player.freezeTimer = Math.max(0, player.freezeTimer - dt);
    if (player.comboTimer <= 0) player.combo = 0;
    if (player.comboMoveTimer <= 0) player.comboStep = { light: 0, heavy: 0, kick: 0 };

    if (player.poisonTimer > 0) {
      player.poisonTimer = Math.max(0, player.poisonTimer - dt);
      player.poisonTick -= dt;
      if (player.poisonTick <= 0 && player.poisonTimer > 0) {
        player.health = Math.max(0, player.health - 1.5);
        player.poisonTick = 0.62;
        addParticles(player.x + rand(-18, 18), player.y - rand(55, 105), "#9dc95a", 3, 55);
        updateHud();
      }
    }

    const dxToOpponent = opponent.x - player.x;
    player.facing = dxToOpponent >= 0 ? 1 : -1;
    if (player.health <= 0 && player.state !== "ko") {
      player.health = 0;
      player.state = "ko";
      player.attack = null;
      player.blocking = false;
      player.vx = 0;
      player.stateTime = 0;
      addParticles(player.x, player.y - 60, player.palette, 18, 170);
      return;
    }
    if (player.state === "ko") return;

    const justJumped = input.jump && !player.previousInput.jump;
    const attackPressed = action => input[action] && !player.previousInput[action];
    const requestedAction = ["special", "heavy", "kick", "light"].find(attackPressed);
    if (requestedAction) {
      player.bufferedAttack = resolveAttackMove(player, requestedAction, input);
      player.attackBufferTimer = requestedAction === "special" ? 0.52 : 0.46;
    }
    player.attackBufferTimer = Math.max(0, player.attackBufferTimer - dt);
    if (player.attackBufferTimer <= 0) player.bufferedAttack = null;

    if (player.stun > 0) {
      player.stun = Math.max(0, player.stun - dt);
      if (player.stun <= 0 && player.state === "hurt") {
        player.state = player.grounded ? "idle" : (player.vy < 0 ? "jump" : "fall");
        player.stateTime = 0;
      }
    }
    const stunned = player.stun > 0;
    player.blocking = !!(input.block && !stunned && !player.attack && player.grounded && player.dashTimer <= 0);
    const dodgePressed = attackPressed("dodge");
    const canCancelForDodge = !player.attack || player.attack.elapsed >= player.attack.data.duration * 0.62;
    if (dodgePressed && !stunned && player.dashCooldown <= 0 && canCancelForDodge) {
      const direction = input.left ? -1 : input.right ? 1 : -player.facing;
      player.attack = null;
      player.bufferedAttack = null;
      player.attackBufferTimer = 0;
      player.dashDirection = direction;
      player.state = "dash";
      player.stateTime = 0;
      player.dashTimer = 0.22;
      player.vx = direction * 690 * player.character.speed;
      player.invulnerable = Math.max(player.invulnerable, 0.17);
      player.dashCooldown = 0.56;
      player.blocking = false;
    }

    const canControl = !stunned && !player.blocking && player.dashTimer <= 0;
    if (justJumped && canControl && player.grounded) {
      player.vy = -590;
      player.grounded = false;
      if (!player.attack) player.state = "jump";
      player.stateTime = 0;
      addParticles(player.x, GROUND - 5, "#d7d5c6", 7, 90);
    }

    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const crouching = input.down && player.grounded && !input.jump && !player.attack;
    const slow = player.freezeTimer > 0 ? 0.56 : 1;
    const runSpeed = 315 * player.character.speed * slow;
    const directionPressed = (input.right && !player.previousInput.right) || (input.left && !player.previousInput.left);

    if (canControl) {
      if (direction && directionPressed && player.grounded && player.dashCooldown <= 0) {
        const now = game.elapsed;
        if (player.lastTapDirection === direction && now - player.lastTapTime < 0.27) {
          const canDashCancel = !player.attack || player.attack.elapsed >= player.attack.data.duration * 0.62;
          if (canDashCancel) {
            player.attack = null;
            player.bufferedAttack = null;
            player.dashDirection = direction;
            player.state = "dash";
            player.stateTime = 0;
            player.dashTimer = 0.2;
            player.vx = direction * runSpeed * 2.05;
            player.invulnerable = Math.max(player.invulnerable, 0.15);
            player.dashCooldown = 0.62;
            player.lastTapTime = -1;
          }
        } else {
          player.lastTapDirection = direction;
          player.lastTapTime = now;
        }
      }

      if (player.dashTimer <= 0) {
        const attackMobility = player.attack ? 0.62 : 1;
        const targetSpeed = direction * runSpeed * (player.grounded ? attackMobility : attackMobility * 0.88) * (crouching ? 0.28 : 1);
        const acceleration = player.attack ? 980 : player.grounded ? 1500 : 680;
        player.vx = approach(player.vx, targetSpeed, acceleration * dt);
        if (!player.attack) {
          if (crouching) player.state = "crouch";
          else if (player.grounded) player.state = direction !== 0 ? "run" : "idle";
          else player.state = player.vy < 0 ? "jump" : "fall";
        }
      }
    } else if (stunned) {
      player.vx = approach(player.vx, 0, 420 * dt);
    } else if (player.blocking) {
      player.vx = approach(player.vx, 0, 1000 * dt);
    }

    if (player.dashTimer > 0) {
      player.state = "dash";
      if (player.dashDirection) player.vx = approach(player.vx, player.dashDirection * Math.max(250, Math.abs(player.vx)), 900 * dt);
    } else if (player.attack && direction === 0 && !stunned) {
      player.vx = approach(player.vx, 0, 520 * dt);
    }

    if (!player.attack && !stunned && !player.blocking && player.dashTimer <= 0 && player.bufferedAttack) {
      if (startAttack(player, player.bufferedAttack)) {
        player.bufferedAttack = null;
        player.attackBufferTimer = 0;
      }
    }

    player.x += player.vx * dt;
    player.x = clamp(player.x, 86, W - 86);
    player.vy += 1550 * dt;
    player.y += player.vy * dt;
    if (player.y >= GROUND) {
      if (!player.grounded && player.vy > 200) addParticles(player.x, GROUND - 4, "#d7d5c6", 5, 70);
      player.y = GROUND;
      player.vy = 0;
      player.grounded = true;
      if (!player.attack && !stunned && !player.blocking && player.dashTimer <= 0) {
        player.state = Math.abs(player.vx) > 24 ? "run" : "idle";
      }
    } else {
      player.grounded = false;
      if (!player.attack && !stunned && player.dashTimer <= 0) player.state = player.vy > 0 ? "fall" : "jump";
    }

    if (player.attack) updateAttack(player, opponent, dt);

    player.dustTimer -= dt;
    if ((player.state === "run" || (player.attack && Math.abs(player.vx) > 70)) && player.grounded && player.dustTimer <= 0) {
      addParticles(player.x, GROUND - 5, "rgba(216,213,195,.65)", 2, 34);
      player.dustTimer = 0.16;
    }
    player.previousInput = Object.assign({}, input);
  }

  function resolveBodyCollision() {
    if (game.players.length < 2) return;
    const a = game.players[0];
    const b = game.players[1];
    if (Math.abs(a.y - b.y) > 170) return;
    const minGap = (a.character.hurtWidth || 25) + (b.character.hurtWidth || 25) + 20;
    const dx = b.x - a.x;
    const distance = Math.abs(dx);
    if (distance < minGap) {
      const overlap = (minGap - distance) / 2;
      const direction = dx >= 0 ? 1 : -1;
      if (!a.attack) a.x -= overlap * direction;
      if (!b.attack) b.x += overlap * direction;
      a.x = clamp(a.x, 86, W - 86);
      b.x = clamp(b.x, 86, W - 86);
    }
  }

  function endRound(winner) {
    if (game.phase !== "fight") return;
    game.phase = "roundEnd";
    game.roundEndTimer = 2.4;
    setTouchControls();
    game.wins[winner] += 1;
    game.players[winner].meter = clamp(game.players[winner].meter + 15, 0, 100);
    game.matchWinner = winner;
    const winnerName = game.players[winner].character.name;
    announce(game.mode === "cpu" ? (winner === 0 ? "ROUND WON" : "ROUND LOST") : winnerName + " TAKES THE ROUND", 1.6);
    playSound(winner === 0 ? "win" : "hit");
    updateHud();
  }

  function finishMatch(winner) {
    game.phase = "matchEnd";
    game.matchWinner = winner;
    ui.hud.hidden = true;
    ui.controls.hidden = true;
    clearOverlays();
    ui.result.hidden = false;
    const champion = ROSTER[game.selected[winner]].name;
    if (game.mode === "cpu") {
      ui.resultEyebrow.textContent = winner === 0 ? "RIFT CHAMPION" : "MATCH COMPLETE";
      ui.resultTitle.textContent = winner === 0 ? "VICTORY." : "DEFEATED.";
      ui.resultCopy.textContent = winner === 0 ? champion + " claimed the Rift. The arena is yours." : champion + " held the arena. Return and challenge again.";
    } else {
      ui.resultEyebrow.textContent = "MATCH COMPLETE";
      ui.resultTitle.textContent = champion + " WINS.";
      ui.resultCopy.textContent = "The arena has chosen its champion.";
    }
    ui.resultScore.textContent = game.wins[0] + " — " + game.wins[1];
    setTouchControls();
  }

  function togglePause() {
    if (game.phase === "fight" || game.phase === "intro") {
      game.resumePhase = game.phase;
      game.phase = "paused";
      ui.pause.hidden = false;
      ui.hud.hidden = false;
      ui.controls.hidden = true;
      updatePauseSummary();
      showPauseTab("overview");
    } else if (game.phase === "paused") {
      game.phase = game.resumePhase || "fight";
      ui.pause.hidden = true;
      setTouchControls();
    }
  }

  function restartMatch() {
    startMatch();
    ui.pause.hidden = true;
    ui.result.hidden = true;
  }

  function update(dt) {
    game.elapsed += dt;
    game.backgroundOffset = Math.sin(game.elapsed * 0.15) * 0.5;
    game.shake = Math.max(0, game.shake - dt * 2.6);
    game.hitStop = Math.max(0, game.hitStop - dt);
    if (game.announcerTimer > 0) {
      game.announcerTimer -= dt;
      if (game.announcerTimer <= 0) ui.announcer.classList.remove("show");
    }

    if (game.phase === "menu" || game.phase === "paused" || game.phase === "matchEnd") return;
    if (game.phase === "intro") {
      game.introTimer -= dt;
      if (game.introTimer <= 0) {
        game.phase = "fight";
        announce("FIGHT!", 0.85);
        setTouchControls();
      }
      return;
    }

    if (game.phase === "roundEnd") {
      game.roundEndTimer -= dt;
      if (game.roundEndTimer <= 0) {
        if (game.wins[0] >= game.winsNeeded || game.wins[1] >= game.winsNeeded) {
          finishMatch(game.wins[0] >= game.winsNeeded ? 0 : 1);
        } else {
          prepareRound(game.round + 1);
        }
      }
      return;
    }

    if (game.phase !== "fight") return;
    if (game.hitStop > 0) return;

    game.timer = Math.max(0, game.timer - dt);
    const localInput = readInput(0);
    let p1Input;
    let p2Input;
    if (game.mode === "cpu") {
      p1Input = localInput;
      p2Input = updateAI(dt);
    } else if (game.mode === "online") {
      sendOnlineInput(localInput);
      // A lost key-up packet must never leave the remote fighter permanently holding a control.
      if (netRemoteReceivedAt && performance.now() - netRemoteReceivedAt > 600) {
        netRemoteInput = emptyInput();
      }
      p1Input = netSeat === 0 ? localInput : netRemoteInput;
      p2Input = netSeat === 1 ? localInput : netRemoteInput;
    } else {
      p1Input = localInput;
      p2Input = readInput(1);
    }

    primeDefense(game.players[0], p1Input, dt);
    primeDefense(game.players[1], p2Input, dt);
    updatePlayer(game.players[0], game.players[1], p1Input, dt);
    updatePlayer(game.players[1], game.players[0], p2Input, dt);
    resolveBodyCollision();
    updateProjectiles(dt);
    updateHud();

    if (game.players[0].health <= 0 || game.players[1].health <= 0) {
      endRound(game.players[0].health <= 0 ? 1 : 0);
    } else if (game.timer <= 0) {
      const winner = game.players[0].health === game.players[1].health ? 0 : game.players[0].health > game.players[1].health ? 0 : 1;
      endRound(winner);
    }
  }

  const FIXED_STEP = 1 / 60;
  let simulationAccumulator = 0;

  function frame(timestamp) {
    if (!game.lastTime) game.lastTime = timestamp;
    const rawDt = Math.max(0, Math.min(0.1, (timestamp - game.lastTime) / 1000));
    game.lastTime = timestamp;
    simulationAccumulator = Math.min(simulationAccumulator + rawDt, FIXED_STEP * 6);
    let steps = 0;
    while (simulationAccumulator >= FIXED_STEP && steps < 6) {
      update(FIXED_STEP);
      simulationAccumulator -= FIXED_STEP;
      steps++;
    }
    render(rawDt || FIXED_STEP);
    requestAnimationFrame(frame);
  }

  document.addEventListener("keydown", event => {
    if (keyBindings[event.code]) {
      event.preventDefault();
      keyboardHeld.add(event.code);
    }
    if (event.code === "Escape") {
      event.preventDefault();
      togglePause();
    } else if (event.code === "KeyR" && !event.repeat && game.phase !== "menu") {
      restartMatch();
    }
  });

  document.addEventListener("keyup", event => {
    keyboardHeld.delete(event.code);
  });

  window.addEventListener("blur", () => {
    keyboardHeld.clear();
    touchHeld.clear();
    if (game.phase === "fight" || game.phase === "intro") togglePause();
  });

  const titlePageButton = document.getElementById("singlePlayerButton");
  if (titlePageButton) titlePageButton.addEventListener("click", () => {
    setMode("cpu");
    showMenuPage("selectionScreen");
  });

  const multiplayerButton = document.getElementById("multiplayerButton");
  if (multiplayerButton) multiplayerButton.addEventListener("click", () => {
    const lobbyCopy = document.getElementById("lobbyStatusCopy");
    if (lobbyCopy) lobbyCopy.textContent = "Choose online matchmaking or a local two-player duel.";
    showMenuPage("multiplayerScreen");
  });

  const onlineLobbyButton = document.getElementById("onlineLobbyButton");
  if (onlineLobbyButton) onlineLobbyButton.addEventListener("click", () => {
    setMode("online");
    showMenuPage("selectionScreen");
  });

  const localDuelButton = document.getElementById("localDuelButton");
  if (localDuelButton) localDuelButton.addEventListener("click", () => {
    setMode("local");
    showMenuPage("selectionScreen");
  });

  const backToTitleButton = document.getElementById("backToTitleButton");
  if (backToTitleButton) backToTitleButton.addEventListener("click", () => showMenuPage("titleScreen"));

  const codexButton = document.getElementById("championCodexButton");
  if (codexButton) codexButton.addEventListener("click", () => {
    game.codexCharacter = game.selected[0];
    showMenuPage("codexScreen");
  });

  const settingsButton = document.getElementById("settingsButton");
  if (settingsButton) settingsButton.addEventListener("click", () => showMenuPage("settingsScreen"));

  const titleChangeChampionButton = document.getElementById("titleChangeChampionButton");
  if (titleChangeChampionButton) titleChangeChampionButton.addEventListener("click", () => {
    setMode("cpu");
    showMenuPage("selectionScreen");
  });

  const backFromCodexButton = document.getElementById("backFromCodexButton");
  if (backFromCodexButton) backFromCodexButton.addEventListener("click", () => showMenuPage("titleScreen"));

  const backFromSettingsButton = document.getElementById("backFromSettingsButton");
  if (backFromSettingsButton) backFromSettingsButton.addEventListener("click", () => showMenuPage("titleScreen"));

  document.querySelectorAll("[data-title-stage]").forEach(button => {
    button.addEventListener("click", () => setStage(button.dataset.titleStage));
  });

  document.querySelectorAll("[data-codex]").forEach(button => {
    button.addEventListener("click", () => {
      game.codexCharacter = button.dataset.codex;
      updateCodexUI();
    });
  });

  const codexSelectButton = document.getElementById("codexSelectButton");
  if (codexSelectButton) codexSelectButton.addEventListener("click", () => {
    game.selected[0] = game.codexCharacter;
    if (game.selected[0] === game.selected[1]) {
      const roster = Object.keys(ROSTER);
      game.selected[1] = roster[(roster.indexOf(game.selected[0]) + 1) % roster.length];
    }
    game.activePicker = 0;
    updateSelectionUI();
    showMenuPage("selectionScreen");
  });

  document.querySelectorAll("[data-pause-tab]").forEach(button => {
    button.addEventListener("click", () => showPauseTab(button.dataset.pauseTab));
  });

  const resumeFightButton = document.getElementById("resumeFightButton");
  if (resumeFightButton) resumeFightButton.addEventListener("click", togglePause);

  [document.getElementById("settingsSoundToggle"), document.getElementById("pauseSoundToggle")].forEach(button => {
    if (button) button.addEventListener("click", () => setSoundEnabled(!game.soundOn));
  });
  [document.getElementById("masterVolume"), document.getElementById("pauseMasterVolume")].forEach(slider => {
    if (slider) slider.addEventListener("input", () => setMasterVolume(slider.value));
  });

  const backFromSelectionButton = document.getElementById("backFromSelectionButton");
  if (backFromSelectionButton) backFromSelectionButton.addEventListener("click", () => {
    if (game.mode === "online" && netSearching) {
      closeOnlineConnection(true);
      setNetworkStatus("SEARCH CANCELLED", "idle");
    }
    showMenuPage(game.mode === "cpu" ? "titleScreen" : "multiplayerScreen");
  });

  document.querySelectorAll("[data-picker]").forEach(button => {
    button.addEventListener("click", () => {
      game.activePicker = Number(button.dataset.picker);
      updateSelectionUI();
    });
  });

  document.querySelectorAll("[data-character]").forEach(button => {
    button.addEventListener("click", () => chooseCharacter(button.dataset.character));
  });

  document.querySelectorAll("[data-bestof]").forEach(button => {
    button.addEventListener("click", () => {
      game.bestOf = Number(button.dataset.bestof);
      game.winsNeeded = Math.ceil(game.bestOf / 2);
      updateSelectionUI();
    });
  });

  document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));
  document.querySelectorAll("[data-stage]").forEach(button => button.addEventListener("click", () => setStage(button.dataset.stage)));
  document.querySelectorAll("[data-difficulty]").forEach(button => {
    button.addEventListener("click", () => {
      game.difficulty = button.dataset.difficulty;
      document.querySelectorAll("[data-difficulty]").forEach(item => item.classList.toggle("active", item === button));
    });
  });

  document.getElementById("startButton").addEventListener("click", () => {
    if (game.mode === "online") {
      queueOnlineMatch();
      return;
    }
    startMatch();
    requestMobileLandscape();
  });

  const rotateButton = document.getElementById("rotateButton");
  if (rotateButton) rotateButton.addEventListener("click", requestMobileLandscape);
  document.getElementById("resumeButton").addEventListener("click", togglePause);
  document.getElementById("restartButton").addEventListener("click", restartMatch);
  document.getElementById("rematchButton").addEventListener("click", () => game.mode === "online" ? queueOnlineMatch() : startMatch());
  document.getElementById("menuButton").addEventListener("click", () => {
    leaveOnlineMatch();
    game.phase = "menu";
    game.players = [];
    ui.pause.hidden = true;
    ui.result.hidden = true;
    ui.menu.hidden = false;
    ui.hud.hidden = true;
    ui.controls.hidden = true;
    updateSelectionUI();
    showMenuPage("selectionScreen");
    setTouchControls();
  });
  document.getElementById("resultMenuButton").addEventListener("click", () => {
    leaveOnlineMatch();
    game.phase = "menu";
    game.players = [];
    ui.result.hidden = true;
    ui.menu.hidden = false;
    ui.hud.hidden = true;
    ui.controls.hidden = true;
    updateSelectionUI();
    showMenuPage("selectionScreen");
    setTouchControls();
  });

  document.getElementById("soundButton").addEventListener("click", () => {
    setSoundEnabled(!game.soundOn);
  });

  document.getElementById("fullscreenButton").addEventListener("click", async () => {
    const isTouch = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || (navigator.maxTouchPoints || 0) > 0;
    if (isTouch && !document.fullscreenElement) {
      await requestMobileLandscape();
      return;
    }
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) {
      // Fullscreen is not available in every embedded browser.
    }
  });

  document.querySelectorAll(".touch-key,.touch-action").forEach(button => {
    const player = Number(button.dataset.player || 0);
    const action = button.dataset.action;
    const id = player + ":" + action;
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      touchHeld.add(id);
      button.classList.add("pressed");
      try { button.setPointerCapture(event.pointerId); } catch (_) {}
    });
    const release = event => {
      event.preventDefault();
      touchHeld.delete(id);
      button.classList.remove("pressed");
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", event => event.preventDefault());
  });

  window.addEventListener("resize", setTouchControls);
  window.addEventListener("orientationchange", setTouchControls);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (game.phase === "fight" || game.phase === "intro")) togglePause();
  });

  setMode("cpu");
  setStage("forest");
  updateSelectionUI();
  syncAudioUI();
  showMenuPage("titleScreen");
  ui.hud.hidden = true;
  ui.menu.hidden = false;
  setTouchControls();
  requestAnimationFrame(frame);
})();
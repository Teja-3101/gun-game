/* NEON VANGUARD — 2D Top-Down Arcade Arena Shooter */
(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const el = {
    hud: document.getElementById("hud"),
    hpText: document.getElementById("hpText"),
    hpFill: document.getElementById("hpFill"),
    hpGhost: document.getElementById("hpGhost"),
    dashFill: document.getElementById("dashFill"),
    empFill: document.getElementById("empFill"),
    waveText: document.getElementById("waveText"),
    enemiesLeftText: document.getElementById("enemiesLeftText"),
    bossBarWrap: document.getElementById("bossBarWrap"),
    bossName: document.getElementById("bossName"),
    bossHpPct: document.getElementById("bossHpPct"),
    bossHpFill: document.getElementById("bossHpFill"),
    overdriveBadge: document.getElementById("overdriveBadge"),
    overdriveFill: document.getElementById("overdriveFill"),
    scoreText: document.getElementById("scoreText"),
    comboText: document.getElementById("comboText"),
    comboFill: document.getElementById("comboFill"),
    weaponStrip: document.getElementById("weaponStrip"),
    ammoCurrent: document.getElementById("ammoCurrent"),
    ammoMax: document.getElementById("ammoMax"),
    reloadStatus: document.getElementById("reloadStatus"),
    banner: document.getElementById("banner"),
    bannerSub: document.getElementById("bannerSub"),
    bannerTitle: document.getElementById("bannerTitle"),
    startScreen: document.getElementById("startScreen"),
    upgradeScreen: document.getElementById("upgradeScreen"),
    upgradeCards: document.getElementById("upgradeCards"),
    pauseScreen: document.getElementById("pauseScreen"),
    gameOverScreen: document.getElementById("gameOverScreen"),
    bestScoreText: document.getElementById("bestScoreText"),
    bestWaveText: document.getElementById("bestWaveText"),
    finalScore: document.getElementById("finalScore"),
    finalWave: document.getElementById("finalWave"),
    finalKills: document.getElementById("finalKills"),
    finalCombo: document.getElementById("finalCombo"),
    newRecordBadge: document.getElementById("newRecordBadge"),
    playBtn: document.getElementById("playBtn"),
    resumeBtn: document.getElementById("resumeBtn"),
    restartPauseBtn: document.getElementById("restartPauseBtn"),
    quitBtn: document.getElementById("quitBtn"),
    retryBtn: document.getElementById("retryBtn"),
    menuBtn: document.getElementById("menuBtn"),
    muteBtn: document.getElementById("muteBtn"),
    pauseBtn: document.getElementById("pauseBtn"),
    touchToggleBtn: document.getElementById("touchToggleBtn"),
    touchControls: document.getElementById("touchControls"),
    moveJoyZone: document.getElementById("moveJoyZone"),
    moveJoyBase: document.getElementById("moveJoyBase"),
    moveJoyKnob: document.getElementById("moveJoyKnob"),
    aimJoyZone: document.getElementById("aimJoyZone"),
    aimJoyBase: document.getElementById("aimJoyBase"),
    aimJoyKnob: document.getElementById("aimJoyKnob"),
    touchDashBtn: document.getElementById("touchDashBtn"),
    touchEmpBtn: document.getElementById("touchEmpBtn"),
    touchEmpPct: document.getElementById("touchEmpPct"),
    touchReloadBtn: document.getElementById("touchReloadBtn")
  };

  // World constants
  const WORLD_W = 1600;
  const WORLD_H = 1000;
  const GRID_SIZE = 64;
  const STORAGE_KEY = "neon_vanguard_save_v1";

  // Cover pillars inside the arena (symmetric tactical layout)
  const PILLARS = [
    { x: 350, y: 240, w: 120, h: 48 },
    { x: WORLD_W - 470, y: 240, w: 120, h: 48 },
    { x: 350, y: WORLD_H - 288, w: 120, h: 48 },
    { x: WORLD_W - 470, y: WORLD_H - 288, w: 120, h: 48 },
    { x: 766, y: 466, w: 68, h: 68 } // Central pylon
  ];

  // Weapon definitions
  const WEAPON_DEFS = [
    {
      id: "pulse",
      key: "1",
      name: "PULSE",
      tag: "AUTO",
      color: "#00f0ff",
      damage: 20,
      fireRate: 0.115,
      magSize: 28,
      reloadTime: 1.05,
      speed: 1020,
      spread: 0.045,
      pellets: 1,
      knockback: 115,
      recoil: 3.5,
      radius: 4.5,
      type: "bullet",
      unlockedAtWave: 1
    },
    {
      id: "scatter",
      key: "2",
      name: "SCATTER",
      tag: "SPREAD",
      color: "#ffbe0b",
      damage: 15,
      fireRate: 0.46,
      magSize: 8,
      reloadTime: 1.35,
      speed: 860,
      spread: 0.28,
      pellets: 6,
      knockback: 260,
      recoil: 8.5,
      radius: 4,
      type: "bullet",
      unlockedAtWave: 1
    },
    {
      id: "rail",
      key: "3",
      name: "RAIL LANCE",
      tag: "PIERCE",
      color: "#b04bff",
      damage: 88,
      fireRate: 0.62,
      magSize: 5,
      reloadTime: 1.5,
      range: 1250,
      recoil: 11,
      knockback: 240,
      type: "rail",
      unlockedAtWave: 1
    },
    {
      id: "nova",
      key: "4",
      name: "NOVA",
      tag: "BLAST",
      color: "#ff2e88",
      damage: 78,
      fireRate: 0.56,
      magSize: 6,
      reloadTime: 1.45,
      speed: 620,
      spread: 0.03,
      pellets: 1,
      knockback: 320,
      recoil: 9,
      radius: 9,
      blastRadius: 128,
      type: "nova",
      unlockedAtWave: 3
    }
  ];

  // Upgrade pool between waves
  const UPGRADE_POOL = [
    {
      id: "firerate",
      badge: "OFFENSE",
      title: "Overclocked Barrel",
      desc: "+22% fire rate across all weapons.",
      accent: "#00f0ff",
      apply: (p) => { p.mods.fireRate *= 0.82; }
    },
    {
      id: "damage",
      badge: "OFFENSE",
      title: "Hollow Plasma",
      desc: "+24% weapon damage and heavier knockback.",
      accent: "#ff2e88",
      apply: (p) => { p.mods.damage *= 1.24; }
    },
    {
      id: "mag",
      badge: "HANDLING",
      title: "Expanded Capacitor",
      desc: "+35% magazine size and 20% faster reload.",
      accent: "#ffbe0b",
      apply: (p) => {
        p.mods.magMult *= 1.35;
        p.mods.reloadMult *= 0.8;
        p.weapons.forEach((w) => {
          w.maxAmmo = Math.round(w.base.magSize * p.mods.magMult);
          w.ammo = w.maxAmmo;
        });
      }
    },
    {
      id: "mobility",
      badge: "MOBILITY",
      title: "Phase Thrusters",
      desc: "+14% move speed and -25% Phase Dash cooldown.",
      accent: "#72ffff",
      apply: (p) => {
        p.mods.moveSpeed *= 1.14;
        p.mods.dashCooldown *= 0.75;
      }
    },
    {
      id: "multishot",
      badge: "OFFENSE",
      title: "Twin Emitter",
      desc: "Fires an extra bonus projectile on Pulse, Scatter & Nova.",
      accent: "#b04bff",
      apply: (p) => { p.mods.extraPellets += 1; }
    },
    {
      id: "explosive",
      badge: "CHAOS",
      title: "Volatile Shrapnel",
      desc: "Defeated enemies detonate, damaging nearby hostiles.",
      accent: "#ff6d00",
      apply: (p) => { p.mods.deathBlast += 1; }
    },
    {
      id: "hull",
      badge: "SURVIVAL",
      title: "Nano-Weave Hull",
      desc: "+30 Max Integrity and repair 50 Integrity immediately.",
      accent: "#39ff14",
      apply: (p) => {
        p.maxHp += 30;
        p.hp = Math.min(p.maxHp, p.hp + 50);
      }
    },
    {
      id: "magnet",
      badge: "UTILITY",
      title: "EMP Attractor",
      desc: "+55% pickup radius and +35% faster EMP recharge.",
      accent: "#ff2e88",
      apply: (p) => {
        p.mods.magnet *= 1.55;
        p.mods.empGain *= 1.35;
      }
    },
    {
      id: "siphon",
      badge: "SURVIVAL",
      title: "Arc Siphon",
      desc: "Restore 3 Integrity on every 5th enemy eliminated.",
      accent: "#39ff14",
      apply: (p) => { p.mods.siphon += 3; }
    }
  ];

  // State
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let worldScale = 1;

  // Detect touch devices automatically; users can also toggle manually via PAD button
  let touchMode = Boolean(
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    navigator.maxTouchPoints > 0
  );

  // Dual virtual joystick state (tracked via pointerId for reliable multi-touch)
  const moveJoy = { pointerId: null, active: false, dx: 0, dy: 0 };
  const aimJoy = { pointerId: null, active: false, dx: 0, dy: 0, mag: 0, angle: -Math.PI / 2, firing: false };

  let mode = "menu"; // "menu" | "playing" | "upgrade" | "paused" | "gameover"
  let time = 0;
  let lastFrame = 0;
  let hitstop = 0;
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;
  let gridPulse = 0;
  let gridPulseX = WORLD_W / 2;
  let gridPulseY = WORLD_H / 2;
  let damageFlash = 0;
  let empFlash = 0;

  let camera = { x: WORLD_W / 2, y: WORLD_H / 2 };
  let bannerTimer = 0;

  // Input state
  const keys = new Set();
  const mouse = {
    sx: viewW / 2,
    sy: viewH / 2,
    wx: WORLD_W / 2,
    wy: WORLD_H / 2,
    down: false,
    reticleSpread: 0,
    hitMarker: 0,
    killMarker: false
  };

  // Persistent save
  let save = { bestScore: 0, bestWave: 1 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      save.bestScore = Number(parsed.bestScore) || 0;
      save.bestWave = Number(parsed.bestWave) || 1;
    }
  } catch {}

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {}
  }

  // Entities
  let player = null;
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let particles = [];
  let beams = [];
  let shockwaves = [];
  let decals = [];
  let pickups = [];
  let floatTexts = [];
  let afterimages = [];
  let attractDrones = [];
  let ambientMotes = [];

  // Run stats & wave control
  let score = 0;
  let kills = 0;
  let wave = 1;
  let combo = 1;
  let maxCombo = 1;
  let comboTimer = 0;
  let waveQueue = [];
  let spawnCooldown = 0;
  let waveClearDelay = 0;
  let wavePendingUpgrade = false;
  let siphonCounter = 0;
  let hpGhostValue = 100;

  // Utility helpers
  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const rand = (min, max) => min + Math.random() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));

  function padScore(n) {
    return String(Math.floor(n)).padStart(6, "0");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateTouchUI() {
    document.body.classList.toggle("touch-mode", touchMode);
    if (el.touchControls) {
      el.touchControls.classList.toggle("hidden", !touchMode);
    }
    if (el.touchToggleBtn) {
      el.touchToggleBtn.textContent = touchMode ? "PAD ON" : "PAD OFF";
    }
  }

  function resetJoysticks() {
    moveJoy.pointerId = null;
    moveJoy.active = false;
    moveJoy.dx = 0;
    moveJoy.dy = 0;
    if (el.moveJoyKnob) el.moveJoyKnob.style.transform = "translate3d(0px, 0px, 0px)";
    if (el.moveJoyBase) el.moveJoyBase.classList.remove("active");

    aimJoy.pointerId = null;
    aimJoy.active = false;
    aimJoy.dx = 0;
    aimJoy.dy = 0;
    aimJoy.mag = 0;
    aimJoy.firing = false;
    if (el.aimJoyKnob) el.aimJoyKnob.style.transform = "translate3d(0px, 0px, 0px)";
    if (el.aimJoyBase) el.aimJoyBase.classList.remove("active");
  }

  function findNearestEnemy(maxRange = 900) {
    if (!player || enemies.length === 0) return null;
    let best = null;
    let bestD = maxRange;
    for (const e of enemies) {
      const d = dist(player.x, player.y, e.x, e.y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Zoom out gently on phone/tablet screens for clear arena visibility
    const scaleX = viewW / 920;
    const scaleY = viewH / 580;
    worldScale = viewW < 920 || viewH < 580 ? clamp(Math.min(scaleX, scaleY), 0.56, 1) : 1;
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - viewW / 2) / worldScale + camera.x,
      y: (sy - viewH / 2) / worldScale + camera.y
    };
  }

  function initAmbient() {
    ambientMotes = [];
    for (let i = 0; i < 42; i++) {
      ambientMotes.push({
        x: rand(0, WORLD_W),
        y: rand(0, WORLD_H),
        vx: rand(-18, 18),
        vy: rand(-18, 18),
        r: rand(1.2, 3),
        color: Math.random() < 0.6 ? "#00f0ff" : Math.random() < 0.5 ? "#ff2e88" : "#b04bff",
        alpha: rand(0.18, 0.45)
      });
    }
    attractDrones = [];
    for (let i = 0; i < 12; i++) {
      attractDrones.push({
        x: rand(100, WORLD_W - 100),
        y: rand(100, WORLD_H - 100),
        angle: rand(0, Math.PI * 2),
        speed: rand(70, 130),
        turnSpeed: rand(-1.2, 1.2),
        color: i % 3 === 0 ? "#00f0ff" : i % 3 === 1 ? "#ff2e88" : "#ffbe0b",
        size: rand(10, 18)
      });
    }
  }

  function createPlayer() {
    const weapons = WEAPON_DEFS.map((def) => ({
      base: def,
      ammo: def.magSize,
      maxAmmo: def.magSize,
      unlocked: def.unlockedAtWave <= 1
    }));
    return {
      x: WORLD_W / 2,
      y: WORLD_H / 2 + 130,
      vx: 0,
      vy: 0,
      radius: 17,
      angle: -Math.PI / 2,
      hp: 100,
      maxHp: 100,
      invuln: 0,
      fireTimer: 0,
      reloadTimer: 0,
      reloadDuration: 0,
      weaponIdx: 0,
      weapons,
      dashTimer: 0,
      dashCooldownTimer: 0,
      dashDirX: 0,
      dashDirY: -1,
      empCharge: 40, // starts partially charged so players can use it early!
      overdriveTimer: 0,
      muzzleFlash: 0,
      mods: {
        fireRate: 1,
        damage: 1,
        magMult: 1,
        reloadMult: 1,
        moveSpeed: 1,
        dashCooldown: 1,
        extraPellets: 0,
        deathBlast: 0,
        magnet: 1,
        empGain: 1,
        siphon: 0
      }
    };
  }

  function showBanner(sub, title, duration = 2.0) {
    el.bannerSub.textContent = sub;
    el.bannerTitle.textContent = title;
    el.banner.classList.remove("hidden");
    // re-trigger animation
    el.banner.style.animation = "none";
    void el.banner.offsetWidth;
    el.banner.style.animation = "";
    bannerTimer = duration;
  }

  function buildWeaponStrip() {
    if (!player) return;
    el.weaponStrip.innerHTML = "";
    player.weapons.forEach((w, idx) => {
      const slot = document.createElement("div");
      slot.className = "weapon-slot" +
        (idx === player.weaponIdx ? " active" : "") +
        (!w.unlocked ? " locked" : "");
      slot.style.setProperty("--w-color", w.base.color);
      slot.innerHTML = `
        <div class="w-top">
          <span>[${w.base.key}]</span>
          <span>${w.unlocked ? w.base.tag : "W" + w.base.unlockedAtWave}</span>
        </div>
        <div class="w-name">${w.base.name}</div>
        <div class="w-tag">${w.unlocked ? w.ammo + "/" + w.maxAmmo : "LOCKED"}</div>
      `;
      slot.addEventListener("pointerdown", (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        if (mode === "playing" && w.unlocked) switchWeapon(idx);
      });
      el.weaponStrip.appendChild(slot);
    });
  }

  function updateHUD() {
    if (!player) return;
    const hpPct = clamp((player.hp / player.maxHp) * 100, 0, 100);
    el.hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    el.hpFill.style.width = `${hpPct}%`;
    el.hpFill.classList.toggle("low", hpPct <= 30);
    el.hpGhost.style.width = `${clamp(hpGhostValue, 0, 100)}%`;

    const dashReady = player.dashCooldownTimer <= 0
      ? 100
      : clamp((1 - player.dashCooldownTimer / (1.55 * player.mods.dashCooldown)) * 100, 0, 100);
    el.dashFill.style.width = `${dashReady}%`;

    const empPct = clamp(player.empCharge, 0, 100);
    el.empFill.style.width = `${empPct}%`;
    el.empFill.classList.toggle("ready", empPct >= 100);

    // Sync touch button states
    if (el.touchDashBtn) {
      el.touchDashBtn.classList.toggle("cooldown", player.dashCooldownTimer > 0);
    }
    if (el.touchEmpBtn) {
      el.touchEmpBtn.classList.toggle("ready", empPct >= 100);
    }
    if (el.touchEmpPct) {
      el.touchEmpPct.textContent = empPct >= 100 ? "READY" : `${Math.floor(empPct)}%`;
    }
    if (el.touchReloadBtn) {
      const cw = player.weapons[player.weaponIdx];
      el.touchReloadBtn.classList.toggle("highlight", cw.ammo <= Math.ceil(cw.maxAmmo * 0.25) || player.reloadTimer > 0);
    }

    el.waveText.textContent = pad2(wave);
    el.enemiesLeftText.textContent = String(enemies.length + waveQueue.length);

    const boss = enemies.find((e) => e.kind === "boss");
    if (boss) {
      el.bossBarWrap.classList.remove("hidden");
      el.bossName.textContent = boss.name || "AEGIS CORE";
      const pct = clamp(Math.ceil((boss.hp / boss.maxHp) * 100), 0, 100);
      el.bossHpPct.textContent = `${pct}%`;
      el.bossHpFill.style.width = `${pct}%`;
    } else {
      el.bossBarWrap.classList.add("hidden");
    }

    if (player.overdriveTimer > 0) {
      el.overdriveBadge.classList.remove("hidden");
      el.overdriveFill.style.width = `${clamp((player.overdriveTimer / 6) * 100, 0, 100)}%`;
    } else {
      el.overdriveBadge.classList.add("hidden");
    }

    el.scoreText.textContent = padScore(score);
    el.comboText.textContent = `x${combo}`;
    el.comboFill.style.width = `${clamp((comboTimer / 3.8) * 100, 0, 100)}%`;

    const w = player.weapons[player.weaponIdx];
    el.ammoCurrent.textContent = player.overdriveTimer > 0 ? "∞" : String(w.ammo);
    el.ammoMax.textContent = String(w.maxAmmo);
    el.ammoCurrent.style.color = w.base.color;

    if (player.reloadTimer > 0) {
      el.reloadStatus.textContent = "RELOADING";
      el.reloadStatus.classList.add("reloading");
    } else if (player.overdriveTimer > 0) {
      el.reloadStatus.textContent = "OVERDRIVE";
      el.reloadStatus.classList.add("reloading");
    } else if (w.ammo <= Math.ceil(w.maxAmmo * 0.25)) {
      el.reloadStatus.textContent = "[R] RELOAD";
      el.reloadStatus.classList.add("reloading");
    } else {
      el.reloadStatus.textContent = "READY";
      el.reloadStatus.classList.remove("reloading");
    }

    // Update ammo counts in weapon strip lightly
    const slots = el.weaponStrip.children;
    if (slots.length === player.weapons.length) {
      for (let i = 0; i < player.weapons.length; i++) {
        const wp = player.weapons[i];
        const tag = slots[i].querySelector(".w-tag");
        if (tag) tag.textContent = wp.unlocked ? `${wp.ammo}/${wp.maxAmmo}` : "LOCKED";
      }
    }
  }

  function addShake(amount) {
    shakeMag = Math.min(22, Math.max(shakeMag, amount));
  }

  function triggerGridPulse(x, y, strength = 1) {
    gridPulse = Math.max(gridPulse, strength);
    gridPulseX = x;
    gridPulseY = y;
  }

  function spawnParticles(x, y, color, count, speedMin, speedMax, sizeMin = 2, sizeMax = 5, lifeMin = 0.2, lifeMax = 0.55) {
    for (let i = 0; i < count; i++) {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(speedMin, speedMax);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: rand(sizeMin, sizeMax),
        color,
        life: rand(lifeMin, lifeMax),
        maxLife: 0,
        drag: rand(2.2, 4.5),
        glow: Math.random() < 0.6
      });
      particles[particles.length - 1].maxLife = particles[particles.length - 1].life;
    }
  }

  function spawnShockwave(x, y, maxRadius, color, width = 4, life = 0.35) {
    shockwaves.push({ x, y, r: 8, maxRadius, color, width, life, maxLife: life });
  }

  function spawnFloatText(x, y, text, color = "#ffffff", size = 15) {
    floatTexts.push({
      x: x + rand(-10, 10),
      y,
      vy: -56 - rand(0, 18),
      text,
      color,
      size,
      life: 0.72,
      maxLife: 0.72
    });
  }

  function addDecal(x, y, radius, color) {
    decals.push({ x, y, r: radius, color, alpha: 0.38 });
    if (decals.length > 48) decals.shift();
  }

  // Collision helpers
  function resolveCircleRect(entity, rect) {
    const cx = clamp(entity.x, rect.x, rect.x + rect.w);
    const cy = clamp(entity.y, rect.y, rect.y + rect.h);
    const dx = entity.x - cx;
    const dy = entity.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= entity.radius * entity.radius) return false;

    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const overlap = entity.radius - d;
      entity.x += (dx / d) * overlap;
      entity.y += (dy / d) * overlap;
    } else {
      // Inside rect center fallback: push to nearest edge
      const left = entity.x - rect.x;
      const right = rect.x + rect.w - entity.x;
      const top = entity.y - rect.y;
      const bottom = rect.y + rect.h - entity.y;
      const m = Math.min(left, right, top, bottom);
      if (m === left) entity.x = rect.x - entity.radius;
      else if (m === right) entity.x = rect.x + rect.w + entity.radius;
      else if (m === top) entity.y = rect.y - entity.radius;
      else entity.y = rect.y + rect.h + entity.radius;
    }
    return true;
  }

  function pointInRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  // Segment vs Rect intersection returning parametric t in [0, 1] or null
  function segmentRectT(x1, y1, x2, y2, rect) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    let tmin = 0;
    let tmax = 1;

    if (Math.abs(dx) < 1e-8) {
      if (x1 < rect.x || x1 > rect.x + rect.w) return null;
    } else {
      let t1 = (rect.x - x1) / dx;
      let t2 = (rect.x + rect.w - x1) / dx;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    if (Math.abs(dy) < 1e-8) {
      if (y1 < rect.y || y1 > rect.y + rect.h) return null;
    } else {
      let t1 = (rect.y - y1) / dy;
      let t2 = (rect.y + rect.h - y1) / dy;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
    return tmin;
  }

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 0) {
      t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    }
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return Math.hypot(px - cx, py - cy);
  }

  // Wave & Enemy Spawning
  function buildWaveQueue(w) {
    const queue = [];
    const isBoss = w % 4 === 0;
    const droneCount = 6 + Math.floor(w * 2.4);
    const strikerCount = w >= 2 ? 1 + Math.floor(w * 0.85) : 0;
    const splitterCount = w >= 3 ? Math.floor((w - 1) * 0.7) : 0;
    const bruteCount = w >= 2 ? Math.floor(w * 0.55) : 0;

    for (let i = 0; i < droneCount; i++) queue.push("drone");
    for (let i = 0; i < strikerCount; i++) queue.push("striker");
    for (let i = 0; i < splitterCount; i++) queue.push("splitter");
    for (let i = 0; i < bruteCount; i++) queue.push("brute");

    // Shuffle wave order
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }

    if (isBoss) {
      queue.unshift("boss");
    }
    return queue;
  }

  function pickSpawnPoint() {
    for (let tries = 0; tries < 20; tries++) {
      const edge = randInt(0, 3);
      let x = 0, y = 0;
      const pad = 54;
      if (edge === 0) { x = rand(pad, WORLD_W - pad); y = pad; }
      else if (edge === 1) { x = WORLD_W - pad; y = rand(pad, WORLD_H - pad); }
      else if (edge === 2) { x = rand(pad, WORLD_W - pad); y = WORLD_H - pad; }
      else { x = pad; y = rand(pad, WORLD_H - pad); }
      if (!player || dist(x, y, player.x, player.y) > 290) {
        return { x, y };
      }
    }
    return { x: WORLD_W / 2, y: 70 };
  }

  function spawnEnemy(kind, x = null, y = null) {
    const pos = x !== null && y !== null ? { x, y } : pickSpawnPoint();
    const scale = 1 + (wave - 1) * 0.14;

    let e = {
      kind,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      angle: 0,
      hitFlash: 0,
      shootTimer: rand(1.1, 2.2),
      telegraph: 0,
      stunTimer: 0,
      spin: rand(0, Math.PI * 2)
    };

    if (kind === "drone") {
      Object.assign(e, {
        hp: Math.round(32 * scale),
        maxHp: Math.round(32 * scale),
        radius: 14,
        speed: rand(168, 212) + Math.min(80, wave * 5),
        damage: 14,
        score: 100,
        color: "#ff2e88"
      });
    } else if (kind === "mini") {
      Object.assign(e, {
        hp: Math.round(22 * scale),
        maxHp: Math.round(22 * scale),
        radius: 10,
        speed: rand(225, 265),
        damage: 10,
        score: 65,
        color: "#7aff3f"
      });
    } else if (kind === "striker") {
      Object.assign(e, {
        hp: Math.round(52 * scale),
        maxHp: Math.round(52 * scale),
        radius: 16,
        speed: 122 + Math.min(50, wave * 4),
        damage: 12,
        score: 180,
        color: "#ff9e00",
        strafeDir: Math.random() < 0.5 ? 1 : -1
      });
    } else if (kind === "brute") {
      Object.assign(e, {
        hp: Math.round(165 * scale),
        maxHp: Math.round(165 * scale),
        radius: 26,
        speed: 88 + Math.min(35, wave * 3),
        damage: 24,
        score: 320,
        color: "#b04bff"
      });
    } else if (kind === "splitter") {
      Object.assign(e, {
        hp: Math.round(74 * scale),
        maxHp: Math.round(74 * scale),
        radius: 20,
        speed: 132 + Math.min(40, wave * 3),
        damage: 16,
        score: 210,
        color: "#39ff14"
      });
    } else if (kind === "boss") {
      const bossTier = Math.max(1, Math.floor(wave / 4));
      const bossHp = Math.round(1250 * (1 + (bossTier - 1) * 0.65));
      Object.assign(e, {
        name: bossTier === 1 ? "AEGIS CORE" : `AEGIS MK-${bossTier}`,
        hp: bossHp,
        maxHp: bossHp,
        radius: 48,
        speed: 84,
        damage: 28,
        score: 1500 * bossTier,
        color: "#ff2e88",
        phaseTimer: 2.2,
        pattern: 0
      });
      triggerGridPulse(e.x, e.y, 1.4);
      spawnShockwave(e.x, e.y, 140, "#ff2e88", 6, 0.5);
    }

    enemies.push(e);
    spawnShockwave(e.x, e.y, e.radius * 2.2, e.color, 2.5, 0.28);
  }

  function startWave(w) {
    wave = w;
    if (wave > save.bestWave) {
      save.bestWave = wave;
      persistSave();
    }

    // Check weapon unlocks
    player.weapons.forEach((wp) => {
      if (!wp.unlocked && wave >= wp.base.unlockedAtWave) {
        wp.unlocked = true;
        buildWeaponStrip();
        showBanner("WEAPON UNLOCKED", `${wp.base.name} [${wp.base.key}]`, 2.6);
        SoundEngine.pickup("overdrive");
      }
    });

    waveQueue = buildWaveQueue(wave);
    spawnCooldown = 0.6;
    const isBoss = wave % 4 === 0;
    SoundEngine.waveStart(isBoss);
    if (isBoss) {
      showBanner("WARNING // DREADNOUGHT DETECTED", `WAVE ${pad2(wave)}`, 2.6);
    } else if (!(wave === 3)) {
      showBanner("HOSTILES INBOUND", `WAVE ${pad2(wave)}`, 1.9);
    }
    buildWeaponStrip();
    updateHUD();
  }

  // Gameplay actions
  function switchWeapon(index) {
    if (!player || index < 0 || index >= player.weapons.length) return;
    if (!player.weapons[index].unlocked) return;
    if (index === player.weaponIdx) return;
    player.weaponIdx = index;
    player.reloadTimer = 0;
    player.fireTimer = Math.min(player.fireTimer, 0.08);
    SoundEngine.weaponSwitch();
    buildWeaponStrip();
    updateHUD();
  }

  function startReload() {
    if (!player || player.reloadTimer > 0) return;
    const w = player.weapons[player.weaponIdx];
    if (w.ammo >= w.maxAmmo) return;
    player.reloadDuration = w.base.reloadTime * player.mods.reloadMult;
    player.reloadTimer = player.reloadDuration;
    SoundEngine.reload();
  }

  function triggerDash() {
    if (!player || player.dashCooldownTimer > 0 || player.dashTimer > 0) return;
    let dx = 0, dy = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
    if (dx === 0 && dy === 0 && moveJoy.active && Math.hypot(moveJoy.dx, moveJoy.dy) > 0.12) {
      dx = moveJoy.dx;
      dy = moveJoy.dy;
    }
    if (dx === 0 && dy === 0) {
      dx = Math.cos(player.angle);
      dy = Math.sin(player.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }
    player.dashDirX = dx;
    player.dashDirY = dy;
    player.dashTimer = 0.16;
    player.invuln = Math.max(player.invuln, 0.24);
    player.dashCooldownTimer = 1.55 * player.mods.dashCooldown;
    spawnParticles(player.x, player.y, "#00f0ff", 14, 60, 210, 2, 4.5, 0.15, 0.34);
    SoundEngine.dash();
  }

  function triggerEMP() {
    if (!player || player.empCharge < 100) return;
    player.empCharge = 0;
    empFlash = 0.65;
    addShake(16);
    triggerGridPulse(player.x, player.y, 1.8);
    spawnShockwave(player.x, player.y, 560, "#00f0ff", 10, 0.55);
    spawnShockwave(player.x, player.y, 440, "#ff2e88", 6, 0.45);
    SoundEngine.emp();

    // Clear enemy bullets in massive radius
    const empRadius = 560;
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      if (dist(player.x, player.y, b.x, b.y) <= empRadius) {
        spawnParticles(b.x, b.y, "#00f0ff", 3, 20, 80, 1.5, 3, 0.12, 0.25);
        enemyBullets.splice(i, 1);
      }
    }

    // Damage & stun enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const d = dist(player.x, player.y, e.x, e.y);
      if (d <= empRadius) {
        e.stunTimer = Math.max(e.stunTimer, e.kind === "boss" ? 0.7 : 1.7);
        const dmg = e.kind === "boss" ? 180 : 120 * player.mods.damage;
        const ang = Math.atan2(e.y - player.y, e.x - player.x);
        e.vx += Math.cos(ang) * 320;
        e.vy += Math.sin(ang) * 320;
        damageEnemy(e, dmg, "#00f0ff");
      }
    }
    spawnFloatText(player.x, player.y - 34, "EMP DISCHARGE!", "#00f0ff", 19);
  }

  function fireWeapon() {
    const w = player.weapons[player.weaponIdx];
    const def = w.base;
    const isOverdrive = player.overdriveTimer > 0;

    if (player.reloadTimer > 0) return;
    if (!isOverdrive && w.ammo <= 0) {
      SoundEngine.emptyClick();
      startReload();
      return;
    }

    if (!isOverdrive) {
      w.ammo -= 1;
    }

    const rateMult = isOverdrive ? 0.58 : 1;
    player.fireTimer = def.fireRate * player.mods.fireRate * rateMult;
    player.muzzleFlash = 0.08;
    mouse.reticleSpread = Math.min(16, mouse.reticleSpread + def.recoil);

    const muzzleDist = player.radius + 12;
    const mx = player.x + Math.cos(player.angle) * muzzleDist;
    const my = player.y + Math.sin(player.angle) * muzzleDist;

    if (def.type === "rail") {
      SoundEngine.shootRail();
      addShake(6.5);
      const endX = mx + Math.cos(player.angle) * def.range;
      const endY = my + Math.sin(player.angle) * def.range;
      let bestT = 1;
      for (const p of PILLARS) {
        const t = segmentRectT(mx, my, endX, endY, p);
        if (t !== null && t < bestT) bestT = t;
      }
      // Also clip at arena walls
      if (endX < 0 && endX !== mx) bestT = Math.min(bestT, (0 - mx) / (endX - mx));
      if (endX > WORLD_W && endX !== mx) bestT = Math.min(bestT, (WORLD_W - mx) / (endX - mx));
      if (endY < 0 && endY !== my) bestT = Math.min(bestT, (0 - my) / (endY - my));
      if (endY > WORLD_H && endY !== my) bestT = Math.min(bestT, (WORLD_H - my) / (endY - my));
      bestT = clamp(bestT, 0, 1);

      const fx = mx + (endX - mx) * bestT;
      const fy = my + (endY - my) * bestT;
      beams.push({ x1: mx, y1: my, x2: fx, y2: fy, color: def.color, life: 0.24, maxLife: 0.24, width: 10 });
      spawnParticles(fx, fy, def.color, 14, 80, 260, 2, 4.5, 0.15, 0.35);

      const dmg = def.damage * player.mods.damage * (isOverdrive ? 1.25 : 1);
      // Pierce every enemy near the segment
      let hitAny = false;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const d = distPointToSegment(e.x, e.y, mx, my, fx, fy);
        if (d <= e.radius + 9) {
          e.vx += Math.cos(player.angle) * def.knockback;
          e.vy += Math.sin(player.angle) * def.knockback;
          damageEnemy(e, dmg, def.color);
          hitAny = true;
        }
      }
      if (hitAny) {
        SoundEngine.hit();
        hitstop = Math.max(hitstop, 0.025);
      }
      triggerGridPulse(mx, my, 0.5);
    } else {
      const count = def.pellets + player.mods.extraPellets;
      const baseSpread = def.spread;
      const dmg = def.damage * player.mods.damage * (isOverdrive ? 1.18 : 1);

      if (def.id === "pulse") { SoundEngine.shootPulse(); addShake(1.8); }
      else if (def.id === "scatter") { SoundEngine.shootScatter(); addShake(6.2); }
      else if (def.id === "nova") { SoundEngine.shootNova(); addShake(5.4); }

      for (let i = 0; i < count; i++) {
        let angOffset = rand(-baseSpread, baseSpread);
        if (count > 1 && def.id !== "scatter") {
          angOffset = (i - (count - 1) / 2) * 0.075 + rand(-0.02, 0.02);
        }
        const a = player.angle + angOffset;
        bullets.push({
          x: mx,
          y: my,
          px: mx,
          py: my,
          vx: Math.cos(a) * def.speed,
          vy: Math.sin(a) * def.speed,
          radius: def.radius,
          damage: dmg,
          color: def.color,
          knockback: def.knockback,
          life: def.type === "nova" ? 1.25 : 1.1,
          type: def.type,
          blastRadius: def.blastRadius || 0
        });
      }
      spawnParticles(mx, my, def.color, def.id === "scatter" ? 8 : 3, 60, 180, 1.5, 3.5, 0.08, 0.16);
    }

    // Auto reload when empty
    if (!isOverdrive && w.ammo <= 0) {
      startReload();
    }
  }

  function explodeNova(x, y, radius, damage, color = "#ff2e88") {
    spawnShockwave(x, y, radius, color, 6, 0.34);
    spawnParticles(x, y, color, 22, 90, 320, 2.5, 6, 0.2, 0.5);
    spawnParticles(x, y, "#ffbe0b", 10, 60, 220, 2, 4, 0.15, 0.35);
    addDecal(x, y, radius * 0.35, color);
    addShake(8.5);
    triggerGridPulse(x, y, 0.9);
    SoundEngine.explode(1.3);

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const d = dist(x, y, e.x, e.y);
      if (d <= radius + e.radius) {
        const falloff = lerp(1, 0.45, clamp(d / radius, 0, 1));
        const ang = Math.atan2(e.y - y, e.x - x);
        e.vx += Math.cos(ang) * 280 * falloff;
        e.vy += Math.sin(ang) * 280 * falloff;
        damageEnemy(e, damage * falloff, color);
      }
    }
  }

  function damageEnemy(e, amount, color = "#ffffff") {
    if (!enemies.includes(e)) return;
    e.hp -= amount;
    e.hitFlash = 0.09;
    mouse.hitMarker = 0.12;
    mouse.killMarker = e.hp <= 0;

    if (amount >= 45 || Math.random() < 0.45) {
      spawnFloatText(e.x, e.y - e.radius - 4, String(Math.round(amount)), e.hp <= 0 ? "#ffbe0b" : "#eaf6ff", e.hp <= 0 ? 16 : 13);
    }

    if (e.hp <= 0) {
      killEnemy(e);
    }
  }

  function killEnemy(e) {
    const idx = enemies.indexOf(e);
    if (idx === -1) return;
    enemies.splice(idx, 1);

    kills += 1;
    comboTimer = 3.8;
    combo = Math.min(25, combo + (e.kind === "boss" ? 5 : 1));
    if (combo > maxCombo) maxCombo = combo;

    const gained = e.score * combo;
    score += gained;
    if (score > save.bestScore) {
      save.bestScore = score;
      persistSave();
    }

    player.empCharge = Math.min(100, player.empCharge + (e.kind === "boss" ? 50 : 6.5) * player.mods.empGain);

    // Vampiric siphon upgrade
    if (player.mods.siphon > 0) {
      siphonCounter += 1;
      if (siphonCounter >= 5) {
        siphonCounter = 0;
        player.hp = Math.min(player.maxHp, player.hp + player.mods.siphon);
        spawnFloatText(player.x, player.y - 26, `+${player.mods.siphon}`, "#39ff14", 13);
      }
    }

    const sizeMult = e.kind === "boss" ? 2.6 : e.kind === "brute" ? 1.6 : 1;
    SoundEngine.explode(sizeMult);
    spawnParticles(e.x, e.y, e.color, Math.round(14 * sizeMult), 80, 290 * sizeMult * 0.75, 2, 5.5, 0.22, 0.58);
    spawnParticles(e.x, e.y, "#ffffff", Math.round(6 * sizeMult), 60, 200, 1.5, 3.5, 0.12, 0.28);
    spawnShockwave(e.x, e.y, e.radius * 3.1, e.color, e.kind === "boss" ? 8 : 3.5, e.kind === "boss" ? 0.65 : 0.3);
    addDecal(e.x, e.y, e.radius * 1.15, e.color);
    addShake(e.kind === "boss" ? 18 : e.kind === "brute" ? 8 : 4);
    triggerGridPulse(e.x, e.y, e.kind === "boss" ? 1.8 : 0.6);

    if (e.kind === "boss") {
      hitstop = 0.12;
      spawnFloatText(e.x, e.y, `BOSS DESTROYED +${gained}`, "#ffbe0b", 22);
      for (let k = 0; k < 14; k++) {
        pickups.push({ kind: "shard", x: e.x + rand(-40, 40), y: e.y + rand(-40, 40), vx: rand(-160, 160), vy: rand(-160, 160), life: 16 });
      }
      pickups.push({ kind: "heal", x: e.x - 24, y: e.y, vx: -80, vy: -40, life: 20 });
      pickups.push({ kind: "overdrive", x: e.x + 24, y: e.y, vx: 80, vy: -40, life: 20 });
    } else {
      if (e.kind === "brute") hitstop = 0.035;
      // Splitter spawns 2 fast mini drones
      if (e.kind === "splitter") {
        for (let k = 0; k < 2; k++) {
          const ang = rand(0, Math.PI * 2);
          spawnEnemy("mini", e.x + Math.cos(ang) * 18, e.y + Math.sin(ang) * 18);
        }
      }
      // Volatile shrapnel upgrade
      if (player.mods.deathBlast > 0) {
        const blastR = 76 + player.mods.deathBlast * 22;
        const blastD = 26 * player.mods.deathBlast;
        spawnShockwave(e.x, e.y, blastR, "#ff6d00", 3, 0.24);
        for (let j = enemies.length - 1; j >= 0; j--) {
          const other = enemies[j];
          if (dist(e.x, e.y, other.x, other.y) <= blastR + other.radius) {
            damageEnemy(other, blastD, "#ff6d00");
          }
        }
      }

      // Drops
      const shardCount = e.kind === "brute" ? 4 : 1;
      for (let s = 0; s < shardCount; s++) {
        pickups.push({
          kind: "shard",
          x: e.x,
          y: e.y,
          vx: rand(-95, 95),
          vy: rand(-95, 95),
          life: 14
        });
      }
      const roll = Math.random();
      if (roll < (player.hp < player.maxHp * 0.55 ? 0.14 : 0.06)) {
        pickups.push({ kind: "heal", x: e.x, y: e.y, vx: rand(-60, 60), vy: rand(-60, 60), life: 16 });
      } else if (roll > 0.94) {
        pickups.push({ kind: "overdrive", x: e.x, y: e.y, vx: rand(-60, 60), vy: rand(-60, 60), life: 14 });
      }
    }
  }

  function hurtPlayer(damage, srcX, srcY) {
    if (!player || player.invuln > 0 || mode !== "playing") return;
    player.hp = Math.max(0, player.hp - damage);
    player.invuln = 0.72;
    damageFlash = 0.45;
    addShake(11);
    SoundEngine.playerHurt();

    const ang = Math.atan2(player.y - srcY, player.x - srcX);
    player.vx += Math.cos(ang) * 280;
    player.vy += Math.sin(ang) * 280;
    spawnParticles(player.x, player.y, "#ff3b5c", 14, 70, 230, 2, 4.5, 0.18, 0.4);
    spawnFloatText(player.x, player.y - 28, `-${damage}`, "#ff3b5c", 18);

    if (player.hp <= 0) {
      triggerGameOver();
    }
  }

  function setMode(next) {
    mode = next;
    document.body.classList.toggle("playing", next === "playing");
    if (next !== "playing") {
      resetJoysticks();
      mouse.down = false;
    }
  }

  // Upgrade menu
  function openUpgradePicker() {
    setMode("upgrade");
    mouse.down = false;
    SoundEngine.waveClear();
    el.upgradeCards.innerHTML = "";

    const pool = [...UPGRADE_POOL];
    const choices = [];
    for (let i = 0; i < 3 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      choices.push(pool.splice(idx, 1)[0]);
    }

    choices.forEach((u) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "upgrade-card";
      card.style.setProperty("--card-accent", u.accent);
      card.innerHTML = `
        <span class="upg-badge">${u.badge}</span>
        <div class="upg-title">${u.title}</div>
        <div class="upg-desc">${u.desc}</div>
        <div class="upg-pick">CLICK TO INSTALL &rarr;</div>
      `;
      card.addEventListener("click", () => {
        SoundEngine.upgradePick();
        u.apply(player);
        el.upgradeScreen.classList.add("hidden");
        setMode("playing");
        startWave(wave + 1);
      });
      el.upgradeCards.appendChild(card);
    });

    el.upgradeScreen.classList.remove("hidden");
  }

  // Mode transitions
  function startNewGame() {
    SoundEngine.init();
    bullets = [];
    enemyBullets = [];
    enemies = [];
    particles = [];
    beams = [];
    shockwaves = [];
    decals = [];
    pickups = [];
    floatTexts = [];
    afterimages = [];
    score = 0;
    kills = 0;
    wave = 1;
    combo = 1;
    maxCombo = 1;
    comboTimer = 0;
    waveClearDelay = 0;
    wavePendingUpgrade = false;
    siphonCounter = 0;
    damageFlash = 0;
    empFlash = 0;
    hpGhostValue = 100;

    player = createPlayer();
    camera.x = player.x;
    camera.y = player.y;

    el.startScreen.classList.add("hidden");
    el.pauseScreen.classList.add("hidden");
    el.gameOverScreen.classList.add("hidden");
    el.upgradeScreen.classList.add("hidden");
    el.hud.classList.remove("hidden");

    setMode("playing");
    buildWeaponStrip();
    startWave(1);
  }

  function triggerGameOver() {
    setMode("gameover");
    mouse.down = false;
    SoundEngine.gameOver();
    spawnParticles(player.x, player.y, "#00f0ff", 32, 80, 360, 2, 6, 0.3, 0.9);
    spawnShockwave(player.x, player.y, 180, "#ff2e88", 6, 0.55);

    const isRecord = score > 0 && score >= save.bestScore;
    if (score > save.bestScore) save.bestScore = score;
    if (wave > save.bestWave) save.bestWave = wave;
    persistSave();

    el.finalScore.textContent = padScore(score);
    el.finalWave.textContent = pad2(wave);
    el.finalKills.textContent = String(kills);
    el.finalCombo.textContent = `x${maxCombo}`;
    el.newRecordBadge.classList.toggle("hidden", !isRecord);
    el.gameOverScreen.classList.remove("hidden");
    el.bossBarWrap.classList.add("hidden");
    updateHUD();
  }

  function togglePause() {
    if (mode === "playing") {
      setMode("paused");
      mouse.down = false;
      el.pauseScreen.classList.remove("hidden");
    } else if (mode === "paused") {
      setMode("playing");
      el.pauseScreen.classList.add("hidden");
    }
  }

  function returnToMenu() {
    setMode("menu");
    mouse.down = false;
    el.hud.classList.add("hidden");
    el.pauseScreen.classList.add("hidden");
    el.gameOverScreen.classList.add("hidden");
    el.upgradeScreen.classList.add("hidden");
    el.banner.classList.add("hidden");
    el.bestScoreText.textContent = padScore(save.bestScore);
    el.bestWaveText.textContent = pad2(save.bestWave);
    el.startScreen.classList.remove("hidden");
  }

  // Update simulation
  function updateMenu(dt) {
    camera.x = lerp(camera.x, WORLD_W / 2 + Math.sin(time * 0.25) * 90, dt * 1.5);
    camera.y = lerp(camera.y, WORLD_H / 2 + Math.cos(time * 0.2) * 55, dt * 1.5);

    for (const d of attractDrones) {
      d.angle += d.turnSpeed * dt;
      d.x += Math.cos(d.angle) * d.speed * dt;
      d.y += Math.sin(d.angle) * d.speed * dt;
      if (d.x < 60 || d.x > WORLD_W - 60) d.angle = Math.PI - d.angle;
      if (d.y < 60 || d.y > WORLD_H - 60) d.angle = -d.angle;
      d.x = clamp(d.x, 40, WORLD_W - 40);
      d.y = clamp(d.y, 40, WORLD_H - 40);
    }
    updateAmbient(dt);
  }

  function updateAmbient(dt) {
    for (const m of ambientMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < 0) m.x += WORLD_W;
      if (m.x > WORLD_W) m.x -= WORLD_W;
      if (m.y < 0) m.y += WORLD_H;
      if (m.y > WORLD_H) m.y -= WORLD_H;
    }
    gridPulse = Math.max(0, gridPulse - dt * 1.8);
  }

  function updatePlaying(dt) {
    // Hitstop micro-freeze for impact
    if (hitstop > 0) {
      hitstop -= dt;
      return;
    }

    updateAmbient(dt);

    // Ghost HP bar smoothing
    const hpPct = (player.hp / player.maxHp) * 100;
    if (hpGhostValue > hpPct) hpGhostValue = lerp(hpGhostValue, hpPct, dt * 4);
    else hpGhostValue = hpPct;

    // Timers
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) el.banner.classList.add("hidden");
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }
    damageFlash = Math.max(0, damageFlash - dt * 1.8);
    empFlash = Math.max(0, empFlash - dt * 1.6);
    mouse.reticleSpread = Math.max(0, mouse.reticleSpread - dt * 36);
    mouse.hitMarker = Math.max(0, mouse.hitMarker - dt);

    // Shake decay
    if (shakeMag > 0.1) {
      shakeX = rand(-shakeMag, shakeMag);
      shakeY = rand(-shakeMag, shakeMag);
      shakeMag *= Math.pow(0.001, dt);
    } else {
      shakeX = 0; shakeY = 0; shakeMag = 0;
    }

    // Player movement
    player.invuln = Math.max(0, player.invuln - dt);
    player.fireTimer = Math.max(0, player.fireTimer - dt);
    player.dashCooldownTimer = Math.max(0, player.dashCooldownTimer - dt);
    player.muzzleFlash = Math.max(0, player.muzzleFlash - dt);
    player.overdriveTimer = Math.max(0, player.overdriveTimer - dt);

    if (player.reloadTimer > 0) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        const w = player.weapons[player.weaponIdx];
        w.ammo = w.maxAmmo;
        player.reloadTimer = 0;
        spawnFloatText(player.x, player.y - 26, "RELOADED", "#00f0ff", 12);
      }
    }

    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      const dashSpeed = 940 * player.mods.moveSpeed;
      player.vx = player.dashDirX * dashSpeed;
      player.vy = player.dashDirY * dashSpeed;
      afterimages.push({ x: player.x, y: player.y, angle: player.angle, life: 0.2, maxLife: 0.2 });
    } else {
      let ix = 0, iy = 0;
      if (keys.has("KeyW") || keys.has("ArrowUp")) iy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) iy += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;
      let moveScale = 1;
      if (ix !== 0 || iy !== 0) {
        const len = Math.hypot(ix, iy);
        ix /= len; iy /= len;
      } else if (moveJoy.active) {
        const jMag = Math.hypot(moveJoy.dx, moveJoy.dy);
        if (jMag > 0.12) {
          ix = moveJoy.dx / jMag;
          iy = moveJoy.dy / jMag;
          moveScale = clamp((jMag - 0.12) / 0.88, 0.28, 1);
        }
      }
      const maxSpeed = 325 * moveScale * player.mods.moveSpeed * (player.overdriveTimer > 0 ? 1.18 : 1);
      const accel = 16;
      player.vx = lerp(player.vx, ix * maxSpeed, 1 - Math.exp(-accel * dt));
      player.vy = lerp(player.vy, iy * maxSpeed, 1 - Math.exp(-accel * dt));
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // Arena wall & pillar collision
    player.x = clamp(player.x, player.radius + 10, WORLD_W - player.radius - 10);
    player.y = clamp(player.y, player.radius + 10, WORLD_H - player.radius - 10);
    for (const p of PILLARS) resolveCircleRect(player, p);

    // Camera follows player with subtle aim look-ahead (scaled cleanly for mobile viewports)
    const lookX = touchMode ? Math.cos(player.angle) * 42 : clamp((mouse.wx - player.x) * 0.14, -95, 95);
    const lookY = touchMode ? Math.sin(player.angle) * 32 : clamp((mouse.wy - player.y) * 0.14, -65, 65);
    const targetCamX = player.x + lookX;
    const targetCamY = player.y + lookY;
    const halfWorldViewW = (viewW / 2) / worldScale;
    const halfWorldViewH = (viewH / 2) / worldScale;
    const clampedX = halfWorldViewW * 2 >= WORLD_W
      ? WORLD_W / 2
      : clamp(targetCamX, halfWorldViewW - 48, WORLD_W - (halfWorldViewW - 48));
    const clampedY = halfWorldViewH * 2 >= WORLD_H
      ? WORLD_H / 2
      : clamp(targetCamY, halfWorldViewH - 48, WORLD_H - (halfWorldViewH - 48));
    camera.x = lerp(camera.x, clampedX, 1 - Math.exp(-8 * dt));
    camera.y = lerp(camera.y, clampedY, 1 - Math.exp(-8 * dt));

    // Update aim (twin-stick + smart auto-aim fallback in touch mode, mouse aim on desktop)
    const mw = screenToWorld(mouse.sx, mouse.sy);
    mouse.wx = mw.x;
    mouse.wy = mw.y;

    if (aimJoy.active && aimJoy.mag > 0.22) {
      player.angle = aimJoy.angle;
    } else if (touchMode && aimJoy.firing) {
      const target = findNearestEnemy(950);
      if (target) {
        player.angle = Math.atan2(target.y - player.y, target.x - player.x);
      }
    } else if (touchMode && moveJoy.active && Math.hypot(moveJoy.dx, moveJoy.dy) > 0.2) {
      const nearest = findNearestEnemy(680);
      if (nearest) {
        player.angle = Math.atan2(nearest.y - player.y, nearest.x - player.x);
      } else {
        player.angle = Math.atan2(moveJoy.dy, moveJoy.dx);
      }
    } else if (!touchMode) {
      player.angle = Math.atan2(mouse.wy - player.y, mouse.wx - player.x);
    }

    // Shooting
    if ((mouse.down || aimJoy.firing) && player.fireTimer <= 0) {
      fireWeapon();
    }

    // Wave spawning
    if (waveQueue.length > 0) {
      spawnCooldown -= dt;
      const maxSimultaneous = 16 + Math.min(18, wave * 2);
      if (spawnCooldown <= 0 && enemies.length < maxSimultaneous) {
        const nextKind = waveQueue.shift();
        spawnEnemy(nextKind);
        spawnCooldown = nextKind === "boss" ? 1.4 : Math.max(0.28, 0.92 - wave * 0.055);
      }
    } else if (enemies.length === 0 && !wavePendingUpgrade) {
      wavePendingUpgrade = true;
      waveClearDelay = 1.05;
      showBanner("SECTOR SECURED", `WAVE ${pad2(wave)} CLEAR`, 1.4);
    }

    if (wavePendingUpgrade) {
      waveClearDelay -= dt;
      if (waveClearDelay <= 0) {
        wavePendingUpgrade = false;
        openUpgradePicker();
        return;
      }
    }

    // Update player bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.px = b.x;
      b.py = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      let remove = b.life <= 0 || b.x < 0 || b.x > WORLD_W || b.y < 0 || b.y > WORLD_H;
      if (!remove) {
        for (const p of PILLARS) {
          if (pointInRect(b.x, b.y, p)) {
            if (b.type === "nova") {
              explodeNova(b.px, b.py, b.blastRadius, b.damage, b.color);
            } else {
              spawnParticles(b.px, b.py, b.color, 4, 40, 140, 1.5, 3, 0.08, 0.18);
            }
            remove = true;
            break;
          }
        }
      }
      if (!remove) {
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (dist(b.x, b.y, e.x, e.y) <= b.radius + e.radius) {
            if (b.type === "nova") {
              explodeNova(b.x, b.y, b.blastRadius, b.damage, b.color);
            } else {
              const ang = Math.atan2(b.vy, b.vx);
              e.vx += Math.cos(ang) * b.knockback * (e.kind === "boss" ? 0.18 : 1);
              e.vy += Math.sin(ang) * b.knockback * (e.kind === "boss" ? 0.18 : 1);
              damageEnemy(e, b.damage, b.color);
              spawnParticles(b.x, b.y, b.color, 4, 40, 130, 1.5, 3, 0.08, 0.18);
              SoundEngine.hit();
            }
            remove = true;
            break;
          }
        }
      }
      if (remove && b.type === "nova" && b.life <= 0) {
        explodeNova(b.x, b.y, b.blastRadius, b.damage, b.color);
      }
      if (remove) bullets.splice(i, 1);
    }

    // Update enemy bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let remove = b.life <= 0 || b.x < 0 || b.x > WORLD_W || b.y < 0 || b.y > WORLD_H;
      if (!remove) {
        for (const p of PILLARS) {
          if (pointInRect(b.x, b.y, p)) {
            spawnParticles(b.x, b.y, b.color, 4, 30, 110, 1.5, 2.5, 0.08, 0.18);
            remove = true;
            break;
          }
        }
      }
      if (!remove && dist(b.x, b.y, player.x, player.y) <= b.radius + player.radius - 2) {
        hurtPlayer(b.damage, b.x, b.y);
        remove = true;
      }
      if (remove) enemyBullets.splice(i, 1);
    }

    // Update enemies
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.stunTimer = Math.max(0, e.stunTimer - dt);
      e.spin += dt * (e.kind === "boss" ? 1.1 : e.kind === "brute" ? 1.8 : 3.2);

      const dx = player.x - e.x;
      const dy = player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const nx = dx / d;
      const ny = dy / d;
      e.angle = Math.atan2(dy, dx);

      if (e.stunTimer <= 0) {
        if (e.kind === "striker") {
          // Keep mid-range and strafe
          let desiredX = 0, desiredY = 0;
          if (d > 340) { desiredX = nx; desiredY = ny; }
          else if (d < 210) { desiredX = -nx; desiredY = -ny; }
          desiredX += -ny * e.strafeDir * 0.75;
          desiredY += nx * e.strafeDir * 0.75;
          const dl = Math.hypot(desiredX, desiredY) || 1;
          e.vx = lerp(e.vx, (desiredX / dl) * e.speed, dt * 4.5);
          e.vy = lerp(e.vy, (desiredY / dl) * e.speed, dt * 4.5);

          e.shootTimer -= dt;
          if (e.shootTimer <= 0.45 && e.shootTimer > 0) {
            e.telegraph = 1 - e.shootTimer / 0.45;
          } else {
            e.telegraph = 0;
          }
          if (e.shootTimer <= 0) {
            e.shootTimer = Math.max(1.3, 2.2 - wave * 0.06) + rand(0, 0.6);
            e.telegraph = 0;
            const bspd = 420 + Math.min(140, wave * 12);
            enemyBullets.push({
              x: e.x + nx * (e.radius + 6),
              y: e.y + ny * (e.radius + 6),
              vx: nx * bspd,
              vy: ny * bspd,
              radius: 6,
              damage: 12,
              color: "#ff9e00",
              life: 3
            });
            SoundEngine.enemyShot();
          }
        } else if (e.kind === "boss") {
          e.vx = lerp(e.vx, nx * e.speed, dt * 2.4);
          e.vy = lerp(e.vy, ny * e.speed, dt * 2.4);
          e.phaseTimer -= dt;
          if (e.phaseTimer <= 0) {
            e.pattern = (e.pattern + 1) % 3;
            const lowHp = e.hp < e.maxHp * 0.5;
            e.phaseTimer = lowHp ? 1.55 : 2.15;

            if (e.pattern === 0) {
              // Radial plasma ring
              const spokes = lowHp ? 16 : 12;
              const offset = e.spin;
              for (let k = 0; k < spokes; k++) {
                const a = offset + (k / spokes) * Math.PI * 2;
                enemyBullets.push({
                  x: e.x + Math.cos(a) * (e.radius + 4),
                  y: e.y + Math.sin(a) * (e.radius + 4),
                  vx: Math.cos(a) * 320,
                  vy: Math.sin(a) * 320,
                  radius: 7,
                  damage: 14,
                  color: "#ff2e88",
                  life: 4.5
                });
              }
              SoundEngine.explode(0.9);
            } else if (e.pattern === 1) {
              // Aimed spread volley
              const shots = lowHp ? 7 : 5;
              for (let k = 0; k < shots; k++) {
                const a = e.angle + (k - (shots - 1) / 2) * 0.14;
                enemyBullets.push({
                  x: e.x + Math.cos(a) * (e.radius + 6),
                  y: e.y + Math.sin(a) * (e.radius + 6),
                  vx: Math.cos(a) * 440,
                  vy: Math.sin(a) * 440,
                  radius: 7,
                  damage: 16,
                  color: "#ffbe0b",
                  life: 3.5
                });
              }
              SoundEngine.enemyShot();
            } else {
              // Summon flanking drones
              if (enemies.length < 18) {
                for (let k = 0; k < (lowHp ? 3 : 2); k++) {
                  const a = rand(0, Math.PI * 2);
                  spawnEnemy("drone", clamp(e.x + Math.cos(a) * 78, 40, WORLD_W - 40), clamp(e.y + Math.sin(a) * 78, 40, WORLD_H - 40));
                }
              }
            }
          }
        } else {
          // Chasers: drone, mini, brute, splitter
          e.vx = lerp(e.vx, nx * e.speed, dt * 5.2);
          e.vy = lerp(e.vy, ny * e.speed, dt * 5.2);
        }
      } else {
        e.vx *= Math.pow(0.05, dt);
        e.vy *= Math.pow(0.05, dt);
      }

      // Soft separation between enemies
      for (let j = i + 1; j < enemies.length; j++) {
        const o = enemies[j];
        const sx = o.x - e.x;
        const sy = o.y - e.y;
        const sd = Math.hypot(sx, sy);
        const minDist = e.radius + o.radius + 2;
        if (sd > 0.01 && sd < minDist) {
          const push = (minDist - sd) * 0.5;
          const px = (sx / sd) * push;
          const py = (sy / sd) * push;
          e.x -= px * (e.kind === "boss" ? 0.15 : 0.7);
          e.y -= py * (e.kind === "boss" ? 0.15 : 0.7);
          o.x += px * (o.kind === "boss" ? 0.15 : 0.7);
          o.y += py * (o.kind === "boss" ? 0.15 : 0.7);
        }
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.x = clamp(e.x, e.radius + 8, WORLD_W - e.radius - 8);
      e.y = clamp(e.y, e.radius + 8, WORLD_H - e.radius - 8);
      for (const p of PILLARS) resolveCircleRect(e, p);

      // Contact damage to player
      if (dist(e.x, e.y, player.x, player.y) < e.radius + player.radius - 3) {
        hurtPlayer(e.damage, e.x, e.y);
      }
    }

    // Update pickups
    const magnetRange = 145 * player.mods.magnet;
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.life -= dt;
      pk.vx *= Math.pow(0.08, dt);
      pk.vy *= Math.pow(0.08, dt);
      const d = dist(pk.x, pk.y, player.x, player.y);
      if (d < magnetRange) {
        const pull = lerp(680, 220, d / magnetRange);
        pk.vx += ((player.x - pk.x) / (d || 1)) * pull * dt * 8;
        pk.vy += ((player.y - pk.y) / (d || 1)) * pull * dt * 8;
      }
      pk.x = clamp(pk.x + pk.vx * dt, 24, WORLD_W - 24);
      pk.y = clamp(pk.y + pk.vy * dt, 24, WORLD_H - 24);

      if (d <= player.radius + 16) {
        if (pk.kind === "shard") {
          score += 25 * combo;
          comboTimer = Math.max(comboTimer, 2.2);
          player.empCharge = Math.min(100, player.empCharge + 2.5 * player.mods.empGain);
          SoundEngine.pickup("shard");
          spawnParticles(pk.x, pk.y, "#00f0ff", 4, 30, 100, 1.5, 3, 0.1, 0.22);
        } else if (pk.kind === "heal") {
          const healAmt = 28;
          player.hp = Math.min(player.maxHp, player.hp + healAmt);
          SoundEngine.pickup("heal");
          spawnFloatText(pk.x, pk.y - 16, `+${healAmt} HP`, "#39ff14", 16);
          spawnShockwave(pk.x, pk.y, 48, "#39ff14", 3, 0.28);
        } else if (pk.kind === "overdrive") {
          player.overdriveTimer = 6;
          player.reloadTimer = 0;
          SoundEngine.pickup("overdrive");
          spawnFloatText(pk.x, pk.y - 18, "OVERDRIVE!", "#ffbe0b", 18);
          spawnShockwave(pk.x, pk.y, 70, "#ffbe0b", 4, 0.35);
        }
        pickups.splice(i, 1);
      } else if (pk.life <= 0) {
        pickups.splice(i, 1);
      }
    }

    // Update visual effects
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const damp = Math.exp(-pt.drag * dt);
      pt.vx *= damp;
      pt.vy *= damp;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      const p = 1 - Math.max(0, s.life / s.maxLife);
      s.r = lerp(8, s.maxRadius, 1 - Math.pow(1 - p, 3));
      if (s.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = beams.length - 1; i >= 0; i--) {
      beams[i].life -= dt;
      if (beams[i].life <= 0) beams.splice(i, 1);
    }

    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].life -= dt;
      if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y += ft.vy * dt;
      ft.vy *= Math.exp(-2.5 * dt);
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    for (let i = decals.length - 1; i >= 0; i--) {
      decals[i].alpha -= dt * 0.03;
      if (decals[i].alpha <= 0) decals.splice(i, 1);
    }

    updateHUD();
  }

  // Rendering
  function drawBackgroundGrid() {
    // Deep void outside arena
    ctx.fillStyle = "#040711";
    ctx.fillRect(0, 0, viewW, viewH);

    // Arena floor base
    ctx.save();
    ctx.translate(viewW / 2 + shakeX, viewH / 2 + shakeY);
    ctx.scale(worldScale, worldScale);
    ctx.translate(-camera.x, -camera.y);
    const floorGrad = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, 120, WORLD_W / 2, WORLD_H / 2, WORLD_W * 0.68);
    floorGrad.addColorStop(0, "#0b1428");
    floorGrad.addColorStop(1, "#050914");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Tactical grid lines
    ctx.lineWidth = 1;
    for (let x = 0; x <= WORLD_W; x += GRID_SIZE) {
      ctx.strokeStyle = x % (GRID_SIZE * 4) === 0 ? "rgba(0, 240, 255, 0.14)" : "rgba(0, 240, 255, 0.055)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_H);
      ctx.stroke();
    }
    for (let y = 0; y <= WORLD_H; y += GRID_SIZE) {
      ctx.strokeStyle = y % (GRID_SIZE * 4) === 0 ? "rgba(0, 240, 255, 0.14)" : "rgba(0, 240, 255, 0.055)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
      ctx.stroke();
    }

    // Center tactical ring
    ctx.save();
    ctx.strokeStyle = "rgba(0, 240, 255, 0.11)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 160, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 14]);
    ctx.beginPath();
    ctx.arc(WORLD_W / 2, WORLD_H / 2, 230, time * 0.1, time * 0.1 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Reactive explosion grid pulse
    if (gridPulse > 0.02) {
      const pr = (1 - gridPulse * 0.65) * 420 + 80;
      const g = ctx.createRadialGradient(gridPulseX, gridPulseY, 0, gridPulseX, gridPulseY, pr);
      g.addColorStop(0, `rgba(0, 240, 255, ${gridPulse * 0.2})`);
      g.addColorStop(0.5, `rgba(255, 46, 136, ${gridPulse * 0.1})`);
      g.addColorStop(1, "rgba(0, 240, 255, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // Floor decals (scorch marks)
    for (const d of decals) {
      const dg = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r);
      dg.addColorStop(0, `rgba(4, 6, 14, ${d.alpha * 0.9})`);
      dg.addColorStop(0.6, d.color + Math.floor(d.alpha * 70).toString(16).padStart(2, "0"));
      dg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ambient floating motes
    for (const m of ambientMotes) {
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Cover pillars
    for (const p of PILLARS) {
      ctx.save();
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#0b1730";
      ctx.strokeStyle = "rgba(0, 240, 255, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.stroke();

      // Inner bevel
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(p.x + 6, p.y + 6, p.w - 12, p.h - 12, 5);
      ctx.stroke();
      ctx.restore();
    }

    // Arena glowing perimeter walls
    ctx.save();
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 22;
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, WORLD_W - 4, WORLD_H - 4);
    ctx.restore();

    ctx.restore();
  }

  function drawEnemy(e) {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Striker laser sight telegraph
    if (e.kind === "striker" && e.telegraph > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 158, 0, ${0.25 + e.telegraph * 0.65})`;
      ctx.lineWidth = 1 + e.telegraph * 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(e.angle) * 420, Math.sin(e.angle) * 420);
      ctx.stroke();
      ctx.restore();
    }

    const col = e.hitFlash > 0 ? "#ffffff" : e.stunTimer > 0 ? "#72ffff" : e.color;
    ctx.shadowColor = col;
    ctx.shadowBlur = e.kind === "boss" ? 26 : 15;
    ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : "#0b1020";
    ctx.strokeStyle = col;
    ctx.lineWidth = e.kind === "boss" ? 3.5 : 2.5;

    if (e.kind === "drone" || e.kind === "mini") {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(e.radius * 1.25, 0);
      ctx.lineTo(-e.radius * 0.85, -e.radius * 0.82);
      ctx.lineTo(-e.radius * 0.4, 0);
      ctx.lineTo(-e.radius * 0.85, e.radius * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.kind === "striker") {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(e.radius, -e.radius * 0.35);
      ctx.lineTo(e.radius, e.radius * 0.35);
      ctx.lineTo(-e.radius * 0.3, e.radius * 0.9);
      ctx.lineTo(-e.radius, 0);
      ctx.lineTo(-e.radius * 0.3, -e.radius * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(4, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === "brute") {
      ctx.rotate(e.spin * 0.5);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * e.radius;
        const py = Math.sin(a) * e.radius;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner armored core
      ctx.rotate(-e.spin);
      ctx.strokeStyle = "#ff2e88";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.kind === "splitter") {
      ctx.rotate(e.spin * 0.8);
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        const px = Math.cos(a) * e.radius * 1.15;
        const py = Math.sin(a) * e.radius * 1.15;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === "boss") {
      // Rotating outer dreadnought ring
      ctx.save();
      ctx.rotate(e.spin * 0.45);
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const r = k % 2 === 0 ? e.radius : e.radius * 0.82;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Orbiting shields
      ctx.save();
      ctx.rotate(-e.spin * 0.85);
      ctx.strokeStyle = "#ffbe0b";
      ctx.lineWidth = 4;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 10, a - 0.25, a + 0.25);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing eye core
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + Math.sin(time * 8) * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.shadowBlur = 0;
    // Mini health bar above damaged non-boss enemies
    if (e.kind !== "boss" && e.hp < e.maxHp) {
      const bw = e.radius * 1.9;
      const pct = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(-bw / 2, -e.radius - 11, bw, 4);
      ctx.fillStyle = e.color;
      ctx.fillRect(-bw / 2, -e.radius - 11, bw * pct, 4);
    }

    ctx.restore();
  }

  function drawPlayer() {
    if (!player) return;

    // Dash afterimages
    for (const img of afterimages) {
      const a = (img.life / img.maxLife) * 0.45;
      ctx.save();
      ctx.translate(img.x, img.y);
      ctx.rotate(img.angle);
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-14, 12);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(player.x, player.y);

    // Subtle player light halo
    const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 74);
    halo.addColorStop(0, player.overdriveTimer > 0 ? "rgba(255, 190, 11, 0.24)" : "rgba(0, 240, 255, 0.18)");
    halo.addColorStop(1, "rgba(0, 240, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    // Invulnerability blink
    if (player.invuln > 0 && Math.floor(time * 20) % 2 === 0 && player.dashTimer <= 0) {
      ctx.globalAlpha = 0.55;
    }

    const wColor = player.weapons[player.weaponIdx].base.color;

    ctx.save();
    ctx.rotate(player.angle);
    ctx.shadowColor = player.overdriveTimer > 0 ? "#ffbe0b" : "#00f0ff";
    ctx.shadowBlur = 18;

    // Thruster flame
    const speedRatio = clamp(Math.hypot(player.vx, player.vy) / 300, 0.2, 1.3);
    ctx.fillStyle = player.dashTimer > 0 ? "#ffffff" : "#00f0ff";
    ctx.beginPath();
    ctx.moveTo(-11, -5);
    ctx.lineTo(-16 - rand(6, 15) * speedRatio, 0);
    ctx.lineTo(-11, 5);
    ctx.closePath();
    ctx.fill();

    // Sleek ship chassis
    ctx.fillStyle = "#09172b";
    ctx.strokeStyle = player.overdriveTimer > 0 ? "#ffbe0b" : "#00f0ff";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -14);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Weapon barrel glow tip
    ctx.fillStyle = wColor;
    ctx.fillRect(10, -2.5, 16, 5);

    // Subtle forward aim sight line in mobile touch mode
    if (touchMode && mode === "playing") {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = aimJoy.firing ? wColor : "rgba(0, 240, 255, 0.35)";
      ctx.globalAlpha = aimJoy.firing ? 0.55 : 0.32;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(185, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Muzzle flash
    if (player.muzzleFlash > 0) {
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = wColor;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(28, 0, 7 + rand(0, 5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Radial reload arc around player
    if (player.reloadTimer > 0 && player.reloadDuration > 0) {
      const pct = 1 - player.reloadTimer / player.reloadDuration;
      ctx.strokeStyle = "rgba(255, 190, 11, 0.25)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#ffbe0b";
      ctx.beginPath();
      ctx.arc(0, 0, 28, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawReticle() {
    if (mode !== "playing" || touchMode) return;
    const x = mouse.sx;
    const y = mouse.sy;
    const spread = 8 + mouse.reticleSpread;
    const wColor = player ? player.weapons[player.weaponIdx].base.color : "#00f0ff";

    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = wColor;
    ctx.shadowColor = wColor;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2;

    // 4 crisp corner ticks
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(spread, 0);
      ctx.lineTo(spread + 7, 0);
      ctx.stroke();
    }

    // Center dot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Hit marker X
    if (mouse.hitMarker > 0) {
      const mc = mouse.killMarker ? "#ff2e88" : "#ffffff";
      ctx.strokeStyle = mc;
      ctx.lineWidth = 2;
      const r1 = 4, r2 = 10;
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * (Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function render() {
    drawBackgroundGrid();

    ctx.save();
    ctx.translate(viewW / 2 + shakeX, viewH / 2 + shakeY);
    ctx.scale(worldScale, worldScale);
    ctx.translate(-camera.x, -camera.y);

    if (mode === "menu") {
      // Live attract mode drones
      for (const d of attractDrones) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.angle);
        ctx.shadowColor = d.color;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = d.color;
        ctx.fillStyle = "rgba(8, 14, 28, 0.8)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(d.size * 1.2, 0);
        ctx.lineTo(-d.size * 0.9, -d.size * 0.8);
        ctx.lineTo(-d.size * 0.4, 0);
        ctx.lineTo(-d.size * 0.9, d.size * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Shockwaves
      for (const s of shockwaves) {
        const alpha = Math.max(0, s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = s.width * alpha + 0.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Pickups
      for (const pk of pickups) {
        const bob = Math.sin(time * 6 + pk.x * 0.05) * 3;
        ctx.save();
        ctx.translate(pk.x, pk.y + bob);
        if (pk.kind === "shard") {
          ctx.rotate(time * 3 + pk.y);
          ctx.fillStyle = "#00f0ff";
          ctx.shadowColor = "#00f0ff";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(5, 0);
          ctx.lineTo(0, 6);
          ctx.lineTo(-5, 0);
          ctx.closePath();
          ctx.fill();
        } else if (pk.kind === "heal") {
          ctx.shadowColor = "#39ff14";
          ctx.shadowBlur = 16;
          ctx.fillStyle = "#0b1a14";
          ctx.strokeStyle = "#39ff14";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#39ff14";
          ctx.fillRect(-6, -2, 12, 4);
          ctx.fillRect(-2, -6, 4, 12);
        } else if (pk.kind === "overdrive") {
          ctx.rotate(time * 2.5);
          ctx.shadowColor = "#ffbe0b";
          ctx.shadowBlur = 18;
          ctx.fillStyle = "#1c1505";
          ctx.strokeStyle = "#ffbe0b";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const r = k % 2 === 0 ? 13 : 7;
            if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Rail beams
      for (const bm of beams) {
        const a = Math.max(0, bm.life / bm.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = bm.color;
        ctx.shadowColor = bm.color;
        ctx.shadowBlur = 24;
        ctx.lineWidth = bm.width * a + 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bm.x1, bm.y1);
        ctx.lineTo(bm.x2, bm.y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = (bm.width * a) * 0.4;
        ctx.beginPath();
        ctx.moveTo(bm.x1, bm.y1);
        ctx.lineTo(bm.x2, bm.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Enemies
      for (const e of enemies) drawEnemy(e);

      // Player
      if (mode !== "gameover") drawPlayer();

      // Player bullets
      for (const b of bullets) {
        ctx.save();
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;
        if (b.type === "nova") {
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = b.color;
          ctx.lineWidth = b.radius * 1.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(b.px, b.py);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = b.radius * 0.6;
          ctx.beginPath();
          ctx.moveTo(b.px, b.py);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Enemy bullets
      for (const b of enemyBullets) {
        ctx.save();
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Particles
      for (const pt of particles) {
        const a = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        if (pt.glow) {
          ctx.shadowColor = pt.color;
          ctx.shadowBlur = 8;
        }
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * a), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating numbers
      for (const ft of floatTexts) {
        const a = Math.max(0, ft.life / ft.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = `800 ${ft.size}px "Orbitron", "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 8;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    ctx.restore();

    // Screen-space flashes
    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(255, 30, 74, ${damageFlash * 0.35})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    if (empFlash > 0) {
      ctx.fillStyle = `rgba(0, 240, 255, ${empFlash * 0.32})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    drawReticle();
  }

  // Main Loop
  function loop(now) {
    if (!lastFrame) lastFrame = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    time += dt;

    if (mode === "menu") updateMenu(dt);
    else if (mode === "playing") updatePlaying(dt);

    render();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener("resize", resize);

  window.addEventListener("keydown", (e) => {
    keys.add(e.code);

    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === "KeyM") {
      const muted = SoundEngine.toggleMute();
      el.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
    }

    if (e.code === "Escape" || e.code === "KeyP") {
      togglePause();
      return;
    }

    if (mode === "gameover" && (e.code === "KeyR" || e.code === "Enter")) {
      startNewGame();
      return;
    }

    if (mode !== "playing") return;

    if (e.code === "Digit1") switchWeapon(0);
    else if (e.code === "Digit2") switchWeapon(1);
    else if (e.code === "Digit3") switchWeapon(2);
    else if (e.code === "Digit4") switchWeapon(3);
    else if (e.code === "KeyR") startReload();
    else if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") triggerDash();
    else if (e.code === "KeyE") triggerEMP();
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("mousemove", (e) => {
    mouse.sx = e.clientX;
    mouse.sy = e.clientY;
  });

  window.addEventListener("mousedown", (e) => {
    if (mode !== "playing" || touchMode || e.target !== canvas) return;
    SoundEngine.init();
    if (e.button === 0) mouse.down = true;
    else if (e.button === 2) triggerEMP();
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button === 0) mouse.down = false;
  });

  window.addEventListener("contextmenu", (e) => {
    e.preventDefault();
  });

  window.addEventListener("wheel", (e) => {
    if (mode !== "playing" || !player) return;
    const unlocked = player.weapons
      .map((w, i) => (w.unlocked ? i : -1))
      .filter((i) => i >= 0);
    if (unlocked.length <= 1) return;
    const curPos = unlocked.indexOf(player.weaponIdx);
    const dir = e.deltaY > 0 ? 1 : -1;
    const nextPos = (curPos + dir + unlocked.length) % unlocked.length;
    switchWeapon(unlocked[nextPos]);
  }, { passive: true });

  window.addEventListener("blur", () => {
    mouse.down = false;
    keys.clear();
    resetJoysticks();
  });

  // Auto-enable touch controls the first time a real touch occurs
  window.addEventListener("touchstart", () => {
    if (!touchMode) {
      touchMode = true;
      updateTouchUI();
    }
  }, { passive: true, once: true });

  // Multi-touch virtual joystick helper (uses Pointer Events for both mobile touch and desktop preview)
  function bindJoystick(zoneEl, baseEl, knobEl, state, isAim) {
    if (!zoneEl || !baseEl || !knobEl) return;

    function updateKnob(clientX, clientY) {
      const rect = baseEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.38;
      let ox = clientX - cx;
      let oy = clientY - cy;
      const d = Math.hypot(ox, oy);
      if (d > maxR && d > 0) {
        ox = (ox / d) * maxR;
        oy = (oy / d) * maxR;
      }
      knobEl.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0px)`;
      state.dx = maxR > 0 ? ox / maxR : 0;
      state.dy = maxR > 0 ? oy / maxR : 0;
      if (isAim) {
        state.mag = Math.hypot(state.dx, state.dy);
        if (state.mag > 0.22) {
          state.angle = Math.atan2(state.dy, state.dx);
        }
      }
    }

    function release(pointerId) {
      if (state.pointerId !== pointerId) return;
      state.pointerId = null;
      state.active = false;
      state.dx = 0;
      state.dy = 0;
      if (isAim) {
        state.mag = 0;
        state.firing = false;
      }
      knobEl.style.transform = "translate3d(0px, 0px, 0px)";
      baseEl.classList.remove("active");
    }

    zoneEl.addEventListener("pointerdown", (e) => {
      if (mode !== "playing" || state.pointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      SoundEngine.init();
      state.pointerId = e.pointerId;
      state.active = true;
      if (isAim) state.firing = true;
      baseEl.classList.add("active");
      try { zoneEl.setPointerCapture(e.pointerId); } catch {}
      updateKnob(e.clientX, e.clientY);
    });

    zoneEl.addEventListener("pointermove", (e) => {
      if (state.pointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      updateKnob(e.clientX, e.clientY);
    });

    zoneEl.addEventListener("pointerup", (e) => {
      if (state.pointerId === e.pointerId) {
        e.preventDefault();
        e.stopPropagation();
        release(e.pointerId);
      }
    });

    zoneEl.addEventListener("pointercancel", (e) => {
      release(e.pointerId);
    });

    zoneEl.addEventListener("lostpointercapture", (e) => {
      release(e.pointerId);
    });
  }

  function bindTouchAction(btnEl, actionFn) {
    if (!btnEl) return;
    btnEl.addEventListener("pointerdown", (e) => {
      if (mode !== "playing") return;
      e.preventDefault();
      e.stopPropagation();
      SoundEngine.init();
      btnEl.classList.add("pressed");
      actionFn();
    });
    const clearPress = () => btnEl.classList.remove("pressed");
    btnEl.addEventListener("pointerup", clearPress);
    btnEl.addEventListener("pointercancel", clearPress);
    btnEl.addEventListener("pointerleave", clearPress);
  }

  bindJoystick(el.moveJoyZone, el.moveJoyBase, el.moveJoyKnob, moveJoy, false);
  bindJoystick(el.aimJoyZone, el.aimJoyBase, el.aimJoyKnob, aimJoy, true);
  bindTouchAction(el.touchDashBtn, triggerDash);
  bindTouchAction(el.touchEmpBtn, triggerEMP);
  bindTouchAction(el.touchReloadBtn, startReload);

  // Buttons
  el.playBtn.addEventListener("click", startNewGame);
  el.retryBtn.addEventListener("click", startNewGame);
  el.restartPauseBtn.addEventListener("click", startNewGame);
  el.resumeBtn.addEventListener("click", togglePause);
  el.pauseBtn.addEventListener("click", togglePause);
  el.quitBtn.addEventListener("click", returnToMenu);
  el.menuBtn.addEventListener("click", returnToMenu);
  el.muteBtn.addEventListener("click", () => {
    SoundEngine.init();
    const muted = SoundEngine.toggleMute();
    el.muteBtn.textContent = muted ? "SFX OFF" : "SFX ON";
  });
  if (el.touchToggleBtn) {
    el.touchToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      touchMode = !touchMode;
      if (!touchMode) resetJoysticks();
      updateTouchUI();
    });
  }

  // Boot
  resize();
  updateTouchUI();
  initAmbient();
  el.bestScoreText.textContent = padScore(save.bestScore);
  el.bestWaveText.textContent = pad2(save.bestWave);
  requestAnimationFrame(loop);
})();

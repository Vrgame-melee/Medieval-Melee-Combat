import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// DUNGEON 50 – STAGE 1

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.shadowMap.enabled = false;
// Reduce Quest 2 render cost while keeping the scene sharp enough to play.
if (renderer.xr.setFramebufferScaleFactor) renderer.xr.setFramebufferScaleFactor(0.8);
if (renderer.xr.setFoveation) renderer.xr.setFoveation(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x29251f);
scene.fog = new THREE.Fog(0x29251f, 24, 62);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 70);
const player = new THREE.Group();
player.position.set(0, 0, -2.5);
scene.add(player);
player.add(camera);
camera.position.set(0, 1.65, 0);

function material(color, roughness = 0.9, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addBox(name, position, size, color, parent = scene, roughness = 0.9) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material(color, roughness));
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(name, position, radiusTop, radiusBottom, height, color, parent = scene, segments = 12) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material(color)
  );
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// LIGHTING

scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2.2));

const mainLight = new THREE.DirectionalLight(0xffe2b5, 1.15);
mainLight.position.set(-5, 9, -4);
mainLight.castShadow = false;
scene.add(mainLight);

// DUNGEON ROOM

// DUNGEON ROOM - ANCIENT STONE DUNGEON

const roomStone = [
  0x55504a, 0x625b51, 0x71685b,
  0x4c4945, 0x686055, 0x5b574f
];

const roomMaterials = roomStone.map(colour =>
  new THREE.MeshStandardMaterial({
    color: colour,
    roughness: 0.95
  })
);

const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x494944,
  roughness: 1
});

const darkStone = new THREE.MeshStandardMaterial({
  color: 0x373631,
  roughness: 1
});

const roomBox = (w, h, d, x, y, z, material) => {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
};

// Main floor
roomBox(12, 0.35, 12, 0, -0.18, 0, floorMaterial);

// Individual floor stones
for (let x = -5.5; x <= 5.5; x += 1) {
  for (let z = -5.5; z <= 5.5; z += 1) {
    const variation = Math.abs(
      Math.sin(x * 12.3 + z * 7.7)
    );

    const stone = roomMaterials[
      Math.floor(variation * roomMaterials.length)
    ];

    roomBox(
      0.94,
      0.07,
      0.94,
      x,
      0.015,
      z,
      stone
    );
  }
}

// Main wall structures
roomBox(12, 4.5, 0.35, 0, 2.25, -5.9, darkStone);
roomBox(12, 4.5, 0.35, 0, 2.25, 5.9, darkStone);
roomBox(0.35, 4.5, 12, -5.9, 2.25, 0, darkStone);
roomBox(0.35, 4.5, 12, 5.9, 2.25, 0, darkStone);

// Back and front wall stone blocks
for (let z of [-5.7, 5.7]) {
  for (let row = 0; row < 5; row++) {
    for (let x = -5.2; x <= 5.2; x += 1.3) {
      const offset = row % 2 === 0 ? 0 : 0.55;
      const colour = roomMaterials[
        Math.floor(Math.abs(Math.sin(x * 4 + row * 8)) * roomMaterials.length)
      ];

      roomBox(
        1.2,
        0.78,
        0.18,
        x + offset,
        0.45 + row * 0.82,
        z,
        colour
      );
    }
  }
}

// Side wall stone blocks
for (let x of [-5.7, 5.7]) {
  for (let row = 0; row < 5; row++) {
    for (let z = -5.2; z <= 5.2; z += 1.3) {
      const offset = row % 2 === 0 ? 0 : 0.55;
      const colour = roomMaterials[
        Math.floor(Math.abs(Math.sin(z * 5 + row * 3)) * roomMaterials.length)
      ];

      roomBox(
        0.18,
        0.78,
        1.2,
        x,
        0.45 + row * 0.82,
        z + offset,
        colour
      );
    }
  }
}

// Large corner pillars
for (let x of [-5.35, 5.35]) {
  for (let z of [-5.35, 5.35]) {
    roomBox(0.75, 4.2, 0.75, x, 2.1, z, darkStone);
    roomBox(0.95, 0.25, 0.95, x, 0.25, z, roomMaterials[2]);
    roomBox(0.95, 0.25, 0.95, x, 4.1, z, roomMaterials[2]);
  }
}

// Horizontal stone supports around the walls
roomBox(12, 0.3, 0.5, 0, 3.9, -5.55, darkStone);
roomBox(12, 0.3, 0.5, 0, 3.9, 5.55, darkStone);
roomBox(0.5, 0.3, 12, -5.55, 3.9, 0, darkStone);
roomBox(0.5, 0.3, 12, 5.55, 3.9, 0, darkStone);

// Ceiling
roomBox(12, 0.3, 12, 0, 4.48, 0, darkStone);

// Ceiling stone panels
for (let x = -4.5; x <= 4.5; x += 1.5) {
  for (let z = -4.5; z <= 4.5; z += 1.5) {
    roomBox(
      1.4,
      0.12,
      1.4,
      x,
      4.27,
      z,
      roomMaterials[0]
    );
  }
}

// Heavy ceiling beams
for (let x of [-3.5, 0, 3.5]) {
  roomBox(0.35, 0.35, 11, x, 4.05, 0, darkStone);
}

for (let z of [-3.5, 0, 3.5]) {
  roomBox(11, 0.35, 0.35, 0, 4.05, z, darkStone);
}

// TORCHES

for (const x of [-5.55, 5.55]) {
  for (const z of [-4.0, 0, 4.0]) {
    const torch = new THREE.Group();
    torch.position.set(x, 2.25, z);
    scene.add(torch);

    addBox('Torch bracket', [0, -0.12, 0], [0.13, 0.28, 0.16], 0x29221b, torch);
    addCylinder('Torch basket', [0, 0.08, 0], 0.09, 0.13, 0.22, 0x30251b, torch, 8);

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffa43c })
    );
    flame.position.set(0, 0.25, 0);
    torch.add(flame);

    if (Math.abs(x) === 5.55 && z !== 0) {
      const glow = new THREE.PointLight(0xffa64a, 4.5, 7, 1.7);
      glow.position.set(0, 0.35, 0);
      torch.add(glow);
    }
  }
}

// ARMOURED TRAINING RAIDER

const enemy = new THREE.Group();
enemy.name = 'Training Raider';
enemy.position.set(0, 0, -0.2);
scene.add(enemy);

const enemyParts = new THREE.Group();
enemy.add(enemyParts);

// ENEMY FLOATING HEALTH BAR

const enemyHealthBar = new THREE.Group();
enemyHealthBar.position.set(0, 2.65, 0);
enemy.add(enemyHealthBar);

const healthBarBackground = new THREE.Mesh(
  new THREE.PlaneGeometry(0.9, 0.12),
  new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide })
);
enemyHealthBar.add(healthBarBackground);

const healthBarFill = new THREE.Mesh(
  new THREE.PlaneGeometry(0.86, 0.08),
  new THREE.MeshBasicMaterial({ color: 0x22cc44, side: THREE.DoubleSide })
);
healthBarFill.position.z = 0.005;
enemyHealthBar.add(healthBarFill);

// LEGS AND BOOTS

for (const side of [-1, 1]) {
  const leg = addCylinder(
    'Raider greave',
    [side * 0.19, 0.39, 0],
    0.105, 0.14, 0.62, 0x45494b, enemyParts, 8
  );

  leg.rotation.z = side * -0.04;

  addBox('Raider boot', [side * 0.19, 0.12, 0.075],
    [0.25, 0.2, 0.38], 0x29231f, enemyParts);

  addBox('Greave strap', [side * 0.19, 0.48, 0.01],
    [0.23, 0.07, 0.22], 0x98713d, enemyParts);
}

// BODY ARMOUR

const tunic = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.34, 0.55, 5, 10),
  material(0x55402f)
);

tunic.name = 'Raider padded tunic';
tunic.position.y = 1.02;
tunic.castShadow = true;
enemyParts.add(tunic);

addBox('Raider breastplate', [0, 1.2, 0.285],
  [0.62, 0.62, 0.16], 0x62676a, enemyParts, 0.48);

addBox('Breastplate centre ridge', [0, 1.2, 0.375],
  [0.075, 0.55, 0.035], 0x9a824f, enemyParts, 0.45);

addBox('Raider belt', [0, 0.76, 0.02],
  [0.68, 0.12, 0.48], 0x38271b, enemyParts);

addBox('Belt buckle', [0, 0.76, 0.27],
  [0.13, 0.13, 0.04], 0xc09a51, enemyParts, 0.4);

// SHOULDERS AND ARMS

for (const side of [-1, 1]) {
  const shoulder = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    material(0x555b5e, 0.5)
  );

  shoulder.name = 'Raider shoulder plate';
  shoulder.position.set(side * 0.43, 1.48, 0.02);
  shoulder.scale.set(1.15, 0.8, 1.0);
  shoulder.castShadow = true;
  enemyParts.add(shoulder);

  const arm = addCylinder(
    'Raider arm',
    [side * 0.48, 1.05, 0.02],
    0.105, 0.13, 0.62, 0x604936, enemyParts, 8
  );

  arm.rotation.z = side * -0.12;

  const bracer = addCylinder(
    'Raider metal bracer',
    [side * 0.52, 0.91, 0.12],
    0.12, 0.12, 0.25, 0x555b5e, enemyParts, 8
  );

  bracer.rotation.z = side * -0.12;
}

// HELMET

addCylinder('Raider neck', [0, 1.63, 0],
  0.13, 0.15, 0.22, 0x6b513b, enemyParts, 10);

const helmet = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 18, 12),
  material(0x555b60, 0.42, 0.25)
);

helmet.name = 'Raider helmet';
helmet.position.set(0, 1.91, 0.015);
helmet.scale.set(1.0, 0.88, 1.0);
helmet.castShadow = true;
enemyParts.add(helmet);

addBox('Helmet brow', [0, 1.86, 0.29],
  [0.54, 0.11, 0.12], 0x303438, enemyParts, 0.45);

addBox('Helmet nose guard', [0, 1.72, 0.31],
  [0.09, 0.28, 0.09], 0x777d80, enemyParts, 0.45);

addBox('Helmet visor slit', [0, 1.83, 0.355],
  [0.34, 0.045, 0.025], 0x171a1c, enemyParts, 0.3);

const helmetRidge = new THREE.Mesh(
  new THREE.ConeGeometry(0.075, 0.28, 8),
  material(0x92733f, 0.5, 0.2)
);

helmetRidge.position.set(0, 2.2, 0);
helmetRidge.castShadow = true;
enemyParts.add(helmetRidge);

// WEAPON MODELS AND PROCEDURAL TEXTURES

function createSurfaceTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  if (type === 'steel') {
    const gradient = ctx.createLinearGradient(0, 0, 512, 0);
    gradient.addColorStop(0, '#777f85');
    gradient.addColorStop(0.5, '#e0e3e5');
    gradient.addColorStop(1, '#737b82');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(40,45,50,0.3)';
    for (let i = 0; i < 100; i++) {
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(Math.random() * 512, y);
      ctx.lineTo(Math.random() * 512, y + Math.random() * 3);
      ctx.stroke();
    }
  }

  if (type === 'wood') {
    ctx.fillStyle = '#55331e';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 55; i++) {
      ctx.strokeStyle = i % 2 ? '#805332' : '#321c12';
      ctx.lineWidth = Math.random() * 3 + 1;
      ctx.beginPath();
      const x = Math.random() * 512;
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x - 25, 170,
        x + 25, 340,
        x, 512
      );
      ctx.stroke();
    }
  }

  if (type === 'leather') {
    ctx.fillStyle = '#24150f';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#63412c';
    ctx.lineWidth = 5;

    for (let i = -512; i < 1024; i += 35) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 512, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i + 512, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const steelTexture = createSurfaceTexture('steel');
const woodTexture = createSurfaceTexture('wood');
const leatherTexture = createSurfaceTexture('leather');

const steelMaterial = new THREE.MeshStandardMaterial({
  map: steelTexture,
  metalness: 0.85,
  roughness: 0.32
});

const woodMaterial = new THREE.MeshStandardMaterial({
  map: woodTexture,
  roughness: 0.85
});

const leatherMaterial = new THREE.MeshStandardMaterial({
  map: leatherTexture,
  roughness: 0.95
});

const goldMaterial = new THREE.MeshStandardMaterial({
  color: 0x94713d,
  metalness: 0.7,
  roughness: 0.4
});

// WEAPON HOLDER

const sword = new THREE.Group();
sword.name = 'Training Weapon';
scene.add(sword);

sword.position.set(-0.45, 1.05, -1.8);
sword.rotation.z = Math.PI / 2;

// HELPER FOR WEAPON PARTS

function weaponBox(parent, size, position, mat) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    mat
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function weaponCylinder(parent, radius, length, position, mat) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 12),
    mat
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// SWORD

const swordModel = new THREE.Group();

const swordBlade = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.0375, 0.95, 4, 8),
  steelMaterial
);
swordBlade.position.y = -0.02;
swordModel.add(swordBlade);

const swordTip = new THREE.Mesh(
  new THREE.ConeGeometry(0.038, 0.16, 8),
  steelMaterial
);
swordTip.position.y = -0.57;
swordTip.rotation.z = Math.PI;
swordModel.add(swordTip);

weaponBox(swordModel, [0.36, 0.075, 0.11], [0, 0.52, 0], goldMaterial);

const swordHandle = weaponCylinder(
  swordModel, 0.052, 0.32, [0, 0.72, 0], leatherMaterial
);

const swordPommel = new THREE.Mesh(
  new THREE.SphereGeometry(0.075, 12, 10),
  goldMaterial
);
swordPommel.position.y = 0.91;
swordModel.add(swordPommel);

// AXE

const axeModel = new THREE.Group();

weaponCylinder(axeModel, 0.055, 1.35, [0, 0.05, 0], woodMaterial);

weaponCylinder(
  axeModel, 0.065, 0.32, [0, 0.58, 0], leatherMaterial
);

weaponBox(
  axeModel, [0.22, 0.08, 0.13], [0, 0.30, 0], goldMaterial
);

const axeHeadShape = new THREE.Shape();
axeHeadShape.moveTo(0.02, 0.18);
axeHeadShape.lineTo(0.28, 0.12);
axeHeadShape.lineTo(0.55, -0.12);
axeHeadShape.lineTo(0.62, -0.32);
axeHeadShape.lineTo(0.48, -0.48);
axeHeadShape.lineTo(0.20, -0.42);
axeHeadShape.lineTo(0.02, -0.25);
axeHeadShape.closePath();

const axeHead = new THREE.Mesh(
  new THREE.ExtrudeGeometry(axeHeadShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.025,
    bevelThickness: 0.025
  }),
  steelMaterial
);

axeHead.position.set(0, -0.18, -0.06);
axeModel.add(axeHead);

// SPEAR

const spearModel = new THREE.Group();

weaponCylinder(
  spearModel, 0.045, 1.65, [0, -0.08, 0], woodMaterial
);

weaponCylinder(
  spearModel, 0.052, 0.3, [0, 0.55, 0], leatherMaterial
);

weaponCylinder(
  spearModel, 0.075, 0.12, [0, 0.7, 0], goldMaterial
);

const spearHead = new THREE.Mesh(
  new THREE.ConeGeometry(0.13, 0.42, 4),
  steelMaterial
);

spearHead.position.y = -1.0;
spearHead.rotation.z = Math.PI;
spearModel.add(spearHead);

// STORE ALL THREE MODELS

const weaponModels = {
  sword: swordModel,
  axe: axeModel,
  spear: spearModel
};

for (const [name, model] of Object.entries(weaponModels)) {
  model.visible = name === 'sword';
  sword.add(model);
}

// -----------------------------------------------------------------------------
// DUNGEON 50 - GAME SYSTEMS
// -----------------------------------------------------------------------------

const playerStats = {
  maxHealth: 100,
  damageBonus: 0,
  enemiesKilled: 0,
  roundsCompleted: 0
};

let playerHealth = playerStats.maxHealth;
let playerDamage = 50;
let selectedWeapon = 'sword';
let difficulty = 'easy';
let gameState = 'menu';
let selectionDifficulty = null;
let selectionWeapon = null;
let currentRound = 1;
let currentWave = 1;
let wavesThisRound = 1;
let enemiesPerWave = 1;
let enemyHealthBonus = 0;
let enemyDamageBonus = 0;
let enemyBaseHealth = 200;
let enemyBaseDamage = 15;
let activeEnemies = [];
let nextEnemyId = 1;
let lastPlayerHit = 0;
let transitionTimer = 0;

const difficultySettings = {
  easy:   { playerHealth: 100, enemyDamage: 15, enemyHealthBonus: 0, enemies: 1 },
  medium: { playerHealth: 115, enemyDamage: 15, enemyHealthBonus: 5, enemies: 2 },
  hard:   { playerHealth: 150, enemyDamage: 20, enemyHealthBonus: 10, enemies: 3 }
};

const weaponStats = {
  sword: { damage: 50, reach: 1.0, blockStrength: 1.0 },
  axe:   { damage: 60, reach: 1.0, blockStrength: 0.6 },
  spear: { damage: 50, reach: 1.6, blockStrength: 0.5 }
};

const enemyWeaponStats = {
  sword: { damageMultiplier: 1.0, reach: 1.0, attackSpeed: 1.0 },
  axe:   { damageMultiplier: 1.4, reach: 1.0, attackSpeed: 0.7 },
  spear: { damageMultiplier: 0.85, reach: 1.6, attackSpeed: 1.2 }
};

const ARENA_CENTER = new THREE.Vector3(20, 0, 0);
const ARENA_RADIUS = 8.5;
const clock = new THREE.Clock();
const keys = {};
let yaw = 0;
let pitch = 0;
let pointerLocked = false;
let heldBy = null;
let desktopHeld = false;
let previousWeaponTip = new THREE.Vector3();
let previousTipReady = false;
let swordIsFlying = false;
const thrownSwordVelocity = new THREE.Vector3();
const thrownSwordSpin = new THREE.Vector3();
let jumpVelocity = 0;
let jumpPressed = false;
const vrMoveSpeed = 3;
const vrTurnSpeed = 2.2;
const vrDeadzone = 0.16;
const controllers = [];

// Remove the prototype health bar; each living enemy receives its own bar.
enemy.remove(enemyHealthBar);
enemy.position.set(0, 0, -0.2);
enemy.name = 'Training Raider';
enemy.userData.isTrainingDummy = true;

sword.name = 'Player Weapon';
sword.position.set(-0.45, 1.05, -1.8);
sword.rotation.z = Math.PI / 2;

function selectWeapon(type) {
  if (!weaponModels[type]) return;
  selectedWeapon = type;
  playerDamage = weaponStats[type].damage + playerStats.damageBonus;

  for (const [name, model] of Object.entries(weaponModels)) {
    model.visible = name === type;
  }

  if (weaponButtons) updateWeaponButtons();
  if (messageEl) messageEl.textContent = `${type.toUpperCase()} selected`;
  if (vrMenuTitle) refreshVRMenu();
}

function equipEnemyWeapon(type, target) {
  if (!target || !weaponModels[type]) return;

  for (const child of [...target.children]) {
    if (child.name === 'Enemy Weapon Pivot') target.remove(child);
  }

  const pivot = new THREE.Group();
  pivot.name = 'Enemy Weapon Pivot';

  const model = weaponModels[type].clone(true);
  model.visible = true;

  const gripOffsets = { sword: 0.72, axe: 0.58, spear: 0.55 };
  model.position.y = -gripOffsets[type];
  model.scale.setScalar(0.8);

  pivot.add(model);
  pivot.position.set(0.42, 1.05, 0.12);
  target.add(pivot);

  target.userData.weaponPivot = pivot;
  target.userData.weaponType = type;
  target.userData.weaponStats = enemyWeaponStats[type];
}

function makeHealthBar(target) {
  for (const child of [...target.children]) {
    if (child.name === 'Enemy Health Bar') target.remove(child);
  }

  const bar = new THREE.Group();
  bar.name = 'Enemy Health Bar';
  bar.position.set(0, 2.65, 0);

  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.13),
    new THREE.MeshBasicMaterial({ color: 0x292929, side: THREE.DoubleSide, depthTest: false })
  );

  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.89, 0.085),
    new THREE.MeshBasicMaterial({ color: 0x27cf54, side: THREE.DoubleSide, depthTest: false })
  );

  fill.position.z = 0.006;
  bg.renderOrder = 20;
  fill.renderOrder = 21;
  bar.add(bg, fill);
  target.add(bar);

  target.userData.healthBar = bar;
  target.userData.healthFill = fill;
}

function updateEnemyHealthBar(target) {
  const fill = target.userData.healthFill;
  if (!fill) return;

  const ratio = THREE.MathUtils.clamp(
    target.userData.health / target.userData.maxHealth,
    0,
    1
  );

  fill.scale.x = ratio;
  fill.position.x = -0.445 * (1 - ratio);
  fill.material.color.set(
    ratio < 0.25 ? 0xe33b32 :
    ratio < 0.55 ? 0xe6b83c :
    0x27cf54
  );
}

function addArena() {
  const arenaFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(ARENA_RADIUS, ARENA_RADIUS, 0.45, 48),
    new THREE.MeshStandardMaterial({ color: 0x62594c, roughness: 0.95 })
  );

  arenaFloor.position.set(ARENA_CENTER.x, -0.22, ARENA_CENTER.z);
  arenaFloor.receiveShadow = true;
  scene.add(arenaFloor);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(ARENA_RADIUS - 0.15, 0.28, 10, 64),
    new THREE.MeshStandardMaterial({ color: 0x8b754f, roughness: 0.7, metalness: 0.25 })
  );

  ring.rotation.x = Math.PI / 2;
  ring.position.set(ARENA_CENTER.x, 0.05, ARENA_CENTER.z);
  scene.add(ring);

  // Three tiers of stone seating with an instanced low-poly crowd.
  // Instancing keeps the audience to a small number of draw calls on Quest 2.
  const crowdBodyGeometry = new THREE.CapsuleGeometry(0.14, 0.48, 2, 6);
  const crowdHeadGeometry = new THREE.SphereGeometry(0.145, 7, 6);
  const crowdMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0
  });
  const bodyPalette = [0x754b35, 0x3f5364, 0x8a713d, 0x4e5544, 0x663f43, 0x77716a];
  const headPalette = [0xb98562, 0x966b50, 0xc99b72, 0x70503f];
  const crowdDummy = new THREE.Object3D();
  const crowdRows = [
    { radius: 11.2, height: 1.25, count: 48 },
    { radius: 12.55, height: 2.05, count: 54 },
    { radius: 13.9, height: 2.85, count: 60 }
  ];

  for (let row = 0; row < crowdRows.length; row++) {
    const tier = crowdRows[row];
    const seat = new THREE.Mesh(
      new THREE.TorusGeometry(tier.radius, 0.38, 5, 72),
      new THREE.MeshStandardMaterial({ color: 0x51483d, roughness: 1 })
    );
    seat.rotation.x = Math.PI / 2;
    seat.position.set(ARENA_CENTER.x, tier.height - 0.28, ARENA_CENTER.z);
    seat.receiveShadow = false;
    scene.add(seat);

    const bodies = new THREE.InstancedMesh(crowdBodyGeometry, crowdMaterial, tier.count);
    const heads = new THREE.InstancedMesh(crowdHeadGeometry, crowdMaterial, tier.count);
    bodies.frustumCulled = false;
    heads.frustumCulled = false;

    for (let i = 0; i < tier.count; i++) {
      const angle = (i / tier.count) * Math.PI * 2 + row * 0.035;
      const x = ARENA_CENTER.x + Math.cos(angle) * tier.radius;
      const z = ARENA_CENTER.z + Math.sin(angle) * tier.radius;
      crowdDummy.position.set(x, tier.height + 0.12, z);
      crowdDummy.rotation.set(0, angle + Math.PI / 2, 0);
      crowdDummy.scale.set(1, 0.9 + (i % 3) * 0.08, 1);
      crowdDummy.updateMatrix();
      bodies.setMatrixAt(i, crowdDummy.matrix);
      bodies.setColorAt(i, new THREE.Color(bodyPalette[(i + row * 2) % bodyPalette.length]));

      crowdDummy.position.set(x, tier.height + 0.58, z);
      crowdDummy.scale.setScalar(0.9 + (i % 4) * 0.06);
      crowdDummy.updateMatrix();
      heads.setMatrixAt(i, crowdDummy.matrix);
      heads.setColorAt(i, new THREE.Color(headPalette[(i + row) % headPalette.length]));
    }

    bodies.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    bodies.castShadow = false;
    bodies.receiveShadow = false;
    heads.castShadow = false;
    heads.receiveShadow = false;
    scene.add(bodies, heads);
  }

  // Hanging arena banners add colour without expensive animated effects.
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.7),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x8b3028 : 0x9a783d,
        side: THREE.DoubleSide,
        roughness: 1
      })
    );
    banner.position.set(
      ARENA_CENTER.x + Math.cos(angle) * (ARENA_RADIUS + 1.25),
      3.65,
      ARENA_CENTER.z + Math.sin(angle) * (ARENA_RADIUS + 1.25)
    );
    banner.rotation.y = angle + Math.PI / 2;
    scene.add(banner);
  }

  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const x = ARENA_CENTER.x + Math.cos(angle) * (ARENA_RADIUS + 1.2);
    const z = ARENA_CENTER.z + Math.sin(angle) * (ARENA_RADIUS + 1.2);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.58, 5.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x514b43, roughness: 0.95 })
    );

    pillar.position.set(x, 2.75, z);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    scene.add(pillar);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0x8b754f, roughness: 0.8 })
    );

    cap.position.set(x, 5.55, z);
    scene.add(cap);

    if (i % 4 === 0) {
      const torchLight = new THREE.PointLight(0xffa64a, 3.2, 8);
      torchLight.position.set(x, 4.9, z);
      scene.add(torchLight);
    }

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffa43c })
    );

    flame.position.set(x, 4.75, z);
    scene.add(flame);
  }

  const arenaLight = new THREE.PointLight(0xffd49a, 14, 32);
  arenaLight.position.set(ARENA_CENTER.x, 8, ARENA_CENTER.z);
  scene.add(arenaLight);
}

addArena();
// SELECTION ROOM

const selectionRoom = new THREE.Group();
selectionRoom.position.set(-20, 0, 0);
scene.add(selectionRoom);

// Room floor and walls
addBox('Selection Room Floor', [0, -0.18, 0], [12, 0.35, 12], 0x494944, selectionRoom);
addBox('Selection Back Wall', [0, 2.25, -5.9], [12, 4.5, 0.35], 0x373631, selectionRoom);
addBox('Selection Front Wall', [0, 2.25, 5.9], [12, 4.5, 0.35], 0x373631, selectionRoom);
addBox('Selection Left Wall', [-5.9, 2.25, 0], [0.35, 4.5, 12], 0x373631, selectionRoom);
addBox('Selection Right Wall', [5.9, 2.25, 0], [0.35, 4.5, 12], 0x373631, selectionRoom);

// Selection dummy storage
const selectionDummies = [];

function createSelectionDummy(type, value, x, z) {
  const originalData = enemy.userData;
  let dummy;

  enemy.userData = {};

  try {
    dummy = enemy.clone(true);
  } finally {
    enemy.userData = originalData;
  }

  dummy.name = `Selection ${value}`;
  dummy.position.set(x, 0, z);
  dummy.scale.setScalar(0.85);

  dummy.userData = {
    alive: true,
    health: 100,
    maxHealth: 100,
    selectionType: type,
    selectionValue: value
  };

  for (const child of [...dummy.children]) {
    if (child.name === 'Enemy Weapon Pivot') {
      dummy.remove(child);
    }
  }

  equipEnemyWeapon('sword', dummy);
  makeHealthBar(dummy);

  selectionRoom.add(dummy);
  selectionDummies.push(dummy);

  // Label above the dummy
  const texture = makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#241d16';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5a36b';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value.toUpperCase(), w / 2, h / 2);
  });

  const label = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture })
  );

  label.position.set(x, 3.2, z);
  label.scale.set(2.1, 0.52, 1);
  selectionRoom.add(label);
  dummy.userData.selectionLabel = label;
}

// Difficulty row
createSelectionDummy('difficulty', 'Easy', -3.4, -1.8);
createSelectionDummy('difficulty', 'Medium', 0, -1.8);
createSelectionDummy('difficulty', 'Hard', 3.4, -1.8);

// Weapon row
createSelectionDummy('weapon', 'Sword', -3.4, 1.4);
createSelectionDummy('weapon', 'Axe', 0, 1.4);
createSelectionDummy('weapon', 'Spear', 3.4, 1.4);

// WEAPON RACK

const weaponRack = new THREE.Group();
weaponRack.position.set(3.7, 0, -3.4);
scene.add(weaponRack);

addBox('Weapon rack base', [0, 0.12, 0], [2.3, 0.24, 0.7], 0x38271b, weaponRack);
addBox('Weapon rack back', [0, 1.0, -0.25], [2.3, 1.8, 0.18], 0x4b3422, weaponRack);
addBox('Weapon rack top', [0, 1.95, -0.25], [2.45, 0.16, 0.38], 0x725033, weaponRack);

const rackWeaponGroups = {};

for (const [index, type] of ['sword', 'axe', 'spear'].entries()) {
  const rackWeapon = weaponModels[type].clone(true);
  rackWeapon.visible = true;
  rackWeapon.position.set(-0.72 + index * 0.72, 1.0, 0.04);
  rackWeapon.rotation.z = 0.12;
  rackWeapon.scale.setScalar(0.78);
  weaponRack.add(rackWeapon);
  rackWeaponGroups[type] = rackWeapon;
}

// PORTAL

const portal = new THREE.Group();
portal.position.set(0, 0, 4.75);
scene.add(portal);

const portalMaterial = new THREE.MeshStandardMaterial({
  color: 0x7651a8,
  emissive: 0x32105c,
  emissiveIntensity: 1.1,
  roughness: 0.3
});

const portalLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.1, 0.35), portalMaterial);
portalLeft.position.set(-1.1, 1.55, 0);
portal.add(portalLeft);

const portalRight = portalLeft.clone();
portalRight.position.x = 1.1;
portal.add(portalRight);

const portalTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 0.35), portalMaterial);
portalTop.position.set(0, 3.05, 0);
portal.add(portalTop);

const portalGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(1.9, 2.75),
  new THREE.MeshBasicMaterial({
    color: 0x7d36bd,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  })
);

portalGlow.position.set(0, 1.55, -0.04);
portal.add(portalGlow);

// HUD AND MENUS

const playerHealthEl = document.querySelector('#playerHealth');
const messageEl = document.querySelector('#message');
const helpEl = document.querySelector('#help');
const hud = document.querySelector('#hud');
const enterButton = document.querySelector('#enter');

const overlay = document.createElement('div');
overlay.id = 'gameOverlay';
overlay.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.82);z-index:2000;color:white;font-family:Arial,sans-serif;text-align:center;padding:20px;box-sizing:border-box;';
document.body.appendChild(overlay);
enterButton.style.zIndex = '3001';

// World-space menus are used in VR because ordinary website buttons are not
// reliably displayed by every Quest Browser WebXR session.
const vrMenuGroup = new THREE.Group();
vrMenuGroup.name = 'VR Menu';
vrMenuGroup.position.set(0, 0, -1.65);
vrMenuGroup.visible = false;
camera.add(vrMenuGroup);

const vrMenuRaycaster = new THREE.Raycaster();
let vrMenuTitle = '';
let vrMenuSubtitle = '';
let vrMenuButtons = [];

function makeCanvasTexture(width, height, draw) {
  const canvasTextureSource = document.createElement('canvas');
  canvasTextureSource.width = width;
  canvasTextureSource.height = height;
  const ctx = canvasTextureSource.getContext('2d');
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvasTextureSource);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let lineCount = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = word;
      lineCount++;
      if (lineCount >= maxLines) return;
    } else {
      line = test;
    }
  }
  if (line && lineCount < maxLines) ctx.fillText(line, x, y + lineCount * lineHeight);
}

function refreshVRMenu() {
  while (vrMenuGroup.children.length) {
    const child = vrMenuGroup.children[0];
    vrMenuGroup.remove(child);
    if (child.material) child.material.dispose();
    if (child.geometry) child.geometry.dispose();
  }

  if (!vrMenuTitle) {
    vrMenuGroup.visible = false;
    return;
  }

  const panelTexture = makeCanvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#332b22');
    gradient.addColorStop(1, '#171513');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5a36b';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8c98f';
    ctx.font = 'bold 66px Arial';
    drawWrappedText(ctx, vrMenuTitle, w / 2, 115, 880, 76, 1);
    ctx.fillStyle = '#eeeeee';
    ctx.font = '34px Arial';
    drawWrappedText(ctx, vrMenuSubtitle, w / 2, 205, 850, 48, 3);
  });

  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.45),
    new THREE.MeshBasicMaterial({ map: panelTexture, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })
  );
  panel.position.z = -0.01;
  panel.renderOrder = 10000;
  vrMenuGroup.add(panel);

  const buttonStartY = 0.30;
  const buttonStep = Math.min(0.27, 1.05 / Math.max(vrMenuButtons.length, 1));
  vrMenuButtons.forEach((item, index) => {
    const isSelected = item.label.toUpperCase().startsWith(selectedWeapon.toUpperCase()) && gameState === 'training';
    const buttonTexture = makeCanvasTexture(768, 128, (ctx, w, h) => {
      ctx.fillStyle = isSelected ? '#8a6636' : '#51412e';
      ctx.fillRect(5, 5, w - 10, h - 10);
      ctx.strokeStyle = '#c5a36b';
      ctx.lineWidth = 7;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = item.label.replace(/\n/g, '  ·  ');
      ctx.fillText(label.length > 27 ? `${label.slice(0, 26)}…` : label, w / 2, h / 2);
    });
    const buttonMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.16, 0.19),
      new THREE.MeshBasicMaterial({ map: buttonTexture, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })
    );
    buttonMesh.position.set(0, buttonStartY - index * buttonStep, 0.01);
    buttonMesh.renderOrder = 10001;
    buttonMesh.userData.menuAction = item.onClick;
    vrMenuGroup.add(buttonMesh);
  });

  vrMenuGroup.visible = renderer.xr.isPresenting;
}

function handleVRMenuSelect(controller) {
  if (!renderer.xr.isPresenting || !vrMenuGroup.visible) return;
  const origin = controller.getWorldPosition(new THREE.Vector3());
  const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(
    controller.getWorldQuaternion(new THREE.Quaternion())
  ).normalize();
  vrMenuRaycaster.set(origin, direction);
  const hits = vrMenuRaycaster.intersectObjects(vrMenuGroup.children, false);
  const hit = hits.find(result => typeof result.object.userData.menuAction === 'function');
  if (hit) hit.object.userData.menuAction();
}

function makePanel(title, subtitle = '') {
  overlay.innerHTML = '';
  overlay.style.display = renderer.xr.isPresenting ? 'none' : 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.background = 'rgba(0,0,0,.82)';
  overlay.style.pointerEvents = 'auto';
  vrMenuTitle = title;
  vrMenuSubtitle = subtitle;
  vrMenuButtons = [];

  const panel = document.createElement('div');
  panel.style.cssText = 'width:min(560px,94vw);max-height:90vh;overflow:auto;background:linear-gradient(#332b22,#171513);border:2px solid #a98a58;border-radius:14px;padding:26px;box-shadow:0 12px 50px #000;';

  const heading = document.createElement('h1');
  heading.textContent = title;
  heading.style.cssText = 'font-size:clamp(28px,5vw,44px);margin:0 0 10px;color:#e8c98f;letter-spacing:2px;';
  panel.appendChild(heading);

  if (subtitle) {
    const sub = document.createElement('p');
    sub.textContent = subtitle;
    sub.style.cssText = 'line-height:1.5;color:#ddd;margin:0 0 20px;';
    panel.appendChild(sub);
  }

  overlay.appendChild(panel);
  return panel;
}

function addMenuButton(parent, label, onClick) {
  const button = document.createElement('button');
  button.textContent = label;
  button.style.cssText = 'display:block;width:100%;margin:10px 0;padding:14px 18px;border:1px solid #c5a36b;border-radius:8px;background:#51412e;color:white;font-size:17px;font-weight:bold;cursor:pointer;';
  button.addEventListener('click', onClick);
  parent.appendChild(button);
  vrMenuButtons.push({ label, onClick });
  refreshVRMenu();
  return button;
}

let weaponButtons = null;

function updateWeaponButtons() {
  if (!weaponButtons) return;

  for (const [type, button] of Object.entries(weaponButtons)) {
    button.style.background = type === selectedWeapon ? '#8a6636' : '#51412e';
  }
}

function showSelectionRoom() {
  gameState = 'selecting';

  selectionDifficulty = null;
  selectionWeapon = null;

  // Restore all six selection dummies.
  for (const dummy of selectionDummies) {
    dummy.userData.alive = true;
    dummy.userData.health = 100;
    dummy.userData.maxHealth = 100;
    dummy.visible = true;

    selectionRoom.add(dummy);

    if (dummy.userData.selectionLabel) {
      selectionRoom.add(dummy.userData.selectionLabel);
    }

    updateEnemyHealthBar(dummy);
  }

  // Start with the sword.
  selectWeapon('sword');

  setPlayerPosition(-20, 4.2);
  player.rotation.set(0, 0, 0);

  overlay.style.display = 'none';
  vrMenuTitle = '';
  refreshVRMenu();

  if (renderer.xr.isPresenting) {
    const rightController = controllers.find(
      controller =>
        controller.userData.inputSource?.handedness === 'right'
    );

    if (rightController) {
      grabWeapon(rightController.userData.grip);
    }
  } else {
    heldBy = 'desktop';
    desktopHeld = true;
  }

  setMessage('HIT A DIFFICULTY DUMMY AND A WEAPON DUMMY TO BEGIN');
}
function showMainMenu() {
  gameState = 'selecting';

  selectionDifficulty = null;
  selectionWeapon = null;

  setPlayerPosition(-20, -2.5);
  player.rotation.set(0, 0, 0);

  selectWeapon('sword');

  overlay.style.display = 'none';
  vrMenuTitle = '';
  vrMenuButtons = [];
  refreshVRMenu();

  setMessage('CHOOSE YOUR DIFFICULTY AND WEAPON');
}

function showTrainingMenu() {
  gameState = 'training';

  const panel = makePanel(
    'WEAPONS ROOM',
    'Choose a weapon, then defeat the stationary training raider to enter the Colosseum.'
  );

  const weaponRow = document.createElement('div');
  weaponRow.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;';

  weaponButtons = {};

  for (const type of ['sword', 'axe', 'spear']) {
    const button = addMenuButton(
      weaponRow,
      `${type.toUpperCase()}\n${weaponStats[type].damage} DAMAGE`,
      () => selectWeapon(type)
    );

    button.style.whiteSpace = 'pre-line';
    weaponButtons[type] = button;
  }

  panel.appendChild(weaponRow);
  updateWeaponButtons();

  const instructions = document.createElement('p');
  instructions.textContent = 'Desktop: press 1, 2 or 3 to change weapon. Pick up with E and swing to attack. In VR, use the grip to pick up the weapon.';
  instructions.style.cssText = 'color:#ddd;line-height:1.5;font-size:14px;margin:18px 0 0;';
  panel.appendChild(instructions);

  addMenuButton(panel, 'CONTINUE TRAINING', () => {
    overlay.style.display = 'none';
    vrMenuTitle = '';
    refreshVRMenu();
  });
}

let upgradeDummies = [];

function clearUpgradeDummies() {
  for (const dummy of upgradeDummies) {
    scene.remove(dummy);
    if (dummy.userData.selectionLabel) scene.remove(dummy.userData.selectionLabel);
  }
  upgradeDummies = [];
}

function createChoiceDummy(labelText, x, z, onSelect) {
  const originalData = enemy.userData;
  let dummy;
  enemy.userData = {};
  try {
    dummy = enemy.clone(true);
  } finally {
    enemy.userData = originalData;
  }

  dummy.name = `Choice ${labelText}`;
  dummy.position.set(x, 0, z);
  dummy.scale.setScalar(0.85);
  dummy.userData = {
    alive: true,
    health: 100,
    maxHealth: 100,
    onSelect
  };

  for (const child of [...dummy.children]) {
    if (child.name === 'Enemy Weapon Pivot') dummy.remove(child);
  }
  equipEnemyWeapon('sword', dummy);
  makeHealthBar(dummy);

  const texture = makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#241d16';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5a36b';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, w / 2, h / 2);
  });

  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  label.position.set(x, 3.2, z);
  label.scale.set(2.3, 0.56, 1);

  dummy.userData.selectionLabel = label;
  scene.add(dummy, label);
  return dummy;
}

function showUpgradeMenu() {
  gameState = 'upgrade';
  clearUpgradeDummies();
  overlay.style.display = 'none';
  vrMenuTitle = '';
  refreshVRMenu();

  // Spawn 2 upgrade mannequins in front of the player inside the Colosseum
  upgradeDummies.push(
    createChoiceDummy('+15 HEALTH', ARENA_CENTER.x - 2.2, ARENA_CENTER.z + 2.5, () => {
      clearUpgradeDummies();
      chooseUpgrade('health');
    }),
    createChoiceDummy('+15 DAMAGE', ARENA_CENTER.x + 2.2, ARENA_CENTER.z + 2.5, () => {
      clearUpgradeDummies();
      chooseUpgrade('damage');
    })
  );

  setMessage('BOSS DEFEATED — HIT A MANNEQUIN TO CHOOSE YOUR UPGRADE');
}

function resetSelectionRoom() {
  currentRound = 1;
  currentWave = 1;
  wavesThisRound = 1;
  playerStats.enemiesKilled = 0;
  playerStats.roundsCompleted = 0;
  playerStats.damageBonus = 0;
  playerHealth = playerStats.maxHealth;
  updateHUD();
  showSelectionRoom();
}
let deathReturnDummy = null;

function clearDeathReturnDummy() {
  if (!deathReturnDummy) return;
  scene.remove(deathReturnDummy);
  if (deathReturnDummy.userData.selectionLabel) {
    scene.remove(deathReturnDummy.userData.selectionLabel);
  }
  deathReturnDummy = null;
}

function showDeathScreen() {
  gameState = 'dead';
  updateHUD();
  clearUpgradeDummies();
  clearDeathReturnDummy();

  const panel = makePanel('YOU DIED', 'Hit the mannequin in front of you to return to the selection room.');

  // Move overlay to the top middle with a translucent background
  overlay.style.alignItems = 'flex-start';
  overlay.style.paddingTop = '24px';
  overlay.style.background = 'rgba(0, 0, 0, 0.15)';
  overlay.style.pointerEvents = 'none';
  panel.style.background = 'rgba(25, 21, 18, 0.65)';
  panel.style.padding = '16px 24px';

  const stats = document.createElement('p');
  stats.style.cssText = 'font-size:18px;line-height:1.6;color:#eee;margin:8px 0 0;';
  stats.textContent = `Enemies killed: ${playerStats.enemiesKilled}\nRounds completed: ${playerStats.roundsCompleted}`;
  stats.style.whiteSpace = 'pre-line';
  panel.appendChild(stats);

  // Keep the overlay hidden in VR so the mannequin is clear to hit
  if (renderer.xr.isPresenting) {
    overlay.style.display = 'none';
    vrMenuTitle = '';
    refreshVRMenu();
  }

  // Place player facing the return mannequin inside the Colosseum
  setPlayerPosition(ARENA_CENTER.x, ARENA_CENTER.z + 5.5);
  player.rotation.set(0, 0, 0);

  deathReturnDummy = createChoiceDummy(
    'RETURN TO START',
    ARENA_CENTER.x,
    ARENA_CENTER.z + 2.5,
    () => {
      clearDeathReturnDummy();
      overlay.style.display = 'none';
      resetSelectionRoom();
    }
  );

  setMessage(`YOU DIED — KILLED: ${playerStats.enemiesKilled} | ROUNDS: ${playerStats.roundsCompleted} — HIT MANNEQUIN TO RESTART`);
}
  clearUpgradeDummies();
  clearDeathReturnDummy();

  const panel = makePanel('YOU DIED', 'Hit the mannequin in front of you to return to the selection room.');

  const stats = document.createElement('p');
  stats.style.cssText = 'font-size:18px;line-height:1.8;color:#eee;';
  stats.textContent = `Enemies killed: ${playerStats.enemiesKilled}\nRounds completed: ${playerStats.roundsCompleted}`;
  stats.style.whiteSpace = 'pre-line';
  panel.appendChild(stats);

  // Keep the overlay hidden in VR so the mannequin is clear to hit
  if (renderer.xr.isPresenting) {
    overlay.style.display = 'none';
    vrMenuTitle = '';
    refreshVRMenu();
  }

  deathReturnDummy = createChoiceDummy(
    'RETURN TO START',
    player.position.x,
    player.position.z - 2.6,
    () => {
      clearDeathReturnDummy();
      overlay.style.display = 'none';
      resetSelectionRoom();
    }
  );

  setMessage(`YOU DIED — KILLED: ${playerStats.enemiesKilled} | ROUNDS: ${playerStats.roundsCompleted} — HIT MANNEQUIN TO RESTART`);
}

let roundWaveEl = document.querySelector('#roundWave');
if (!roundWaveEl && hud) {
  roundWaveEl = document.createElement('div');
  roundWaveEl.id = 'roundWave';
  roundWaveEl.style.cssText = 'font-weight:bold;color:#e8c98f;margin-bottom:6px;font-size:16px;';
  hud.prepend(roundWaveEl);
}

function getRoundWaveText() {
  if (gameState !== 'arena') return '';
  if (currentRound % 10 === 0) return `ROUND ${currentRound} — BOSS FIGHT`;
  return `ROUND ${currentRound} — WAVE ${currentWave} / ${wavesThisRound}`;
}

function updateHUD() {
  const statusText = getRoundWaveText();

  if (roundWaveEl) {
    roundWaveEl.textContent = statusText;
    roundWaveEl.style.display = statusText ? 'block' : 'none';
  }

  playerHealthEl.textContent = `Player health: ${Math.ceil(playerHealth)} / ${playerStats.maxHealth}`;

  if (vrHealthContext) {
    vrHealthContext.clearRect(0, 0, 512, 128);
    vrHealthContext.fillStyle = 'rgba(15,15,15,.86)';
    vrHealthContext.fillRect(0, 0, 512, 128);
    vrHealthContext.textAlign = 'center';
    vrHealthContext.textBaseline = 'middle';

    if (statusText) {
      vrHealthContext.fillStyle = currentRound % 10 === 0 ? '#ff6b57' : '#e8c98f';
      vrHealthContext.font = 'bold 28px Arial';
      vrHealthContext.fillText(statusText, 256, 36);
      vrHealthContext.fillStyle = '#fff';
      vrHealthContext.font = 'bold 38px Arial';
      vrHealthContext.fillText(`HEALTH ${Math.ceil(playerHealth)} / ${playerStats.maxHealth}`, 256, 86);
    } else {
      vrHealthContext.fillStyle = '#fff';
      vrHealthContext.font = 'bold 44px Arial';
      vrHealthContext.fillText(`HEALTH ${Math.ceil(playerHealth)} / ${playerStats.maxHealth}`, 256, 64);
    }

    vrHealthTexture.needsUpdate = true;
  }
}

const vrHealthCanvas = document.createElement('canvas');
vrHealthCanvas.width = 512;
vrHealthCanvas.height = 128;
const vrHealthContext = vrHealthCanvas.getContext('2d');
const vrHealthTexture = new THREE.CanvasTexture(vrHealthCanvas);

const vrHealthDisplay = new THREE.Mesh(
  new THREE.PlaneGeometry(0.82, 0.2),
  new THREE.MeshBasicMaterial({
    map: vrHealthTexture,
    transparent: true,
    depthTest: false
  })
);

vrHealthDisplay.position.set(0, -0.4, -1.2);
vrHealthDisplay.renderOrder = 999;
camera.add(vrHealthDisplay);

function setMessage(text) {
  messageEl.textContent = text;
}

function resetEnemyAttack(target) {
  target.userData.attackActive = false;
  target.userData.attackTimer = 0;
  target.userData.attackHasHit = false;
  target.userData.clashRecovery = 0;

  if (target.userData.weaponPivot) {
    target.userData.weaponPivot.rotation.set(0, 0, 0);
    target.userData.weaponPivot.position.z = 0.12;
  }
}

function createEnemy({ boss = false, index = 0, position }) {
  // The training enemy stores references to its health bar and weapon pivot in
  // userData. Three.js JSON-clones userData, so temporarily clear those refs
  // while cloning the visual model to avoid a circular-reference clone failure.
  const originalEnemyUserData = enemy.userData;
  let foe;
  enemy.userData = {};
  try {
    foe = enemy.clone(true);
  } finally {
    enemy.userData = originalEnemyUserData;
  }

  foe.name = boss ? 'Colosseum Champion' : `Raider ${nextEnemyId}`;
  foe.visible = true;
  foe.userData.isTrainingDummy = false;
  foe.userData.id = nextEnemyId++;
  foe.userData.isBoss = boss;
  foe.userData.alive = true;
  foe.userData.maxHealth = (enemyBaseHealth + enemyHealthBonus) * (boss ? 2 : 1);
  foe.userData.health = foe.userData.maxHealth;
  foe.userData.baseDamage = (enemyBaseDamage + enemyDamageBonus) * (boss ? 2 : 1);
  foe.userData.nextAttack = performance.now() / 1000 + 1.1 + Math.random() * 0.8;
  foe.userData.attackDuration = 0.65;
  foe.userData.attackActive = false;
  foe.userData.attackTimer = 0;
  foe.userData.attackHasHit = false;
  foe.userData.clashRecovery = 0;
  foe.userData.lastDamageTime = 0;
  foe.scale.setScalar(boss ? 1.18 : 1);
  foe.position.copy(position);
  foe.rotation.set(0, 0, 0);

  for (const child of [...foe.children]) {
    if (child.name === 'Enemy Weapon Pivot') foe.remove(child);
  }

  const enemyWeaponChoices = ['sword', 'axe', 'spear'].filter(type => type !== selectedWeapon);
  const weaponType = enemyWeaponChoices[index % enemyWeaponChoices.length];

  equipEnemyWeapon(weaponType, foe);
  makeHealthBar(foe);
  scene.add(foe);
  activeEnemies.push(foe);

  return foe;
}

function clearActiveEnemies() {
  for (const foe of activeEnemies) scene.remove(foe);
  activeEnemies = [];
}

function setPlayerPosition(x, z) {
  player.position.set(x, 0, z);
}

function startRun(selectedDifficulty) {
  setArenaAmbience(false);
  difficulty = selectedDifficulty;

  const settings = difficultySettings[difficulty];

  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
  } catch (_) {
    // Audio is optional.
  }

  playerStats.maxHealth = settings.playerHealth;
  playerStats.damageBonus = 0;
  playerStats.enemiesKilled = 0;
  playerStats.roundsCompleted = 0;

  playerHealth = playerStats.maxHealth;
  playerDamage = weaponStats[selectedWeapon].damage;

  enemyBaseDamage = settings.enemyDamage;
  enemyHealthBonus = settings.enemyHealthBonus;
  enemyDamageBonus = 0;
  enemyBaseHealth = {
  easy: 200,
  medium: 300,
  hard: 450
}[difficulty];

  enemiesPerWave = settings.enemies;

  currentRound = 1;
  currentWave = 1;
  wavesThisRound = 1;

  clearActiveEnemies();
  scene.add(enemy);

  enemy.position.set(0, 0, -0.2);
  enemy.visible = true;
  enemy.userData.health = enemyBaseHealth;
  enemy.userData.maxHealth = enemyBaseHealth;
  enemy.userData.alive = true;
  enemy.userData.isTrainingDummy = true;
  enemy.userData.weaponPivot = null;

  equipEnemyWeapon('sword', enemy);
  makeHealthBar(enemy);

  setPlayerPosition(0, -2.5);
  player.rotation.set(0, 0, 0);

  playerHealth = playerStats.maxHealth;
  updateHUD();

  gameState = 'training';
  overlay.style.display = 'none';
  vrMenuTitle = '';
  refreshVRMenu();

  setMessage(`${difficulty.toUpperCase()} MODE - DEFEAT THE TRAINING RAIDER`);
  
}

function beginColosseum() {
  setArenaAmbience(true);
  scene.remove(enemy);
  clearActiveEnemies();

  setPlayerPosition(ARENA_CENTER.x, ARENA_CENTER.z + 7.0);
  player.rotation.y = 0;

  gameState = 'arena';
  currentRound = 1;
  currentWave = 1;
  wavesThisRound = 1;

  startWave();
  overlay.style.display = 'none';
  vrMenuTitle = '';
  refreshVRMenu();

  helpEl.textContent = 'Desktop: WASD move · Mouse look · E pick up/drop · 1/2/3 weapon. VR: left stick move · right stick turn · A jump · grip pick up/drop.';
}

function startWave() {
  clearActiveEnemies();
  gameState = 'arena';

  const bossRound = currentRound % 10 === 0;
  const count = bossRound ? 1 : enemiesPerWave;
  const spawnRadius = bossRound ? 6 : 5.5;

  for (let i = 0; i < count; i++) {
    const angle = Math.PI / 2 + (Math.PI * 2 * i / count);

    const pos = new THREE.Vector3(
      ARENA_CENTER.x + Math.cos(angle) * spawnRadius,
      0,
      ARENA_CENTER.z + Math.sin(angle) * spawnRadius
    );

    createEnemy({
      boss: bossRound,
      index: i,
      position: pos
    });
  }

  setMessage(
    bossRound
      ? `ROUND ${currentRound} - BOSS FIGHT`
      : `ROUND ${currentRound} - WAVE ${currentWave}/${wavesThisRound}`
  );
  updateHUD();
}

function finishWave() {
  if (gameState !== 'arena') return;

  playerHealth = Math.min(playerStats.maxHealth, playerHealth + 50);
  updateHUD();

  if (currentWave < wavesThisRound) {
    currentWave++;
    transitionTimer = 2.0;
    setMessage('WAVE CLEARED - +50 HEALTH. NEXT WAVE IN A MOMENT.');
  } else {
    playerHealth = playerStats.maxHealth;
    updateHUD();

    playerStats.roundsCompleted++;

    if (currentRound % 10 === 0) {
      showUpgradeMenu();
      setMessage('BOSS DEFEATED - CHOOSE YOUR UPGRADE');
    } else {
      currentRound++;
      wavesThisRound = currentRound % 10;
      currentWave = 1;
      transitionTimer = 10;

      setMessage(
        `ROUND COMPLETE - FULL HEALTH RESTORED. 10-SECOND BREAK BEFORE ROUND ${currentRound}.`
      );
    }
  }
}

function chooseUpgrade(type) {
  if (gameState !== 'upgrade') return;

  if (type === 'health') {
    playerStats.maxHealth += 15;
    playerHealth = playerStats.maxHealth;
    enemyHealthBonus += 10;
  } else {
    playerStats.damageBonus += 15;
    playerDamage = weaponStats[selectedWeapon].damage + playerStats.damageBonus;
    enemyDamageBonus += 10;
  }

  enemiesPerWave += 2;

  currentRound = 1;
  currentWave = 1;
  wavesThisRound = 1;

  updateHUD();

  setPlayerPosition(ARENA_CENTER.x, ARENA_CENTER.z + 7.0);
  player.rotation.y = 0;

  transitionTimer = 10;
  gameState = 'arena';
  overlay.style.display = 'none';
  vrMenuTitle = '';
  refreshVRMenu();

  setMessage(
    type === 'health'
      ? 'MAX HEALTH +15. ENEMIES GAIN +10 HEALTH.'
      : 'DAMAGE +15. ENEMIES GAIN +10 DAMAGE.'
  );
}

function damagePlayer(amount) {
  if (playerHealth <= 0 || gameState !== 'arena') return;

  playerHealth = Math.max(0, playerHealth - amount);
  updateHUD();

  if (playerHealth <= 0) {
    clearActiveEnemies();
    showDeathScreen();
  }
}

function damageEnemy(target, amount) {
  if (!target || !target.userData.alive) return;

  target.userData.health = Math.max(0, target.userData.health - amount);
  updateEnemyHealthBar(target);

  if (target.userData.health <= 0) {
    target.userData.alive = false;
    scene.remove(target);
    activeEnemies = activeEnemies.filter(item => item !== target);
    playerStats.enemiesKilled++;

    if (activeEnemies.length === 0) finishWave();
  }
}

function damageSelectionDummy(target, amount) {
  if (gameState !== 'selecting' || !target.userData.alive) return;

  target.userData.health = Math.max(0, target.userData.health - amount);
  updateEnemyHealthBar(target);

  if (target.userData.health > 0) return;

  target.userData.alive = false;

  const type = target.userData.selectionType;
  const value = target.userData.selectionValue.toLowerCase();

  if (type === 'difficulty') {
    selectionDifficulty = value;
    setMessage(`${value.toUpperCase()} DIFFICULTY SELECTED`);
  } else {
    selectionWeapon = value;
    selectWeapon(value);
    setMessage(`${value.toUpperCase()} SELECTED`);
  }

  // Remove the other two dummies in this category.
for (const dummy of selectionDummies) {
  if (
    dummy !== target &&
    dummy.userData.selectionType === type
  ) {
    dummy.userData.alive = false;
    selectionRoom.remove(dummy);
    selectionRoom.remove(dummy.userData.selectionLabel);
  }
}

selectionRoom.remove(target);
selectionRoom.remove(target.userData.selectionLabel);

  if (selectionDifficulty && selectionWeapon) {
    setMessage('CHOICES COMPLETE - PREPARING TRAINING...');
    startRun(selectionDifficulty);
  }
}
function damageTrainingDummy(amount) {
  if (gameState !== 'training' || !enemy.userData.alive) return;

  enemy.userData.health = Math.max(0, enemy.userData.health - amount);
  updateEnemyHealthBar(enemy);

  if (enemy.userData.health <= 0) {
    enemy.userData.alive = false;
    playerStats.enemiesKilled++;
    enemy.visible = false;
    gameState = 'transition';
    transitionTimer = 2.5;
    setMessage('TRAINING COMPLETE - ENTERING THE COLOSSEUM');
  }
}

function resetToTraining() {
  startRun(difficulty);
}

function getPlayerWeaponSegment() {
  sword.updateMatrixWorld(true);

  const grip = sword.localToWorld(new THREE.Vector3(0, 0.42, 0));
  const tipLength =
    selectedWeapon === 'spear' ? -1.25 :
    selectedWeapon === 'axe' ? -0.72 :
    -0.62;

  const tip = sword.localToWorld(new THREE.Vector3(0, tipLength, 0));

  return { start: grip, end: tip };
}

function getEnemyWeaponSegment(foe) {
  const pivot = foe.userData.weaponPivot;
  if (!pivot) return null;

  foe.updateMatrixWorld(true);
  pivot.updateMatrixWorld(true);

  const offset = {
    sword: 0.72,
    axe: 0.58,
    spear: 0.55
  }[foe.userData.weaponType] || 0.72;

  const start = pivot.localToWorld(new THREE.Vector3(0, 0.45 - offset, 0));
  const end = pivot.localToWorld(new THREE.Vector3(0, -0.65 - offset, 0));

  if (foe.userData.weaponType === 'spear') {
    end.add(
      new THREE.Vector3(0, -0.4, 0).applyQuaternion(
        pivot.getWorldQuaternion(new THREE.Quaternion())
      )
    );
  }

  return { start, end };
}

function segmentDistance(p1, q1, p2, q2) {
  const d1 = q1.clone().sub(p1);
  const d2 = q2.clone().sub(p2);
  const r = p1.clone().sub(p2);

  const a = d1.dot(d1);
  const e = d2.dot(d2);
  const f = d2.dot(r);

  let s = 0;
  let t = 0;

  if (a <= 1e-7 && e <= 1e-7) return p1.distanceTo(p2);

  if (a <= 1e-7) {
    t = THREE.MathUtils.clamp(f / e, 0, 1);
  } else {
    const c = d1.dot(r);

    if (e <= 1e-7) {
      s = THREE.MathUtils.clamp(-c / a, 0, 1);
    } else {
      const b = d1.dot(d2);
      const denom = a * e - b * b;

      if (Math.abs(denom) > 1e-7) {
        s = THREE.MathUtils.clamp((b * f - c * e) / denom, 0, 1);
      }

      t = (b * s + f) / e;

      if (t < 0) {
        t = 0;
        s = THREE.MathUtils.clamp(-c / a, 0, 1);
      } else if (t > 1) {
        t = 1;
        s = THREE.MathUtils.clamp((b - c) / a, 0, 1);
      }
    }
  }

  return p1.clone().addScaledVector(d1, s).distanceTo(
    p2.clone().addScaledVector(d2, t)
  );
}

function playerBlocksEnemy(foe) {
  if (!heldBy) return false;

  const playerSegment = getPlayerWeaponSegment();
  const enemySegment = getEnemyWeaponSegment(foe);

  if (!enemySegment) return false;

  const blockRadius = 0.13 * weaponStats[selectedWeapon].blockStrength + 0.045;

  return segmentDistance(
    playerSegment.start,
    playerSegment.end,
    enemySegment.start,
    enemySegment.end
  ) < blockRadius;
}

function getWeaponTipWorld() {
  return getPlayerWeaponSegment().end;
}

function grabWeapon(holder) {
  heldBy = holder;
  desktopHeld = false;
  swordIsFlying = false;

  if (sword.parent) sword.parent.remove(sword);

  holder.add(sword);
  sword.position.set(0, 0, -0.72);
  sword.rotation.set(Math.PI / 2, 0, 0);

  previousWeaponTip.copy(getWeaponTipWorld());
  previousTipReady = true;

  setMessage(`${selectedWeapon.toUpperCase()} PICKED UP`);
}

function dropWeapon() {
  if (!heldBy || heldBy === 'desktop') return;

  const worldPos = sword.getWorldPosition(new THREE.Vector3());
  const worldQuat = sword.getWorldQuaternion(new THREE.Quaternion());

  heldBy.remove(sword);
  scene.add(sword);

  sword.position.copy(worldPos);
  sword.quaternion.copy(worldQuat);

  heldBy = null;
  previousTipReady = false;

  setMessage('WEAPON DROPPED');
}

function toggleDesktopWeapon() {
  if (desktopHeld) {
    desktopHeld = false;
    heldBy = null;

    const q = camera.getWorldQuaternion(new THREE.Quaternion());
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(q);

    sword.position.copy(camera.getWorldPosition(new THREE.Vector3())).addScaledVector(forward, 0.9);
    sword.position.y -= 0.25;
    sword.quaternion.copy(q);

    previousTipReady = false;
    setMessage('WEAPON DROPPED');
    return;
  }

  const camPos = camera.getWorldPosition(new THREE.Vector3());
  const weaponPos = sword.getWorldPosition(new THREE.Vector3());

  if (weaponPos.distanceTo(camPos) < 2.6) {
    desktopHeld = true;
    heldBy = 'desktop';
    previousWeaponTip.copy(getWeaponTipWorld());
    previousTipReady = true;
    setMessage(`${selectedWeapon.toUpperCase()} PICKED UP`);
  } else {
    setMessage('MOVE CLOSER TO THE WEAPON AND PRESS E');
  }
}

function throwWeapon(holder) {
  const worldPos = sword.getWorldPosition(new THREE.Vector3());
  const worldQuat = sword.getWorldQuaternion(new THREE.Quaternion());

  holder.remove(sword);
  scene.add(sword);

  sword.position.copy(worldPos);
  sword.quaternion.copy(worldQuat);

  thrownSwordVelocity.copy(holder.userData.velocity || new THREE.Vector3()).multiplyScalar(1.5);

  if (thrownSwordVelocity.length() > 14) {
    thrownSwordVelocity.setLength(14);
  }

  thrownSwordSpin.set(
    thrownSwordVelocity.z * 2,
    thrownSwordVelocity.x * 2,
    thrownSwordVelocity.y * 2
  );

  heldBy = null;
  previousTipReady = false;
  swordIsFlying = true;

  setMessage('WEAPON THROWN');
}

// CONTROLLER SETUP

for (let i = 0; i < 2; i++) {
  const controller = renderer.xr.getController(i);
  player.add(controller);
  controllers.push(controller);

  const grip = renderer.xr.getControllerGrip(i);
  player.add(grip);

  grip.userData.lastPosition = new THREE.Vector3();
  grip.userData.velocity = new THREE.Vector3();
  grip.userData.hasLastPosition = false;

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8),
    new THREE.MeshStandardMaterial({
      color: i === 0 ? 0x5a91c9 : 0x9b6ac7
    })
  );

  grip.add(marker);
  controller.userData.grip = grip;

  controller.addEventListener('connected', event => {
    controller.userData.inputSource = event.data;
    if (
      event.data.handedness === 'right' &&
      (gameState === 'selecting' || gameState === 'training') &&
      (!heldBy || heldBy === 'desktop')
    ) {
      grabWeapon(grip);
    }
  });

  controller.addEventListener('selectstart', () => {
    handleVRMenuSelect(controller);
  });

  controller.addEventListener('squeezestart', () => {
    if (heldBy === grip) {
      if (grip.userData.velocity.length() > 4.5) {
        throwWeapon(grip);
      } else {
        dropWeapon();
      }
    } else if (!heldBy) {
      grabWeapon(grip);
    }
  });
}

// DESKTOP CONTROLS

window.addEventListener('keydown', event => {
  keys[event.code] = true;

  if (event.repeat) return;

  if (event.code === 'KeyE') toggleDesktopWeapon();
  if (event.code === 'Digit1') selectWeapon('sword');
  if (event.code === 'Digit2') selectWeapon('axe');
  if (event.code === 'Digit3') selectWeapon('spear');
});

window.addEventListener('keyup', event => {
  keys[event.code] = false;
});

canvas.addEventListener('click', () => {
  if (
    !renderer.xr.isPresenting &&
    canvas.requestPointerLock &&
    gameState !== 'menu' &&
    gameState !== 'upgrade' &&
    gameState !== 'dead'
  ) {
    canvas.requestPointerLock();
  }
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === canvas;
});

document.addEventListener('mousemove', event => {
  if (!pointerLocked || renderer.xr.isPresenting) return;

  yaw -= event.movementX * 0.002;
  pitch = THREE.MathUtils.clamp(
    pitch - event.movementY * 0.002,
    -1.2,
    1.2
  );

  camera.rotation.set(pitch, yaw, 0, 'YXZ');
});

// ENTER VR BUTTON

enterButton.addEventListener('click', async () => {
  if (!navigator.xr) {
    setMessage('WEBXR IS UNAVAILABLE. OPEN THIS PAGE IN QUEST BROWSER OVER HTTPS.');
    return;
  }

  try {
    const supported = await navigator.xr.isSessionSupported('immersive-vr');

    if (!supported) {
      setMessage('IMMERSIVE VR IS NOT SUPPORTED BY THIS BROWSER.');
      return;
    }

    const session = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor', 'bounded-floor', 'dom-overlay'],
      domOverlay: { root: document.body }
    });

    await renderer.xr.setSession(session);
    overlay.style.display = 'none';
    vrMenuGroup.visible = Boolean(vrMenuTitle);
    refreshVRMenu();

    session.addEventListener('end', () => {
      vrMenuGroup.visible = false;
      if (gameState === 'menu' || gameState === 'training' || gameState === 'upgrade' || gameState === 'dead') {
        overlay.style.display = 'flex';
      }
    });

    helpEl.textContent = 'VR: Point a controller at menu buttons and press the trigger. Left stick move · Right stick turn · A jump · Grip pick up/drop.';
  } catch (error) {
    setMessage(`COULD NOT START VR: ${error.message}`);
  }
});

function updatePlayerMovement(dt) {
  if (!renderer.xr.isPresenting) {
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(
      camera.getWorldQuaternion(new THREE.Quaternion())
    );

    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3()
      .crossVectors(forward, new THREE.Vector3(0, 1, 0))
      .negate();

    const movement = new THREE.Vector3();

    if (keys.KeyW) movement.add(forward);
    if (keys.KeyS) movement.sub(forward);
    if (keys.KeyD) movement.add(right);
    if (keys.KeyA) movement.sub(right);

    if (movement.lengthSq()) {
      player.position.addScaledVector(movement.normalize(), 3 * dt);
    }
  } else {
    let leftX = 0;
    let leftY = 0;
    let rightX = 0;
    let jumpButton = false;

    for (const controller of controllers) {
      const input = controller.userData.inputSource;
      if (!input?.gamepad) continue;

      const axes = input.gamepad.axes;
      const sx = axes.length >= 4 ? axes[2] : axes[0];
      const sy = axes.length >= 4 ? axes[3] : axes[1];

      if (input.handedness === 'left') {
        leftX = sx || 0;
        leftY = sy || 0;
      }

      if (input.handedness === 'right') {
        rightX = sx || 0;
        const buttons = input.gamepad.buttons;
        jumpButton = !!((buttons[4] || buttons[3])?.pressed);
      }
    }

    const movement = new THREE.Vector3(leftX, 0, leftY);

    if (movement.length() >= vrDeadzone) {
      movement.normalize().applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.rotation.y
      );

      player.position.addScaledVector(movement, vrMoveSpeed * dt);
    }

    if (Math.abs(rightX) > vrDeadzone) {
      player.rotation.y -= rightX * vrTurnSpeed * dt;
    }

    if (jumpButton && !jumpPressed && player.position.y <= 0.001) {
      jumpVelocity = 4.5;
    }

    jumpPressed = jumpButton;

    if (player.position.y > 0 || jumpVelocity > 0) {
      jumpVelocity -= 12 * dt;
      player.position.y = Math.max(0, player.position.y + jumpVelocity * dt);

      if (player.position.y === 0) jumpVelocity = 0;
    }
  }

   if (gameState === 'arena') {
    const dx = player.position.x - ARENA_CENTER.x;
    const dz = player.position.z - ARENA_CENTER.z;
    const distance = Math.hypot(dx, dz);

    if (distance > ARENA_RADIUS - 0.65) {
      const scale = (ARENA_RADIUS - 0.65) / distance;
      player.position.x = ARENA_CENTER.x + dx * scale;
      player.position.z = ARENA_CENTER.z + dz * scale;
    }
  } else if (gameState === 'selecting') {
    player.position.x = THREE.MathUtils.clamp(player.position.x, -25.2, -14.8);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -5.2, 5.2);
  } else {
    player.position.x = THREE.MathUtils.clamp(player.position.x, -5.2, 5.2);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -5.2, 5.2);
  }
}


function animateEnemyWeapon(foe, dt, now, distance) {
  const pivot = foe.userData.weaponPivot;
  if (!pivot) return;

  const stats = foe.userData.weaponStats;

  if (foe.userData.clashRecovery > 0) {
    foe.userData.clashRecovery = Math.max(0, foe.userData.clashRecovery - dt);
    pivot.rotation.z = 0.55 * (foe.userData.clashRecovery / 0.22);
  }

  if (
    !foe.userData.attackActive &&
    now >= foe.userData.nextAttack &&
    distance <= stats.reach + 0.4
  ) {
    foe.userData.attackActive = true;
    foe.userData.attackTimer = 0;
    foe.userData.attackHasHit = false;
    foe.userData.nextAttack = now + 1.6 / stats.attackSpeed;
  }

  if (!foe.userData.attackActive) return;

  foe.userData.attackTimer += dt * stats.attackSpeed;

  const progress = foe.userData.attackTimer / foe.userData.attackDuration;
  const type = foe.userData.weaponType;

  if (type === 'sword') {
    if (progress < 0.35) {
      pivot.rotation.z = -0.9 * progress / 0.35;
    } else if (progress < 0.65) {
      pivot.rotation.z = -0.9 + ((progress - 0.35) / 0.3) * 1.8;
    } else {
      pivot.rotation.z = 0.9 * (1 - (progress - 0.65) / 0.35);
    }
  } else if (type === 'axe') {
    if (progress < 0.4) {
      pivot.rotation.z = -1.2 * progress / 0.4;
    } else if (progress < 0.7) {
      pivot.rotation.z = -1.2 + ((progress - 0.4) / 0.3) * 2.0;
    } else {
      pivot.rotation.z = 0.8 * (1 - (progress - 0.7) / 0.3);
    }
  } else {
    if (progress < 0.3) {
      pivot.rotation.x = -0.15 * progress / 0.3;
    } else if (progress < 0.6) {
      const thrust = (progress - 0.3) / 0.3;
      pivot.rotation.x = -0.15 + thrust * 0.3;
      pivot.position.z = 0.12 + thrust * 0.5;
    } else {
      const recovery = (progress - 0.6) / 0.4;
      pivot.rotation.x = 0.15 * (1 - recovery);
      pivot.position.z = 0.62 - recovery * 0.5;
    }
  }

  if (
    progress >= 0.35 &&
    progress <= 0.85 &&
    !foe.userData.attackHasHit
  ) {
    if (playerBlocksEnemy(foe)) {
      foe.userData.attackHasHit = true;
      foe.userData.attackActive = false;
      foe.userData.clashRecovery = 0.22;

      pivot.rotation.set(0, 0, 0);
      pivot.position.z = 0.12;

      playClashSound();
      setMessage('WEAPON CLASH - ATTACK BLOCKED');
    } else if (progress >= 0.45 && progress <= 0.68) {
      const playerPos = camera.getWorldPosition(new THREE.Vector3());
      const foePos = foe.position.clone();

      if (playerPos.distanceTo(foePos) <= stats.reach + 1.1) {
        damagePlayer(foe.userData.baseDamage * stats.damageMultiplier);
      }

      foe.userData.attackHasHit = true;
    }
  }

  if (progress >= 1) {
    foe.userData.attackActive = false;
    pivot.rotation.set(0, 0, 0);
    pivot.position.z = 0.12;
  }
}

function updateEnemies(dt, now) {
  const playerPos = camera.getWorldPosition(new THREE.Vector3());
  playerPos.y = 0;

  for (const foe of [...activeEnemies]) {
    if (!foe.userData.alive) continue;

    const direction = playerPos.clone().sub(foe.position);
    direction.y = 0;

    const distance = direction.length();

    if (distance > 0.01) {
      foe.rotation.y = Math.atan2(direction.x, direction.z);
    }

    const stats = foe.userData.weaponStats;

    if (distance > stats.reach * 0.72 && !foe.userData.attackActive) {
      direction.normalize();

      const speed = foe.userData.isBoss ? 2.7 : 2.4;
      foe.position.addScaledVector(direction, speed * dt);

      const dx = foe.position.x - ARENA_CENTER.x;
      const dz = foe.position.z - ARENA_CENTER.z;
      const d = Math.hypot(dx, dz);

      if (d > ARENA_RADIUS - 1.2) {
        foe.position.x = ARENA_CENTER.x + dx / d * (ARENA_RADIUS - 1.2);
        foe.position.z = ARENA_CENTER.z + dz / d * (ARENA_RADIUS - 1.2);
      }
    }

    if (foe.userData.healthBar) {
      foe.userData.healthBar.lookAt(playerPos);
    }

    animateEnemyWeapon(foe, dt, now, distance);
  }
}

function updatePlayerWeapon(dt, now) {
  if (!heldBy) {
    previousTipReady = false;
    return;
  }

  const currentTip = getWeaponTipWorld();

  if (previousTipReady) {
    const speed = currentTip.distanceTo(previousWeaponTip) / Math.max(dt, 0.001);

    if (speed > 1.1 && now - lastPlayerHit > 0.25) {
      let hitTarget = null;
      let nearest = Infinity;

      const targets =
        gameState === 'selecting'
          ? selectionDummies.filter(dummy => dummy.userData.alive)
          : gameState === 'upgrade'
            ? upgradeDummies.filter(dummy => dummy.userData.alive)
            : gameState === 'dead'
              ? (deathReturnDummy && deathReturnDummy.userData.alive ? [deathReturnDummy] : [])
              : gameState === 'training'
                ? (enemy.userData.alive ? [enemy] : [])
                : activeEnemies;

      for (const target of targets) {
        const center = target.getWorldPosition(new THREE.Vector3()).add(
          new THREE.Vector3(0, 1.05, 0)
        );

        const distance = pointToSegmentDistance(
          center,
          previousWeaponTip,
          currentTip
        );

        if (
          distance < (selectedWeapon === 'spear' ? 0.62 : 0.58) &&
          distance < nearest
        ) {
          nearest = distance;
          hitTarget = target;
        }
      }

      if (hitTarget) {
        const multiplier = THREE.MathUtils.clamp(speed / 3, 0.5, 2);
        const damage = playerDamage * multiplier;

        if (gameState === 'selecting') {
          damageSelectionDummy(hitTarget, damage);
        } else if (gameState === 'upgrade' || gameState === 'dead') {
          hitTarget.userData.health = Math.max(0, hitTarget.userData.health - damage);
          updateEnemyHealthBar(hitTarget);
          if (hitTarget.userData.health <= 0 && hitTarget.userData.alive) {
            hitTarget.userData.alive = false;
            if (hitTarget.userData.onSelect) hitTarget.userData.onSelect();
          }
        } else if (gameState === 'training') {
          damageTrainingDummy(damage);
        } else if (gameState === 'arena') {
          damageEnemy(hitTarget, damage);
        }

        lastPlayerHit = now;
      }
    }
  }

  previousWeaponTip.copy(currentTip);
  previousTipReady = true;
}

function pointToSegmentDistance(point, start, end) {
  const segment = end.clone().sub(start);
  const lengthSq = segment.lengthSq();

  if (lengthSq < 1e-8) return point.distanceTo(start);

  const t = THREE.MathUtils.clamp(
    point.clone().sub(start).dot(segment) / lengthSq,
    0,
    1
  );

  return point.distanceTo(start.clone().addScaledVector(segment, t));
}

// AUDIO

let audioContext = null;
let crowdSource = null;
let crowdGain = null;
let crowdFilter = null;

function setArenaAmbience(enabled) {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    if (!crowdSource) {
      const length = audioContext.sampleRate * 3;
      const buffer = audioContext.createBuffer(
        1,
        length,
        audioContext.sampleRate
      );

      const data = buffer.getChannelData(0);

      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.32;
      }

      crowdSource = audioContext.createBufferSource();
      crowdSource.buffer = buffer;
      crowdSource.loop = true;

      crowdFilter = audioContext.createBiquadFilter();
      crowdFilter.type = 'bandpass';
      crowdFilter.frequency.value = 620;
      crowdFilter.Q.value = 0.55;

      crowdGain = audioContext.createGain();
      crowdGain.gain.value = 0;

      crowdSource.connect(crowdFilter).connect(crowdGain).connect(audioContext.destination);
      crowdSource.start();

      const murmurLfo = audioContext.createOscillator();
      const murmurDepth = audioContext.createGain();
      murmurLfo.frequency.value = 0.18;
      murmurDepth.gain.value = 180;
      murmurLfo.connect(murmurDepth).connect(crowdFilter.frequency);
      murmurLfo.start();
    }

    crowdGain.gain.cancelScheduledValues(audioContext.currentTime);
    crowdGain.gain.setTargetAtTime(
      enabled ? 0.035 : 0,
      audioContext.currentTime,
      0.8
    );
  } catch (_) {
    // Ambient audio is optional.
  }
}
function playClashSound() {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      180,
      audioContext.currentTime + 0.12
    );

    gain.gain.setValueAtTime(0.16, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.13
    );

    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + 0.14);
  } catch (_) {
    // Audio is optional.
  }
}

function updateThrownWeapon(dt) {
  if (!swordIsFlying || heldBy) return;

  thrownSwordVelocity.y -= 9.8 * dt;

  sword.position.addScaledVector(thrownSwordVelocity, dt);

  sword.rotation.x += thrownSwordSpin.x * dt;
  sword.rotation.y += thrownSwordSpin.y * dt;
  sword.rotation.z += thrownSwordSpin.z * dt;

  if (sword.position.y < 0.12) {
    sword.position.y = 0.12;
    thrownSwordVelocity.y *= -0.25;
    thrownSwordVelocity.x *= 0.8;
    thrownSwordVelocity.z *= 0.8;
  }

  if (thrownSwordVelocity.length() < 0.3) {
    thrownSwordVelocity.set(0, 0, 0);
    swordIsFlying = false;
  }
}

function updateDesktopWeapon(dt) {
  if (!desktopHeld) return;

  const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
  const cameraQuaternion = camera.getWorldQuaternion(new THREE.Quaternion());

  const desiredPosition = cameraPosition.add(
    new THREE.Vector3(0.38, -0.34, -0.72).applyQuaternion(cameraQuaternion)
  );

  sword.position.lerp(desiredPosition, Math.min(1, dt * 20));

  const desiredQuaternion = cameraQuaternion.clone().multiply(
    new THREE.Quaternion().setFromEuler(
      new THREE.Euler(Math.PI / 2, 0, 0)
    )
  );

  sword.quaternion.slerp(desiredQuaternion, Math.min(1, dt * 20));
}

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const now = performance.now() / 1000;

  for (const controller of controllers) {
    const grip = controller.userData.grip;
    const pos = grip.getWorldPosition(new THREE.Vector3());

    if (grip.userData.hasLastPosition) {
      grip.userData.velocity
        .copy(pos)
        .sub(grip.userData.lastPosition)
        .divideScalar(Math.max(dt, 0.001));
    }

    grip.userData.lastPosition.copy(pos);
    grip.userData.hasLastPosition = true;
  }

  if (gameState !== 'menu') {
    updatePlayerMovement(dt);
  }

  updateThrownWeapon(dt);
  updateDesktopWeapon(dt);

if (gameState === 'training' && enemy.userData.healthBar) {
  enemy.userData.healthBar.lookAt(
    camera.getWorldPosition(new THREE.Vector3())
  );
}

if (gameState === 'selecting') {
  for (const dummy of selectionDummies) {
    if (dummy.userData.healthBar) {
      dummy.userData.healthBar.lookAt(
        camera.getWorldPosition(new THREE.Vector3())
      );
    }
  }
}
  if (gameState === 'arena' || gameState === 'upgrade' || gameState === 'dead') {
    updateEnemies(dt, now);
    updatePlayerWeapon(dt, now);
  } else if (
    gameState === 'training' ||
    gameState === 'selecting' ||
    gameState === 'upgrade' ||
    gameState === 'dead'
  ) {
    updatePlayerWeapon(dt, now);
  }

  if (
    gameState === 'transition' ||
    (gameState === 'arena' && transitionTimer > 0)
  ) {
    transitionTimer -= dt;

    if (transitionTimer <= 0) {
      if (gameState === 'transition') {
        beginColosseum();
      } else {
        startWave();
      }
    }
  }

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHUD();
showSelectionRoom();
refreshVRMenu();
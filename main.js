import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// DUNGEON 50 – STAGE 1

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x29251f);
scene.fog = new THREE.Fog(0x29251f, 17, 34);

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
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(1024, 1024);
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

    const glow = new THREE.PointLight(0xffa64a, 8, 8, 1.7);
    glow.position.set(0, 0.35, 0);
    torch.add(glow);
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


 // HEALTH

let enemyHealth = 100;
let playerHealth = 100;
let enemyAlive = true;
let nextAttack = 0;
let lastHit = 0;

// REGENERATION

function regenerateAfterRound() {
  playerHealth = Math.min(100, playerHealth + 50);
  updateHud();
}

function regenerateAfterLevel() {
  playerHealth = 100;
  updateHud();
}

// SWORD

const sword = new THREE.Group();
sword.name = 'Training Sword';
scene.add(sword);

sword.position.set(-0.45, 1.05, -1.8);
sword.rotation.z = Math.PI / 2;

const blade = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.0375, 0.95, 4, 8),
  material(0xc4cbd0, 0.28, 0.72)
);

blade.name = 'Sword blade';
blade.castShadow = true;
sword.add(blade);

const tip = new THREE.Mesh(
  new THREE.ConeGeometry(0.038, 0.16, 8),
  material(0xc4cbd0, 0.28, 0.72)
);

tip.position.y = -0.57;
tip.rotation.z = Math.PI;
sword.add(tip);

addBox('Sword crossguard', [0, 0.52, 0],
  [0.36, 0.075, 0.11], 0xa17b42, sword, 0.45);

const handle = new THREE.Mesh(
  new THREE.CylinderGeometry(0.052, 0.052, 0.32, 10),
  material(0x382012)
);

handle.name = 'Sword handle';
handle.position.y = 0.72;
sword.add(handle);

const pommel = new THREE.Mesh(
  new THREE.SphereGeometry(0.075, 10, 8),
  material(0xa17b42, 0.45)
);

pommel.position.y = 0.91;
sword.add(pommel);

// SWORD CONTROL VARIABLES

let heldBy = null;
let desktopHeld = false;
let pointerLocked = false;
let yaw = 0;
let pitch = 0;

const keys = {};
const previousTip = new THREE.Vector3();
let previousTipReady = false;
let lastSwordSpeed = 0;

// HUD

const playerHealthEl = document.querySelector('#playerHealth');
const messageEl = document.querySelector('#message');
const helpEl = document.querySelector('#help');
// VR PLAYER HEALTH DISPLAY

const healthCanvas = document.createElement('canvas');
healthCanvas.width = 512;
healthCanvas.height = 128;

const healthContext = healthCanvas.getContext('2d');

const healthTexture = new THREE.CanvasTexture(healthCanvas);

const vrHealthDisplay = new THREE.Mesh(
  new THREE.PlaneGeometry(0.8, 0.2),
  new THREE.MeshBasicMaterial({
    map: healthTexture,
    transparent: true,
    depthTest: false
  })
);

vrHealthDisplay.position.set(0, -0.4, -1.2);
vrHealthDisplay.renderOrder = 999;

camera.add(vrHealthDisplay);

function updateVRHealth() {
  healthContext.clearRect(0, 0, 512, 128);

  healthContext.fillStyle = 'rgba(15, 15, 15, 0.85)';
  healthContext.fillRect(0, 0, 512, 128);

  healthContext.fillStyle = 'white';
  healthContext.font = 'bold 48px Arial';
  healthContext.textAlign = 'center';
  healthContext.textBaseline = 'middle';

  healthContext.fillText(
    `PLAYER HEALTH: ${Math.ceil(playerHealth)}`,
    256,
    64
  );

  healthTexture.needsUpdate = true;
}

function updateHud() {
  playerHealthEl.textContent = `Player health: ${Math.ceil(playerHealth)}`;
    updateVRHealth();

  const healthPercent = Math.max(0, enemyHealth / 100);

  healthBarFill.scale.x = healthPercent;
  healthBarFill.position.x = -0.43 * (1 - healthPercent);
}

function damagePlayer(amount) {
  if (playerHealth <= 0) return;

  playerHealth = Math.max(0, playerHealth - amount);

  if (playerHealth <= 0) {
    messageEl.textContent = 'You have been defeated. Refresh to try again.';
  }

  updateHud();
}


function damageEnemy(amount) {
  if (!enemyAlive) return;

  enemyHealth = Math.max(0, enemyHealth - amount);

  if (enemyHealth <= 0) {
    enemyAlive = false;
    scene.remove(enemy);
    regenerateAfterRound();
    messageEl.textContent = 'Training raider defeated! +50 health restored.';
  } else {
    messageEl.textContent = 'Hit!';
  }

  updateHud();
}


// SWORD POSITION

function getSwordTipWorld() {
  sword.updateMatrixWorld(true);
  return sword.localToWorld(new THREE.Vector3(0, -0.62, 0));
}

function grabSword(holder) {
  heldBy = holder;
  desktopHeld = false;

  if (sword.parent) sword.parent.remove(sword);

  holder.add(sword);
  sword.position.set(0, 0, -0.72);
  sword.rotation.set(Math.PI / 2, 0, 0);

  previousTip.copy(getSwordTipWorld());
  previousTipReady = true;

  messageEl.textContent = 'Sword picked up';
}

function dropSword() {
  if (!heldBy || heldBy === 'desktop') return;

  const worldPosition = sword.getWorldPosition(new THREE.Vector3());
  const worldQuaternion = sword.getWorldQuaternion(new THREE.Quaternion());

  heldBy.remove(sword);
  scene.add(sword);

  sword.position.copy(worldPosition);
  sword.quaternion.copy(worldQuaternion);

  heldBy = null;
  previousTipReady = false;

  messageEl.textContent = 'Sword dropped';
}

function toggleDesktopSword() {
  if (desktopHeld) {
    desktopHeld = false;
    heldBy = null;

    const forward = new THREE.Vector3(0, 0, -1)
      .applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));

    sword.position.copy(camera.getWorldPosition(new THREE.Vector3()))
      .addScaledVector(forward, 0.9);

    sword.position.y -= 0.25;
    sword.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()));

    messageEl.textContent = 'Sword dropped';
    previousTipReady = false;
    return;
  }

  const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
  const swordPosition = sword.getWorldPosition(new THREE.Vector3());

  if (swordPosition.distanceTo(cameraPosition) < 2.5) {
    desktopHeld = true;
    heldBy = 'desktop';

    messageEl.textContent = 'Sword picked up';
    previousTip.copy(getSwordTipWorld());
    previousTipReady = true;
  } else {
    messageEl.textContent = 'Move closer to the sword, then press E';
  }
}

// DESKTOP CONTROLS

window.addEventListener('keydown', (event) => {
  keys[event.code] = true;

  if (event.code === 'KeyE' && !event.repeat) {
    toggleDesktopSword();
  }
});

window.addEventListener('keyup', (event) => {
  keys[event.code] = false;
});

canvas.addEventListener('click', () => {
  if (!renderer.xr.isPresenting && canvas.requestPointerLock) {
    canvas.requestPointerLock();
  }
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === canvas;
});

document.addEventListener('mousemove', (event) => {
  if (pointerLocked && !renderer.xr.isPresenting) {
    yaw -= event.movementX * 0.002;
    pitch -= event.movementY * 0.002;
    pitch = THREE.MathUtils.clamp(pitch, -1.2, 1.2);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }
});

// VR CONTROLLERS

const controllers = [];

let swordIsFlying = false;
const thrownSwordVelocity = new THREE.Vector3();
const thrownSwordSpin = new THREE.Vector3();

function throwSword(holder) {
  const worldPosition = sword.getWorldPosition(new THREE.Vector3());
  const worldQuaternion = sword.getWorldQuaternion(new THREE.Quaternion());

  holder.remove(sword);
  scene.add(sword);

  sword.position.copy(worldPosition);
  sword.quaternion.copy(worldQuaternion);

  thrownSwordVelocity.copy(holder.userData.velocity || new THREE.Vector3());
  thrownSwordVelocity.multiplyScalar(1.5);
  thrownSwordSpin.set(
  thrownSwordVelocity.z * 2,
  thrownSwordVelocity.x * 2,
  thrownSwordVelocity.y * 2
);

  if (thrownSwordVelocity.length() > 14) {
    thrownSwordVelocity.setLength(14);
  }

  heldBy = null;
  previousTipReady = false;
  swordIsFlying = true;

  messageEl.textContent = 'Sword thrown!';
}

for (let i = 0; i < 2; i++) {
  const controller = renderer.xr.getController(i);
  player.add(controller);
  controllers.push(controller);

  const grip = renderer.xr.getControllerGrip(i);
  player.add(grip);

  grip.userData.lastPosition = new THREE.Vector3();
  grip.userData.velocity = new THREE.Vector3();
  grip.userData.hasLastPosition = false;

  const handMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8),
    new THREE.MeshStandardMaterial({
      color: i === 0 ? 0x5a91c9 : 0x9b6ac7
    })
  );

  grip.add(handMarker);
  controller.userData.grip = grip;

  controller.addEventListener('connected', (event) => {
    controller.userData.inputSource = event.data;
  });

  controller.addEventListener('squeezestart', () => {
  if (heldBy === grip) {
    dropSword();
    return;
  }

  if (!heldBy) {
    swordIsFlying = false;
    thrownSwordVelocity.set(0, 0, 0);
    thrownSwordSpin.set(0, 0, 0);
    grabSword(grip);
  }
});
}

// VR MOVEMENT SETTINGS

const vrMoveSpeed = 3;
const vrTurnSpeed = 2.2;
const vrDeadzone = 0.16;

let jumpVelocity = 0;
let jumpPressed = false;

// ENTER VR

document.querySelector('#enter').addEventListener('click', async () => {
  if (!navigator.xr) {
    messageEl.textContent =
      'WebXR is unavailable here. Open this page in Quest Browser over HTTPS.';
    return;
  }

  try {
    const supported = await navigator.xr.isSessionSupported('immersive-vr');

    if (!supported) {
      messageEl.textContent = 'Immersive VR is not supported by this browser.';
      return;
    }

    const session = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor', 'bounded-floor']
    });

    await renderer.xr.setSession(session);

    helpEl.textContent =
  'VR: Left stick move | Right stick turn | A jump | Grip to pick up or drop sword | Swing to attack';

  } catch (error) {
    messageEl.textContent = `Could not start VR: ${error.message}`;
  }
});

// SWORD COLLISION DETECTION

const clock = new THREE.Clock();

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

// MAIN GAME LOOP

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const now = performance.now() / 1000;

// TRACK CONTROLLER MOVEMENT FOR THROWING

for (const controller of controllers) {
  const grip = controller.userData.grip;
  const position = grip.getWorldPosition(new THREE.Vector3());

  if (grip.userData.hasLastPosition) {
    grip.userData.velocity
      .copy(position)
      .sub(grip.userData.lastPosition)
      .divideScalar(Math.max(dt, 0.001));
  }

  grip.userData.lastPosition.copy(position);
  grip.userData.hasLastPosition = true;
}

// PLAYER MOVEMENT

if (!renderer.xr.isPresenting) {
  // DESKTOP MOVEMENT

  const forward = new THREE.Vector3(0, 0, -1)
    .applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));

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
  // QUEST 2 CONTROLLER MOVEMENT

  let leftX = 0;
  let leftY = 0;
  let rightX = 0;
  let rightA = false;

  for (const controller of controllers) {
    const input = controller.userData.inputSource;

    if (!input || !input.gamepad) continue;

    const gamepad = input.gamepad;
    const axes = gamepad.axes;

    // Quest thumbsticks are normally axes 2 and 3.
    // Fall back to axes 0 and 1 if needed.

    const stickX = axes.length >= 4 ? axes[2] : axes[0];
    const stickY = axes.length >= 4 ? axes[3] : axes[1];

    if (input.handedness === 'left') {
      leftX = stickX || 0;
      leftY = stickY || 0;
    }

    if (input.handedness === 'right') {
      rightX = stickX || 0;

      const aButton = gamepad.buttons[4] || gamepad.buttons[3];
      rightA = !!aButton?.pressed;
    }
  }

  // LEFT STICK MOVEMENT

  const movement = new THREE.Vector3(leftX, 0, leftY);

  if (movement.length() < vrDeadzone) {
    movement.set(0, 0, 0);
  } else {
    movement.normalize();
    movement.applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      player.rotation.y
    );

    player.position.addScaledVector(
      movement,
      vrMoveSpeed * dt
    );
  }

  // RIGHT STICK HORIZONTAL TURNING

  if (Math.abs(rightX) > vrDeadzone) {
    player.rotation.y -= rightX * vrTurnSpeed * dt;
  }

  // A BUTTON JUMP

  if (rightA && !jumpPressed && player.position.y <= 0.001) {
    jumpVelocity = 4.5;
  }

  jumpPressed = rightA;

  // JUMP GRAVITY

  if (player.position.y > 0 || jumpVelocity > 0) {
    jumpVelocity -= 12 * dt;
    player.position.y += jumpVelocity * dt;

    if (player.position.y < 0) {
      player.position.y = 0;
      jumpVelocity = 0;
    }
  }
}

// KEEP PLAYER INSIDE THE ROOM

player.position.x = THREE.MathUtils.clamp(player.position.x, -5.2, 5.2);
player.position.z = THREE.MathUtils.clamp(player.position.z, -5.2, 5.2);


// THROWN SWORD PHYSICS

if (swordIsFlying && !heldBy) {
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
// DESKTOP SWORD MOVEMENT

  if (desktopHeld) {
    const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
    const cameraQuaternion = camera.getWorldQuaternion(new THREE.Quaternion());

    const desiredPosition = cameraPosition.add(
      new THREE.Vector3(0.38, -0.34, -0.72).applyQuaternion(cameraQuaternion)
    );

    sword.position.lerp(desiredPosition, Math.min(1, dt * 20));

    const desiredQuaternion = cameraQuaternion.clone().multiply(
      new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))
    );

    sword.quaternion.slerp(desiredQuaternion, Math.min(1, dt * 20));
  }

  // KEEP ENEMY HEALTH BAR FACING PLAYER

enemyHealthBar.lookAt(camera.getWorldPosition(new THREE.Vector3()));

  // ENEMY AI

  const playerPosition = camera.getWorldPosition(new THREE.Vector3());
  playerPosition.y = 0;

  if (enemyAlive && playerHealth > 0) {
    const direction = playerPosition.clone().sub(enemy.position);
    direction.y = 0;

    const distance = direction.length();

    if (distance > 1.35) {
      direction.normalize();

      enemy.position.addScaledVector(direction, 1.15 * dt);

      enemy.position.x = THREE.MathUtils.clamp(enemy.position.x, -5.2, 5.2);
      enemy.position.z = THREE.MathUtils.clamp(enemy.position.z, -5.2, 5.2);

      enemy.rotation.y = Math.atan2(direction.x, direction.z);
    }

    if (distance <= 1.4 && now >= nextAttack) {
      damagePlayer(5);
      nextAttack = now + 1.6;
    }
  }

  // ACTUAL SWORD TIP MOVEMENT AND DAMAGE

  if (heldBy) {
    const currentTip = getSwordTipWorld();

    if (previousTipReady) {
      lastSwordSpeed = currentTip.distanceTo(previousTip) / Math.max(dt, 0.001);
    } else {
      lastSwordSpeed = 0;
    }

    if (
      enemyAlive &&
      playerHealth > 0 &&
      previousTipReady &&
      now - lastHit > 0.25
    ) {
      const target = enemy.position.clone().add(new THREE.Vector3(0, 1.05, 0));

      const distance = pointToSegmentDistance(
        target,
        previousTip,
        currentTip
      );

      if (distance < 0.58 && lastSwordSpeed > 1.1) {
        const multiplier = THREE.MathUtils.clamp(lastSwordSpeed / 3, 0.5, 2);

        damageEnemy(20 * multiplier);
        lastHit = now;
      }
    }

    previousTip.copy(currentTip);
    previousTipReady = true;

  } else {
    previousTipReady = false;
  }

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

// WINDOW RESIZING

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHud();
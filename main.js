import * as THREE from "three";

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x087f96);
scene.fog = new THREE.FogExp2(0x087f96, 0.018);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Lights
scene.add(new THREE.HemisphereLight(0x9ef2ff, 0x1d5c55, 0.75));
const sun = new THREE.DirectionalLight(0x9ef2ff, 1.8);
sun.position.set(20, 50, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = sun.shadow.camera.bottom = -50;
sun.shadow.camera.right = sun.shadow.camera.top = 50;
scene.add(sun);

// Ground
const GROUND_SIZE = 100;
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE, 25, 25),
  new THREE.MeshStandardMaterial({ color: 0xd8c181, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
scene.add(new THREE.GridHelper(GROUND_SIZE, 50, 0x75c7b8, 0x4ca6a0));

const waterSurface = new THREE.Mesh(
  new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE),
  new THREE.MeshPhysicalMaterial({
    color: 0x58d3da,
    transparent: true,
    opacity: 0.28,
    roughness: 0.15,
    side: THREE.DoubleSide,
  })
);
waterSurface.position.y = 14;
scene.add(waterSurface);

const bubbles = [];
const bubbleGeo = new THREE.SphereGeometry(0.08, 8, 8);
const bubbleMat = new THREE.MeshStandardMaterial({
  color: 0xc8ffff,
  transparent: true,
  opacity: 0.65,
  roughness: 0.1,
});
for (let i = 0; i < 90; i++) {
  const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
  bubble.position.set(
    THREE.MathUtils.randFloatSpread(GROUND_SIZE),
    THREE.MathUtils.randFloat(0.5, 13),
    THREE.MathUtils.randFloatSpread(GROUND_SIZE)
  );
  const size = THREE.MathUtils.randFloat(0.5, 2);
  bubble.scale.setScalar(size);
  bubble.userData.speed = THREE.MathUtils.randFloat(0.35, 1.1);
  bubbles.push(bubble);
  scene.add(bubble);
}

for (let i = 0; i < 35; i++) {
  const x = THREE.MathUtils.randFloatSpread(GROUND_SIZE - 8);
  const z = THREE.MathUtils.randFloatSpread(GROUND_SIZE - 8);
  const bladeCount = 3 + Math.floor(Math.random() * 4);
  for (let b = 0; b < bladeCount; b++) {
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, THREE.MathUtils.randFloat(1.2, 2.8), 5),
      new THREE.MeshStandardMaterial({ color: b % 2 ? 0x4d9e63 : 0x65bd70, roughness: 0.8 })
    );
    blade.position.set(x + THREE.MathUtils.randFloatSpread(0.7), blade.geometry.parameters.height / 2, z + THREE.MathUtils.randFloatSpread(0.7));
    blade.rotation.z = THREE.MathUtils.randFloatSpread(0.18);
    blade.castShadow = true;
    scene.add(blade);
  }
}

// ---------- Shark ----------
const player = new THREE.Group();
const sharkBlue = new THREE.MeshStandardMaterial({ color: 0x687f8e, roughness: 0.55 });
const sharkWhite = new THREE.MeshStandardMaterial({ color: 0xe8ece9, roughness: 0.7 });
const sharkDark = new THREE.MeshStandardMaterial({ color: 0x243640, roughness: 0.6 });

const sharkBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.25, 10, 20), sharkBlue);
sharkBody.scale.set(0.9, 0.85, 1.55);
sharkBody.position.y = 1.45;
sharkBody.castShadow = true;
player.add(sharkBody);

const belly = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 12), sharkWhite);
belly.scale.set(0.82, 0.45, 1.25);
belly.position.set(0, 1.15, 0.05);
belly.castShadow = true;
player.add(belly);

const snout = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.75, 20), sharkBlue);
snout.rotation.x = Math.PI / 2;
snout.position.set(0, 1.42, 1.25);
snout.castShadow = true;
player.add(snout);

for (const x of [-0.42, 0.42]) {
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    sharkDark
  );
  eye.position.set(x, 1.58, 0.86);
  player.add(eye);
}

const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 3), sharkBlue);
dorsal.position.set(0, 2.25, -0.15);
dorsal.rotation.z = -0.12;
dorsal.castShadow = true;
player.add(dorsal);

for (const side of [-1, 1]) {
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 3), sharkBlue);
  fin.position.set(side * 0.72, 1.25, 0.05);
  fin.rotation.z = side * -Math.PI / 3.2;
  fin.rotation.y = side * 0.12;
  fin.castShadow = true;
  player.add(fin);
}

const tail = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 3), sharkBlue);
tail.position.set(0, 1.45, -1.55);
tail.rotation.x = -Math.PI / 2;
tail.rotation.z = Math.PI / 2;
tail.castShadow = true;
player.add(tail);
scene.add(player);
player.position.y = 2;

const PLAYER_RADIUS = 0.4;
const SPEED = 7;
const JUMP_VELOCITY = 9;
const GRAVITY = -25;
const velocity = new THREE.Vector3();
let onGround = true;

// ---------- Input ----------
const keys = new Set();
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === "Space") { jump(); e.preventDefault(); }
  if (e.code === "KeyE") placeRandomObject();
  if (e.code === "KeyC") clearObjects();
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());

// Camera orbit: drag with the mouse, or hold Q to spin
let camYaw = Math.PI;
let camPitch = 0.35;
let dragging = false;
let dragMoved = false;
renderer.domElement.addEventListener("mousedown", (e) => { dragging = true; dragMoved = false; e.preventDefault(); });
addEventListener("mouseup", () => {
  if (dragging && !dragMoved) placeRandomObject();
  dragging = false;
});
addEventListener("mousemove", (e) => {
  if (!dragging) return;
  if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) dragMoved = true;
  camYaw -= e.movementX * 0.005;
  camPitch = THREE.MathUtils.clamp(camPitch + e.movementY * 0.005, -0.1, 1.2);
});
addEventListener("contextmenu", (e) => e.preventDefault());

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------- Placed objects ----------
const objects = [];
const countEl = document.getElementById("count");

const SHAPES = [
  () => new THREE.DodecahedronGeometry(0.6),
  () => new THREE.IcosahedronGeometry(0.55, 1),
  () => new THREE.CylinderGeometry(0.35, 0.55, 1.1, 8),
  () => new THREE.ConeGeometry(0.55, 1.2, 7),
  () => new THREE.SphereGeometry(0.55, 16, 10),
  () => new THREE.TorusGeometry(0.4, 0.15, 8, 18),
];

function placeRandomObject() {
  const geometry = SHAPES[Math.floor(Math.random() * SHAPES.length)]();
  const seaColors = [0xff725e, 0xffc857, 0x7ed957, 0xb565d8, 0x9f6b46, 0xe4d7a8];
  const material = new THREE.MeshStandardMaterial({
    color: seaColors[Math.floor(Math.random() * seaColors.length)],
    roughness: 0.75,
    metalness: 0.15,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;

  const scale = THREE.MathUtils.randFloat(0.7, 1.6);
  mesh.scale.setScalar(scale);
  mesh.rotation.y = Math.random() * Math.PI * 2;

  // Spawn in front of the player, resting on top of whatever is already there
  const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(player.quaternion);
  const pos = player.position.clone().addScaledVector(forward, 2);
  pos.x += THREE.MathUtils.randFloatSpread(0.6);
  pos.z += THREE.MathUtils.randFloatSpread(0.6);

  mesh.position.copy(pos);
  mesh.updateMatrixWorld();
  const box = new THREE.Box3().setFromObject(mesh);
  const halfHeight = (box.max.y - box.min.y) / 2;
  mesh.position.y = stackHeightAt(pos.x, pos.z, box) + halfHeight;

  mesh.updateMatrixWorld();
  mesh.userData.bounds = new THREE.Box3().setFromObject(mesh);
  mesh.userData.finalScale = scale;
  mesh.userData.spawnTime = performance.now();
  scene.add(mesh);
  objects.push(mesh);
  countEl.textContent = objects.length;
}

// Highest top surface of existing objects overlapping the footprint, else ground (0)
function stackHeightAt(x, z, footprint) {
  let top = 0;
  for (const o of objects) {
    const b = o.userData.bounds;
    if (x + (footprint.max.x - footprint.min.x) / 2 > b.min.x &&
        x - (footprint.max.x - footprint.min.x) / 2 < b.max.x &&
        z + (footprint.max.z - footprint.min.z) / 2 > b.min.z &&
        z - (footprint.max.z - footprint.min.z) / 2 < b.max.z) {
      top = Math.max(top, b.max.y);
    }
  }
  return top;
}

function clearObjects() {
  for (const o of objects) {
    scene.remove(o);
    o.geometry.dispose();
    o.material.dispose();
  }
  objects.length = 0;
  countEl.textContent = 0;
}

// ---------- Physics / movement ----------
function jump() {
  if (onGround) {
    velocity.y = JUMP_VELOCITY;
    onGround = false;
  }
}

// Height of the surface under the player's feet (ground or top of an object)
function surfaceHeightUnderPlayer() {
  let top = 0;
  const px = player.position.x, pz = player.position.z;
  for (const o of objects) {
    const b = o.userData.bounds;
    if (px + PLAYER_RADIUS > b.min.x && px - PLAYER_RADIUS < b.max.x &&
        pz + PLAYER_RADIUS > b.min.z && pz - PLAYER_RADIUS < b.max.z &&
        b.max.y <= player.position.y + 0.5) {
      top = Math.max(top, b.max.y);
    }
  }
  return top;
}

const moveDir = new THREE.Vector3();
const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();

function update(dt) {
  for (const bubble of bubbles) {
    bubble.position.y += bubble.userData.speed * dt;
    if (bubble.position.y > 13.5) bubble.position.y = 0.5;
  }

  // Camera-relative input
  camForward.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
  camRight.set(-camForward.z, 0, camForward.x);
  moveDir.set(0, 0, 0);
  if (keys.has("KeyW") || keys.has("ArrowUp")) moveDir.add(camForward);
  if (keys.has("KeyS") || keys.has("ArrowDown")) moveDir.sub(camForward);
  if (keys.has("KeyD") || keys.has("ArrowRight")) moveDir.add(camRight);
  if (keys.has("KeyA") || keys.has("ArrowLeft")) moveDir.sub(camRight);

  if (keys.has("KeyQ")) camYaw += dt * 2;

  if (moveDir.lengthSq() > 0) {
    moveDir.normalize();
    player.position.addScaledVector(moveDir, SPEED * dt);
    const targetYaw = Math.atan2(moveDir.x, moveDir.z);
    let diff = targetYaw - player.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    player.rotation.y += diff * Math.min(1, dt * 12);
  }

  // Keep on the ground plane
  const limit = GROUND_SIZE / 2 - 1;
  player.position.x = THREE.MathUtils.clamp(player.position.x, -limit, limit);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -limit, limit);

  // Vertical motion
  velocity.y += GRAVITY * dt;
  player.position.y += velocity.y * dt;
  const floor = surfaceHeightUnderPlayer();
  if (player.position.y <= floor) {
    player.position.y = floor;
    velocity.y = 0;
    onGround = true;
  } else if (player.position.y > floor + 0.01) {
    onGround = false;
  }

  // Pop-in animation for new objects
  const now = performance.now();
  for (const o of objects) {
    const t = Math.min(1, (now - o.userData.spawnTime) / 250);
    const ease = 0.2 + 0.8 * (1 - Math.pow(1 - t, 3));
    o.scale.setScalar(o.userData.finalScale * ease);
  }

  // Third-person follow camera
  const dist = 9;
  const target = player.position.clone().add(new THREE.Vector3(0, 1.2, 0));
  const offset = new THREE.Vector3(
    Math.sin(camYaw) * Math.cos(camPitch) * dist,
    Math.sin(camPitch) * dist + 1,
    Math.cos(camYaw) * Math.cos(camPitch) * dist
  );
  camera.position.lerp(target.clone().add(offset), Math.min(1, dt * 8));
  camera.lookAt(target);
}

// ---------- Loop ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  update(dt);
  renderer.render(scene, camera);
}
animate();

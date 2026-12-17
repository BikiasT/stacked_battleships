import * as THREE from "three";

// ---------- Scene ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b7e6);
scene.fog = new THREE.Fog(0x87b7e6, 40, 120);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Lights
scene.add(new THREE.HemisphereLight(0xffffff, 0x556644, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(20, 40, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = sun.shadow.camera.bottom = -50;
sun.shadow.camera.right = sun.shadow.camera.top = 50;
scene.add(sun);

// Ground
const GROUND_SIZE = 100;
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE),
  new THREE.MeshStandardMaterial({ color: 0x6fa85a })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
scene.add(new THREE.GridHelper(GROUND_SIZE, 50, 0x4e7a3f, 0x4e7a3f));

// ---------- Character ----------
const player = new THREE.Group();
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b7ddd });
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.8, 8, 16), bodyMat);
body.position.y = 0.8;
body.castShadow = true;
player.add(body);
const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xffd9b3 })
);
head.position.y = 1.65;
head.castShadow = true;
player.add(head);
// Eyes mark the facing direction (+Z)
for (const x of [-0.12, 0.12]) {
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
  );
  eye.position.set(x, 1.7, 0.28);
  player.add(eye);
}
scene.add(player);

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
  () => new THREE.BoxGeometry(1, 1, 1),
  () => new THREE.SphereGeometry(0.55, 20, 20),
  () => new THREE.ConeGeometry(0.55, 1.1, 20),
  () => new THREE.CylinderGeometry(0.45, 0.45, 1, 20),
  () => new THREE.TorusGeometry(0.4, 0.17, 12, 24),
  () => new THREE.DodecahedronGeometry(0.6),
  () => new THREE.TorusKnotGeometry(0.35, 0.12, 64, 12),
];

function placeRandomObject() {
  const geometry = SHAPES[Math.floor(Math.random() * SHAPES.length)]();
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setHSL(Math.random(), 0.7, 0.55),
    roughness: 0.5,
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

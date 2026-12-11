import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// The orthographic camera places world y=0 exactly on the terminal's top edge.
const width = 5;
const top = width * 161 / 300;
const bottom = -width * 21 / 300;

function buildScout(scene: T.Scene) {
  const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const node = new T.Group();
    parent.add(node);
    node.position.set(x, y, z);
    return node;
  };
  const material = (color: number, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const ceramic = material(0xe1ded9, .43, .28);
  const titanium = material(0x788393, .9, .28);
  const graphite = material(0x262b34, .73, .36);
  const rubber = material(0x171c25, .15, .64);
  const copper = material(0xe97944, .77, .28);
  const visor = new T.MeshPhysicalMaterial({
    color: 0x04070b, metalness: .25, roughness: .24,
    clearcoat: .45, clearcoatRoughness: .17,
  });
  const light = new T.MeshStandardMaterial({
    color: 0xb7dbff, emissive: 0x589aff, emissiveIntensity: 1.25,
  });
  const part = (parent: T.Object3D, geometry: T.BufferGeometry, finish: T.Material,
    x: number, y: number, z: number) => {
    const mesh = new T.Mesh(geometry, finish);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const box = (parent: T.Object3D, finish: T.Material, x: number, y: number, z: number,
    w: number, h: number, d: number, radius: number) =>
    part(parent, new RoundedBoxGeometry(w, h, d, 3, radius), finish, x, y, z);
  // Lens barrels, bearings and fasteners all share the local Z axis.
  const disc = (parent: T.Object3D, finish: T.Material, x: number, y: number, z: number,
    r: number, depth: number, sides = 48) => {
    const mesh = part(parent, new T.CylinderGeometry(r, r, depth, sides), finish, x, y, z);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  const oval = (parent: T.Object3D, finish: T.Material, x: number, y: number, z: number,
    rx: number, ry: number, rz: number) => {
    const mesh = part(parent, new T.SphereGeometry(1, 32, 20), finish, x, y, z);
    mesh.scale.set(rx, ry, rz);
    return mesh;
  };

  const carriage = group(scene);
  const chest = group(carriage, 0, -.06, -.18);
  oval(chest, graphite, 0, 0, 0, .92, .72, .52);
  oval(chest, ceramic, 0, .02, .12, .87, .65, .46);
  box(chest, titanium, -.48, .04, .55, .15, .34, .045, .035);
  box(chest, copper, -.48, .12, .578, .078, .09, .02, .014);
  for (let i = -1; i <= 1; i++) {
    box(chest, graphite, i * .22, .03, .55, .14, .055, .04, .015);
  }
  for (let i = 0; i < 4; i++) {
    const collar = disc(carriage, i % 2 ? graphite : titanium, 0, .56 + i * .105, -.12, .38, .12);
    collar.rotation.x = 0;
  }
  const head = group(carriage, 0, 1.63, -.1);
  box(head, titanium, 0, .015, -.16, 2.64, 1.45, 1.18, .38);
  box(head, rubber, 0, .015, .15, 2.68, 1.49, .76, .34);
  box(head, ceramic, 0, .035, .29, 2.72, 1.51, .77, .35);
  box(head, graphite, 0, .01, .64, 2.42, 1.23, .20, .10);
  box(head, visor, 0, .01, .69, 2.32, 1.13, .16, .08);
  for (const side of [-1, 1]) {
    const axle = group(head, side * 1.29, -.04, -.1);
    axle.rotation.y = side * Math.PI / 2;
    disc(axle, graphite, 0, 0, 0, .48, .22);
    disc(axle, copper, 0, 0, .13, .415, .08);
    disc(axle, titanium, 0, 0, .19, .34, .09);
    disc(axle, graphite, 0, 0, .25, .17, .05, 6);
    for (let i = -2; i <= 2; i++) {
      box(head, graphite, side * .86, .783, -.12 + i * .096, .29, .018, .043, .009);
    }
    for (const y of [-.46, .46]) {
      disc(head, titanium, side * 1.04, y, .775, .036, .012);
      disc(head, rubber, side * 1.04, y, .784, .017, .008, 6);
    }
  }
  const gaze = group(head, 0, .03, .78);
  for (const side of [-1, 1]) {
    oval(gaze, light, side * .48, 0, 0, .133, .218, .034);
  }

  const arms = [-1, 1].map((side) => {
    const elbow = group(scene);
    disc(elbow, graphite, 0, 0, 0, .19, .23);
    disc(elbow, copper, 0, 0, .131, .11, .035);
    const upper = part(scene, new T.CylinderGeometry(.105, .13, 1, 16), titanium, 0, 0, 0);
    const lower = part(scene, new T.CylinderGeometry(.155, .115, 1, 16), ceramic, 0, 0, 0);
    const grip = group(scene, side * 1.66, 0, 1);
    oval(grip, graphite, 0, .045, -.15, .35, .16, .24);
    oval(grip, ceramic, 0, .084, -.16, .34, .165, .23);
    for (let i = -1; i <= 1; i++) {
      const knuckle = group(grip, i * .207, .065 - Math.abs(i) * .04, 0);
      knuckle.rotation.z = -i * .095;
      oval(knuckle, rubber, 0, -.054, .065, .103, .167, .14);
      oval(knuckle, ceramic, 0, .016, .034, .111, .147, .161);
      oval(knuckle, ceramic, 0, -.145, .13, .096, .102, .105);
    }
    return { side, elbow, upper, lower, grip };
  });
  // Parts behind the window disappear at its actual rim. The fingertips are
  // in front and can curl below it without painting over the whole terminal.
  const edge = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const clipped = new Map<T.Material, T.Material>();
  for (const root of [carriage, ...arms.flatMap(a => [a.upper, a.lower, a.elbow])]) {
    root.traverse(node => {
      if (!(node instanceof T.Mesh)) return;
      const original = node.material;
      if (!clipped.has(original)) {
        const copy = original.clone();
        copy.clippingPlanes = [edge];
        clipped.set(original, copy);
      }
      node.material = clipped.get(original);
    });
  }
  return { carriage, head, gaze, arms };
}

export function mountScout(canvas: HTMLCanvasElement) {
  const button = canvas.parentElement!;
  const hero = button.closest("section")!;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.localClippingEnabled = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-width / 2, width / 2, top, bottom, .1, 30);
  camera.position.z = 9;
  const room = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const studio = generator.fromScene(room, .04);
  scene.environment = studio.texture;
  room.dispose();
  generator.dispose();
  const key = new T.DirectionalLight(0xffe6ce, 2.4);
  key.position.set(-3, 5, 4);
  const rim = new T.DirectionalLight(0x8eabff, 2);
  rim.position.set(4, 2, -2);
  scene.add(key, rim);
  const { carriage, head, gaze, arms } = buildScout(scene);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const target = new T.Vector2();
  const axis = new T.Vector3(0, 1, 0);
  const delta = new T.Vector3();
  const shoulder = new T.Vector3();
  function link(mesh: T.Mesh, from: T.Vector3, to: T.Vector3) {
    delta.subVectors(to, from);
    mesh.position.copy(from).addScaledVector(delta, .5);
    mesh.scale.y = delta.length();
    mesh.quaternion.setFromUnitVectors(axis, delta.normalize());
  }
  let lift = motion.matches ? 0 : -2.8;
  let previous = 0;
  let elapsed = 0;
  let visible = false;
  let frame = 0;
  let lost = false;
  let settleUntil = 0;
  function render(now: number) {
    frame = 0;
    if (!visible || lost || document.hidden) return;
    const dt = Math.min(.05, (now - previous) / 1000);
    previous = now;
    elapsed += dt;
    const hidden = button.dataset.pose === "hidden";
    const peek = button.dataset.pose === "peek";
    const smooth = (value: number, goal: number, speed: number) =>
      motion.matches ? goal : T.MathUtils.damp(value, goal, speed, dt);
    lift = smooth(lift, hidden ? -2.85 : peek ? -1.43 : 0, hidden ? 16 : 3.3);
    const scan = peek && !motion.matches ? Math.sin(elapsed * 2.4) : 0;
    carriage.position.set(smooth(carriage.position.x, peek ? -.1 : 0, 3), lift, 0);
    head.rotation.y = smooth(head.rotation.y, -.22 + target.x * .48 + scan * .29, 5);
    head.rotation.x = smooth(head.rotation.x, .12 - target.y * .19 + (hidden ? .36 : 0), 5);
    head.rotation.z = smooth(head.rotation.z, peek ? .15 : -.044, 4);
    gaze.position.x = smooth(gaze.position.x, target.x * .24 + scan * .13, 12);
    gaze.position.y = smooth(gaze.position.y, .03 + target.y * .15, 12);
    const blinkPhase = (now / 1000) % 4.3;
    const blinking = !motion.matches && blinkPhase < .22;
    gaze.scale.y = (peek ? .74 : 1) * (blinking ? 1 - .92 * Math.sin(Math.PI * blinkPhase / .22) : 1);
    for (const { side, elbow, grip, lower, upper } of arms) {
      shoulder.set(carriage.position.x + side * .74, lift - .28, -.08);
      elbow.position.set(side * (1.45 - lift * .09), -.23 + lift * .86, .01);
      grip.scale.setScalar(smooth(grip.scale.x, hidden ? .001 : 1, hidden ? 19 : 6));
      grip.rotation.x = smooth(grip.rotation.x, peek ? -.34 : -.07, 4);
      link(upper, shoulder, elbow.position);
      link(lower, elbow.position, grip.position);
    }
    renderer.render(scene, camera);
    canvas.dataset.ready = "true";
    if (!motion.matches && (peek || blinking || now < settleUntil)) frame = requestAnimationFrame(render);
    else if (!motion.matches && !hidden) blinkTimer = window.setTimeout(wake, (4.3 - blinkPhase) * 1000);
  }
  let blinkTimer: number | undefined;
  function wake() {
    window.clearTimeout(blinkTimer);
    settleUntil = performance.now() + 2200;
    if (!frame && visible && !lost && !document.hidden) frame = requestAnimationFrame(render);
  }
  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight), false);
    wake();
  }
  function look(event: PointerEvent) {
    if (!visible || motion.matches || event.pointerType === "touch") return;
    const bounds = canvas.getBoundingClientRect();
    target.set(
      T.MathUtils.clamp((event.clientX - bounds.left - bounds.width / 2) / bounds.width * 2, -1, 1),
      T.MathUtils.clamp((bounds.top + bounds.height / 2 - event.clientY) / bounds.height * 2, -1, 1),
    );
    wake();
  }
  function reset() { target.set(0, 0); wake(); }
  function contextLost() {
    lost = true;
    delete canvas.dataset.ready;
  }
  function restored() { lost = false; wake(); }
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; wake(); });
  visibility.observe(canvas);
  const pose = new MutationObserver(wake);
  pose.observe(button, { attributes: true, attributeFilter: ["data-pose"] });
  hero.addEventListener("pointermove", look);
  hero.addEventListener("pointerleave", reset);
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", wake);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", restored);
  resize();
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(blinkTimer);
    size.disconnect();
    visibility.disconnect();
    pose.disconnect();
    hero.removeEventListener("pointermove", look);
    hero.removeEventListener("pointerleave", reset);
    document.removeEventListener("visibilitychange", wake);
    motion.removeEventListener("change", wake);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", restored);
    scene.traverse(node => {
      if (node instanceof T.Mesh) {
        node.geometry.dispose();
        node.material.dispose();
      }
    });
    studio.dispose();
    renderer.dispose();
    delete canvas.dataset.ready;
  };
}

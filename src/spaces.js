import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// A small material library shared by the four architectural cutaways.
const white = 0xf5f9ff,
  wall = 0xe6edf7,
  navy = 0x203251,
  ink = 0x182338,
  blue = 0x467cfa,
  ice = 0x8dd9ff,
  grey = 0xa9bacd,
  wood = 0xdfb790,
  leaf = 0x319981;

export function createStudio() {
  const materials = new Map(),
    geometries = new Map();
  function geometry(id, make) {
    if (!geometries.has(id)) geometries.set(id, make());
    return geometries.get(id);
  }
  function material(color) {
    if (color.isMaterial) return color;
    if (!materials.has(color))
      materials.set(
        color,
        new MeshStandardMaterial({
          color,
          roughness: 0.61,
          metalness: color === grey ? 0.18 : 0.02,
        }),
      );
    return materials.get(color);
  }
  const light = new MeshBasicMaterial({ color: 0xffffff });
  const glass = new MeshStandardMaterial({
    color: ice,
    transparent: true,
    opacity: 0.32,
    roughness: 0.2,
    depthWrite: false,
  });
  const shadowMap = document.createElement("canvas");
  shadowMap.width = shadowMap.height = 96;
  const ctx = shadowMap.getContext("2d"),
    fade = ctx.createRadialGradient(48, 48, 3, 48, 48, 48);
  fade.addColorStop(0, "rgba(24,44,74,.38)");
  fade.addColorStop(0.58, "rgba(24,44,74,.17)");
  fade.addColorStop(1, "rgba(24,44,74,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 96, 96);
  const contact = new MeshBasicMaterial({
    transparent: true,
    map: new CanvasTexture(shadowMap),
    depthWrite: false,
  });
  function mesh(parent, g, color, x, y, z) {
    const m = new Mesh(g, material(color));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !(
      m.material.transparent || m.material === light
    );
    parent.add(m);
    return m;
  }
  function group(parent, x, y, z, rotation = 0) {
    const g = new Group();
    g.position.set(x, y, z);
    g.rotation.y = rotation;
    parent.add(g);
    return g;
  }
  function box(p, c, x, y, z, w, h, d, r = 0) {
    const g = r
      ? geometry(
          [w, h, d, r].join(),
          () => new RoundedBoxGeometry(w, h, d, 2, r),
        )
      : geometry("cube", () => new BoxGeometry());
    const m = mesh(p, g, c, x, y, z);
    if (!r) m.scale.set(w, h, d);
    return m;
  }
  function tube(p, c, x, y, z, r, h) {
    const m = mesh(
      p,
      geometry("tube", () => new CylinderGeometry(1, 1, 1, 20)),
      c,
      x,
      y,
      z,
    );
    m.scale.set(r, h, r);
    return m;
  }
  function ball(p, c, x, y, z, w, h, d) {
    const m = mesh(
      p,
      geometry("sphere", () => new SphereGeometry(1, 14, 10)),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    return m;
  }
  function shadow(p, x, z, w, d, y = 0.009) {
    const m = mesh(
      p,
      geometry("shadow", () => new PlaneGeometry()),
      contact,
      x,
      y,
      z,
    );
    m.rotation.x = -Math.PI / 2;
    m.scale.set(w, d, 1);
  }
  function plant(p, x, z, k = 1) {
    const a = group(p, x, 0, z);
    a.scale.setScalar(k);
    shadow(a, 0, 0, 0.98, 0.98);
    tube(a, white, 0, 0.23, 0, 0.236, 0.46);
    tube(a, navy, 0, 0.464, 0, 0.2, 0.012);
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.39;
      const g = group(a, 0, 0, 0, angle);
      const h = 0.68 + (0.48 * (i % 4)) / 3;
      tube(g, leaf, 0.055, h - 0.22, 0, 0.012, (h - 0.44) * 2);
      ball(
        g,
        [leaf, 0x195653, 0x5ca676][i % 3],
        0.168,
        1.52 * h - 0.29,
        0,
        0.095,
        0.34,
        0.058,
      ).rotation.z = -(0.4 + (i % 3) * 0.28);
    }
  }
  function chair(p, x, z, rotation = 0, salon = false) {
    const a = group(p, x, 0, z, rotation);
    shadow(a, 0, 0, 1.34, 1.16);
    tube(a, navy, 0, 0.045, 0, 0.33, 0.06);
    tube(a, grey, 0, 0.28, 0, 0.073, 0.48);
    const c = salon ? white : blue;
    box(a, c, 0, 0.55, 0, 0.73, 0.19, 0.68, 0.095);
    box(a, c, 0, 0.84, 0.3, 0.73, 0.69, 0.15, 0.075).rotation.x = 0.12;
    for (const s of [-1, 1]) {
      box(a, salon ? white : navy, 0.348 * s, 0.76, 0, 0.072, 0.07, 0.45, 0.03);
      box(a, grey, 0.345 * s, 0.66, 0, 0.032, 0.17, 0.036);
    }
  }
  function office(p) {
    plant(p, -2.16, -1.69, 1.24);
    plant(p, 2.24, -1.74, 0.84);
    box(p, grey, -0.13, 0.018, 0.13, 3.8, 0.032, 3.07, 0.05);
    for (const s of [-1, 1]) {
      const g = group(p, -0.15, 0, s * 0.27, s === 1 ? 0 : Math.PI);
      for (const j of [-1, 1]) {
        box(g, white, 1.49 * j, 0.44, 0, 0.09, 0.88, 0.61);
        const x = 0.81 * j;
        box(g, grey, x, 1.066, -0.1, 0.08, 0.28, 0.05);
        box(g, ink, x, 1.39, -0.07, 1.03, 0.595, 0.062, 0.025);
        box(
          g,
          j === 1 ? 0x4a95c7 : 0x5674c9,
          x,
          1.39,
          -0.035,
          0.99,
          0.549,
          0.012,
        );
        box(g, white, x, 1.4, -0.023, 0.49, 0.32, 0.01);
        for (let k = 0; k < 3; k++)
          box(
            g,
            grey,
            x - 0.055,
            1.48 - k * 0.07,
            -0.016,
            0.26 - k * 0.04,
            0.024,
            0.006,
          );
        box(g, navy, x, 0.967, 0.213, 0.52, 0.025, 0.173, 0.01);
        box(g, grey, x + 0.41, 0.967, 0.21, 0.076, 0.042, 0.118, 0.016);
        chair(g, x, 0.91, -0.12 * j);
      }
    }
    box(p, white, -0.15, 0.9, 0, 3.25, 0.1, 1.38, 0.05);
    tube(p, blue, -0.25, 1.07, 0.35, 0.08, 0.225);
    box(p, white, 2.29, 0.57, 0.34, 0.71, 1.11, 2.1, 0.04);
    for (let i = 0; i < 7; i++)
      box(
        p,
        i % 2 ? grey : navy,
        2.22,
        1.29,
        -0.5 + 0.09 * i,
        0.35,
        0.35,
        0.075,
      );
    for (const x of [-1.12, 1.05]) {
      tube(p, navy, x, 2.85, 0, 0.011, 0.64);
      tube(p, blue, x, 2.52, 0, 0.35, 0.146);
      tube(p, light, x, 2.441, 0, 0.32, 0.02);
    }
  }
  function salon(p) {
    for (const x of [-1.64, 0, 1.64]) {
      tube(p, blue, x, 1.95, -2.17, 0.714, 0.12).rotation.x = Math.PI / 2;
      tube(p, light, x, 1.95, -2.093, 0.68, 0.04).rotation.x = Math.PI / 2;
      tube(p, grey, x, 1.95, -2.06, 0.603, 0.034).rotation.x = Math.PI / 2;
      box(p, wood, x, 1.03, -1.91, 1.45, 0.16, 0.61, 0.04);
      for (let j = 0; j < 3; j++) {
        tube(
          p,
          j % 2 ? white : navy,
          x - 0.55 + j * 0.126,
          1.24,
          -1.8,
          0.048,
          0.25,
        );
        tube(p, grey, x - 0.55 + j * 0.126, 1.377, -1.8, 0.031, 0.04);
      }
      chair(p, x, -0.62, x * 0.14, true);
    }
    shadow(p, 1.56, 1.45, 2.65, 1.28);
    box(p, blue, 1.55, 0.59, 1.47, 1.76, 1.16, 0.76, 0.14);
    box(p, white, 1.55, 1.19, 1.47, 1.84, 0.12, 0.8, 0.055);
    box(p, navy, 1.43, 1.42, 1.48, 0.63, 0.37, 0.056, 0.025).rotation.x = -0.25;
    plant(p, -2.15, 1.6, 1.5);
    tube(p, wood, -1.01, 0.36, 1.27, 0.086, 0.7);
    tube(p, white, -1.01, 0.713, 1.27, 0.52, 0.064);
    for (let i = 0; i < 3; i++)
      box(
        p,
        i % 2 ? white : grey,
        -1.04,
        0.775 + i * 0.045,
        1.24,
        0.47,
        0.045,
        0.36,
      ).rotation.y = 0.1 * i;
  }
  function garage(p) {
    // Raised service bay and a compact car with layered wheel hubs.
    const a = group(p, -0.33, 0.56, 0.05, -0.13);
    shadow(p, -0.33, 0.1, 3.7, 4.24);
    box(a, blue, 0, 0.53, 0, 1.93, 0.62, 3.59, 0.24);
    box(a, ink, 0, 0.99, -0.16, 1.63, 0.67, 2.17, 0.31);
    box(a, blue, 0, 1.265, -0.19, 1.49, 0.18, 1.55, 0.11);
    for (const s of [-1, 1]) {
      for (const z of [-1.14, 1.14]) {
        tube(a, ink, s * 0.926, 0.36, z, 0.368, 0.22).rotation.z = Math.PI / 2;
        tube(a, grey, s * 1.05, 0.36, z, 0.246, 0.04).rotation.z = Math.PI / 2;
        tube(a, navy, s * 1.075, 0.36, z, 0.112, 0.02).rotation.z = Math.PI / 2;
      }
      box(a, blue, s * 0.815, 1, -0.15, 0.055, 0.52, 0.091);
      box(a, light, s * 0.585, 0.59, 1.795, 0.49, 0.115, 0.05, 0.024);
      box(a, navy, s * 1.265, 0.24, 0, 0.175, 0.42, 3.75);
      box(a, grey, s * 1.265, 0.019, 0, 0.32, 0.065, 3.78);
      box(a, navy, s * 1.265, 0.56, 0, 0.23, 2.19, 0.25, 0.032);
      box(a, grey, s * 1.265, 1.65, 0, 0.24, 0.14, 0.26);
      box(a, grey, s * 0.966, -0.052, 0, 0.62, 0.13, 0.14);
    }
    box(a, navy, 0, 0.34, 1.785, 0.85, 0.158, 0.046);
    box(p, navy, 1.91, 0.54, -1.48, 1.26, 1.07, 1.23, 0.05);
    for (let i = 0; i < 4; i++)
      box(p, grey, 1.91, 0.24 + i * 0.2, -0.848, 0.97, 0.04, 0.05);
    for (const x of [-1.67, -0.51, 0.64])
      tube(p, ink, x, 0.74, -1.93, 0.45, 0.23).rotation.x = Math.PI / 2;
  }
  function warehouse(p) {
    for (const x of [-1.72, 1.72]) {
      for (const side of [-0.65, 0.65])
        for (const z of [-1.84, 0, 1.84]) {
          box(p, navy, x + side, 1.36, z, 0.083, 2.72, 0.083);
        }
      for (let i = 0; i < 3; i++) {
        const y = 0.18 + 0.86 * i;
        box(p, blue, x, y, 0, 1.4, 0.11, 3.71);
        for (let j = 0; j < 4; j++) {
          const z = -1.38 + 0.92 * j;
          if ((j + 2 * i + (x > 0 ? 1 : 0)) % 6 === 0) continue;
          const h = 0.46 + 0.08 * ((i + j) % 3);
          box(
            p,
            (i + j) % 2 ? wood : 0xc79568,
            x,
            y + 0.06 + h * 0.5,
            z,
            1.15,
            h,
            0.79,
            0.02,
          );
          box(p, white, x, y + 0.069 + h, z, 0.105, 0.023, 0.8);
          box(p, white, x - 0.23, y + 0.26, z + 0.398, 0.29, 0.12, 0.018);
          box(
            p,
            white,
            x + Math.sign(x) * 0.581,
            y + 0.32,
            z,
            0.018,
            0.14,
            0.23,
          );
        }
      }
    }
  }
  function build(slug) {
    const p = new Group();
    box(p, navy, 0, -0.214, 0, 5.51, 0.25, 4.72, 0.105);
    box(p, white, 0, -0.081, 0, 5.61, 0.164, 4.82, 0.076);
    for (let i = -2; i <= 2; i++)
      box(p, 0xc3cfdd, i, 0.002, 0, 0.012, 0.003, 4.72);
    for (let i = -1; i <= 1; i++)
      box(p, 0xc3cfdd, 0, 0.002, i * 1.19, 5.52, 0.003, 0.012);
    box(p, wall, 0, 1.53, -2.31, 5.57, 3.06, 0.17, 0.05);
    box(p, white, -2.71, 0.265, 0, 0.16, 0.53, 4.72);
    for (let i = 0; i < 5; i++)
      box(p, navy, -2.71, 1.74, -2.26 + i * 1.144, 0.08, 2.7, 0.063);
    box(p, glass, -2.713, 1.75, 0, 0.035, 2.48, 4.59);
    box(p, white, -2.71, 3.05, 0, 0.174, 0.11, 4.78);
    if (slug !== "salon") {
      box(p, 0x93bad2, 0, 1.98, -2.208, 5.05, 1.59, 0.05);
      for (let i = -3; i <= 3; i++)
        box(p, navy, i * 0.834, 1.98, -2.164, 0.036, 1.61, 0.074);
      box(p, white, 0, 1.15, -2.16, 5.2, 0.087, 0.19);
    }
    ({ office, salon, garage, warehouse })[slug](p);
    return p;
  }
  return {
    build,
    dispose() {
      for (const item of [
        ...geometries.values(),
        ...materials.values(),
        light,
        glass,
        contact.map,
        contact,
      ])
        item.dispose();
    },
  };
}

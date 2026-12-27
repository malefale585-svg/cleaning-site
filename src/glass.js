import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  ShaderMaterial,
  SphereGeometry,
  InstancedMesh,
  Matrix4,
  Texture,
  LinearFilter,
  Vector2,
  Vector3,
  Mesh,
  PlaneGeometry,
  DoubleSide,
} from "three";

// Camera units are normalized to the visible height at z=0. One instanced
// surface carries the small spray and the larger oscillating drops.
const vertex = `
uniform float clock;
varying vec3 N,P;
varying float lens;
void main(){
 lens=gl_InstanceID==0?1.:0.;
 float phase=instanceMatrix[3].x*31.+clock*1.6;
 vec3 axis=normalize(vec3(.4*sin(phase),1.,.24*cos(phase)));
 float a=dot(normal,axis);
 float stretch=.047*cos(phase);
 vec3 surface=position*(1.+stretch*(3.*a*a-1.));
 vec3 corrected=normal-6.*a*stretch*(axis-a*normal);
 vec4 eye=modelViewMatrix*instanceMatrix*vec4(surface,1.);
 N=normalMatrix*mat3(instanceMatrix)*corrected;
 P=eye.xyz;
 gl_Position=projectionMatrix*eye;
}`;
const optics = `
uniform sampler2D environment;
uniform vec2 viewport,fit,offset;
uniform float clock;
vec3 plate(vec2 uv){return texture2D(environment,offset+uv*fit).rgb;}
float strip(float x,float at,float width){return 1.-smoothstep(width,width+.035,abs(x-at));}
`;
const fragment =
  optics +
  `
uniform sampler2D atrium;
uniform float reveal,approach,frameScale;
varying vec3 N,P;
varying float lens;
void main(){
 vec3 n=normalize(N), eye=normalize(P);
 vec2 screen=gl_FragCoord.xy/viewport;
 vec3 ray=refract(eye,n,1./1.333);
 vec3 back=normalize(ray*2.*abs(dot(ray,n))+n);
 vec3 exitRay=refract(ray,-back,1.333);
 vec3 mirror=reflect(eye,n);
 float edge=pow(1.-max(0.,dot(-eye,n)),3.);
 vec2 bend=exitRay.xy*.56;
 vec3 c=plate(screen+bend);
 c.rb=vec2(plate(screen+bend*1.014).r,plate(screen+bend*.986).b);
 // The largest drop is an optical window onto the following scene.
 // As the camera advances, its curved image converges with the HTML frame.
 if(lens>.5 && reveal>.0){
    vec3 right=normalize(cross(eye,vec3(0.,1.,0.)));
    vec3 up=cross(right,eye);
    vec2 polar=vec2(dot(n,right),dot(n,up));
    vec2 preview=vec2(.714,.515)+polar*vec2(.263,.468)*(1.+.13*edge);
    vec2 frame=offset+fit*((screen-.5)/frameScale+.5);
    vec2 uv=mix(preview,frame,approach);
    vec3 view=texture2D(atrium,uv).rgb;
    c=mix(c,view,reveal*(.97-.85*edge));
 }
 vec3 sky=plate(.5+mirror.xy*.48);
 sky+=vec3(.48,.62,.75)*strip(mirror.y+.4*mirror.x,.6,.05);
 c=mix(c,sky,.15+edge*.79);
 c+=vec3(.25,.36,.45)*strip(exitRay.y-.24*exitRay.x,-.74,.045);
 c+=vec3(.68,.87,1.)*pow(max(dot(mirror,normalize(vec3(.65,.7,.33))),0.),14.);
 c+=vec3(1.)*pow(max(dot(mirror,normalize(vec3(-.67,.67,.34))),0.),90.);
 c+=vec3(.39,.5,.57)*edge;
 gl_FragColor=vec4(c,.95);
}`;

// A tilted mesh for the waterline, with intersecting travelling waves
// and a decaying radial impulse from the pointer.
const poolVertex = `
uniform float clock,aspect,impact;
uniform vec2 hit;
varying float height;
varying vec2 slope;
varying float shore;
void main(){
 vec3 p=position;
 vec2 v=p.xy;
 vec2 d=v-hit;
 float r=length(d);
 float a=117.*v.y+clock*1.8+1.6*sin(v.x*11.+clock);
 float b=69.*v.y+19.*v.x-clock*1.4;
 float ripple=cos(65.*r-impact*9.)*exp(-abs(r-impact*.14)*9.)*exp(-impact*1.3);
 height=.0038*sin(a)+.0023*cos(b)+.01*ripple;
 slope=vec2(cos(a)*.09-sin(b)*.05,.44*cos(a)-.16*sin(b))+normalize(d+.0001)*.52*ripple;
 shore=uv.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,height,v.y,1.);
}`;
const poolFragment =
  optics +
  `
varying float height;
varying vec2 slope;
varying float shore;
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 reflected=vec2(uv.x,.235-uv.y)+slope*vec2(.085,.14);
 vec3 c=plate(reflected);
 c+=vec3(.36,.5,.69)*smoothstep(.41,.6,slope.y);
 gl_FragColor=vec4(c,.83*smoothstep(0.,.42,shore));
}`;

// Sweep a narrow fold through the same world coordinates as the backlit crest.
// Animated longitudinal and transverse waves drive both normals and silhouette.
const veilVertex = `
uniform float clock,aspect;
uniform vec2 offset,fit,cursor;
varying vec3 normalView;
varying vec2 ribbon;
vec3 curve(float s){
 float a=1.-s;
 return a*a*a*vec3(.39,.115,0.)+3.*a*a*s*vec3(.47,.49,.11)+
 3.*a*s*s*vec3(.98,.225,-.12)+s*s*s*vec3(.96,.82,.04);
}
vec3 path(float s,float v){
 vec3 p=curve(s);
 float t=clock*1.1;
 float envelope=sin(s*3.141593);
 vec2 across=normalize((curve(s+.001)-curve(s-.001)).yx*vec2(-1.,1.));
 float wave=sin(s*16.-t)+.34*sin(s*32.-2.1*t);
 float twist=sin(s*13.-t*.52);
 p.xy+=across*envelope*(.015*wave+v*(.053+.008*wave)*twist);
 p.z+=envelope*(.043*sin(v*2.7+wave)+.013*sin(s*21.+v*4.-t));
 p.xy=((p.xy-offset)/fit-.5)*vec2(aspect,1.);
 vec2 d=p.xy-cursor;
 p.xy+=d*.24*exp(-dot(d,d)*34.);
 p.xy*=1.-p.z/1.25;
 return p;
}
void main(){
 float s=uv.x,v=uv.y*2.-1.;
 vec3 p=path(s,v);
 normalView=normalize(cross(path(s+.001,v)-path(s-.001,v),path(s,v+.002)-path(s,v-.002)));
 ribbon=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const veilFragment =
  optics +
  `
varying vec3 normalView;
varying vec2 ribbon;
void main(){
 vec3 n=normalize(normalView);
 float rim=pow(1.-abs(n.z),2.);
 vec2 uv=gl_FragCoord.xy/viewport;
 vec3 c=plate(uv+.036*n.xy);
 vec3 reflection=plate(vec2(.82,.43)+.24*n.xy);
 float gloss=pow(abs(dot(n,normalize(vec3(.33,-.74,.64)))),24.);
 c=mix(c,reflection,.18+.57*rim)+vec3(.55,.75,.93)*(gloss+.37*rim);
 float falloff=smoothstep(0.,.26,ribbon.x)*(1.-smoothstep(.72,1.,ribbon.x));
 float soft=sin(3.141592*ribbon.y);
 gl_FragColor=vec4(c,falloff*soft*(.58+.22*rim));
}`;

export function start(canvas, context, image, index, fallback) {
  const root = document.querySelector("#glass");
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: false,
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(
    (2 * Math.atan(0.4) * 180) / Math.PI,
    1,
    0.1,
    8,
  );
  camera.position.z = 1.25;
  const source = document.createElement("canvas");
  source.width = 1024;
  source.height = 576;
  const surface = source.getContext("2d");
  surface.drawImage(image, 0, 0, 1024, 576);
  const texture = new Texture(source);
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  const frame = document.querySelector(".frame img");
  // Responsive images report density-corrected rather than bitmap dimensions.
  // Use fixed-size texture sources across srcset changes and viewport resizes.
  const second = source.cloneNode();
  const atrium = new Texture(second);
  atrium.generateMipmaps = false;
  atrium.minFilter = LinearFilter;
  const uniforms = {
    atrium: { value: texture },
    reveal: { value: 0 },
    approach: { value: 0 },
    frameScale: { value: 1 },
    clock: { value: 0 },
    environment: { value: texture },
    viewport: { value: new Vector2() },
    fit: { value: new Vector2() },
    offset: { value: new Vector2() },
    cursor: { value: new Vector2() },
    hit: { value: new Vector2() },
    impact: { value: 10 },
    aspect: { value: 1 },
  };
  const count = 84;
  const drops = new InstancedMesh(
    new SphereGeometry(1, 20, 14),
    new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
    }),
    count,
  );
  drops.frustumCulled = false;
  scene.add(drops);
  const pool = new Mesh(
    new PlaneGeometry(5, 1.5, 128, 40),
    new ShaderMaterial({
      vertexShader: poolVertex,
      fragmentShader: poolFragment,
      uniforms,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  );
  pool.position.y = -0.462;
  pool.frustumCulled = false;
  pool.renderOrder = -1;
  scene.add(pool);
  const veil = new Mesh(
    new PlaneGeometry(1, 1, 108, 12),
    new ShaderMaterial({
      vertexShader: veilVertex,
      fragmentShader: veilFragment,
      uniforms,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  );
  veil.frustumCulled = false;
  scene.add(veil);
  let seed = 139;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const particles = Array.from({ length: count }, (_, i) => {
    const u = random(),
      v = random();
    // Arc of spray above the breaking crest, with a few lens-sized drops.
    const anchors = [
      [0.715, 0.435, 0.083],
      [0.612, 0.325, 0.018],
      [0.88, 0.75, 0.026],
      [0.576, 0.545, 0.012],
      [0.79, 0.215, 0.014],
      [0.445, 0.75, 0.011],
    ];
    const [x, y, size] = anchors[i] || [
      0.48 + 0.55 * u,
      0.71 - 0.53 * u + (v - 0.5) * 0.49,
      0.001 + Math.pow(random(), 5) * 0.006,
    ];
    return {
      x,
      y,
      size,
      z: (random() - 0.5) * 0.46,
      phase: random() * Math.PI * 2,
      speed: 0.42 + random() * 0.72,
      drift: new Vector3(),
      velocity: new Vector3(),
    };
  });
  const mat = new Matrix4(),
    pointer = new Vector2(),
    target = new Vector2(),
    force = new Vector3();
  let aspect = 1,
    compact = false,
    quality = 1.25,
    visible = true,
    paused = false,
    dead = false,
    raf = 0,
    last = 0,
    slow = 0,
    lastTick = 0;
  let gather = 0,
    pressed = false,
    awakeUntil = 0,
    energy = 0,
    chapter = index,
    opacity = index === 0 ? 1 : 0;
  function resize() {
    const w = root.clientWidth,
      h = root.clientHeight;
    if (!w || !h) return;
    compact = innerWidth <= 740;
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const ratio = Math.min(
      devicePixelRatio,
      quality,
      Math.sqrt((quality < 1 ? 520000 : 1440000) / (w * h)),
    );
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    renderer.getDrawingBufferSize(uniforms.viewport.value);
    const fit = uniforms.fit.value;
    fit.set(
      Math.min(1, (aspect * 941) / 1672),
      Math.min(1, 1672 / 941 / aspect),
    );
    uniforms.offset.value.set(
      (1 - fit.x) * (compact ? 0.78 : innerWidth <= innerHeight ? 0.51 : 0.58),
      (1 - fit.y) * 0.5,
    );
    uniforms.aspect.value = aspect;
  }
  function wake() {
    if (!raf && visible && !document.hidden && !dead)
      raf = requestAnimationFrame(draw);
  }
  function interact() {
    awakeUntil = performance.now() + 750;
    wake();
  }
  function draw(now) {
    raf = 0;
    if (!visible || document.hidden || dead) return;
    const scroll = Math.min(1, Math.max(0, scrollY / innerHeight));
    const immersive = root.closest(".immersive");
    if (immersive && scroll > 0.78) {
      lastTick = 0;
      return;
    }
    const interval = lastTick ? now - lastTick : 0;
    lastTick = now;
    // Measure animation frame delivery, not the intentionally slower idle draws.
    if (!paused && chapter === 0 && interval > 0 && interval < 1000) {
      slow = interval > 36 ? slow + 1 : Math.max(0, slow - 0.4);
      if (slow >= 8) {
        if (quality < 1) {
          fallback();
          return;
        }
        slow = 0;
        quality = 0.76;
        drops.count = 36;
        resize();
      }
    }
    const active = pressed || now < awakeUntil || scroll > 0;
    const budget = active && quality >= 1 ? 15 : 32;
    if (!paused && chapter === 0 && now - last < budget) {
      wake();
      return;
    }
    const dt = Math.max(0.001, Math.min(0.055, (now - last) / 1000));
    last = now;
    if (!paused) {
      uniforms.clock.value += dt;
      uniforms.impact.value += dt;
      pointer.lerp(target, 1 - Math.exp(-dt * 5.7));
      gather += ((pressed ? 1 : 0) - gather) * (1 - Math.exp(-dt * 4.7));
      energy *= Math.exp(-dt * 3);
    }
    const t = uniforms.clock.value;
    opacity += ((chapter === 0 ? 1 : 0) - opacity) * (1 - Math.exp(-dt * 9));
    const zoom = immersive ? smooth(0.01, 0.46, scroll) : 0;
    uniforms.reveal.value =
      uniforms.atrium.value === atrium
        ? Math.max(smooth(0.32, 0.89, gather), smooth(0.025, 0.25, scroll))
        : 0;
    uniforms.approach.value = smooth(0.122, 0.31, scroll);
    uniforms.frameScale.value =
      1.45 - 0.45 * Math.min(1, scroll / (1.22 * 0.95));
    const focus = target;
    for (let i = 0; i < drops.count; i++) {
      const p = particles[i],
        angle = t * p.speed + p.phase;
      let x = (p.x - 0.5) * aspect,
        y = 0.5 - p.y;
      if (compact) {
        x = (p.x - 0.608) * 1.5 * aspect;
        y = y * 0.83 - 0.07;
      }
      if (i === 0 && compact) {
        x = 0.26 * aspect;
        y = 0.04;
      }
      const z = p.z + 0.04 * Math.cos(angle) + zoom * 0.24;
      const scale = 1 - z / 1.25;
      const orbit = 0.008 + 0.03 * (0.5 - p.z);
      x += Math.sin(angle) * orbit + pointer.x * (p.z + 0.27) * 0.11;
      y += Math.cos(angle * 1.17) * orbit + pointer.y * (p.z + 0.35) * 0.095;
      if (!paused) {
        force.set(focus.x * aspect - x, focus.y - y, 0);
        const distance = force.length();
        force.multiplyScalar(-energy * Math.exp(-distance * 7) * 35);
        p.velocity
          .addScaledVector(force, dt)
          .addScaledVector(p.drift, -42 * dt)
          .multiplyScalar(Math.exp(-dt * 5));
        p.drift.addScaledVector(p.velocity, dt);
      }
      const spin = angle * 3 + t * 1.5;
      const radius = i
        ? (0.11 + 0.08 * Math.sin(p.phase)) * (1 - 0.5 * gather)
        : 0;
      x =
        (x + p.drift.x) * (1 - gather) +
        (focus.x * aspect + radius * Math.cos(spin)) * gather;
      y =
        (y + p.drift.y) * (1 - gather) +
        (focus.y + radius * Math.sin(spin)) * gather;
      let size =
        p.size *
        (compact ? 0.74 : 1) *
        (i === 0 ? 1 + 1.18 * gather : 1 - gather * 0.66);
      if (i === 0) {
        x += (aspect * 0.22 - x) * zoom;
        y += (0.1 - y) * zoom;
        size += 0.47 * zoom * zoom;
      } else {
        x += (x - 0.22 * aspect) * zoom * 0.95;
        y += (y - 0.1) * zoom * 0.95;
      }
      size *= opacity * (1 - smooth(0.36, 0.72, scroll));
      mat.makeScale(size, size, size).setPosition(x * scale, y * scale, z);
      drops.setMatrixAt(i, mat);
    }
    drops.instanceMatrix.needsUpdate = true;
    drops.visible = opacity > 0.01 && scroll < 0.72;
    veil.visible = quality >= 1 && chapter === 0 && scroll < 0.6;
    uniforms.cursor.value.set(pointer.x * aspect, pointer.y);
    pool.visible =
      quality >= 1 &&
      chapter === 0 &&
      !compact &&
      aspect < 1.97 &&
      aspect > 1.12;
    renderer.render(scene, camera);
    if (
      (!paused &&
        (pressed ||
          (quality >= 1 && chapter === 0 && scroll === 0) ||
          now < awakeUntil)) ||
      Math.abs(opacity - (chapter === 0 ? 1 : 0)) > 0.01
    )
      wake();
  }
  function smooth(a, b, x) {
    const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return v * v * (3 - 2 * v);
  }
  function move(e) {
    if (paused || chapter !== 0) return;
    const rect = root.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5,
      y = 0.5 - (e.clientY - rect.top) / rect.height;
    energy = Math.min(1, energy + Math.hypot(x - target.x, y - target.y) * 4);
    target.set(x, y);
    if (y < -0.33) {
      uniforms.hit.value.set(x * aspect, Math.max(-0.65, 1.25 + 0.5775 / y));
      uniforms.impact.value = 0;
    }
    interact();
  }
  function down(e) {
    if (e.button !== 0 || paused || chapter !== 0) return;
    move(e);
    if (!frame.complete) frame.loading = "eager";
    pressed = true;
    root.setPointerCapture(e.pointerId);
  }
  function release() {
    pressed = false;
    energy = 1;
    interact();
  }
  const events = new AbortController(),
    options = { signal: events.signal, passive: true };
  function loadFrame() {
    second.getContext("2d").drawImage(frame, 0, 0, 1024, 576);
    atrium.needsUpdate = true;
    uniforms.atrium.value = atrium;
    wake();
  }
  if (frame.complete && frame.naturalWidth) loadFrame();
  frame.addEventListener("load", loadFrame, options);
  root.addEventListener("pointermove", move, options);
  root.addEventListener("pointerdown", down, options);
  root.addEventListener("lostpointercapture", release, options);
  window.addEventListener(
    "scroll",
    () => {
      if (!paused && chapter === 0) wake();
    },
    options,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      lastTick = 0;
      wake();
    },
    options,
  );
  const observer = new ResizeObserver(() => {
    resize();
    wake();
  });
  const view = new IntersectionObserver(([e]) => {
    lastTick = 0;
    visible = e.isIntersecting;
    wake();
  });
  function dispose() {
    if (dead) return;
    dead = true;
    events.abort();
    cancelAnimationFrame(raf);
    observer.disconnect();
    view.disconnect();
    drops.dispose();
    for (const mesh of [pool, drops, veil]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    texture.dispose();
    atrium.dispose();
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
    root.classList.remove("ready");
    document.querySelector(".pause").hidden = true;
  }
  canvas.addEventListener("webglcontextlost", fallback, {
    signal: events.signal,
  });
  window.addEventListener(
    "pagehide",
    (e) => {
      if (!e.persisted) dispose();
    },
    options,
  );
  root.append(canvas);
  observer.observe(root);
  view.observe(root);
  resize();
  draw(performance.now());
  root.classList.add("ready");
  return {
    dispose,
    pause(value) {
      paused = value;
      pressed = false;
      interact();
    },
    change(img, i) {
      chapter = i;
      surface.drawImage(img, 0, 0, 1024, 576);
      texture.needsUpdate = true;
      pressed = false;
      interact();
    },
  };
}

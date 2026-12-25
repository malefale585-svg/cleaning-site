import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  ShaderMaterial,
  PlaneGeometry,
  SphereGeometry,
  Mesh,
  Group,
  Vector2,
} from "three";

// Sweep a gently fluted, twisting elliptical section around a folded loop.
const vertexShader = `
varying vec3 N,P;
uniform float time,form,drop;
vec3 surface(float u,float v){
 float a=sin(time*.5)*.12;
 float lobes=mix(sin(3.*u+a),cos(2.*u-a),min(form,1.));
 float r=1.09+.13*lobes;
 float turn=u*1.5+time*.12;
 float w=.46+.11*cos(u*3.+1.2+a)+.05*sin(5.*u)+.14*max(form-1.,0.);
 float l=1.+.017*cos(10.*v+u*5.)+.035*cos(4.*v);
 vec2 p=w*l*vec2(cos(v)*1.24,sin(v)*.77);
 p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p;
 float z=.48*sin(2.*u+.45+a)+form*.19*cos(3.*u);
 return vec3((r+p.x)*vec2(cos(u),sin(u)),z+p.y);
}
void main(){
 vec2 q=uv*6.2831853;
 vec3 p=position,n=normal;
 if(drop<.5){
 p=surface(q.x,q.y);
 n=normalize(cross(surface(q.x+.001,q.y)-surface(q.x-.001,q.y),surface(q.x,q.y+.001)-surface(q.x,q.y-.001)));
 }
 N=normalMatrix*n;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 P=mv.xyz;
 gl_Position=projectionMatrix*mv;
}`;
const fragmentShader = `
varying vec3 N,P;
uniform float form;
float band(float x,float at,float w,float blur){return 1.-smoothstep(w,w+blur,abs(x-at));}
// Analytic environment: roof softboxes, dark flags, warm floor bounce.
vec3 studio(vec3 d){
 float y=d.y+.21*d.x+.06*sin(6.*d.x);
 vec3 c=mix(vec3(.48,.51,.54),vec3(.99,.99,.98),smoothstep(-.7,.7,y));
 c*=1.-.94*band(y,.05,.06,.12);
 c*=1.-.7*band(y,.66,.022,.035);
 c+=vec3(.54)*band(y,.43,.075,.05);
 c+=vec3(.8)*band(d.x,-.74,.06,.02);
 c*=1.-.83*band(d.x,.65,.045,.045);
 vec3 accent=mix(vec3(1.,.32,.035),vec3(1.,.66,.22),form*.43);
 c=mix(c,accent*(.76+.49*d.x),band(y,-.49,.12,.19));
 c+=vec3(.55)*band(y,-.73,.014,.025);
 return c;
}
void main(){
 vec3 n=normalize(N),i=normalize(P);
 if(dot(i,n)>0.) n=-n;
 float f=1.+dot(i,n);
 vec3 r=reflect(i,n);
 vec3 t=refract(i,n,.71);
 vec3 exitNormal=normalize(n*.52+vec3(P.xy*.57,.38));
 vec3 b=reflect(t,exitNormal);
 vec3 trans=studio(b);
 trans.r=studio(normalize(b+vec3(.008))).r;
 trans.b=studio(normalize(b-vec3(.009))).b;
 vec3 c=mix(trans,studio(t),.27);
 c=mix(c,studio(r),.17+.8*pow(f,2.));
 c+=.7*pow(max(0.,dot(r,normalize(vec3(-.6,.75,.3)))),35.);
 c+=.65*band(r.y+.35*r.x,.54,.017,.024);
 c=mix(c,vec3(.98,.985,1.),smoothstep(.72,.96,f));
 gl_FragColor=vec4(c,1.);
}`;
export function start(canvas, context) {
  const root = document.querySelector("#glass");
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene(),
    camera = new PerspectiveCamera(35, 1, 0.1, 30),
    group = new Group();
  camera.position.z = 7;
  scene.add(group);
  const mobile = matchMedia("(max-width:740px)").matches;
  const ext = context.getExtension("WEBGL_debug_renderer_info");
  const software =
    ext &&
    /swiftshader|llvmpipe|software/i.test(
      context.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    );
  const time = { value: 0 },
    form = { value: 0 };
  const material = (drop) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { time, form, drop: { value: drop } },
    });
  const body = new Mesh(
    new PlaneGeometry(
      1,
      1,
      software ? 100 : mobile ? 144 : 240,
      software ? 48 : mobile ? 64 : 112,
    ),
    material(0),
  );
  body.frustumCulled = false;
  group.add(body);
  const ball = new SphereGeometry(1, 40, 28),
    water = material(1);
  const drops = [
    [-1.42, 1.15, 0.16],
    [1.39, 1.04, 0.085],
    [1.65, -0.87, 0.15],
    [-1.51, -0.82, 0.095],
    [-1.13, 1.55, 0.055],
    [1.87, -0.47, 0.049],
  ].map(([x, y, r]) => {
    const m = new Mesh(ball, water);
    m.scale.setScalar(r);
    m.position.set(x, y, 0.42);
    group.add(m);
    return { m, y };
  });
  let size,
    quality = software ? 0.84 : mobile ? 1.18 : 1.55;
  function resize() {
    size = Math.min(root.clientWidth, software ? 660 : 1600);
    if (size)
      renderer.setSize(
        Math.min(1400, Math.round(size * Math.min(devicePixelRatio, quality))),
        Math.min(1400, Math.round(size * Math.min(devicePixelRatio, quality))),
        false,
      );
  }
  const observer = new ResizeObserver(() => {
    resize();
    wake();
  });
  observer.observe(root);
  resize();
  const pointer = new Vector2(),
    target = new Vector2();
  function move(e) {
    interact();
    target.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  }
  window.addEventListener("pointermove", move);
  window.addEventListener("scroll", interact, { passive: true });
  let activeUntil = 0,
    visible = true,
    paused = false,
    choice = 0,
    raf,
    last = 0,
    slow = 0;
  const controls = document.querySelector(".controls");
  function draw(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.09, (now - last) / 1000);
    last = now;
    if (dt > 0.05 && ++slow === 8 && !software) {
      quality = 0.86;
      resize();
    }
    const progress = Math.min(1, scrollY / innerHeight);
    if (!paused) {
      time.value += dt;
      pointer.lerp(target, 1 - Math.exp(-dt * 4));
    }
    const t = time.value;
    form.value += (choice - form.value) * (1 - Math.exp(-dt * 6));
    body.rotation.set(
      0.38 + pointer.y * 0.63 + Math.sin(0.65 * t) * 0.12 + progress * 1.4,
      -0.43 + pointer.x * 0.82 + Math.sin(t * 0.43) * 0.2 + form.value * 0.6,
      0.27 + 0.12 * Math.sin(0.53 * t) + form.value * 1.35 + progress,
    );
    group.position.y = 0.045 * Math.sin(t * 1.24) - 0.4 * progress;
    group.scale.setScalar(0.97 - 0.24 * progress);
    drops.forEach(
      ({ m, y }, i) => (m.position.y = y + 0.085 * Math.sin(t * 0.93 + i)),
    );
    renderer.render(scene, camera);
    if (
      (!paused && (!software || now < activeUntil)) ||
      Math.abs(choice - form.value) > 0.001
    )
      raf = requestAnimationFrame(draw);
  }
  function interact() {
    activeUntil = performance.now() + 900;
    if (!paused) wake();
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  const intersection = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });
  intersection.observe(root);
  document.addEventListener("visibilitychange", wake);
  const pause = controls.querySelector(".pause");
  pause.onclick = () => {
    paused = !paused;
    pause.setAttribute("aria-pressed", String(paused));
    pause.setAttribute(
      "aria-label",
      paused ? "Продолжить анимацию" : "Приостановить анимацию",
    );
    interact();
  };
  function select(step) {
    choice = (choice + step + 3) % 3;
    controls.querySelector("span").textContent = "0" + (choice + 1);
    wake();
  }
  controls.querySelector(".prev").onclick = () => select(-1);
  controls.querySelector(".next").onclick = () => select(1);
  function leave(e) {
    if (!e.persisted) dispose();
  }
  function dispose() {
    window.removeEventListener("pagehide", leave);
    canvas.removeEventListener("webglcontextlost", dispose);
    cancelAnimationFrame(raf);
    observer.disconnect();
    intersection.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", interact);
    document.removeEventListener("visibilitychange", wake);
    for (const x of [body.geometry, body.material, ball, water, renderer])
      x.dispose();
    canvas.remove();
    root.classList.remove("ready");
    controls.hidden = true;
  }
  canvas.addEventListener("webglcontextlost", dispose, { once: true });
  window.addEventListener("pagehide", leave);
  draw(performance.now());
  root.append(canvas);
  root.classList.add("ready");
  controls.hidden = false;
  controls.querySelector("span").textContent = "01";
  pause.setAttribute("aria-pressed", "false");
  pause.setAttribute("aria-label", "Приостановить анимацию");
  return dispose;
}

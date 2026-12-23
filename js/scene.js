import {
  WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, OrthographicCamera, Color, Mesh, Group, BufferGeometry, BufferAttribute,
  PlaneGeometry, LatheGeometry, TubeGeometry, TorusGeometry, SphereGeometry, CatmullRomCurve3, Vector2, Vector3, ShaderMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, DirectionalLight, PMREMGenerator, DataTexture, CanvasTexture, Texture,
  RedFormat, FloatType, LinearFilter, NearestFilter, LinearMipmapLinearFilter, SRGBColorSpace, NoToneMapping, DoubleSide, BackSide
} from './vendor/three.min.js';
import { COLS, SLACK, drawName } from './name.js';

const SX = 20, SY = 8, FOV = 32, CAM = 10;
const TALL = 2 * CAM * Math.tan(FOV / 2 * Math.PI / 180);
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createScene(canvas, images, on) {
  const P = images.length, N = P * 2;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.toneMapping = NoToneMapping;
  renderer.autoClear = false;
  const target = new WebGLRenderTarget(4, 4, { samples: 4, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
  const scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, .1, 60);
  camera.position.z = CAM;
  const bg = new Color(), line = new Color();

  // ---------- cards: thin sheets bent on the CPU, so a click can be tested against the real shape ----------
  const cardVert = 'varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 p=modelViewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }';
  const cardFrag = `uniform sampler2D map; uniform vec2 crop,focus; uniform vec3 bg; uniform float fade,radius,aspect,lift,haze; varying vec2 vUv; varying float vD;
    void main(){
      vec2 h=vec2(aspect,1.)*.5, q=abs((vUv-.5)*vec2(aspect,1.))-h+radius;
      float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius, w=fwidth(d);
      vec3 c=texture2D(map,vUv*crop+(1.-crop)*focus).rgb;
      if(!gl_FrontFacing) c=mix(c,bg,.5);
      c=mix(c,bg,smoothstep(9.2,15.5,vD)*haze);
      c=mix(c,bg,fade)+lift;
      gl_FragColor=vec4(c,1.-smoothstep(-w,w*.4,d));
    }`;
  const textures = images.map(img => {
    const t = new Texture(img); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
  });
  const index = [], uvs = [];
  for (let y = 0; y <= SY; y++) for (let x = 0; x <= SX; x++) {
    uvs.push(x / SX, y / SY);
    if (x < SX && y < SY) { const a = y * (SX + 1) + x, b = a + 1, c = a + SX + 1, d = c + 1; index.push(a, b, d, a, d, c); }
  }
  const VERTS = (SX + 1) * (SY + 1);
  const cards = Array.from({ length: N }, (_, i) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(VERTS * 3), 3).setUsage(35048));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    g.setIndex(index);
    const m = new ShaderMaterial({ vertexShader: cardVert, fragmentShader: cardFrag, side: DoubleSide, alphaToCoverage: true,
      uniforms: { map: { value: textures[i % P] }, crop: { value: new Vector2(1, 1) }, focus: { value: new Vector2(on.focus[i % P][0], 1 - on.focus[i % P][1]) }, bg: { value: bg }, fade: { value: 0 }, radius: { value: .035 }, aspect: { value: 1.5 }, lift: { value: 0 }, haze: { value: .78 } } });
    const mesh = new Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    return { i, mesh, u: m.uniforms, pos: g.attributes.position, d: 0, over: 0 };
  });

  // ---------- floor for the slider ----------
  const floor = new Mesh(new PlaneGeometry(60, 26), new ShaderMaterial({
    vertexShader: 'varying vec2 vP; varying float vD; void main(){ vP=position.xy; vec4 p=modelViewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform vec3 bg,ink; uniform float move,show; varying vec2 vP; varying float vD;
      void main(){ vec2 p=vec2(vP.x+move,vP.y)*1.15; vec2 w=fwidth(p)*1.1; vec2 g=abs(fract(p-.5)-.5); float l=max(1.-smoothstep(0.,w.x,g.x),1.-smoothstep(0.,w.y,g.y));
        gl_FragColor=vec4(mix(bg,ink,l*show*(1.-smoothstep(10.,20.,vD))),1.); }`,
    uniforms: { bg: { value: bg }, ink: { value: line }, move: { value: 0 }, show: { value: 0 } }
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -TALL * .36, -4); scene.add(floor);

  // ---------- the jebena ----------
  const pot = new Group();
  {
    const env = new Scene();
    env.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: 0x3a251a, side: BackSide })));
    const lamp = (w, h, x, y, z, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    lamp(5, 14, -11, 4, 5, 0xffffff, 7); lamp(3, 10, 12, 2, 3, 0xf0a8ba, 5); lamp(14, 4, 0, 13, -2, 0xffffff, 4); lamp(9, 5, 5, -9, 8, 0xe4572e, 1.6);
    const pm = new PMREMGenerator(renderer); pot.userData.env = pm.fromScene(env, .02).texture; pm.dispose();
  }
  const clay = o => {
    const m = new MeshPhysicalMaterial({ color: 0x1c100b, roughness: .42, metalness: 0, clearcoat: .75, clearcoatRoughness: .22, envMap: pot.userData.env, ...o });
    // Colour goes to the target as is. Alpha 0 tells the last pass to keep the name behind the pot.
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', 'vec3 k=1.-exp(-gl_FragColor.rgb*1.5); gl_FragColor=vec4(pow(k,vec3(.4545)),0.);'); };
    return m;
  };
  {
    const smooth = (pts, n) => new CatmullRomCurve3(pts.map(p => new Vector3(p[0], p[1], 0)), false, 'centripetal').getPoints(n).map(p => new Vector2(Math.max(p.x, .001), p.y));
    const body = smooth([[0, -1], [.4, -1], [.74, -.86], [.93, -.52], [.9, -.14], [.68, .16], [.4, .36], [.25, .56], [.2, .86], [.2, 1.2], [.24, 1.44], [.33, 1.6], [.3, 1.63], [.2, 1.5], [.15, 1.2]], 84);
    pot.add(new Mesh(new LatheGeometry(body, 56), clay({ side: DoubleSide })));
    // A woven tibeb border around the belly, in the accent colors.
    const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 96);
    const inks = ['#b8402f', '#26407f', '#dda33a', '#0f6a4c'], cell = 8;
    for (let k = 0; k < 16; k++) for (let a = -4; a <= 4; a++) for (let b = -5; b <= 5; b++) {
      const r = Math.abs(a) + Math.abs(b); if (r > 4 || r === 2) continue;
      x.fillStyle = r < 2 ? inks[(k + 2) % 4] : inks[k % 4]; x.fillRect(k * 64 + 28 + a * cell - 0, 44 + b * cell, cell, cell);
    }
    x.fillStyle = '#4b2f22'; x.fillRect(0, 0, 1024, 7); x.fillRect(0, 89, 1024, 7);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    const band = body.filter(p => p.y > -.56 && p.y < -.2).map(p => new Vector2(p.x + .012, p.y));
    pot.add(new Mesh(new LatheGeometry(band, 56), clay({ color: 0xffffff, map: t, roughness: .7, clearcoat: .15 })));
    const tube = (pts, r, taper) => {
      const curve = new CatmullRomCurve3(pts.map(p => new Vector3(...p))), g = new TubeGeometry(curve, 36, r, 14), q = g.attributes.position, v = new Vector3(), m = new Vector3();
      if (taper) for (let i = 0; i < q.count; i++) { const k = Math.floor(i / 15) / 36; curve.getPointAt(k, m); v.fromBufferAttribute(q, i).sub(m).multiplyScalar(1 + (taper - 1) * k).add(m); q.setXYZ(i, v.x, v.y, v.z); }
      g.computeVertexNormals(); return new Mesh(g, clay({ side: DoubleSide }));
    };
    pot.add(tube([[.56, .14, 0], [.86, .36, 0], [1.02, .66, 0], [1.2, .92, 0]], .13, .6));
    pot.add(tube([[-.2, 1.12, 0], [-.62, 1.2, 0], [-.94, .86, 0], [-1, .36, 0], [-.8, -.02, 0]], .085));
    // The straw ring it stands on.
    const straw = new MeshStandardMaterial({ color: 0xdda33a, roughness: .85, envMap: pot.userData.env, envMapIntensity: .5 }); straw.onBeforeCompile = clay({}).onBeforeCompile;
    const ring = new TorusGeometry(.56, .15, 12, 90); { const q = ring.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getY(i), q.getX(i)), z = q.getZ(i), k = 1 + .035 * Math.sin(a * 44 + z * 34); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, z * k); } ring.computeVertexNormals(); }
    const r = new Mesh(ring, straw); r.rotation.x = Math.PI / 2; r.position.y = -1.06; pot.add(r);
  }
  scene.add(pot);
  const sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(-4, 6, 6); scene.add(sun);

  // ---------- last pass: background, threads and the name ----------
  const off = new Float32Array(COLS), offT = new DataTexture(off, COLS, 1, RedFormat, FloatType); offT.minFilter = offT.magFilter = NearestFilter;
  const nameC = document.createElement('canvas'), nameT = new CanvasTexture(nameC); nameT.generateMipmaps = false; nameT.minFilter = LinearFilter;
  const quadU = { tScene: { value: target.texture }, tName: { value: nameT }, tOff: { value: offT }, show: { value: 1 }, bg: { value: bg }, fringe: { value: new Vector2(0, 0) }, cols: { value: COLS }, light: { value: new Color(1, 1, 1) }, dark: { value: new Color() }, soft: { value: 6 } };
  const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: quadU,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D tScene,tName,tOff; uniform float show,cols,soft; uniform vec2 fringe; uniform vec3 light,dark,bg; varying vec2 vUv;
      void main(){
        float o=texture2D(tOff,vec2((floor(vUv.x*cols)+.5)/cols,.5)).r;
        vec2 at=vUv+vec2(0.,o*.4*show); vec4 s=textureLod(tScene,at,0.);
        // Cards end in loose threads above the bar and below the title, so text never sits on a picture.
        float c=floor(vUv.x*cols*1.7), r=fract(sin(c*91.7)*4375.85); r*=r;
        float lo=fringe.x*(1.3-r*.3), hi=1.-fringe.y*(1.5-r*.5);
        float keep=step(lo,vUv.y)*step(vUv.y,hi);
        s.rgb=mix(s.rgb,mix(bg,s.rgb,keep),step(.5,s.a));
        float m=texture2D(tName,vUv+vec2(0.,o)).a*smoothstep(.1,.6,s.a)*show;
        // The letters turn brown over light areas and white over dark ones. Reading a small, soft copy of the
        // picture keeps that calm: they follow whole areas, never the tiny text inside a screen.
        vec2 e=exp2(soft)*.7/vec2(textureSize(tScene,0)); vec3 b=vec3(0.);
        if(m>.001) for(int i=0;i<9;i++) b+=textureLod(tScene,at+(vec2(float(i%3),float(i/3))-1.)*e,soft).rgb/9.;
        float l=dot(b,vec3(.3,.59,.11));
        gl_FragColor=vec4(mix(s.rgb,mix(light,dark,smoothstep(.49,.55,l)),m),1.);
      }` }));
  const post = new Scene(); post.add(quad); const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // ---------- state ----------
  let W = 1, H = 1, asp = 1, wide = 1, phone = false, name = null, nowTop = 0, quality = 1, dirty = true, running = false, last = 0, t = 0;
  let pos = 0, goal = 0, vel = 0, drift = 0, view = 'hero', open = null, openTo = 0, openNow = 0, coverTop = 64, coverH = .72, lastInput = 0, active = -1;
  const weight = { hero: 1, spiral: 0, slider: 0, grid: 0 };
  const vOff = new Float32Array(COLS); let unweave = 0;
  const ptr = { x: 0, y: 0, sx: 0, sy: 0, inside: false };

  // Every view is just another answer to the question: where does this bit of this card go?
  const out = [0, 0, 0];
  const views = {
    hero(d, u, v) {
      const cw = phone ? Math.min(wide * 1.05, TALL * .5, potSpot.room * 1.5) : TALL * .56, ch = cw / 1.5, x = (d + u * .95) * cw, k = x / (phone ? 3 : 5.4);
      const tw = Math.sin(k * 1.1 + drift * .5) * .75, y = Math.sin(k * .9 + .4) * TALL * (phone ? .1 : .13) + x * -.1 + potSpot.ribbon;
      out[0] = x; out[1] = y + v * ch * Math.cos(tw); out[2] = -2.4 + Math.cos(k * .8 + 1) * 1.5 + v * ch * Math.sin(tw);
    },
    spiral(d, u, v) {
      const cw = Math.min(wide * .74, TALL * .6), ch = cw / 1.5, R = cw * .92, step = Math.PI * 2 / 5.2;
      const a = d * step + u * cw / R + (phone ? 0 : -.42), y = -d * ch * .37 + v * ch - u * ch * .06;
      const x = Math.sin(a) * R, z = Math.cos(a) * R - .6, tx = .2, tz = phone ? -.06 : -.1;
      const y1 = y * Math.cos(tx) - z * Math.sin(tx), z1 = y * Math.sin(tx) + z * Math.cos(tx);
      out[0] = x * Math.cos(tz) - y1 * Math.sin(tz); out[1] = x * Math.sin(tz) + y1 * Math.cos(tz) + (phone ? TALL * .08 : TALL * .04); out[2] = z1 - (phone ? .8 : 0);
    },
    slider(d, u, v) {
      const cw = Math.min(wide * .8, TALL * .82), ch = cw / 1.5, x = (d + u * .97) * cw, w = x * (phone ? 1.5 : .62);
      const bend = clamp(vel * .16, -.6, .6);
      out[0] = x; out[1] = v * ch * (1 + Math.cos(w) * .05) + Math.sin(w + t * .5) * .07 * (calm ? 0 : 1) + bend * Math.sin(x * .7) * .5 + (phone ? TALL * .06 : TALL * .045);
      out[2] = Math.cos(w) * (phone ? .5 : .95) - .75 - Math.abs(bend) * Math.cos(v * 3) * .6;
    },
    grid(d, u, v, i) {
      const { rows, top, bot, g, cw } = cells, ch = cw / 1.5, n = i % P;
      const x = (n % cells.cols - (cells.cols - 1) / 2) * (cw + g) + u * cw, y = ((rows - 1) / 2 - Math.floor(n / cells.cols)) * (ch + g) + v * ch + TALL * (bot - top) / 2;
      const dx = x - ptr.sx * wide / 2, dy = y - ptr.sy * TALL / 2;
      out[0] = x; out[1] = y; out[2] = -.02 + Math.exp(-(dx * dx + dy * dy) * .5) * .38 - (i >= P ? .05 : 0) - .38;
    }
  };
  // The pot never covers a letter. It takes the largest free spot: after the short second line, after both lines,
  // or on tall screens under the name.
  const potSpot = { x: 0, y: 0, size: .158, ribbon: 0, room: 9 };
  function placePot() {
    const { first, second, right, size: s, head, foot, pad, rem } = name, end = H - document.querySelector('footer.bar').offsetHeight - rem * .3, k = TALL * .8 / H, edge = W - pad * .6, gap = s * .14;
    const hero = document.querySelector('.hero'), acts = hero.querySelector('.acts'), low = x => hero.offsetLeft + acts.offsetLeft + acts.offsetWidth > x ? Math.min(end, foot + acts.offsetTop - rem * .5) : end;
    const spots = [[right[1] + gap, edge, first + gap, low(right[1] + gap)], [right[0] + gap, edge, head, low(right[0] + gap)]]; if (phone) spots.push([pad, W - pad, second + gap, foot - rem * 1.5]);
    let best = null;
    for (const [x0, x1, y0, y1] of spots) { const size = Math.min((y1 - y0) / 3, (x1 - x0) / 2.55, H * .2); if (!best || size > best.size) best = { size, x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; }
    const size = Math.max(best.size, 0) * k; potSpot.size = size / TALL; potSpot.x = (best.x - W / 2) * k - size * .14; potSpot.y = (H / 2 - best.y) * k - size * .2;
    // On tall screens the row of cards sits between the name and the text, and gets smaller before it touches the text.
    const upper = second - s * .3, room = foot - rem - upper; potSpot.room = room * 1.24 * TALL / H * .72;
    potSpot.ribbon = (H / 2 - (phone ? Math.min(second + s * 1.15, upper + room * .5) : (first + second - s * .73) / 2 + s * .1)) * 1.24 * TALL / H;
  }
  // The grid picks the number of columns that gives the biggest pictures.
  let cells = { cols: 4, rows: 2, top: 0, bot: 0, g: .1, cw: 1 };
  function placeGrid() {
    const bare = phone || H < 520, top = (name.head + name.rem * .6) / H, foot = document.querySelector('footer.bar').offsetHeight, bot = (bare ? foot + name.rem * .3 : H - nowTop + name.rem * 1.1) / H;
    const hh = TALL * (1 - top - bot), ww = wide * (1 - 2 * name.pad / W), g = Math.min(ww, hh) * .028; cells = { cw: 0 };
    for (const cols of [1, 2, 4]) { const rows = P / cols, cw = Math.min((ww - g * (cols - 1)) / cols, (hh - g * (rows - 1)) / rows * 1.5); if (cw > cells.cw) cells = { cols, rows, top, bot, g, cw }; }
    cells.cw *= (CAM + .38) / CAM;
  }
  const Z = 4.2;
  function flatOpen(u, v) {
    const k = (CAM - Z) / CAM, w = wide * k, h = TALL * k;
    out[0] = u * w; out[1] = h / 2 - (coverTop / H) * h - (.5 - v) * coverH * h; out[2] = Z;
  }

  function place() {
    const names = Object.keys(weight), openE = ease(openNow);
    for (const c of cards) {
      const mine = open === c.i, heroD = mod(c.i - drift + N / 2, N) - N / 2, d = mod(c.i - pos + N / 2, N) - N / 2; c.d = d;
      const arr = c.pos.array, far = Math.abs(d) * .09;
      const w = names.map(n => ease(clamp(weight[n] * (1 + far) - (n === view ? far * (1 - weight[n]) : 0)))); let sum = 0; for (const x of w) sum += x;
      let p = 0;
      for (let y = 0; y <= SY; y++) for (let x = 0; x <= SX; x++) {
        const u = x / SX - .5, v = y / SY - .5; let X = 0, Y = 0, Zz = 0;
        for (let n = 0; n < names.length; n++) if (w[n] > .0005) { views[names[n]](n === 0 ? heroD : d, u, v, c.i); const k = w[n] / sum; X += out[0] * k; Y += out[1] * k; Zz += out[2] * k; }
        if (mine && openE > 0) { flatOpen(u, v); X += (out[0] - X) * openE; Y += (out[1] - Y) * openE; Zz += (out[2] - Zz) * openE; }
        arr[p++] = X; arr[p++] = Y; arr[p++] = Zz;
      }
      c.pos.needsUpdate = true;
      const region = W / (coverH * H), e = mine ? openE : 0, cx = region > 1.5 ? 1 : region / 1.5, cy = region > 1.5 ? 1.5 / region : 1;
      c.u.crop.value.set(1 + (cx - 1) * e, 1 + (cy - 1) * e); c.u.aspect.value = 1.5 + (region - 1.5) * e; c.u.radius.value = .035 * (1 - e);
      c.u.fade.value = mine ? 0 : openE; c.u.lift.value = c.over * .06; c.u.haze.value = .78 - .4 * weight.hero;
      c.mesh.visible = !(weight.grid > .97 && c.i >= P && !mine) && (openNow < 1 || mine);
    }
    const s = weight.spiral, h = weight.hero, k = TALL, stand = potSpot;
    pot.visible = (s > .01 || h > .01) && openNow < .98;
    const size = k * (h * stand.size + s * (phone ? .118 : .205)) * (1 - openE) + .0001;
    pot.scale.setScalar(size);
    pot.position.set(h * stand.x + s * (phone ? 0 : wide * .02), h * stand.y + s * TALL * (phone ? .1 : .03) - (1 - clamp(s + h)) * TALL, h * 2 + s * -.6);
    pot.rotation.set(.16 + ptr.sy * -.22 * h + s * .06, h * (-.35 + ptr.sx * .9 + Math.sin(t * .5) * .16 * (calm ? 0 : 1)) + s * (-pos * Math.PI * 2 / 5.2), h * -.1 + s * -.1);
    floor.visible = weight.slider > .01; floor.material.uniforms.show.value = weight.slider * (1 - openE); floor.material.uniforms.move.value = pos * Math.min(wide * .8, TALL * .82) * 1;
  }

  // ---------- threads ----------
  function threads(dt) {
    let moving = false; unweave += ((view === 'hero' && !open ? 0 : 1) - unweave) * (1 - Math.exp(-dt * 5));
    const px = (ptr.x * .5 + .5) * COLS;
    if (ptr.inside && weight.hero > .5 && !calm) {
      const push = clamp(ptr.vy * .5, -.11, .11);
      for (let i = Math.max(0, Math.floor(px - 9)); i < Math.min(COLS, px + 9); i++) { const g = Math.exp(-((i - px) ** 2) / 12); vOff[i] += (push * g * (.7 + Math.abs(SLACK[i]) * .6) - off[i] * g * .06) * dt * 60 * .5; }
    }
    ptr.vx *= .8; ptr.vy *= .8;
    for (let i = 0; i < COLS; i++) {
      const rest = SLACK[i] * unweave * 1.3, a = off[i], l = off[Math.max(0, i - 1)], r = off[Math.min(COLS - 1, i + 1)];
      if (unweave > .02 && view !== 'hero') { off[i] += (rest - a) * (1 - Math.exp(-dt * 6)); vOff[i] = 0; continue; }
      vOff[i] += ((rest - a) * 210 + (l + r - 2 * a) * 60) * dt; vOff[i] *= Math.exp(-dt * 7); off[i] = a + vOff[i] * dt;
      if (Math.abs(vOff[i]) > .002) moving = true;
    }
    quadU.fringe.value.set((H - nowTop + name.rem * .7) / H, (name.head - 6) / H).multiplyScalar(weight.spiral * (1 - ease(openNow)));
    target.texture.generateMipmaps = weight.hero > .001;
    offT.needsUpdate = true; quadU.show.value = clamp(weight.hero * 1.4 - .1) * (1 - ease(openNow));
    return moving;
  }

  // ---------- loop ----------
  let slow = 0, frames = 0, spent = 0;
  function frame(now) {
    if (!running) return;
    const ms = Math.min(now - last, 150); last = now;
    // If the device can't keep up, draw fewer pixels instead of dropping frames.
    if (ms > 0) { spent += ms; if (++frames === 45) { const avg = spent / 45; if (avg > 24 && quality > .55) { if (++slow > 1) { quality *= .82; slow = 0; resize(); } } else slow = 0; frames = spent = 0; } }
    // Small fixed bites, so the threads stay calm and everything takes the same time on slow and fast screens.
    for (let left = ms / 1000; left > 0; left -= 1 / 40) step(Math.min(left, 1 / 40));
    draw();
    requestAnimationFrame(frame);
  }
  function step(dt) {
    t += dt;
    for (const n in weight) { const to = view === n ? 1 : 0; weight[n] += (to - weight[n]) * (1 - Math.exp(-dt * (calm ? 60 : 4.2))); if (Math.abs(to - weight[n]) < .001) weight[n] = to; }
    if (!calm) drift += dt * .11;
    if (performance.now() - lastInput > 170 && !ptr.down) goal += (Math.round(goal) - goal) * (1 - Math.exp(-dt * 6));
    const before = pos; pos += (goal - pos) * (1 - Math.exp(-dt * 8)); vel += ((pos - before) / Math.max(dt, .001) - vel) * .2;
    openNow += Math.sign(openTo - openNow) * Math.min(Math.abs(openTo - openNow), dt / (calm ? .01 : .85));
    ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 6)); ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 6));
    for (const c of cards) c.over += ((c.i === hot ? 1 : 0) - c.over) * (1 - Math.exp(-dt * 10));
    threads(dt); place();
    const now = mod(Math.round(pos), P); if (now !== active) { active = now; on.active?.(active); }
    if (open !== null && openTo === 1 && openNow === 1) { const f = opened; opened = null; f?.(); }
    if (open !== null && openTo === 0 && openNow === 0) { open = null; }
  }
  function draw() {
    renderer.setRenderTarget(target); renderer.setClearColor(bg, 1); renderer.clear(); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(post, flat);
  }
  function resize() {
    W = innerWidth; H = innerHeight; asp = W / H; phone = asp < .95; wide = TALL * asp; nowTop = document.querySelector('#now').offsetTop;
    const dpr = Math.min(devicePixelRatio || 1, W < 761 ? 2 : 1.75) * quality;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); target.setSize(Math.round(W * dpr), Math.round(H * dpr));
    camera.aspect = asp; camera.updateProjectionMatrix();
    name = drawName(nameC, W, H, dpr); placePot(); placeGrid(); quadU.soft.value = Math.log2(H * dpr * .055); nameT.dispose(); nameT.needsUpdate = true;
  }

  // ---------- picking ----------
  const v3 = new Vector3(); let hot = -1, opened = null;
  function hit(px, py) {
    if (view === 'spiral' && (py > H * (1 - quadU.fringe.value.x) || py < H * quadU.fringe.value.y)) return null;
    let best = null, near = 1e9; const nx = px / W * 2 - 1, ny = 1 - py / H * 2;
    for (const c of cards) {
      if (!c.mesh.visible) continue;
      const poly = [], a = c.pos.array, at = (x, y) => { const k = (y * (SX + 1) + x) * 3; v3.set(a[k], a[k + 1], a[k + 2]).project(camera); poly.push(v3.x, v3.y); };
      for (let x = 0; x <= SX; x += 4) at(x, 0); for (let x = SX; x >= 0; x -= 4) at(x, SY);
      let inside = false; for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) if ((poly[i + 1] > ny) !== (poly[j + 1] > ny) && nx < (poly[j] - poly[i]) * (ny - poly[i + 1]) / (poly[j + 1] - poly[i + 1]) + poly[i]) inside = !inside;
      const depth = CAM - a[(4 * (SX + 1) + SX / 2) * 3 + 2]; if (inside && depth < near) { near = depth; best = c; }
    }
    return best;
  }

  const api = {
    get view() { return view; }, get pos() { return pos; }, count: P, N,
    resize() { resize(); if (!running) { step(0); draw(); } },
    theme(b, l, dark) { bg.set(b).convertLinearToSRGB(); line.set(l).convertLinearToSRGB(); quadU.dark.value.set(dark).convertLinearToSRGB(); if (!running) { step(0); draw(); } },
    start() { if (!running) { running = true; last = performance.now(); frames = spent = 0; requestAnimationFrame(frame); } },
    stop() { running = false; },
    go(v, jump) { if (v === view) return; if (view === 'hero') { goal = pos = Math.round(drift); } view = v; if (jump) { for (const n in weight) weight[n] = n === v ? 1 : 0; unweave = v === 'hero' ? 0 : 1; } },
    push(delta) { goal += delta; lastInput = performance.now(); },
    get goal() { return goal; },
    // A short flick always moves at least one card, a fast one moves more.
    settle(start, speed) { const far = goal - start; if (Math.abs(far) > .12) goal = start + Math.sign(far) * Math.max(1, Math.round(Math.abs(far) + Math.min(3, Math.abs(speed) * 9))); lastInput = performance.now(); },
    nudge(n) { goal = Math.round(goal) + n; lastInput = performance.now(); },
    pointer(x, y, inside) { const nx = x / W * 2 - 1, ny = 1 - y / H * 2; ptr.vx = (ptr.vx || 0) * .5 + (nx - ptr.x) * .5; ptr.vy = (ptr.vy || 0) * .5 + (ny - ptr.y) * .5; if (!ptr.inside) ptr.vx = ptr.vy = 0; ptr.x = nx; ptr.y = ny; ptr.inside = inside; },
    down(b) { ptr.down = b; if (!b) lastInput = performance.now(); },
    hit(x, y) { const c = hit(x, y); return c ? c.i % P : -1; },
    hover(x, y) { const c = view === 'hero' ? null : hit(x, y); hot = c ? c.i : -1; return hot; },
    unhover() { hot = -1; },
    // Fly a card out to the exact spot where the page shows its cover.
    open(p, top, height, at, done) {
      let best = null; const c0 = at !== undefined ? hit(at[0], at[1]) : null;
      if (c0 && c0.i % P === p) best = c0; else for (const c of cards) if (c.i % P === p && (!best || Math.abs(c.d) < Math.abs(best.d))) best = c;
      open = best.i; coverTop = top; coverH = height / H; openTo = 1; opened = done; hot = -1; if (weight.grid < .5) goal = pos + best.d;
    },
    close(p, top, height) {
      let best = null; for (const c of cards) { const d = mod(c.i - goal + N / 2, N) - N / 2; if (c.i % P === p && (!best || Math.abs(d) < Math.abs(best.k))) best = Object.assign(c, { k: d }); }
      goal = pos = Math.round(goal + best.k); open = best.i; openNow = 1; openTo = 0; coverTop = top; coverH = height / H; step(0); draw();
    },
    reset() { open = null; openNow = openTo = 0; },
    still(dt = 0, n = 1) { while (n--) step(dt); draw(); }, info: () => ({ quality, calls: renderer.info.render.calls, weight: { ...weight }, pos, goal, active, open, openNow })
  };
  resize();
  return api;
}

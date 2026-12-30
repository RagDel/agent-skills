// Owner: O. Scene -> optional ink contours from depth, glow and vignette. The amounts are in LOOK (layout.js); add the image's own effects here, but no blur by distance: solid things stay sharp at every zoom.
import * as THREE from 'three';
import { LOOK } from './layout.js';
const V = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
export function createPost(renderer, camera) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const mesh = new THREE.Mesh(tri); mesh.frustumCulled = false; const sc = new THREE.Scene(); sc.add(mesh); const cam = new THREE.Camera();
  const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const main = rt({ depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4); main.depthTexture.type = THREE.UnsignedIntType;
  const N = 4, a = Array.from({ length: N }, () => rt()), b = Array.from({ length: N }, () => rt());
  const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
  const bright = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float cut; void main(){ vec3 c=vec3(0.0); for(int i=0;i<4;i++){ vec3 s=min(texture2D(t,vUv+px*vec2(i<2?-0.5:0.5,(i==0||i==2)?-0.5:0.5)).rgb,vec3(4.0)); c+=max(s-cut,0.0); } gl_FragColor=vec4(c*0.25,1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, cut: { value: 1 } });
  const blur = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*0.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*0.316; c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*0.0702; gl_FragColor=vec4(c,1.0); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
  const comp = mat(`varying vec2 vUv; uniform sampler2D t,dp,b0,b1,b2,b3; uniform vec2 px; uniform float nr,fr,ink,glow,vig;
   // Always read in the middle of a pixel: on the border between two, rounding draws stray lines.
   float z(vec2 u){ vec2 n=vec2(textureSize(dp,0)); float d=texture2D(dp,(floor(u*n+0.01)+0.5)/n).x*2.0-1.0; return 2.0*nr*fr/(fr+nr-d*(fr-nr)); }
   // The contour lies on the far side of a depth jump, so thin strands keep their light and the gap behind them turns dark.
   float jump(vec2 u){ float m=z(u); vec2 o=px; float n=min(min(z(u+vec2(o.x,0)),z(u-vec2(o.x,0))),min(z(u+vec2(0,o.y)),z(u-vec2(0,o.y)))); return smoothstep(0.18,0.9,m-n)*(1.0-smoothstep(55.0,80.0,m)); }
   void main(){ vec3 c=texture2D(t,vUv).rgb; vec2 h=px*0.5; if(ink>0.0){ float k=(jump(vUv+vec2(h.x,h.y))+jump(vUv+vec2(-h.x,h.y))+jump(vUv+vec2(h.x,-h.y))+jump(vUv-h))*0.25*ink; c*=1.0-0.8*k; }
   if(glow>0.0) c+=(texture2D(b0,vUv).rgb*0.5+texture2D(b1,vUv).rgb*0.6+texture2D(b2,vUv).rgb*0.7+texture2D(b3,vUv).rgb*0.6)*glow;
   vec2 q=vUv-0.5; c*=1.0-dot(q,q)*vig; gl_FragColor=vec4(c,1.0); }`,
    { t: { value: main.texture }, dp: { value: main.depthTexture }, b0: { value: a[0].texture }, b1: { value: a[1].texture }, b2: { value: a[2].texture }, b3: { value: a[3].texture }, px: { value: new THREE.Vector2() }, nr: { value: 1 }, fr: { value: 100 }, ink: { value: LOOK.ink }, glow: { value: LOOK.glow }, vig: { value: LOOK.vignette } });
  const pass = (m, target) => { mesh.material = m; renderer.setRenderTarget(target); renderer.render(sc, cam); };
  let W = 4, H = 4;
  return { main, comp,
    setSize(w, h) { W = w; H = h; main.setSize(w, h); for (let i = 0; i < N; i++) { const q = 2 << i; a[i].setSize(Math.max(2, w / q | 0), Math.max(2, h / q | 0)); b[i].setSize(a[i].width, a[i].height); } const p = Math.max(1, h / 1100); comp.uniforms.px.value.set(p / w, p / h); },
    render(scene) {
      comp.uniforms.nr.value = camera.near; comp.uniforms.fr.value = camera.far;
      renderer.setRenderTarget(main); renderer.render(scene, camera);
      let src = main.texture, sw = W, sh = H;
      if (comp.uniforms.glow.value > 0) for (let i = 0; i < N; i++) { bright.uniforms.t.value = src; bright.uniforms.px.value.set(1 / sw, 1 / sh); bright.uniforms.cut.value = i ? 0 : LOOK.cut; pass(bright, a[i]);
        blur.uniforms.t.value = a[i].texture; blur.uniforms.d.value.set(1 / a[i].width, 0); pass(blur, b[i]); blur.uniforms.t.value = b[i].texture; blur.uniforms.d.value.set(0, 1 / a[i].height); pass(blur, a[i]); src = a[i].texture; sw = a[i].width; sh = a[i].height; }
      pass(comp, null);
    } };
}

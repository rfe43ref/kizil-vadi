// Görüntü: ışık huzmesi, parlama, renk ayarı, vadi sisi, bulut gölgesi, rüzgâr, yağmur ve kar.
import * as T from 'three';
export const G = { uSunD: { value: new T.Vector3(0, 1, 0) }, uSunK: { value: new T.Color() }, uMist: { value: 0 }, uWet: { value: 0 }, uCl: { value: 0 }, uTm: { value: 0 }, uDay: { value: 1 } };
const NZ = 'float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}';
let pid = 0;
// sahnedeki bütün ışıklı malzemelere aynı havayı ekler
export function atmosphere(scene) { const seen = new Set(); scene.traverse(o => { const m = o.material; if (!m || seen.has(m) || !(m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return; seen.add(m); const old = m.onBeforeCompile, id = 'hava' + pid++; m.onBeforeCompile = (s, r) => { old.call(m, s, r); Object.assign(s.uniforms, G);
  s.vertexShader = 'varying vec3 vFW;uniform float uTm;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 fq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfq=instanceMatrix*fq;\n#endif\nvFW=(modelMatrix*fq).xyz;').replace('vT=vec3(tuv,layer);', `vT=vec3(tuv,layer);
#ifdef USE_INSTANCING
if(layer==6.||layer>8.5){vec3 ip=instanceMatrix[3].xyz;float hy=position.y;float am=hy*mix(.22,.013,smoothstep(.5,1.6,hy));float wv=sin(uTm*1.7+ip.x*.13+ip.z*.09)+.5*sin(uTm*3.9+ip.x*.6+hy);transformed.x+=wv*am;transformed.z+=wv*am*.6;}
#endif`);
  s.fragmentShader = `varying vec3 vFW;uniform vec3 uSunD,uSunK;uniform float uMist,uWet,uCl,uTm,uDay;${NZ}\n` + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
float csh=smoothstep(.5,.72,gn(vFW.xz*.0065+uTm*.012)*.7+gn(vFW.xz*.021+uTm*.02)*.3)*uDay*(1.-uCl);gl_FragColor.rgb*=1.-.42*csh;gl_FragColor.rgb*=1.-.28*uWet;`).replace('#include <fog_fragment>', `
vec3 fv=vFW-cameraPosition;float fl=length(fv);fv/=max(fl,.001);float ds=smoothstep(fogNear,fogFar,fl);ds=max(ds,1.-exp(-fl*mix(.0009,.0042,uMist)));
float my=exp(-max(vFW.y-7.,0.)*.085);float ms=(1.-exp(-max(fl-12.,0.)*.011))*my*uMist*(.55+.6*gn(vFW.xz*.018-uTm*.05));float ff=clamp(max(ds,ms),0.,1.);
vec3 fc=mix(fogColor,uSunK,pow(max(dot(fv,uSunD),0.),7.)*.55*uDay*(1.-uCl*.8));gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);`); }; m.customProgramCacheKey = () => id; m.needsUpdate = true; }); }

const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(ren, low) { this.ren = ren; this.low = low; const o = { type: T.HalfFloatType, depthBuffer: false }; this.main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: low ? 2 : 4 }); this.a = new T.WebGLRenderTarget(4, 4, o); this.b = new T.WebGLRenderTarget(4, 4, o); this.r = new T.WebGLRenderTarget(4, 4, o); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q);
    const M = (u, f, tm) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: !!tm }), t = () => ({ value: null });
    this.mb = M({ t: t() }, 'varying vec2 v;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.9,l),1.);}');
    this.mg = M({ t: t(), d: { value: new T.Vector2() } }, 'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
    this.mr = M({ t: t(), s: { value: new T.Vector2() } }, 'varying vec2 v;uniform sampler2D t;uniform vec2 s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 d=(s-v)/22.;vec2 p=v+d*h(gl_FragCoord.xy);vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){c+=texture2D(t,clamp(p,0.,1.)).rgb*w;w*=.94;p+=d;}gl_FragColor=vec4(c/14.,1.);}');
    this.mc = M({ t: t(), b: t(), r: t(), k: { value: 0 }, e: { value: 0 }, n: { value: 0 }, z: { value: 0 } }, `varying vec2 v;uniform sampler2D t,b,r;uniform float k,e,n,z;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec3 c=texture2D(t,v).rgb;c+=texture2D(b,v).rgb*.38+texture2D(r,v).rgb*k;vec2 q=v-.5;c*=1.-dot(q,q)*.75;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.6,.1));g=mix(vec3(l),g,mix(1.06,.74,n*.6));g*=mix(vec3(.94,.99,1.05),vec3(1.05,1.,.93),smoothstep(0.,.55,l));g=mix(g,vec3(l*1.25,l*.72,l*.4),e*.6);gl_FragColor.rgb=g+(h(v+z)-.5)*.01;
#include <colorspace_fragment>
}`, 1); }
  size(w, h) { this.main.setSize(w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); for (const t of [this.a, this.b, this.r]) t.setSize(a, b); this.w = a; this.h = b; }
  pass(m, t) { this.q.material = m; this.ren.setRenderTarget(t); this.ren.render(this.sc, this.cam); }
  render(scene, cam, sun, k, eye, night, time) { const R = this.ren; R.setRenderTarget(this.main); R.render(scene, cam); this.info = { ...R.info.render }; this.mb.uniforms.t.value = this.main.texture; this.pass(this.mb, this.a); const p = new T.Vector3().copy(sun).multiplyScalar(500).add(cam.position).project(cam), f = new T.Vector3(); cam.getWorldDirection(f); const vis = Math.max(0, f.dot(sun)) ** 2 * k; if (vis > .02) { this.mr.uniforms.t.value = this.a.texture; this.mr.uniforms.s.value.set(p.x * .5 + .5, p.y * .5 + .5); this.pass(this.mr, this.r); } const u = this.mg.uniforms; for (const s of [1, 2]) { u.t.value = this.a.texture; u.d.value.set(s / this.w, 0); this.pass(this.mg, this.b); u.t.value = this.b.texture; u.d.value.set(0, s / this.h); this.pass(this.mg, this.a); } const c = this.mc.uniforms; c.t.value = this.main.texture; c.b.value = this.a.texture; c.r.value = this.r.texture; c.k.value = vis > .02 ? vis * .9 : 0; c.e.value += (eye - c.e.value) * .15; c.n.value = night; c.z.value = time % 7; this.pass(this.mc, null); }
}
export class Rain {
  constructor(scene, low) { const N = low ? 700 : 1300, p = [], e = []; for (let i = 0; i < N; i++) { const a = [Math.random() * 40, Math.random() * 22, Math.random() * 40]; p.push(...a, ...a); e.push(0, 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 1)); this.u = { c: { value: new T.Vector3() }, m: G.uTm, a: { value: 0 }, s: { value: 0 } }; this.o = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'attribute float e;uniform vec3 c;uniform float m,s;varying float k;void main(){vec3 q=position;float v=mix(24.,1.8,s);q.y-=m*v;q.x+=m*mix(3.,1.,s)+s*sin(m+position.z)*.6;q=mod(q-c+vec3(20.,8.,20.),vec3(40.,22.,40.))+c-vec3(20.,8.,20.);q+=e*mix(vec3(-.08,.75,0.),vec3(.04,.05,.03),s);k=1.-e*.6;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}', fragmentShader: 'varying float k;uniform float a,s;void main(){gl_FragColor=vec4(mix(vec3(.55,.62,.7),vec3(1.),s),k*a*mix(.34,.95,s));}' })); this.o.frustumCulled = false; this.o.renderOrder = 6; scene.add(this.o); }
  set(cam, a, s) { this.o.visible = a > .02; this.u.c.value.copy(cam.position); this.u.a.value = a; this.u.s.value = s; }
}

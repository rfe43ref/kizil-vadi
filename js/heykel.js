// Yontulmuş insan ve hayvan parçaları: tek dosyadan okunur, yakın ve uzak iki örgü.
import * as T from 'three';
async function indir(n = 3) { for (; ;) try { const r = await fetch(new URL('../heykel.bin', import.meta.url)); if (!r.ok) throw Error(r.status); return await r.arrayBuffer(); } catch (e) { if (!--n) throw e; await new Promise(f => setTimeout(f, 700)); } }
const B = await indir(), N = new DataView(B).getUint32(0, true), D = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, N))), O = 4 + N;
export function geo(k, lod = 0, flip = 0) {
  const { m, o: [p, n, c, t] } = D[k][lod], a = new Int16Array(B, O + p[0], p[1]), b = new Int8Array(B, O + n[0], n[1]), e = new Uint8Array(B, O + c[0], c[1]), P = new Float32Array(p[1]), Q = new Float32Array(p[1]), C = new Float32Array(p[1]), I = new Uint16Array(new Uint16Array(B, O + t[0], t[1]));
  for (let i = 0; i < p[1]; i++) { const s = flip && i % 3 === 0 ? -1 : 1; P[i] = a[i] / 32767 * m * s; Q[i] = b[i] / 127 * s; C[i] = (e[i] / 255) ** 2 * 4; } if (flip) for (let i = 0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
// kumaş, deri ve kıl dokusu: parçanın kendi yerinde duran ince ayrıntı ve kenar ışığı
export function doku(m, kind) {
  m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vOP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;');
    s.fragmentShader = 'varying vec3 vOP;float dh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float dn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat dk=${kind === 'kil' ? 'dn(vOP*vec3(120.,34.,46.))*.22+dn(vOP*9.)*.2' : 'dn(vOP*vec3(210.,260.,210.))*.2+dn(vOP*24.)*.2'};diffuseColor.rgb*=.8+dk;`).replace('#include <opaque_fragment>', 'float kn=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*kn*kn*kn*.35*(ambientLightColor+vec3(.05));\n#include <opaque_fragment>'); }; return m;
}

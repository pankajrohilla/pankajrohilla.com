// A small 3D stage for the home page toys: draws a mesh as an ink line drawing that fills with color from below. No libraries.
const VS = 'attribute vec3 p,n,c;attribute vec4 u;uniform mat3 R;uniform vec4 V;varying vec3 N,C,L;varying vec4 U;void main(){vec3 q=R*p;N=R*n;C=c;U=u;L=p;float w=(V.z-q.z)/V.z;gl_Position=vec4(q.x*2./V.x,(q.y+V.w)*2./V.y,-q.z/300.*w,w);}';
const FS = `precision highp float;varying vec3 N,C,L;varying vec4 U;uniform int M;uniform sampler2D T;uniform vec3 pap,ink,red;uniform float lit;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(N);bool back=n.z<0.;if(back)n=-n;int k=int(U.w+.5);if(M==0){gl_FragColor=vec4(n.xy*.5+.5,0.,U.z);return;}
vec2 t=vec2(0.);if(k==1&&!back)t=texture2D(T,U.xy).rg;if(k==2){float r=length(U.xy),a=atan(U.y,U.x)/6.2832,s=abs(fract(r*3.6-a)-.5);t.r=smoothstep(.36,.5,s)*step(r,.97)*.8;}
if(M==1){vec3 b=k==3?vec3(.66,.19,.3):k==7?red:k==6?mix(pap,mix(vec3(1.,.74,.27),vec3(1.,.95,.72),n.z*n.z),lit):pap;gl_FragColor=vec4(mix(mix(b,ink,t.r),red,t.g),1.);return;}
vec3 b=C;if(k==6){float z=n.z*n.z;gl_FragColor=vec4(mix(mix(C*.72,C,z),mix(vec3(1.,.70,.24),vec3(1.,.97,.80),z),lit)+.45*pow(max(dot(n,normalize(vec3(-.4,.45,.9))),0.),50.),1.);return;}if(k==1||k==4){vec2 g=k==1?U.xy*vec2(1.,1.25):L.xy*.012;float a=ns(g*5.)*.5+ns(g*13.)*.3+ns(g*60.)*.2;b*=.92+.13*a;if(k==1){vec2 e=min(U.xy,1.-U.xy);b=mix(b*vec3(.93,.83,.66),b,smoothstep(0.,.11,e.x+.03*ns(g*22.)));}}
if(k==5)b*=.86+.24*ns(vec2(L.x*.12,atan(L.y,L.z)*9.));
b=mix(b,vec3(.2,.13,.1),t.r*.93);b=mix(b,vec3(.6,.1,.2),t.g);float d=max(dot(n,normalize(vec3(-.45,.6,.75))),0.),s=pow(max(dot(n,normalize(vec3(-.25,.35,1.))),0.),40.);
gl_FragColor=vec4(b*(k==3?.8+.25*d:.75+.35*d)+s*(k==1?.03:k==3?.3:.18),1.);}`;
const VQ = 'attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0,1);}';
const FQ = `precision highp float;varying vec2 q;uniform sampler2D A,B,I;uniform vec2 e;uniform vec3 ink;uniform float f,sh;uniform vec4 V;
void main(){vec4 a=texture2D(A,q);float g=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;vec4 b=texture2D(A,q+vec2(cos(t),sin(t))*e);g=max(g,max(step(.02,abs(b.a-a.a)),step(.55,distance(a.xy,b.xy)*step(.01,a.a)*step(.01,b.a))));}
float m=1.-smoothstep(f*1.3-.02,f*1.3,distance(q,vec2(.5,0.)));if(f<=0.)m=0.;if(f>=1.)m=1.;float o=max(step(.01,a.a),g);vec3 c=mix(texture2D(I,q).rgb,texture2D(B,q).rgb,m);c=mix(c,mix(ink,vec3(.36,.24,.16),m),g*mix(1.,.8,m));
vec2 z=(q-vec2(.5,sh))*V.xy/vec2(V.x*.33,4.);float s=.18*m*smoothstep(1.,.5,length(z))*(1.-o);gl_FragColor=vec4(c*o+vec3(.29,.39,.47)*s,o+s);}`;
export function stage(cv, W, H, lift, shadow) {
  const g = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null;
  const mk = (v, f) => { const p = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(s => { const o = g.createShader(s[0]); g.shaderSource(o, s[1]); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); }); g.linkProgram(p); return p; };
  let P, Q; try { P = mk(VS, FS); Q = mk(VQ, FQ); } catch (e) { console.warn(e); return null; }
  const u = (p, n) => g.getUniformLocation(p, n), buf = g.createBuffer(), quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  let count = 0, w = 0, h = 0, fb = [], look = {}; const tex = g.createTexture();
  const attr = (p, n, s, st, o) => { const l = g.getAttribLocation(p, n); if (l < 0) return; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, st * 4, o * 4); };
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2) * 2, a = Math.round((cv.clientWidth || W) * d), b = Math.round(a * H / W); if (a === w && b === h) return; w = cv.width = a; h = cv.height = b; fb.forEach(f => { g.deleteFramebuffer(f.f); g.deleteTexture(f.t); g.deleteRenderbuffer(f.z); });
    fb = [0, 1, 2].map(i => { const t = g.createTexture(), f = g.createFramebuffer(), z = g.createRenderbuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(x => g.texParameteri(g.TEXTURE_2D, x[0], x[1])); g.bindRenderbuffer(g.RENDERBUFFER, z); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, w, h); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, z); return { t, f, z }; });
  }
  const hex = s => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [].slice.call(c.getImageData(0, 0, 1, 1).data, 0, 3).map(v => v / 255); };
  return {
    size, colors(ink, pap, red) { look = { ink: hex(ink), pap: hex(pap), red: hex(red) }; },
    mesh(a) { count = a.length / 13; g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array(a), g.DYNAMIC_DRAW); },
    texture(c) { g.bindTexture(g.TEXTURE_2D, tex); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); },
    draw(yaw, pitch, roll, fill, lit) { // lit: 0 to 1, how brightly glass glows
      size(); const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll);
      const X = [a, d * b, -c * b], Y = [0, c, d], Z = [b, -d * a, c * a], tw = v => [v[0] * e - v[1] * f, v[0] * f + v[1] * e, v[2]], m = [].concat(tw(X), tw(Y), tw(Z));
      g.viewport(0, 0, w, h); g.useProgram(P); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.bindBuffer(g.ARRAY_BUFFER, buf); attr(P, 'p', 3, 13, 0); attr(P, 'n', 3, 13, 3); attr(P, 'c', 3, 13, 6); attr(P, 'u', 4, 13, 9);
      g.uniformMatrix3fv(u(P, 'R'), false, m); g.uniform4f(u(P, 'V'), W, H, 620, lift || 0); g.uniform3fv(u(P, 'pap'), look.pap); g.uniform3fv(u(P, 'ink'), look.ink); g.uniform3fv(u(P, 'red'), look.red); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tex); g.uniform1i(u(P, 'T'), 0); g.uniform1f(u(P, 'lit'), lit || 0); g.clearColor(0, 0, 0, 0);
      [0, 1, 2].forEach(i => { if (i === 1 && fill >= 1 || i === 2 && fill <= 0) return; g.bindFramebuffer(g.FRAMEBUFFER, fb[i].f); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniform1i(u(P, 'M'), i); g.drawArrays(g.TRIANGLES, 0, count); });
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.disable(g.DEPTH_TEST); g.useProgram(Q); g.clear(g.COLOR_BUFFER_BIT); g.bindBuffer(g.ARRAY_BUFFER, quad); attr(Q, 'p', 2, 2, 0); [['A', 0], ['I', 1], ['B', 2]].forEach((x, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, fb[x[1]].t); g.uniform1i(u(Q, x[0]), i); });
      const px = w / (cv.clientWidth || W) * .5; g.uniform2f(u(Q, 'e'), px / w, px / h); g.uniform3fv(u(Q, 'ink'), look.ink); g.uniform1f(u(Q, 'f'), fill); g.uniform1f(u(Q, 'sh'), shadow); g.uniform4f(u(Q, 'V'), W, H, 0, 0); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
    }
  };
}
// mesh helpers: every vertex is position, normal, color, u, v, part number, surface kind (0 plain, 1 paper with text, 2 rolled-up end, 3 accent, 4 paper, 5 wood, 6 glass that can glow, 7 accent in the page's own burgundy)
export const tint = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
export function grid(out, nu, nv, fn, col, id, kind) {
  const e = 1e-3, V = (a, b) => { const p = fn(a, b), q = fn(a + (a > .5 ? -e : e), b), r = fn(a, b + (b > .5 ? -e : e)), s = (a > .5 ? -1 : 1) * (b > .5 ? -1 : 1), x = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], y = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(v => v * s / l); const t = p[3] || [a, b]; return p.slice(0, 3).concat(n, col, t, [id / 16, kind]); };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu, b = (i + 1) / nu, c = j / nv, d = (j + 1) / nv; out.push(...V(a, c), ...V(b, c), ...V(b, d), ...V(a, c), ...V(b, d), ...V(a, d)); }
}
// turned shape around the x axis: profile is [[x, radius], ...]
export function lathe(out, prof, cy, cz, col, id, kind, seg) { for (let i = 0; i + 1 < prof.length; i++) { const A = prof[i], B = prof[i + 1]; grid(out, 1, seg || 28, (a, b) => { const x = A[0] + (B[0] - A[0]) * a, r = A[1] + (B[1] - A[1]) * a, t = b * 6.28319; return [x, cy + r * Math.cos(t), cz + r * Math.sin(t)]; }, col, id, kind); } }
export function disc(out, x, r, cy, cz, col, id, kind, seg) { grid(out, 1, seg || 28, (a, b) => { const q = Math.max(a, .001), t = b * 6.28319; return [x, cy + r * q * Math.cos(t), cz + r * q * Math.sin(t), [q * Math.cos(t), q * Math.sin(t)]]; }, col, id, kind); }

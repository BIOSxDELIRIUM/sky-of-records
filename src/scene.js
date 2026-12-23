'use strict';
// The sky of records. A frame depends on time only: draw(t). Points, births and losses come from the public table (data/*.js), the rings from the certificate of the theorem (rings.js).
const Q = new URLSearchParams(location.search), HOLD = Q.has('hold'), EN = (Q.get('lang') || document.documentElement.lang) === 'en', TL = window.TIMELINE || {}, DUR = TL.dur || 27;  // TIMELINE: another story told with the same constellations (day.js)
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// monotone cubic spline through the keys [t, v]
function track(K) {
  const n = K.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { const a = d[i - 1], b = d[i]; if (a * b <= 0) m[i] = 0; else { const h0 = K[i][0] - K[i - 1][0], h1 = K[i + 1][0] - K[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / a + w2 / b); } }
  return t => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], x = (t - K[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * K[i][1] + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * K[i + 1][1] + (x3 - x2) * h * m[i + 1]; };
}

// ---------- places on the arms of the lab's mark: logarithmic spirals (8 arms, 45° apart, r = 9.9·e^(0.555θ), θ up to 2.018)
const REC = SKY.rec, N = REC.length, ARMS = 8, SB = .555, TH = 2.0176, RI = 9.9;
const thick = u => mix(.060, .118, smooth(0, .75, u)) * (1 - .36 * smooth(.86, 1, u));
const slots = []; {
  const G = 4000, S = [0]; for (let i = 1; i <= G; i++) S[i] = S[i - 1] + 1.144 * TH / G / thick((i - .5) / G);
  for (let a = 0; a < ARMS; a++) { const m = TL.dur ? Math.floor(N / ARMS) + (a < N % ARMS) : [0, 3, 5].includes(a) ? 11 : 10, q = S[G] / m; for (let k = 0; k < m; k++) { let i = 0; const s = (k + .5) * q; while (S[i] < s) i++; const th = i / G * TH, r = RI * Math.exp(SB * th), az = (135 + 45 * a) * Math.PI / 180 - th; slots.push({a, k, u: i / G, r, x: r * Math.cos(az), y: r * Math.sin(az), rho: r * thick(i / G) * q / 2.32}); } }
}
const T = TL.T || {pull: 3.3, full: 10.7};
// ---------- camera
const DW = 101, path = rx => track([[0, Math.log(1.02)], [1.0, Math.log(1.30)], [2.0, Math.log(2.25)], [T.pull, Math.log(2.75)], [5.1, Math.log(15)], [7.5, Math.log(52)], [T.full, Math.log(DW)], [12.7, Math.log(DW * 1.03)], [14.2, Math.log(38)], [15.45, Math.log(rx * 4.7)], [16.7, Math.log(rx * 4.0)], [18.0, Math.log(16)], [19.5, Math.log(27)], [21.2, Math.log(29.5)], [DUR, Math.log(26)]]);
let lnD = TL.dist ? track(TL.dist.map(([t, d]) => [t, Math.log(d)])) : path(2.2);
const beta = track(TL.beta || [[0, 57], [T.pull, 49], [6, 26], [T.full, 7], [12.7, 5], [14.3, 24], [15.6, 50], [16.8, 56], [18.2, 44], [19.6, 31], [21.2, 25], [DUR, 19]]);
const gam = track(TL.gam || [[0, -112], [T.pull, -104], [T.full, -92], [12.7, -90], [15.5, -100], [17, -108], [19.5, -92], [DUR, -70]]);
const aper = track(TL.aper || [[0, 105], [T.pull, 80], [6.5, 34], [T.full, 13], [12.7, 13], [14.3, 26], [15.6, 70], [16.8, 78], [18.6, 66], [21, 66], [DUR, 72]]);
const shiftK = track(TL.shiftK || [[0, 1.24], [3.7, 1.24], [6.4, .60], [13.0, .56], [15.4, .60], [16.8, .60], [19.6, 1.14], [25.0, 1.14], [26.6, 1.24]]);
const wX = TL.dur ? () => 0 : t => smooth(13.0, 15.3, t) * (1 - smooth(16.7, 19.3, t)), wFocus = TL.dur ? () => 1 : t => smooth(16.75, 18.5, t);
const ember = TL.ember || (t => smooth(18.0, 20.4, t)), allOut = TL.allOut || (t => 1 - smooth(24.9, 26.4, t));
const violet = TL.violet || (t => smooth(5.5, 9.5, t) * (1 - smooth(13.4, 15.4, t))), expo = track(TL.expo || [[0, 1.15], [T.pull, 1.2], [T.full, 1.9], [12.9, 1.9], [15.4, 1.25], [DUR, 1.2]]);
const zoomT = h => { let a = T.pull, b = T.full; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; (Math.exp(lnD(m)) * .3153 < h) ? a = m : b = m; } return a; };

// ---------- who stands where. The place means nothing; the order of births and losses is real
const rnd = rng(20261222), first = TL.dur ? 0 : REC.findIndex(r => r.v === 'circle' && r.n === 68);
const s0 = slots.filter(s => s.k === 0).sort((p, q) => Math.abs(Math.atan2(p.x, p.y)) - Math.abs(Math.atan2(q.x, q.y)))[0];
const dist = s => Math.hypot(s.x - s0.x, s.y - s0.y), order = [...slots].sort((p, q) => dist(p) - dist(q));
const birthIdx = REC.map((r, i) => i).sort((a, b) => (a === first ? -1 : b === first ? 1 : 0) || (REC[a].b || '').localeCompare(REC[b].b || '') || a - b);
{ // inside one merge the order is free: records that will be lost go closer to the path of the camera
  let k = 1; while (k < N) { let e = k; while (e < N && REC[birthIdx[e]].b === REC[birthIdx[k]].b) e++;
    const lost = [], live = []; for (let i = k; i < e; i++) (REC[birthIdx[i]].d ? lost : live).push(birthIdx[i]);
    lost.sort((a, b) => (REC[b].n === 85) - (REC[a].n === 85) || REC[b].d.localeCompare(REC[a].d));
    const cor = []; for (let i = k; i < e; i++) { const s = order[i], az = Math.abs(Math.atan2(s.x + .12 * s.r, -s.y)); cor.push([az * 1.0 + Math.abs(s.r - 20) * .05, i]); } cor.sort((a, b) => a[0] - b[0]);
    const place = {}, taken = []; for (const L of lost) { const c = cor.find(c => !place[c[1]] && taken.every(j => Math.hypot(order[j].x - order[c[1]].x, order[j].y - order[c[1]].y) > 4.2)) || cor.find(c => !place[c[1]]); place[c[1]] = L + 1; taken.push(c[1]); }
    let q = 0; for (let i = k; i < e; i++) birthIdx[i] = place[i] ? place[i] - 1 : live[q++]; k = e; }
}
const DEATHS = REC.map((r, i) => i).filter(i => REC[i].d).sort((a, b) => REC[a].d.localeCompare(REC[b].d));
const DT = [7.2, 9.7, 10.7, 12.3, 12.75, 13.1, 13.45, 13.75, 14.05, 14.45, 14.85, 15.25, 16.0, 16.5, 16.9, 17.25, 17.7, 18.15], deathT = {}; DEATHS.forEach((i, k) => deathT[i] = TL.dur ? TL.death(i) : DT[k] ?? 18.15 + .2 * (k - 17));
const IX = REC.findIndex(r => r.v === 'convex' && r.n === 85);
const C = []; birthIdx.forEach((i, k) => { const s = order[k], r = REC[i];
  const ax = rnd() * 6.283, ti = i === IX ? .22 : k ? .08 + .36 * rnd() : .16, n = [Math.sin(ti) * Math.cos(ax), Math.sin(ti) * Math.sin(ax), Math.cos(ti)];
  let e1 = [n[2], 0, -n[0]]; const l = Math.hypot(...e1); e1 = e1.map(x => x / l); const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  C[i] = {i, s, c: [s.x, s.y, k ? s.rho * 1.5 * (rnd() - .5) : 0], rho: s.rho * (r.v === 'triangle' ? .86 : 1), e1, e2, birth: TL.dur ? TL.birth(i) : k ? Math.max(T.pull + .1 + .32 * k ** .5 * (k < 6), zoomT(dist(s) * .54 + .30)) + .12 * rnd() : 0, death: deathT[i] ?? 1e6, temp: rnd() < .13 ? 4300 + 700 * rnd() : 5900 + 3300 * rnd(), vio: 1 - smooth(.02, .50, s.u), ph: rnd() * 6.283, sp: (rnd() < .5 ? -1 : 1) * mix(.05, .16, rnd())}; });
if (!TL.dur) { C[first].sp = .045; C[first].ph = .4; } else C[first].gold = 1e6; if (!TL.dist) lnD = path(C[IX].rho);

// ---------- WebGL
const cv = document.getElementById('c'), gl = cv.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: HOLD});
if (!gl || !gl.getExtension('EXT_color_buffer_float')) { document.body.innerHTML = `<p style="color:#ccc;font:20px serif;padding:40px">${EN ? 'This page needs a browser with WebGL2.' : 'Нужен браузер с WebGL2.'}</p>`; throw new Error('webgl2'); }
gl.getExtension('OES_texture_float_linear');
const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + '\n' + s.split('\n').map((l, i) => (i + 3) + ' ' + l).join('\n').slice(0, 3000)); return o; };
const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return {p, u}; };
const ftex = (w, h, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return t; };

const COMMON = `
uniform sampler2D tP,tC,tS; uniform vec3 uX,uY,uZ,uO; uniform vec4 uL; uniform vec4 uE; uniform vec2 uR,uSh;uniform vec4 uW;
float hs(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 bb(float T){T/=100.;vec3 c;c.r=T<=66.?1.:clamp(1.292936*pow(T-60.,-.1332047),0.,1.);c.g=T<=66.?clamp(.39008157*log(T)-.63184144,0.,1.):clamp(1.12989086*pow(T-60.,-.0755148),0.,1.);c.b=T>=66.?1.:T<=19.?0.:clamp(.54320678*log(T-10.)-1.19625408,0.,1.);c=pow(c,vec3(2.2));return c/dot(c,vec3(.25,.6,.15));}
// view: x,y in pixels from the centre, z is the distance along the axis
vec3 proj(vec3 w){vec3 r=w-uO;float z=-dot(r,uZ);return vec3(dot(r,uX)/z*uL.x+uSh.x*uR.x*.5,dot(r,uY)/z*uL.x+uSh.y*uR.y*.5,z);}
// defocus per channel: red and blue focus slightly aside
vec3 cocs(float z,float ca){return uL.z*abs(1.-uL.y*vec3(1.+ca,1.,1.-ca)/z);}
`;
const PTS = prog(COMMON + `
flat out vec3 vC,vI;flat out float vS;flat out vec2 vE;out vec2 q;
void main(){
  vec4 p=texelFetch(tP,ivec2(gl_InstanceID&1023,gl_InstanceID>>10),0);
  if(p.z<-.5){float n=float(gl_InstanceID),r=hs(n+3.3);vec3 v=proj(vec3(p.xy,p.w));gl_Position=vec4(2.,2.,0.,1.);vC=vI=vec3(0.);vS=1.;vE=q=vec2(0.);if(v.z<.5)return;float sc=uE.w,sg=.74*sc;vec3 co=min(cocs(v.z,.012),vec3(150.*sc));float mx=max(co.r,max(co.g,co.b)),hw=max(mx*1.12+2.*sg,4.2*sg)+1.;vC=bb(3600.+6500.*hs(n+9.1))*(.10+1.5*r*r*r*r)*uW.y*6.2832*sg*sg*uE.y*uE.z*mix(1.,.45,uE.x);vI=co;vS=sg;vE=v.xy/(uR.x*.5);vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k*hw;gl_Position=vec4((v.xy+q)/(uR*.5),0.,1.);return;}
  int c=int(p.z);vec4 A=texelFetch(tC,ivec2(c,0),0),B=texelFetch(tC,ivec2(c,1),0),D=texelFetch(tC,ivec2(c,2),0),E=texelFetch(tC,ivec2(c,3),0),G=texelFetch(tC,ivec2(c,4),0);
  float t=uL.w,id=float(gl_InstanceID),r1=hs(id+.5),r2=hs(id+7.7),r3=hs(id+13.1),x=t-B.w-p.w;
  gl_Position=vec4(2.,2.,0.,1.);vC=vec3(0.);vI=vec3(0.);vS=1.;vE=vec2(0.);q=vec2(0.);if(x<0.)return;
  float an=E.z+E.w*t,cs=cos(an),sn=sin(an);vec2 l=mat2(cs,sn,-sn,cs)*p.xy;vec3 off=B.xyz*l.x+D.xyz*l.y,nn=cross(B.xyz,D.xyz);
  float env=smoothstep(0.,.05,x)*(1.+9.*exp(-x*5.2)),temp=E.x*(1.+.16*(r1-.5));vec3 tint=mix(vec3(1.),vec3(.50,.27,1.5),.92*E.y*uW.x);env*=1.+1.5*(.35+G.x)*exp(-pow((G.x-uW.z)*5.,2.))*uW.w;
  temp=mix(12500.,temp,1.-exp(-x*3.));
  float y=t-D.w-.30*r2;
  if(y>0.){
    float k=1.-exp(-1.15*y);vec3 dir=normalize(off*.9+nn*(r3-.5)*1.5+vec3(r1-.5,r2-.5,r3-.5)*1.1);
    off+=dir*k*(.35+1.9*r1*r1)+.22*k*vec3(sin(y*2.1+r2*40.),cos(y*1.7+r3*40.),sin(y*1.3+r1*40.));
    temp=mix(6200.,1250.,1.-exp(-1.9*y));tint=vec3(1.);env*=(1.+10.*exp(-7.*y))*exp(-1.15*y)*(.55+.9*r3);
    if(y>5.)return;
  } else { env*=mix(1.,.055*(.4+1.2*r3),uE.x);temp=mix(temp,2700.,uE.x*.8);tint=mix(tint,vec3(1.),uE.x*.6);env*=1.+.14*sin(t*(2.+5.*r1)+r2*40.); }
  vec3 v=proj(A.xyz+A.w*off);if(v.z<.06)return;
  float s=A.w*uL.x/v.z,sc=uE.w,sg=clamp(.0050*s,.74*sc,2.7*sc),pk=mix(4.6,30.,smoothstep(26.*sc,640.*sc,s))*mix(.30,1.,smoothstep(7.*sc,40.*sc,s))*mix(.38+2.1*r1*r1*r1,1.,smoothstep(60.*sc,420.*sc,s));
  vec3 co=min(cocs(v.z,.012),vec3(150.*sc));float mx=max(co.r,max(co.g,co.b)),hw=max(mx*1.12+2.*sg,4.2*sg)+1.;
  if(p.w<-2.)env*=1.+2.4*(1.-smoothstep(.4,1.6,t))+3.2*exp(-(t+.38)*8.);vC=bb(temp)*tint*env*pk*6.2832*sg*sg*uE.y*uE.z;vI=co;vS=sg;vE=v.xy/(uR.x*.5);
  vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k*hw;gl_Position=vec4((v.xy+q)/(uR*.5),0.,1.);
}`, `
flat in vec3 vC,vI;flat in float vS;flat in vec2 vE;in vec2 q;out vec4 o;
void main(){float d=length(q),s2=vS*vS;vec3 g=vec3(exp(-d*d/(2.*s2))/(6.2832*s2)),w=smoothstep(vec3(.7*vS),vec3(2.2*vS),vI);
  vec3 rc=max(vI,vec3(.01)),e=.6*vS+.07*rc,k=smoothstep(rc+e,rc-e,vec3(d))*mix(vec3(.80),vec3(1.30),smoothstep(vec3(.5),vec3(.97),d/rc));
  float big=smoothstep(8.,26.,vI.g);float cut=smoothstep(rc.g*1.04+e.g,rc.g*1.04-e.g,length(q+vE*.62*rc.g));k*=mix(1.,cut,big);
  vec3 c=vC*mix(g,k/(3.1416*rc*rc+3.*s2),w);o=vec4(c,1.);}`);
// segments: outlines of the regions and the smallest triangle (tS), rings of the theorem (uF, uG)
const LNS = prog(COMMON + `
uniform float uGold;uniform int uM;uniform vec4 uF[50];uniform vec4 uG[50];uniform vec4 uK;
out vec3 vC;out vec3 vI;flat out float vS;out float x;
vec3 rp(int i,float a){vec2 e=vec2(cos(a),sin(a));vec2 p=vec2(dot(uF[i].xy,e),dot(uF[i].zw,e));return vec3(p,dot(uG[i].xy,e));}
void main(){
  gl_Position=vec4(2.,2.,0.,1.);vC=vec3(0.);vI=vec3(0.);vS=1.;x=0.;vec3 a,b,col;float lum,t=uL.w,sc=uE.w,sg;
  if(uM==0){
    vec4 s=texelFetch(tS,ivec2((gl_InstanceID*2)&1023,(gl_InstanceID*2)>>10),0),m=texelFetch(tS,ivec2((gl_InstanceID*2+1)&1023,(gl_InstanceID*2+1)>>10),0);int c=int(m.x);
    vec4 A=texelFetch(tC,ivec2(c,0),0),B=texelFetch(tC,ivec2(c,1),0),D=texelFetch(tC,ivec2(c,2),0),E=texelFetch(tC,ivec2(c,3),0);
    float y=t-D.w,u=t-B.w;if(u<0.)return;float an=E.z+E.w*t,cs=cos(an),sn=sin(an);mat2 R=mat2(cs,sn,-sn,cs);vec2 p=R*s.xy,q=R*s.zw;
    a=proj(A.xyz+A.w*(B.xyz*p.x+D.xyz*p.y));b=proj(A.xyz+A.w*(B.xyz*q.x+D.xyz*q.y));float px=A.w*uL.x/max(a.z,.06);sg=clamp(.0016*px,.55*sc,1.2*sc);
    if(m.y<.5){if(m.w<.5)return;lum=(m.w<1.5?.16*smoothstep(1.2,2.4,u):.13)*(1.-smoothstep(0.,.4,y))*(1.-uE.x);lum*=smoothstep(60.*sc,260.*sc,px);col=vec3(.80,.88,1.1);}
    else if(m.y>1.5){float v=t-m.z,dec=(m.y-2.)*100.;if(v<0.||v>1.6)return;lum=m.w*smoothstep(0.,.03,v)*exp(-v*dec);if(lum<.004)return;col=vec3(.88,.93,1.06);sg*=1.1;}
    else {float hero=m.w>.5&&m.w<1.5?1.:0.;lum=hero*2.4*smoothstep(0.,.08,t-uGold)*(1.+2.6*exp(-max(t-uGold,0.)*4.))*(1.-smoothstep(3.9,4.9,t));lum+=9.*smoothstep(-.42,-.05,y)*exp(-max(y,0.)*7.);if(lum<.004)return;col=mix(vec3(1.,.80,.46),vec3(1.,.42,.12),step(5.5,t));sg*=1.25;}
  } else {
    int i=gl_InstanceID/uM,k=gl_InstanceID%uM;float ph=float(k+(gl_VertexID>>1))*6.2831853/float(uM);vec3 P=rp(i,ph),T3=normalize(rp(i,ph+1.5707963));
    a=proj(uK.x*(P.x*uX+P.y*uY+P.z*uZ));vec3 P2=P+T3*.01;b=proj(uK.x*(P2.x*uX+P2.y*uY+P2.z*uZ));sg=clamp(.0011*uK.x*uL.x/a.z,.5*sc,1.05*sc);
    float z=.5+.5*P.z,df=mix(.05,1.,z*z*z);vec3 sp=vec3(0.);
    for(int j=0;j<3;j++){vec3 l0=j==0?vec3(-.62,.70,.35):j==1?vec3(.80,.25,.55):vec3(.05,-.85,.52);for(int h=0;h<3;h++){vec3 Hh=normalize(normalize(l0+vec3(.10,-.06,0.)*float(h-1)*.52)+vec3(0.,0.,1.)+.22*vec3(sin(float(i)*2.4+float(j)),cos(float(i)*1.7+2.*float(j)),0.));float d0=dot(T3,Hh);sp[h]+=exp(-d0*d0*900.)*(j==0?1.:.62);}}
    col=uK.y*uG[i].w*df*(bb(uG[i].z)*.42+sp*vec3(1.05,1.,1.1)*uK.z);
    if(a.z<.06)return;vec2 dr=normalize(b.xy-a.xy),nr=vec2(-dr.y,dr.x);vec3 cr=min(cocs(a.z,.03),vec3(110.*sc));float hr=max(cr.r,max(cr.g,cr.b))*1.05+3.2*sg+1.;x=(float(gl_VertexID&1)*2.-1.)*hr;vI=cr;vS=sg;vC=col*2.5066*sg*uE.y*uE.z;gl_Position=vec4((a.xy+nr*x)/(uR*.5),0.,1.);return;
  }
  if(a.z<.06||b.z<.06)return;vec2 dir=b.xy-a.xy;float L=length(dir);if(L<1e-4)return;dir/=L;vec2 nn=vec2(-dir.y,dir.x);
  bool e=(gl_VertexID>>1)==1;vec3 v=e?b:a;vec3 co=min(cocs(v.z,.03),vec3(110.*sc));float hw=max(co.r,max(co.g,co.b))*1.05+3.2*sg+1.;
  float side=float(gl_VertexID&1)*2.-1.;x=side*hw;vI=co;vS=sg;vC=col*lum*2.5066*sg*uE.y*uE.z;gl_Position=vec4((v.xy+nn*x)/(uR*.5),0.,1.);
}`, `
in vec3 vC;in vec3 vI;flat in float vS;in float x;out vec4 o;
void main(){vec3 g=vec3(exp(-x*x/(2.*vS*vS))/(2.5066*vS)),rc=max(vI,vec3(.01)),w=smoothstep(vec3(.7*vS),vec3(2.2*vS),vI);vec3 h=sqrt(max(rc*rc+vS*vS-x*x,0.))*.6366/(rc*rc+vS*vS);o=vec4(vC*mix(g,h,w),1.);}`);
const TRI = prog(COMMON + `uniform vec3 uV[3];uniform vec4 uCo;void main(){vec3 v=proj(uV[gl_VertexID]);gl_Position=vec4(v.xy/(uR*.5),0.,1.);}`, `uniform vec4 uCo;out vec4 o;void main(){o=vec4(uCo.rgb,1.);}`);
const FS = `out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const DOWN = prog(FS, `in vec2 uv;out vec4 o;uniform sampler2D a;uniform vec2 px;uniform float kr;
vec3 s(float x,float y){return min(texture(a,uv+vec2(x,y)*px).rgb,vec3(4000.));}float w(vec3 c){return kr>0.?1./(1.+kr*max(c.r,max(c.g,c.b))):1.;}
void main(){vec3 A=s(-2.,2.),B=s(0.,2.),C=s(2.,2.),D=s(-2.,0.),E=s(0.,0.),F=s(2.,0.),G=s(-2.,-2.),H=s(0.,-2.),I=s(2.,-2.),J=s(-1.,1.),K=s(1.,1.),L=s(-1.,-1.),M=s(1.,-1.);
o=vec4(E*.125+(A+C+G+I)*.03125+(B+D+F+H)*.0625+(J+K+L+M)*.125,1.);}`);
const UP = prog(FS, `in vec2 uv;out vec4 o;uniform sampler2D a,b;uniform vec2 px;uniform vec2 k;
void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float w=(2.-abs(float(i)))*(2.-abs(float(j)))/16.;c+=w*texture(a,uv+vec2(i,j)*px).rgb;}o=vec4(c*k.x+texture(b,uv).rgb*k.y,1.);}`);
const OUT = prog(FS, `in vec2 uv;out vec4 o;uniform sampler2D a,b,h,tx;uniform vec3 uX,uY,uZ,uO;uniform vec4 uL;uniform vec2 uR,uSh;uniform vec4 uC;uniform vec4 uD;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*p.y*4.+p.x);}
float hn(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hn(vec3(i,1.)),hn(vec3(i+vec2(1,0),1.)),f.x),mix(hn(vec3(i+vec2(0,1),1.)),hn(vec3(i+vec2(1,1),1.)),f.x),f.y);}
void main(){
  vec3 s=texture(a,uv).rgb,g=texture(b,uv).rgb,hl=texture(h,uv).rgb;
  // dust in the plane of the galaxy: visible only where light falls on it
  vec2 c=(uv-.5)*uR-uSh*uR*.5;vec3 rd=normalize(uX*c.x+uY*c.y-uZ*uL.x);float tz=rd.z<-.02?-uO.z/rd.z:1e3;tz=min(max(tz,0.),uD.x*2.2);vec2 w=(uO+rd*tz).xy;
  float LL=1.2-log2(uD.x),n=0.,ws=0.;vec2 wa=vec2(0.);for(int i=0;i<7;i++){float j=floor(LL)+float(i),k=(j-LL+.5)/6.5,am=k>0.&&k<1.?sin(k*3.1416)*exp2(-.55*float(i)):0.;vec2 q=w*exp2(j)*.62+wa+j*17.3;float v=ns(q);n+=am*v;ws+=am;wa+=1.3*(v-.5);}
  n/=max(ws,1e-4);float du=smoothstep(.30,.72,n);
  vec3 col=s+g*vec3(.94,.98,1.10)*(uC.x*(.34+1.15*du))+vec3(1.,.20,.05)*max(hl.r,max(hl.g,hl.b))*uC.y;
  vec2 v=(uv-.5)*vec2(uR.x/uR.y,1.);col*=1.-.42*smoothstep(.35,1.15,length(v));
  vec4 T=texture(tx,vec2(uv.x,1.-uv.y));col*=1.-uD.y*(1.-smoothstep(uD.z*.88,uD.z*1.42,uv.x))*(1.-smoothstep(uD.w*.80,uD.w*1.55,uv.y));
  col=1.-exp(-col*uC.z);col=pow(col,vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.36);
  col=col*(1.-T.a)+T.rgb;
  float gr=hn(vec3(gl_FragCoord.xy,uC.w))+hn(vec3(gl_FragCoord.yx+17.,uC.w+5.))-1.;col+=gr*(.012+.02*(1.-abs(2.*dot(col,vec3(.33))-1.)));
  o=vec4(col,1.);}`);

// ---------- data to textures
let NP = 0, NS = 0; const tex = {}, FILL = []; {
  const pts = [], seg = [];
  REC.forEach((r, c) => { const hero = c === first && !TL.dur; let o = r.P[0]; if (hero) o = [...r.P].sort((a, b) => Math.hypot(a[0] - .18, a[1] - .12) - Math.hypot(b[0] - .18, b[1] - .12))[0];
    let tri = null; if (hero) { C[c].p0 = o; const near = r.P.filter(p => { const d = Math.hypot(p[0] - o[0], p[1] - o[1]); return d > .2 && d < .62; }); let best = -1; for (const a of near) for (const b of near) { const A = Math.abs((a[0] - o[0]) * (b[1] - o[1]) - (b[0] - o[0]) * (a[1] - o[1])), L = Math.max(Math.hypot(a[0] - o[0], a[1] - o[1]), Math.hypot(b[0] - o[0], b[1] - o[1]), Math.hypot(a[0] - b[0], a[1] - b[1])), q = A - .22 * L * L; if (q > best) { best = q; tri = [o, a, b]; } } }
    r.P.forEach(p => { const d = hero ? Math.hypot(p[0] - o[0], p[1] - o[1]) : Math.hypot(p[0], p[1]); pts.push(p[0], p[1], c, hero ? (d === 0 ? -3 : p === tri[1] ? .28 : p === tri[2] ? .50 : .98 + d * .46) : .36 * d + .12 * rnd()); });
    r.g.forEach((p, i) => { const q = r.g[(i + 1) % r.g.length]; seg.push(p[0], p[1], q[0], q[1], c, 0, 0, hero ? 1 : c === IX ? 2 : 0); });
    if (hero) { const S3 = (P3, at, dec, lum) => { const f = [P3[0], P3[1], P3[2]]; [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => seg.push(f[i][0], f[i][1], f[j][0], f[j][1], c, 2 + dec / 100, at, lum)); FILL.push({v: f, c, at, dec, lum}); };
      const ar = (a, b, q) => Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (q[0] - a[0]) * (b[1] - a[1])) / 2, z = rng(4), P = r.P;
      S3(tri, .56, 2.6, 1.5);
      let m = 0; while (m < 9) { const [a, b, q] = [0, 1, 2].map(() => P[Math.floor(z() * P.length)]); if (ar(a, b, q) < .16) continue; S3([a, b, q], 1.12 + m * .085, 9, .8); m++; }
      const [a, b, q] = r.t.map(i => P[i]), E = [[a, b, q], [b, q, a], [a, q, b]].sort((x, y) => Math.hypot(y[0][0] - y[1][0], y[0][1] - y[1][1]) - Math.hypot(x[0][0] - x[1][0], x[0][1] - x[1][1]))[0], rest = P.filter(p => p !== E[0] && p !== E[1]).map(p => [ar(E[0], E[1], p), p]).sort((x, y) => y[0] - x[0]);
      let want = rest[0][0], at = 1.92; for (let n = 0; n < 9 && want > rest[rest.length - 1][0] * 1.5; n++) { const e = rest.reduce((x, y) => Math.abs(Math.log(y[0] / want)) < Math.abs(Math.log(x[0] / want)) ? y : x); S3([E[0], E[1], e[1]], at, 8, 1.15); at += .082; want *= .56; } C[c].gold = at; }
    if (hero || r.d) [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const p = r.P[r.t[i]], q = r.P[r.t[j]]; seg.push(p[0], p[1], q[0], q[1], c, 1, 0, hero ? 1 : c === IX ? 2 : 0); }); });
  { const r = rng(77); for (let i = 0; i < (SKY.total || 392) - N; i++) pts.push((r() - .5) * 250, (r() - .5) * 170, -1, -14 - 96 * r()); }
  // faint stars: the other rows of the table, held by other people, one point per row
  NP = pts.length / 4; NS = seg.length / 8;
  const fill = (a, w) => { const h = Math.ceil(a.length / 4 / w), f = new Float32Array(w * h * 4); f.set(a); return [w, h, f]; };
  tex.P = ftex(...fill(pts, 1024)); tex.S = ftex(...fill(seg, 1024));
  const cd = new Float32Array(N * 20); C.forEach((k, i) => { cd.set([...k.c, k.rho], i * 4); cd.set([...k.e1, k.birth], (N + i) * 4); cd.set([...k.e2, k.death], (2 * N + i) * 4); cd.set([k.temp, k.vio, k.ph, k.sp], (3 * N + i) * 4); cd.set([k.s.u, 0, 0, 0], (4 * N + i) * 4); }); tex.C = ftex(N, 5, cd);
}
// ---------- rings: the shadow of the unit ball of each subspace, the basis rotates in R^9
const r9 = rng(11), gauss = () => Math.sqrt(-2 * Math.log(1 - r9())) * Math.cos(6.283185307 * r9());
function ortho(r, c) { const M = []; while (M.length < r) { let v = Array.from({length: c}, gauss); for (const u of M) { const d = v.reduce((s, x, i) => s + x * u[i], 0); v = v.map((x, i) => x - d * u[i]); } const n = Math.hypot(...v); M.push(v.map(x => x / n)); } return M; }
const Q9 = ortho(9, 9), A9 = ortho(3, 9), W9 = [.23, -.17, .29, .12], NR = RINGS.length, UQ = RINGS.map(B => B.map(u => Q9.map(q => q.reduce((s, x, i) => s + x * u[i], 0))));
const uF = new Float32Array(200), uG = new Float32Array(200); { const r = rng(5); for (let i = 0; i < NR; i++) { uG[i * 4 + 2] = 5900 + 3200 * r(); uG[i * 4 + 3] = .55 + .75 * r(); } }
function rings(t) {
  const A = A9.map(a => { const v = a.slice(); for (let k = 0; k < 4; k++) { const c = Math.cos(W9[k] * t), s = Math.sin(W9[k] * t), x = v[2 * k], y = v[2 * k + 1]; v[2 * k] = c * x - s * y; v[2 * k + 1] = s * x + c * y; } return v; });
  UQ.forEach((U, i) => { const B = A.map(a => U.map(u => { let s = 0; for (let j = 0; j < 9; j++) s += a[j] * u[j]; return s; })), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3];
    const a = dot(B[0], B[0]), b = dot(B[0], B[1]), c = dot(B[1], B[1]), s = Math.sqrt(Math.max(1e-12, a * c - b * b)), T = Math.sqrt(a + c + 2 * s), r = [(a + s) / T, b / T, (c + s) / T], det = r[0] * r[2] - r[1] * r[1], zx = dot(B[2], B[0]), zy = dot(B[2], B[1]);
    uF.set([r[0], r[1], r[1], r[2]], i * 4); uG[i * 4] = (zx * r[2] - zy * r[1]) / det; uG[i * 4 + 1] = (-zx * r[1] + zy * r[0]) / det; });
}

// ---------- buffers
let W = 0, H = 0, LV = [], sceneT, fb; const TXT = document.createElement('canvas'), g2 = TXT.getContext('2d'); let txT;
function rt(w, h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f, w, h}; }
function resize() {
  const dpr = HOLD ? 1 : Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr); if (w === W && h === H) return; W = cv.width = w; H = cv.height = h;
  for (const l of [sceneT, ...LV]) if (l) { gl.deleteTexture(l.t); gl.deleteFramebuffer(l.f); if (l.u) { gl.deleteTexture(l.u.t); gl.deleteFramebuffer(l.u.f); } }
  sceneT = rt(W, H); LV = []; let a = W, b = H; for (let i = 0; i < 8; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const l = rt(a, b); l.u = rt(a, b); LV.push(l); if (Math.min(a, b) < 6) break; }
  TXT.width = W; TXT.height = H; if (txT) gl.deleteTexture(txT); txT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, txT); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); txKey = '';
}
let txKey = '', shade = [0, .5, .3];

// ---------- words
const plural = window.plural = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'рекорд' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'рекорда' : 'рекордов'; };
const hhmm = (iso, add) => { const d = new Date(Date.parse(iso) + add * 3600e3); return d.toISOString().slice(11, 16); };
const births = C.map(c => c.birth).sort((a, b) => a - b), asof = hhmm(SKY.asof, 0);
function words(t) {
  if (t < 0) return [];
  const L = [], put = (s, a, b, o) => { const k = smooth(a, a + .55, t) * (1 - smooth(b - .4, b, t)); if (k > .002) L.push({s, k, rise: 1 - (1 - Math.pow(1 - clamp((t - a) / .9), 3)), ...o}); };
  if (TL.words) { TL.words(t, EN, put); return L; }
  const n0 = REC[first].n;
  if (EN) put([`Place ${n0} points`, 'so the smallest triangle', 'is as large as possible.'], .45, 4.5, {z: 66, y: 0, gold: 1});
  else put([`Расставь ${n0} точек так,`, 'чтобы самый маленький', 'треугольник был', 'как можно больше.'], .45, 4.5, {z: 66, y: 0, gold: 1});
  const nb = births.filter(b => b <= t).length, nd = DEATHS.filter(i => deathT[i] <= t).length, last = DEATHS[nd - 1], bt = REC.filter((r, i) => C[i].birth <= t).map(r => r.b).sort().pop(), au = smooth(C[first].gold - .05, C[first].gold + .35, t);
  put(EN ? [nb === 1 ? 'record' : 'records', 'in ten hours'] : [plural(nb), 'за десять часов'], 4.6, 12.0, {z: 66, big: String(nb), y: 0});
  if (nd) put(EN ? ['already beaten', 'by evening'] : ['уже побили', 'к вечеру'], 12.35, 18.75, {z: 66, big: String(nd), y: 0, hot: 1});
  { const ev = [bt, last !== undefined ? REC[last].d : ''].sort().pop(), h = nd === DEATHS.length ? asof : hhmm(ev, 0); put([EN ? `December 22, ${h} UTC` : `22 декабря, ${h} UTC`], 4.6, 18.75, {z: 32, y: 0, soft: 1, top: 1}); }
  put([EN ? 'Records get beaten.' : 'Рекорды бьют.'], 19.0, 21.3, {z: 124, y: 0});
  put(EN ? ['This one', 'can’t be.', 'Ever.'] : ['Это не побьёт', 'никто.', 'Никогда.'], 21.4, 26.2, {z: 124, y: 146, step: [0, 0, 1.0], t0: 21.4});
  put(EN ? ['Each ring is the shadow of a 4-dimensional', 'subspace of R^9. These 50 are as far apart as', 'any 50 can be. Proof not yet peer-reviewed.'] : ['Каждое кольцо — тень четырёхмерного', 'подпространства в R^9. Раздвинуть 50 таких', 'сильнее нельзя: доказано. Рецензии ещё не было.'], 23.0, 26.2, {z: 37, y: 0, soft: 1});
  put(['BIOS × Delirium'], 23.0, 26.2, {z: 32, y: 0, soft: 1, right: 1, sig: 1});
  for (const l of L) if (l.gold) l.gold = au;
  return L;
}
function text(t) {
  const L = words(t), key = JSON.stringify(L) + W + H; if (key === txKey) return; txKey = key;
  shade = [Math.max(0, ...L.map(l => l.k)), 0, 0]; let tw = 0, tt = 0;
  const P = H > W, k = P ? W / 1080 : H / 1080, mx = (P ? 72 : 112) * k, my = H - (P ? 120 : 104) * k; g2.clearRect(0, 0, W, H); g2.textBaseline = 'alphabetic';
  for (const l of L) {
    const z = l.z * k * (P ? .92 : 1), lh = z * (l.z > 100 ? 1.02 : l.soft ? 1.36 : 1.14); let y = my - (l.y || 0) * k * 1.5 - (l.s.length - 1) * lh - (l.big ? .10 * z : 0); const dy = (1 - clamp(l.rise)) * 0; let x = mx; if (l.right && !P) { g2.font = `${z}px Old`; g2.letterSpacing = '0px'; x = W - mx - g2.measureText(l.s[0]).width; }
    if (!l.sig && !l.top) tt = Math.max(tt, H - y + lh, l.big ? H - my + z * 3.5 : 0); if ((l.sig && P) || l.top) { x = mx; y = (P ? 92 : 104) * k; } const ink = l.soft ? '214,208,198' : '246,241,232';
    if (l.big) { const bz = z * 4.5; g2.font = `${bz}px Old`; g2.letterSpacing = (-.045 * bz) + 'px'; g2.fillStyle = l.hot ? `rgba(255,150,84,${l.k})` : `rgba(${ink},${l.k})`; g2.fillText(l.big, x - .045 * bz, my - (l.y || 0) * k * 1.5 + .012 * bz); x += g2.measureText('8'.repeat(l.digits || Math.max(1, Math.min(2, l.big.length)))).width + .34 * z; }
    l.s.forEach((s, i) => { let a = l.k; if (l.step) a *= smooth(l.t0 + l.step[i], l.t0 + l.step[i] + .55, t); g2.font = `${z}px Old`; g2.letterSpacing = (l.soft ? .002 : -.018) * z + 'px'; g2.fillStyle = `rgba(${ink},${a * (l.soft ? .82 : 1)})`; if (l.gold && i === 1) g2.fillStyle = `rgba(${Math.round(mix(246, 255, l.gold))},${Math.round(mix(241, 201, l.gold))},${Math.round(mix(232, 112, l.gold))},${a})`; const [u, v] = s.split('^'); if (!l.right && !l.top) tw = Math.max(tw, x + g2.measureText(s).width); g2.fillText(u, x, y + i * lh + dy); if (v) { const ux = x + g2.measureText(u).width; g2.font = `${z * .66}px Old`; g2.fillText(v[0], ux, y + i * lh - z * .34); const w = g2.measureText(v[0]).width; g2.font = `${z}px Old`; g2.fillText(v.slice(1), ux + w + z * .02, y + i * lh); } });
  }
  shade[1] = tw / W; shade[2] = tt / H;
  gl.bindTexture(gl.TEXTURE_2D, txT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, TXT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
}

// ---------- frame
const hc = C[first], dirOf = (b, g) => [Math.sin(b) * Math.cos(g), Math.sin(b) * Math.sin(g), Math.cos(b)];
function heroPoint(t) { const a = hc.ph + hc.sp * t, c = Math.cos(a), s = Math.sin(a), [x, y] = hc.p0, lx = c * x - s * y, ly = s * x + c * y; return hc.c.map((o, i) => o + hc.rho * (hc.e1[i] * lx + hc.e2[i] * ly)); }
const D0 = Math.exp(lnD(T.pull)), D1 = Math.exp(lnD(T.full));
function camera(t) {
  const d = Math.exp(lnD(t)) * (H > W ? mix(1.16, 1, smooth(2.2, 5, t)) * mix(1, 1.20, smooth(18, 20, t)) : 1), b = beta(t) * Math.PI / 180, g = gam(t) * Math.PI / 180, Z = dirOf(b, g), Y = [-Math.cos(b) * Math.cos(g), -Math.cos(b) * Math.sin(g), Math.sin(b)], X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]];
  const w = t < T.full ? clamp((d - D0) / (D1 - D0)) : 1, hp = TL.dur ? null : heroPoint(t), k = smooth(.5, 2.1, t), x = wX(t), P = H > W, s = shiftK(t);
  const tg = TL.dur ? [0, 0, 0] : t < 12 ? hc.c.map((c, i) => mix(hp[i], c, k) * (1 - w)) : C[IX].c.map(v => v * x), O = tg.map((c, i) => c + Z[i] * d);
  const f = TL.dur || t < 12 ? tg : t < 16.7 ? tg : C[IX].c.map((v, i) => mix(v, Z[i] * 3.2, wFocus(t))), zf = -f.reduce((q, v, i) => q + (v - O[i]) * Z[i], 0) * -1;
  return {d, X, Y, Z, O, zf: Math.abs(zf), sh: P ? [.10 * smooth(2.2, 0, t) * 0 + (t < 3 ? .16 * (1 - smooth(.9, 2.2, t)) : 0), .385 * s] : [.34 * s, .02 * s]};
}
const FOV = 1 / Math.tan(17.5 * Math.PI / 180);
function common(p, c, t) { gl.useProgram(p.p); const u = p.u, sc = Math.min(H, W * 1.0) / 1080, fit = H > W ? W / H : 1; gl.uniform3fv(u.uX, c.X); gl.uniform3fv(u.uY, c.Y); gl.uniform3fv(u.uZ, c.Z); gl.uniform3fv(u.uO, c.O); gl.uniform4f(u.uL, H / 2 * FOV * fit, c.zf, aper(t) * sc, t); gl.uniform2f(u.uR, W, H); gl.uniform2fv(u.uSh, c.sh); if (u.uW) gl.uniform4f(u.uW, violet(t), smooth(2.6, 7, t), mix(-.35, 1.4, clamp((t - (TL.sweep || 10.55)) / 1.7)), 1); return sc; }
function scene(t, gain) {
  const c = camera(t);
  for (const p of [PTS, LNS]) { const sc = common(p, c, t); gl.uniform4f(p.u.uE, ember(t), gain, allOut(t), sc); gl.uniform1i(p.u.tP, 0); gl.uniform1i(p.u.tC, 1); gl.uniform1i(p.u.tS, 2);
    if (p === PTS) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NP);
    else { gl.uniform1f(p.u.uGold, C[first].gold); gl.uniform1i(p.u.uM, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NS);
      const on = TL.ring ? TL.ring(t) : .20 * smooth(9.4, 11.4, t) + .25 * smooth(14.5, 16.5, t) + .75 * smooth(17.6, 20.0, t), end = TL.end ? TL.end(t) : t > 0 ? smooth(25.2, 26.66, t) : 1, size = 6.7 * (1 - end) + .004;
      if (on > 0 && t > 0) { rings(t); gl.uniform4fv(p.u.uF, uF); gl.uniform4fv(p.u.uG, uG); const S = 420; gl.uniform1i(p.u.uM, S); gl.uniform4f(p.u.uK, size, on * (1 + 1.6 * end), 13 * smooth(16.5, 20.5, t) + 2, 0); gl.uniform4f(p.u.uE, 0, gain, 1, sc); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NR * S); } } }
  if (t < 5 && !TL.dur) { common(TRI, c, t); const h = hc, a = h.ph + h.sp * t, cs = Math.cos(a), sn = Math.sin(a), w3 = p => { const x = cs * p[0] - sn * p[1], y = sn * p[0] + cs * p[1]; return h.c.map((o, i) => o + h.rho * (h.e1[i] * x + h.e2[i] * y)); };
    for (const f of FILL) { const v = t - f.at, k = v < 0 ? 0 : f.lum * Math.min(1, v / .04) * Math.exp(-v * f.dec) * .085 * gain; if (k < 1e-4 * gain) continue; gl.uniform3fv(TRI.u.uV, f.v.flatMap(w3)); gl.uniform4f(TRI.u.uCo, .80 * k, .90 * k, 1.12 * k, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
  return c;
}
const bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
function draw(t, sub = 1, shutter = .5 / 60) {
  resize(); t = ((t % DUR) + DUR) % DUR; if (t > DUR - .38 && !TL.dur) t -= DUR; text(t);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sceneT.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); bind(0, tex.P); bind(1, tex.C); bind(2, tex.S);
  let c; for (let i = 0; i < sub; i++) c = scene(t + (sub > 1 ? (i / sub - .5) * shutter : 0), 1 / sub);
  gl.disable(gl.BLEND);
  let src = sceneT; gl.useProgram(DOWN.p); LV.forEach((l, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, l.f); gl.viewport(0, 0, l.w, l.h); bind(0, src.t); gl.uniform1i(DOWN.u.a, 0); gl.uniform2f(DOWN.u.px, 1 / src.w, 1 / src.h); gl.uniform1f(DOWN.u.kr, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); src = l; });
  const wt = [.20, .17, .15, .13, .12, .11, .10, .09]; gl.useProgram(UP.p); let prev = LV[LV.length - 1], k0 = wt[LV.length - 1];
  for (let i = LV.length - 2; i >= 0; i--) { const l = LV[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, l.u.f); gl.viewport(0, 0, l.w, l.h); bind(0, prev.t); bind(1, l.t); gl.uniform1i(UP.u.a, 0); gl.uniform1i(UP.u.b, 1); gl.uniform2f(UP.u.px, 1 / prev.w, 1 / prev.h); gl.uniform2f(UP.u.k, k0, wt[i]); gl.drawArrays(gl.TRIANGLES, 0, 3); prev = l.u; k0 = 1; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, grab ? grab.f : null); gl.viewport(0, 0, W, H); common(OUT, c, t); bind(0, sceneT.t); bind(1, LV[0].u.t); bind(2, LV[2].t); bind(3, txT); gl.uniform1i(OUT.u.a, 0); gl.uniform1i(OUT.u.b, 1); gl.uniform1i(OUT.u.h, 2); gl.uniform1i(OUT.u.tx, 3);
  gl.uniform4f(OUT.u.uC, 1.0, .05, expo(t), Math.floor(t * 60) % 997); gl.uniform4f(OUT.u.uD, c.d, .93 * shade[0], shade[1], shade[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
window.draw = draw; window.DUR = DUR; window.META = {ticks: FILL.map(f => f.at), gold: C[first].gold, births: C.map(c => [c.birth, REC[c.i].v, REC[c.i].n]), deaths: DEATHS.map(i => [deathT[i], REC[i].v, REC[i].n, REC[i].d])};
document.fonts.load('40px Old', '83 Рекорды R').then(() => { window.ready = true; if (HOLD) return; const T0 = performance.now(); (function loop(n) { draw((n - T0) / 1000, 1); requestAnimationFrame(loop); })(T0); });

let grab = null;
window.film = async (from, to, fps, sub, port, raw) => {  // raw: send I420 frames as they are, no video encoder in the browser
  resize(); const YUV = prog(FS, `in vec2 uv;out vec4 o;uniform sampler2D a;uniform int m;void main(){vec3 c=clamp(texture(a,vec2(uv.x,1.-uv.y)).rgb,0.,1.);float y=dot(c,vec3(.2126,.7152,.0722));float v=m==0?16.+219.*y:m==1?128.+224.*(c.b-y)/1.8556:128.+224.*(c.r-y)/1.5748;o=vec4(v/255.);}`);
  const r8 = (w, h, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f: b, w, h}; };
  grab = r8(W, H, gl.RGB10_A2); const Pn = [[W, H], [W / 2, H / 2], [W / 2, H / 2]].map(([w, h]) => r8(w, h, gl.R8)); gl.pixelStorei(gl.PACK_ALIGNMENT, 1);
  let q = [], size = 0, err = null; const posts = []; const flush = () => { if (!q.length) return; const b = new Blob(q); q = []; size = 0; posts.push(posts.length ? posts[posts.length - 1].then(() => fetch('http://127.0.0.1:' + port + '/f', {method: 'POST', body: b})) : fetch('http://127.0.0.1:' + port + '/f', {method: 'POST', body: b})); };
  const enc = raw ? null : new VideoEncoder({output: c => { const b = new Uint8Array(c.byteLength); c.copyTo(b); q.push(b); size += b.length; if (size > 2e7) flush(); }, error: e => { err = e; }});
  if (enc) enc.configure({codec: 'avc1.640034', width: W, height: H, bitrate: 95e6, framerate: fps, hardwareAcceleration: 'prefer-hardware', latencyMode: 'quality', avc: {format: 'annexb'}});
  for (let i = from; i < to; i++) {
    draw((i + .5) / fps, sub, .55 / fps); const buf = new Uint8Array(W * H * 1.5); let off = 0; gl.useProgram(YUV.p);
    Pn.forEach((p, m) => { gl.bindFramebuffer(gl.FRAMEBUFFER, p.f); gl.viewport(0, 0, p.w, p.h); bind(0, grab.t); gl.uniform1i(YUV.u.a, 0); gl.uniform1i(YUV.u.m, m); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    Pn.forEach(p => { gl.bindFramebuffer(gl.FRAMEBUFFER, p.f); gl.readPixels(0, 0, p.w, p.h, gl.RED, gl.UNSIGNED_BYTE, buf, off); off += p.w * p.h; });
    if (raw) { q.push(buf); size += buf.length; if (size > 2e7 || i === to - 1) { flush(); await posts[posts.length - 1]; } continue; }
    const f = new VideoFrame(buf, {format: 'I420', codedWidth: W, codedHeight: H, timestamp: Math.round((i - from) * 1e6 / fps), duration: Math.round(1e6 / fps), colorSpace: {primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false}});
    enc.encode(f, {keyFrame: (i - from) % 60 === 0}); f.close(); if (err) throw err; while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 2));
  }
  if (enc) await enc.flush(); flush(); await Promise.all(posts); if (err) throw err; const e = gl.getError(); grab = null; return {frames: to - from, gl: e};
};

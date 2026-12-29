// A bedside table at 2am, drawn with maths. No 3D files, no pictures.
(function (root) {
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;uniform vec2 R;uniform float T,LIT,RED,ZM,PK;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cy(vec3 p,float h,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
vec2 therm(vec3 p){vec3 q=p-vec3(-.62,.14,.02);
 float b=bx(q,vec3(.085,.135,.028),.028);vec2 r=vec2(b,2.);
 float s=bx(q-vec3(0.,.035,.031),vec3(.058,.062,.004),.008);if(s<r.x)r=vec2(s,3.);
 float tip=cy(vec3(q.x,q.y+.22,q.z),.055,.016);if(tip<r.x)r=vec2(tip,4.);return r;}
vec2 pills(vec3 p){vec3 q=p-vec3(.02,.035,.05);float card=bx(q,vec3(.13,.012,.085),.01);vec2 r=vec2(card,5.);
 vec3 c=vec3(mod(q.x+.09,.06)-.03,q.y-.016,mod(q.z+.05,.05)-.025);
 if(abs(q.x)<.105&&abs(q.z)<.062){float d=length(c/vec3(.021,.016,.018))-1.;d*=.02;if(d<r.x)r=vec2(d,6.);}
 return r;}
vec2 phone(vec3 p){vec3 q=p-vec3(.66,.03,.0);float b=bx(q,vec3(.105,.012,.20),.016);vec2 r=vec2(b,7.);
 float s=bx(q-vec3(0.,.013,0.),vec3(.092,.004,.185),.012);if(s<r.x)r=vec2(s,8.);return r;}
vec2 map(vec3 p){vec2 r=vec2(bx(p-vec3(0.,-.07,0.),vec3(1.5,.07,.62),.02),1.);
 vec2 k=therm(p);if(k.x<r.x)r=k;k=pills(p);if(k.x<r.x)r=k;k=phone(p);if(k.x<r.x)r=k;return r;}
vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float sha(vec3 p,vec3 l){float r=1.,t=.025;for(int i=0;i<12;i++){float h=map(p+l*t).x;r=min(r,8.*h/t);t+=clamp(h,.025,.25);if(r<.03||t>1.8)break;}return clamp(r,0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(27.1,61.7)))*43758.5);}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x*.95,R.y);
 vec3 ro=vec3(.02,.95,1.55),at=vec3(0.,.05,0.);vec3 f=normalize(at-ro),s=normalize(cross(f,vec3(0,1,0))),v=cross(s,f),rd=normalize(f*ZM+u.x*s+u.y*v);
 float t=.25;vec2 h;bool hit=false;for(int i=0;i<88;i++){h=map(ro+rd*t);if(h.x<.0014*t){hit=true;break;}t+=h.x*.9;if(t>6.)break;}
 vec3 night=vec3(.035,.045,.075);vec3 col=night*(1.-.35*length(u)*.3);
 if(hit){vec3 p=ro+rd*t,n=nor(p),c=vec3(.5);float emit=0.,shiny=.1;
  if(h.y<1.5){c=vec3(.30,.22,.17);c*=.92+.14*hash(floor(p.xz*90.));shiny=.18;}
  else if(h.y<2.5){c=vec3(.88,.90,.93);shiny=.35;}
  else if(h.y<3.5){c=mix(vec3(.16,.95,.55),vec3(1.,.26,.18),RED);emit=1.;}
  else if(h.y<4.5){c=vec3(.80,.83,.88);shiny=.6;}
  else if(h.y<5.5){c=vec3(.93,.93,.95);}
  else if(h.y<6.5){c=vec3(.86,.88,.92);shiny=.75;}
  else if(h.y<7.5){c=vec3(.10,.11,.14);shiny=.5;}
  else {c=mix(vec3(.30,.55,.95),vec3(1.,.95,.85),.25);emit=.85;}
  // a warm lamp on the left, plus the glow of the little screens
  vec3 l1=normalize(vec3(-.8,.75,.35));float d1=max(dot(n,l1),0.)*mix(.35,1.,sha(p+n*.01,l1));
  vec3 gl=vec3(-.62,.19,.05);float dg=length(p-gl);vec3 lg=normalize(gl-p);float d2=max(dot(n,lg),0.)/(1.+dg*dg*9.);
  vec3 lamp=vec3(1.05,.82,.55)*d1*LIT*.95, screen=mix(vec3(.3,1.,.6),vec3(1.,.35,.25),RED)*d2*1.5;
  float amb=.12+.10*n.y;
  col=c*(lamp+screen+vec3(.22,.26,.38)*amb)+emit*c*1.25;
  col+=vec3(pow(max(dot(reflect(-l1,n),-rd),0.),40.)*shiny*LIT);
  col=mix(col,night,smoothstep(1.6,3.4,t));}
 // the whole room pulses red when it is an emergency
 col=mix(col,col*vec3(1.5,.55,.5)+vec3(.12,0.,0.),RED*PK*.55);
 float vg=length(gl_FragCoord.xy/R-.5);col*=1.06-.5*vg*vg;col=pow(clamp(col,0.,1.),vec3(.92));gl_FragColor=vec4(col,1.);}`;
  const SPOTS = { therm: [-.62, .30, .02], pills: [.02, .06, .05], phone: [.66, .06, 0] };
  const CAM = { ro: [.02, .95, 1.55], at: [0, .05, 0] };
  class Scene {
    constructor(canvas) {
      this.c = canvas; this.q = 1; this.slow = 0; this.last = 0; this.lit = 0; this.litTo = 1; this.red = 0; this.redTo = 0; this.pulse = 0; this.zm = 2.3; this.tick = null;
      const g = this.g = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' }); if (!g) { this.bad = true; return; }
      const mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
      const p = g.createProgram(); g.attachShader(p, mk(g.VERTEX_SHADER, VS)); g.attachShader(p, mk(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      this.l = {}; ['R', 'T', 'LIT', 'RED', 'ZM', 'PK'].forEach(n => this.l[n] = g.getUniformLocation(p, n));
      const go = now => { requestAnimationFrame(go); if (!document.hidden) this.draw(now); }; requestAnimationFrame(go);
    }
    where(key) {
      const s = SPOTS[key]; if (!s) return null; const r = this.c.getBoundingClientRect(), { ro, at } = CAM;
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
      const f = norm(sub(at, ro)), right = norm([-f[2], 0, f[0]]);
      const up = [right[1] * f[2] - right[2] * f[1], right[2] * f[0] - right[0] * f[2], right[0] * f[1] - right[1] * f[0]];
      const d = sub(s, ro), cz = dot(d, f); if (cz <= 0) return null;
      const k = Math.min(r.width * .95, r.height);
      return { x: r.width / 2 + (this.zm * dot(d, right) / cz) * k / 2, y: r.height / 2 - (this.zm * dot(d, up) / cz) * k / 2 };
    }
    draw(now) {
      const g = this.g, l = this.l, dt = Math.min(.1, this.last ? (now - this.last) / 1000 : 0); this.last = now; if (this.tick) this.tick(now / 1000, dt);
      if (dt > .05) this.slow++; else if (this.slow > 0) this.slow -= .5; if (this.slow > 10 && this.q > .3) { this.q *= .76; this.slow = 0; }
      const e = k => 1 - Math.exp(-dt * k); this.lit += (this.litTo - this.lit) * e(2.2); this.red += (this.redTo - this.red) * e(3); this.pulse = .5 + .5 * Math.sin(now / 1000 * 4.2);
      this.zm = this.c.getBoundingClientRect().width < 760 ? 1.75 : 2.3;
      const r = this.c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.6) * this.q * Math.min(1, 1000 / Math.max(r.width, 1)), w = Math.max(80, Math.round(r.width * k)), hh = Math.max(60, Math.round(r.height * k));
      if (this.c.width !== w || this.c.height !== hh) { this.c.width = w; this.c.height = hh; }
      g.viewport(0, 0, w, hh); g.uniform2f(l.R, w, hh); g.uniform1f(l.T, now / 1000 % 1000); g.uniform1f(l.LIT, this.lit); g.uniform1f(l.RED, this.red); g.uniform1f(l.ZM, this.zm); g.uniform1f(l.PK, this.pulse); g.drawArrays(g.TRIANGLES, 0, 3);
    }
  }
  root.Scene = Scene; root.SPOTS = SPOTS;
})(this);

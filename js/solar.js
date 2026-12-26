(function(){
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const toggle = document.getElementById("toggle");
const speed = document.getElementById("speed");

const zoomInput = document.getElementById("zoom");
const focusSelect = document.getElementById("focus");
// ফোনে লম্বা ক্যানভাস ও বড় ছবি
const narrow = window.matchMedia("(max-width: 600px)");
const W = 900;
let H = 570, K = 1;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
let zoom = 1;

const SUN = { x: 450, y: 270, r: 95 };
function fit() {
  K = narrow.matches ? 1.4 : 1;
  H = narrow.matches ? 900 : 570;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  SUN.y = narrow.matches ? 430 : 270;
  SUN.r = 95 * K;
}
fit();
narrow.addEventListener("change", fit);
const TILT = -5 * Math.PI / 180; // moon orbit tilt

let running = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let time = 0;
let last = null;
toggle.textContent = running ? "থামান" : "চালান";

const earthImg = new Image();
earthImg.src = "images/earth.png";
const moonImg = new Image();
moonImg.src = "images/moon.png";

const sunImg = new Image();
sunImg.src = "images/sun.png";

// A shaded round ball
function ball(x, y, r, light, dark, lx = x - r * 0.3, ly = y - r * 0.3) {
  const g = ctx.createRadialGradient(lx, ly, r * 0.1, x, y, r);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function orbit(x, y, rx, ry, angle, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1 / zoom;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.stroke();
}

// Draws a round photo as a ball turning west to east.
// The photo and its mirror image wrap around the ball, so there is no seam.
function spinningBall(img, x, y, r, seconds) {
  if (!img.complete || !img.naturalWidth) return;
  const W = img.naturalWidth, H = img.naturalHeight;
  const turn = (time / seconds) * 2;       // one full turn = photo + mirror
  const wave = u => { const m = ((u % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
  const N = 20;                            // slices from left edge to right edge
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const step = Math.max(2 / zoom, r / 60);
  for (let dy = -r; dy < r; dy += step) {
    const k = (dy + step / 2) / r;
    const half = Math.sqrt(Math.max(0, 1 - k * k));
    const sy = Math.min(H - 1, (dy + r) / (2 * r) * H);
    for (let i = 0; i < N; i++) {
      const a = i / N, b = (i + 1) / N;
      const x0 = -r * half * Math.cos(a * Math.PI);
      const x1 = -r * half * Math.cos(b * Math.PI);
      const s0 = W / 2 + (wave(a - turn) * 2 - 1) * half * W / 2;
      const s1 = W / 2 + (wave(b - turn) * 2 - 1) * half * W / 2;
      ctx.drawImage(img, Math.min(s0, s1), sy, Math.max(1, Math.abs(s1 - s0)), step / (2 * r) * H,
        x + x0, y + dy, x1 - x0 + 0.6 / zoom, step + 0.6 / zoom);
    }
  }
  ctx.restore();
}

function label(text, x, y, color = "#fff") {
  if (document.documentElement.lang === "en") text = { "সূর্য": "Sun", "পৃথিবী": "Earth", "চাঁদ": "Moon" }[text] || text;
  // keep text readable on small screens
  const size = Math.max(20, 14 * W / (canvas.clientWidth || W)) / zoom;
  ctx.font = `600 ${size}px "Hind Siliguri", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.lineWidth = 4 / zoom;
  ctx.strokeStyle = "#07043a";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// ── লাইভ অবস্থান (আনুমানিক জ্যোতির্বিজ্ঞান হিসাব) ──
let live = false, now = {};
const RAD = Math.PI / 180, liveBtn = document.getElementById("liveBtn"), liveList = document.getElementById("liveData");
function ephemeris() {
  const d = Date.now() / 864e5 + 2440587.5 - 2451545, e = 23.439 * RAD, sin = Math.sin, cos = Math.cos;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const sunLon = (280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g)) * RAD;
  const M = (134.963 + 13.064993 * d) * RAD, D = (297.85 + 12.190749 * d) * RAD;
  const moonLon = (218.316 + 13.176396 * d) * RAD + 6.289 * RAD * sin(M);
  const moonLat = 5.128 * RAD * sin((93.272 + 13.22935 * d) * RAD);
  const under = (lon, lat) => {          // ঠিক মাথার ওপরের স্থান
    const ra = Math.atan2(sin(lon) * cos(e) - Math.tan(lat) * sin(e), cos(lon));
    return {
      lat: Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) / RAD,
      lon: (((ra / RAD - 280.46061837 - 360.98564736629 * d) % 360) + 540) % 360 - 180
    };
  };
  return {
    sunLon, moonLon, sun: under(sunLon, 0), moon: under(moonLon, moonLat),
    sunKm: (1.00014 - 0.01671 * cos(g) - 0.00014 * cos(2 * g)) * 149597870.7,
    moonKm: 385001 - 20905 * cos(M) - 3699 * cos(2 * D - M) - 2956 * cos(2 * D),
    lit: (1 - cos(moonLon - sunLon)) * 50
  };
}
function showLive() {
  now = ephemeris();
  const en = document.documentElement.lang === "en", loc = en ? "en-US" : "bn-BD";
  const n = (v, k = 0) => v.toLocaleString(loc, { minimumFractionDigits: k, maximumFractionDigits: k });
  const place = p => n(Math.abs(p.lat), 1) + "° " + (p.lat < 0 ? (en ? "S" : "দক্ষিণ") : (en ? "N" : "উত্তর")) + ", "
    + n(Math.abs(p.lon), 1) + "° " + (p.lon < 0 ? (en ? "W" : "পশ্চিম") : (en ? "E" : "পূর্ব"));
  const km = v => n(Math.round(v)) + (en ? " km" : " কিমি");
  const items = [
    [en ? "Sun is overhead at" : "সূর্য এখন মাথার ওপরে", place(now.sun)],
    [en ? "Moon is overhead at" : "চাঁদ এখন মাথার ওপরে", place(now.moon)],
    [en ? "Sun to Earth now" : "সূর্য থেকে পৃথিবী (এখন)", km(now.sunKm)],
    [en ? "Earth to Moon now" : "পৃথিবী থেকে চাঁদ (এখন)", km(now.moonKm)],
    [en ? "Moon lit" : "চাঁদ আলোকিত", n(now.lit) + "%"],
    [en ? "Time" : "সময়", new Date().toLocaleTimeString(loc)]
  ];
  liveList.innerHTML = items.map(i => "<li><span>" + i[0] + "</span><b>" + i[1] + "</b></li>").join("");
  liveBtn.textContent = live ? (en ? "● Live" : "● লাইভ") : (en ? "Show live" : "লাইভ দেখুন");
  toggle.textContent = live ? (en ? "Animation" : "অ্যানিমেশন") : running ? (en ? "Pause" : "থামান") : (en ? "Play" : "চালান");
}
showLive();
setInterval(showLive, 1000);
new MutationObserver(showLive).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
liveBtn.addEventListener("click", () => {
  live = true; running = true; showLive();
});

function drawSun() {
  const { x, y, r } = SUN;
  // লাল আভা (করোনা), ধীরে ওঠানামা করে
  const R = r * (1.38 + 0.025 * Math.sin(time * 1.6));
  const g = ctx.createRadialGradient(x, y, r * 0.92, x, y, R);
  g.addColorStop(0, "rgba(255,90,0,0.95)");
  g.addColorStop(0.3, "rgba(210,30,0,0.55)");
  g.addColorStop(1, "rgba(150,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
  if (sunImg.complete && sunImg.naturalWidth) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 0.06);
    ctx.drawImage(sunImg, -r, -r, r * 2, r * 2);
    ctx.restore();
  }
  label("সূর্য", x, y + r + 24);
}

// darkens the half facing away from the sun
function nightSide(x, y, r, ux, uy) {
  const shade = ctx.createLinearGradient(x + ux * r, y + uy * r, x - ux * r, y - uy * r);
  shade.addColorStop(0.4, "rgba(0,0,30,0)");
  shade.addColorStop(1, "rgba(0,0,30,0.75)");
  ctx.fillStyle = shade;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// বাস্তবসম্মত পৃথিবী: নাসার মানচিত্র একটি গোলকের ওপর (WebGL)
const globe = document.createElement("canvas");
globe.width = globe.height = 768;
const gl = globe.getContext("webgl", { premultipliedAlpha: false });
let uni = null;
if (gl) {
  const shader = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 q;void main(){q=a*1.12;gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 q;uniform sampler2D map;uniform float turn;uniform vec3 sun;
  void main(){
    float d=length(q); vec3 blue=vec3(.45,.68,1.);
    if(d>1.){ gl_FragColor=vec4(blue,pow(max(0.,1.-(d-1.)/.12),3.)*.7); return; }
    vec3 n=vec3(q,sqrt(1.-d*d));
    float c=cos(.4),s=sin(.4);
    vec3 p=vec3(c*n.x+s*n.y,c*n.y-s*n.x,n.z);
    vec2 uv=vec2(fract(atan(p.x,p.z)/6.2831853+turn),.5-asin(clamp(p.y,-1.,1.))/3.14159265);
    vec3 col=pow(texture2D(map,uv).rgb,vec3(.82))*1.12;
    float light=smoothstep(-.35,.45,dot(n,sun));
    col*=.22+.88*light;
    col=mix(col,blue,pow(1.-n.z,2.5)*(.35+.55*light));
    gl_FragColor=vec4(col,1.);
  }`));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const map = new Image();
  map.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, map);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    uni = { turn: gl.getUniformLocation(prog, "turn"), sun: gl.getUniformLocation(prog, "sun") };
  };
  map.src = window.EARTH_MAP;
}

function drawEarth(x, y, r) {
  const d = Math.hypot(SUN.x - x, SUN.y - y);
  const ux = (SUN.x - x) / d, uy = (SUN.y - y) / d;
  if (!uni) { spinningBall(earthImg, x, y, r, 4); return; }   // fallback photo
  const turn = live
    ? now.sun.lon / 360 + 0.5 - Math.atan2(ux * 0.75, 0.66) / (Math.PI * 2)   // দিনের দিকটি সূর্যের দিকে
    : 0.75 - time / 14 % 1;
  gl.uniform1f(uni.turn, ((turn % 1) + 1) % 1);
  gl.uniform3f(uni.sun, ux * 0.75, -uy * 0.75, 0.66);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const R = r * 1.12;
  ctx.drawImage(globe, x - R, y - R, R * 2, R * 2);
}

function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const year = live ? -(now.sunLon + Math.PI) : -time * 0.25;                // Earth's angle (counterclockwise)
  const month = live ? -now.moonLon : year * (365.25 / 27.32);    // about 13.4 Moon orbits per year
  const ex = SUN.x + 320 * Math.cos(year);
  const ey = SUN.y + (narrow.matches ? 310 : 185) * Math.sin(year);

  const a = (narrow.matches ? 85 : 105) * K * Math.cos(month), b = 68 * K * Math.sin(month);
  const mx = ex + a * Math.cos(TILT) - b * Math.sin(TILT);
  const my = ey + a * Math.sin(TILT) + b * Math.cos(TILT);


  const drawMoon = () => {
    // the moon turns once per orbit, so one face stays toward Earth
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(month);
    ctx.drawImage(moonImg, -15 * K, -15 * K, 30 * K, 30 * K);
    ctx.restore();
    const d = Math.hypot(SUN.x - mx, SUN.y - my);
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, 15 * K, 0, Math.PI * 2);
    ctx.clip();
    nightSide(mx, my, 15 * K, (SUN.x - mx) / d, (SUN.y - my) / d);
    ctx.restore();
    label("চাঁদ", mx, my + 17 * K);
  };
  const drawSystem = () => {
    orbit(ex, ey, (narrow.matches ? 85 : 105) * K, 68 * K, TILT, "rgba(255,255,255,0.25)");
    if (b < 0) drawMoon();                 // moon behind Earth
    drawEarth(ex, ey, 55 * K);
    label("পৃথিবী", ex, ey + 62 * K);
    if (b >= 0) drawMoon();                // moon in front
  };

  // the camera moves toward the chosen body as you zoom in
  zoom = Number(zoomInput.value);
  const target = { sun: [SUN.x, SUN.y], earth: [ex, ey], moon: [mx, my] }[focusSelect.value];
  const follow = Math.min(1, zoom - 1);
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-(W / 2 + (target[0] - W / 2) * follow), -(H / 2 + (target[1] - H / 2) * follow));

  orbit(SUN.x, SUN.y, 320, narrow.matches ? 310 : 185, 0, "rgba(255,255,255,0.25)");

  // তারা
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 160; i++) ctx.fillRect((i * 263.7) % W, (i * 149.3 + i * i * 7.1) % H, i % 9 ? 1 : 2, i % 9 ? 1 : 2);

  // whatever is farther back is drawn first
  if (ey < SUN.y) { drawSystem(); drawSun(); }
  else { drawSun(); drawSystem(); }
}

function animate(now) {
  if (last !== null && running) {
    time += Math.min(now - last, 50) / 1000 * Number(speed.value);
  }
  last = now;
  draw();
  requestAnimationFrame(animate);
}

toggle.addEventListener("click", () => {
  if (live) { live = false; running = true; showLive(); }
  else running = !running;
  showLive();
});

requestAnimationFrame(animate);
})();

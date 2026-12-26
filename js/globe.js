(function(){
var $id=function(i){return document.getElementById(i)}, st=$id('gStage'), cv=$id('gCv'), D=Math.PI/180;
var gl=cv.getContext('webgl');
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var S={lon:60,lat:15,zoom:1,flat:false,sat:true,play:!calm}, sun={lat:0,lon:0}, moon={lat:0,lon:0,lit:0,icon:'🌕'};
/* [বাংলা, English, lat, lon, ধরন, টাইমজোন] */
var P=[['মক্কা','Makkah',21.42,39.83,'holy'],['মদিনা','Madinah',24.47,39.61,'holy'],
['অস্ট্রেলিয়া (সিডনি)','Australia (Sydney)',-33.87,151.21,'city','Australia/Sydney'],
['জাপান (টোকিও)','Japan (Tokyo)',35.68,139.69,'city','Asia/Tokyo'],
['চীন (বেইজিং)','China (Beijing)',39.9,116.4,'city','Asia/Shanghai'],
['সিঙ্গাপুর (সিঙ্গাপুর)','Singapore (Singapore)',1.35,103.82,'city','Asia/Singapore'],
['বাংলাদেশ (ঢাকা)','Bangladesh (Dhaka)',23.81,90.41,'city','Asia/Dhaka'],
['সৌদি আরব (মক্কা)','Saudi Arabia (Makkah)',21.42,39.83,'city','Asia/Riyadh'],
['যুক্তরাজ্য (লন্ডন)','UK (London)',51.51,-0.13,'city','Europe/London'],
['যুক্তরাষ্ট্র (নিউ ইয়র্ক)','USA (New York)',40.71,-74.01,'city','America/New_York'],
['কানাডা (টরন্টো)','Canada (Toronto)',43.65,-79.38,'city','America/Toronto'],
['কানাডা (ভ্যাঙ্কুভার)','Canada (Vancouver)',49.28,-123.12,'city','America/Vancouver'],
['ইন্দোনেশিয়া (জাকার্তা)','Indonesia (Jakarta)',-6.21,106.85,'city','Asia/Jakarta'],
['ভারত (নয়াদিল্লি)','India (New Delhi)',28.61,77.21,'city','Asia/Kolkata'],
['পাকিস্তান (ইসলামাবাদ)','Pakistan (Islamabad)',33.68,73.05,'city','Asia/Karachi'],
['রাশিয়া (মস্কো)','Russia (Moscow)',55.75,37.62,'city','Europe/Moscow'],
['তুরস্ক (ইস্তাম্বুল)','Turkey (Istanbul)',41.01,28.98,'city','Europe/Istanbul'],
['দক্ষিণ আফ্রিকা (জোহানেসবার্গ)','South Africa (Johannesburg)',-26.2,28.05,'city','Africa/Johannesburg'],
['ইতালি (রোম)','Italy (Rome)',41.9,12.5,'city','Europe/Rome'],
['ব্রাজিল (সাও পাওলো)','Brazil (Sao Paulo)',-23.55,-46.63,'city','America/Sao_Paulo'],
['আর্জেন্টিনা (বুয়েনস আইরেস)','Argentina (Buenos Aires)',-34.6,-58.38,'city','America/Argentina/Buenos_Aires'],
['গায়ানা (জর্জটাউন)','Guyana (Georgetown)',6.8,-58.16,'city','America/Guyana'],
['সূর্য','Sun',0,0,'sun'],['চাঁদ','Moon',0,0,'moon']];
var els=P.map(function(p){var e=document.createElement('div');e.className='gm '+p[4];e.innerHTML=p[4]=='country'?'<span></span>':'<i></i><span></span>';st.appendChild(e);return e});

var U={}, ready={};
if(gl){
  var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  var pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,[
  '#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
  'uniform sampler2D day,night,line;uniform vec2 res,c,s;uniform float R,flat_,sat;const float P=3.14159265;',
  'void main(){vec2 q=(gl_FragCoord.xy-res*.5)/R;float la,lo,edge=1.;',
  'if(flat_>.5){lo=c.x+q.x*P*.5;la=c.y+q.y*P*.5;if(abs(la)>P*.5||abs(q.x)>2.)discard;}',
  'else{float r=dot(q,q);if(r>1.)discard;float z=sqrt(1.-r);la=asin(clamp(q.y*cos(c.y)+z*sin(c.y),-1.,1.));lo=c.x+atan(q.x,z*cos(c.y)-q.y*sin(c.y));edge=.82+.18*sqrt(z);}',
  'vec2 uv=vec2(fract(lo/(2.*P)+.5),.5-la/P);',
  'float d=sin(la)*sin(s.y)+cos(la)*cos(s.y)*cos(lo-s.x);float k=smoothstep(-.025,.025,d);',
  'vec3 base=sat>.5?texture2D(day,uv).rgb:vec3(.13,.32,.52);vec4 l=texture2D(line,uv);',
  'if(sat<.5)base=mix(base,vec3(.55,.72,.45),l.g);',
  'vec3 lightDay=mix(pow(base,vec3(.6)),vec3(1.),.18);vec3 dark=base*vec3(.16,.24,.42)+vec3(0.,.012,.045)+(sat>.5?max(texture2D(night,uv).rgb-.08,0.)*.9:vec3(0.));vec3 col=mix(dark,lightDay,k);',
  'col=mix(col,vec3(1.),l.r*.3);col=mix(col,vec3(1.,.65,.15),1.-smoothstep(.004,.012,abs(d)));',
  'vec2 g=abs(fract(vec2(lo,la)/(P/12.)+.5)-.5)*(P/12.)*R;if(min(g.x*cos(la),g.y)<.6)col=mix(col,vec3(1.),.14);',
  'gl_FragColor=vec4(col*edge,1.);}'].join('\n')));
  gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  ['day','night','line','res','c','s','R','flat_','sat'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var tex=function(unit,src){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(k){gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3))};
  ['day','night','line'].forEach(function(n,i){tex(i);gl.uniform1i(U[n],i)});
  var base='https://cdn.jsdelivr.net/npm/three-globe@2.31.1/example/img/';
  [['earth-blue-marble.jpg',0],['earth-night.jpg',1]].forEach(function(f){
    var im=new Image();im.crossOrigin='anonymous';im.onload=function(){tex(f[1],im);ready[f[1]]=1};im.src=base+f[0]});
  /* দেশের সীমানা: লাল চ্যানেল = রেখা, সবুজ = স্থলভাগ */
  Promise.all([import('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm'),
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json').then(function(r){return r.json()})])
  .then(function(x){
    var c=document.createElement('canvas');c.width=2048;c.height=1024;var g=c.getContext('2d');
    g.fillStyle='#000';g.fillRect(0,0,2048,1024);g.fillStyle='#0f0';g.strokeStyle='#f00';g.globalCompositeOperation='lighter';
    x[0].feature(x[1],x[1].objects.countries).features.forEach(function(f){
      var G=f.geometry;if(!G)return;
      (G.type=='Polygon'?[G.coordinates]:G.coordinates).forEach(function(poly){
        g.beginPath();poly.forEach(function(ring){var prev;ring.forEach(function(p){
          var X=(p[0]+180)/360*2048,Y=(90-p[1])/180*1024;
          if(prev===undefined||Math.abs(X-prev)>1024)g.moveTo(X,Y);else g.lineTo(X,Y);prev=X})});
        g.fill('evenodd');g.stroke()})});
    tex(2,c);
  }).catch(function(){});
}

var W,H,R;
var ruler={on:false,pts:[]};
var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','gline');st.appendChild(svg);
var tip=document.createElement('div');tip.className='gtip';st.appendChild(tip);
function proj(lat,lon){
  var la=lat*D,l0=S.lat*D,dl=(lon-S.lon)*D,x,y,z=1;
  if(S.flat){x=Math.atan2(Math.sin(dl),Math.cos(dl))/(Math.PI/2);y=(la-l0)/(Math.PI/2)}
  else{x=Math.cos(la)*Math.sin(dl);y=Math.cos(l0)*Math.sin(la)-Math.sin(l0)*Math.cos(la)*Math.cos(dl);z=Math.sin(l0)*Math.sin(la)+Math.cos(l0)*Math.cos(la)*Math.cos(dl)}
  return [W/2+x*R,H/2-y*R,z];
}
function unproj(px,py){
  var x=(px-W/2)/R,y=(H/2-py)/R,l0=S.lat*D,la,lo;
  if(S.flat){la=l0+y*Math.PI/2;lo=S.lon*D+x*Math.PI/2;if(Math.abs(la)>Math.PI/2||Math.abs(x)>2)return null}
  else{var r=x*x+y*y;if(r>1)return null;var z=Math.sqrt(1-r);la=Math.asin(y*Math.cos(l0)+z*Math.sin(l0));lo=S.lon*D+Math.atan2(x,z*Math.cos(l0)-y*Math.sin(l0))}
  return [la/D,((lo/D%360)+540)%360-180];
}
function vec(p){var a=p[0]*D,o=p[1]*D;return [Math.cos(a)*Math.cos(o),Math.cos(a)*Math.sin(o),Math.sin(a)]}
function arc(a,b){var u=vec(a),v=vec(b);return Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1]+u[2]*v[2])))}
function drawRuler(){
  var h='',q=ruler.pts;
  if(q.length==2){
    var u=vec(q[0]),v=vec(q[1]),w=arc(q[0],q[1]),prev=null,path='';
    for(var i=0;i<=80&&w>0;i++){
      var t=i/80,A=Math.sin((1-t)*w)/Math.sin(w),B=Math.sin(t*w)/Math.sin(w),c=[A*u[0]+B*v[0],A*u[1]+B*v[1],A*u[2]+B*v[2]];
      var s2=proj(Math.asin(Math.max(-1,Math.min(1,c[2])))/D,Math.atan2(c[1],c[0])/D);
      if(s2[2]<0){prev=null;continue}
      path+=(prev&&Math.abs(s2[0]-prev[0])<R?'L':'M')+s2[0].toFixed(1)+' '+s2[1].toFixed(1);prev=s2;
    }
    h='<path d="'+path+'" fill="none" stroke="#ff4d6d" stroke-width="3" stroke-dasharray="7 5"/>';
  }
  q.forEach(function(p){var s3=proj(p[0],p[1]);if(s3[2]>=0)h+='<circle cx="'+s3[0]+'" cy="'+s3[1]+'" r="6" fill="#ff4d6d" stroke="#fff" stroke-width="2"/>'});
  svg.innerHTML=h;
}
function rulerText(){
  var en=document.documentElement.lang=='en',q=ruler.pts,t='';
  if(ruler.on){
    if(q.length<2)t=q.length?(en?'Now pick the second place':'এবার দ্বিতীয় জায়গায় ক্লিক করুন'):(en?'Click two places to measure':'দূরত্ব মাপতে দুটি জায়গায় ক্লিক করুন');
    else{var km=Math.round(arc(q[0],q[1])*6371).toLocaleString(en?'en-US':'bn-BD');
      t=(q[0][2]?q[0][2][en?1:0]+' → ':'')+(q[1][2]?q[1][2][en?1:0]+': ':'')+km+(en?' km (straight line over the surface)':' কিমি (ভূপৃষ্ঠ বরাবর সোজা পথে)')}
  }
  tip.textContent=t;tip.style.display=t?'':'none';
}
function pick(e){
  var box=st.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,near=null,best=16;
  P.forEach(function(p){if(p[4]!='city'&&p[4]!='holy')return;var s4=proj(p[2],p[3]),d=Math.hypot(s4[0]-x,s4[1]-y);if(s4[2]>.1&&d<best){best=d;near=p}});
  var at=near?[near[2],near[3],near]:unproj(x,y);if(!at)return;
  if(ruler.pts.length>1)ruler.pts=[];ruler.pts.push(at);rulerText();
}
function size(){var d=Math.min(devicePixelRatio||1,2);W=st.clientWidth;H=st.clientHeight;cv.width=W*d;cv.height=H*d;if(gl)gl.viewport(0,0,cv.width,cv.height)}
function sunPos(){var n=new Date(),day=(n-Date.UTC(n.getUTCFullYear(),0,0))/864e5,B=2*Math.PI*(day-81)/364,
  e=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),h=n.getUTCHours()+n.getUTCMinutes()/60;
  sun.lat=-23.44*Math.cos(2*Math.PI*(day+10)/365);sun.lon=-15*(h-12+e/60)}
function moonPos(){
  var d=Date.now()/864e5+2440587.5-2451545,sin=Math.sin,cos=Math.cos,e=23.439*D;
  var M=(134.963+13.064993*d)*D, l=(218.316+13.176396*d)*D+6.289*D*sin(M), b=5.128*D*sin((93.272+13.22935*d)*D);
  var ra=Math.atan2(sin(l)*cos(e)-Math.tan(b)*sin(e),cos(l));
  moon.lat=Math.asin(sin(b)*cos(e)+cos(b)*sin(e)*sin(l))/D;
  moon.lon=(((ra/D-280.46061837-360.98564736629*d)%360)+540)%360-180;
  var g=(357.529+.98560028*d)*D, el=l-((280.459+.98564736*d)*D+1.915*D*sin(g));
  moon.lit=Math.round((1-cos(el))*50);
  moon.icon=['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘'][Math.round((((el/D)%360+360)%360)/45)%8];
}
function texts(){
  rulerText();
  var en=document.documentElement.lang=='en', loc=en?'en-US':'bn-BD', n=new Date();
  $id('gTitle').textContent=en?'Day and night world map':'দিন ও রাতের বিশ্ব মানচিত্র';
  $id('gUtc').textContent=n.toLocaleString(loc,{timeZone:'UTC',dateStyle:'medium',timeStyle:'short'})+(en?' UTC':' ইউটিসি');
  $id('gNote').textContent=!gl?(en?'This browser cannot draw the globe.':'এই ব্রাউজারে গ্লোব দেখানো যাচ্ছে না।'):(en?'Imagery: NASA. Sun and moon positions are approximate. Drag to rotate.':'ছবি: নাসা আর্থ অবজারভেটরি। সূর্য ও চাঁদের অবস্থান আনুমানিক।');
  var L=en?{globe:'Globe',flat:'Flat',map:'Map',sat:'Satellite',day:'☀ Day',night:'🌙 Night'}:{globe:'গ্লোব',flat:'সমতল',map:'মানচিত্র',sat:'স্যাটেলাইট',day:'☀ দিন',night:'🌙 রাত'};
  [].forEach.call($id('gBtn').children,function(b){var k=b.dataset.a;if(L[k])b.textContent=L[k];
    if(k=='ruler')b.textContent=en?'📏 Distance':'📏 দূরত্ব';
    if(k=='play'){b.textContent=S.play?'⏸':'▶';b.setAttribute('aria-label',S.play?'Pause':'Play')}
    b.classList.toggle('on',(k=='globe'&&!S.flat)||(k=='flat'&&S.flat)||(k=='sat'&&S.sat)||(k=='map'&&!S.sat)||(k=='ruler'&&ruler.on)||k==S.side)});
  P.forEach(function(p,i){var s=els[i].querySelector('span');s.textContent=(p[0]=='মক্কা'?'🕋 ':p[0]=='মদিনা'?'🕌 ':'')+p[en?1:0];
    if(p[4]=='moon'){s.textContent=p[en?1:0];
      $id('gMoon').textContent=moon.icon+' '+p[en?1:0]+': '+moon.lit.toLocaleString(loc)+(en?'% lit':'% আলোকিত')}
    if(p[5]){var b=document.createElement('b');b.textContent=localTime(n,p[5],en);s.appendChild(b)}});
  $id('gList').innerHTML=P.filter(function(p){return p[4]=='city'}).map(function(p,i){
    return '<li>'+(i+1).toLocaleString(loc)+'. '+p[en?1:0]+' — <b>'+localTime(n,p[5],en)+'</b></li>'}).join('');
}
function localTime(d,tz,en){
  var o={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',hour:'numeric',minute:'numeric'}).formatToParts(d).forEach(function(x){o[x.type]=+x.value});
  var h=o.hour,num=function(v,m){return v.toLocaleString(en?'en-US':'bn-BD',{minimumIntegerDigits:m})},t=num(h%12||12,1)+':'+num(o.minute,2);
  return en?t+(h<12?' AM':' PM'):(h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকাল':h<20?'সন্ধ্যা':'রাত')+' '+t;
}
function draw(){
  R=(S.flat?Math.min(W/4,H/2):Math.min(W,H)*.48)*S.zoom;
  var d=cv.width/W||1, lat0=S.lat*D;
  if(gl){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.res,cv.width,cv.height);gl.uniform1f(U.R,R*d);
    gl.uniform2f(U.c,S.lon*D,lat0);gl.uniform2f(U.s,sun.lon*D,sun.lat*D);
    gl.uniform1f(U.flat_,S.flat?1:0);gl.uniform1f(U.sat,S.sat?1:0);gl.drawArrays(gl.TRIANGLES,0,3)}
  var used=[];
  P.forEach(function(p,i){
    var o=p[4]=='sun'?sun:p[4]=='moon'?moon:null, la=(o?o.lat:p[2])*D, dl=((o?o.lon:p[3])-S.lon)*D, x,y,z=1;
    var hy=p[0]=='মদিনা'?-9:p[0]=='মক্কা'?9:0;
    if(S.flat){dl=Math.atan2(Math.sin(dl),Math.cos(dl));x=dl/(Math.PI/2);y=(la-lat0)/(Math.PI/2)}
    else{x=Math.cos(la)*Math.sin(dl);y=Math.cos(lat0)*Math.sin(la)-Math.sin(lat0)*Math.cos(la)*Math.cos(dl);
      z=Math.sin(lat0)*Math.sin(la)+Math.cos(lat0)*Math.cos(la)*Math.cos(dl)}
    var e=els[i];e.style.display=z>.1?'':'none';
    if(p[4]=='holy'&&z>.1)used.push([W/2+x*R-85,H/2-y*R+hy,80]);
    if(p[4]=='city'&&z>.1){ /* লেবেল একটির ওপর আরেকটি পড়লে শুধু বিন্দু থাকে */
      var sp=e.querySelector('span'),X=W/2+x*R+10,Y=H/2-y*R,w=sp.offsetWidth||p.w||90;p.w=w;
      var hit=used.some(function(u){return X<u[0]+u[2]&&u[0]<X+w&&Math.abs(u[1]-Y)<36});
      if(X+w>W-4)hit=true;
      sp.style.display=hit?'none':'';if(!hit)used.push([X,Y,w]);
    }
e.style.left=W/2+x*R+'px';e.style.top=H/2-y*R+'px';var hs=e.querySelector('span');if(hy)hs.style.marginTop=hy+'px';
  });
}
$id('gBtn').onclick=function(ev){var k=ev.target.dataset.a;if(!k)return;
  if(k=='ruler'){ruler.on=!ruler.on;ruler.pts=[];if(ruler.on)S.play=false}
  if(k=='globe'){S.flat=false;S.lat=15}if(k=='flat'){S.flat=true;S.lat=0;S.play=false}
  if(k=='play'){S.play=!S.play;S.side=''}
  if(k=='day'||k=='night'){var nt=k=='night';S.side=k;S.play=false;S.lon=sun.lon+(nt?180:0);S.lat=S.flat?0:sun.lat*(nt?-1:1)}
  if(k=='globe'||k=='flat'||k=='home')S.side='';if(k=='map')S.sat=false;if(k=='sat')S.sat=true;
  if(k=='home'){S.lon=S.flat?0:60;S.lat=S.flat?0:15;S.zoom=1}
  if(k=='in')S.zoom=Math.min(3,S.zoom*1.25);if(k=='out')S.zoom=Math.max(.6,S.zoom/1.25);texts()};
var drag=null;
st.onpointerdown=function(e){drag=[e.clientX,e.clientY];if(S.side){S.side='';texts()}st.setPointerCapture(e.pointerId)};
st.onpointermove=function(e){if(!drag)return;var k=90/(R||300);S.lon-=(e.clientX-drag[0])*k*(S.flat?1:.7);
  S.lat=Math.max(-80,Math.min(80,S.lat+(e.clientY-drag[1])*k*.7));drag=[e.clientX,e.clientY]};
var down=null;
st.addEventListener('pointerdown',function(e){down=[e.clientX,e.clientY]});
st.onpointerup=function(e){drag=null;if(ruler.on&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)pick(e);down=null};
st.onpointercancel=function(){drag=null;down=null};
var last=0, seen=true;
if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(st);
function loop(t){
  if(seen&&R)drawRuler();var dt=Math.min(t-last,100);last=t;if(S.play&&!drag)S.lon=(S.lon-dt*.006)%360;if(seen)draw();requestAnimationFrame(loop)}
new MutationObserver(texts).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('resize',size);
setInterval(function(){sunPos();moonPos();texts()},15000);
size();sunPos();moonPos();texts();requestAnimationFrame(loop);
})();

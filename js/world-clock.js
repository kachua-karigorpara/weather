(function(){
var C=[['🇦🇺','সিডনি, অস্ট্রেলিয়া','Sydney, Australia','Australia/Sydney',-33.87,151.21],
['🇧🇩','ঢাকা, বাংলাদেশ','Dhaka, Bangladesh','Asia/Dhaka',23.81,90.41],
['🇸🇬','সিঙ্গাপুর, সিঙ্গাপুর','Singapore, Singapore','Asia/Singapore',1.35,103.82],
['🇨🇳','বেইজিং, চীন','Beijing, China','Asia/Shanghai',39.9,116.4],
['🇮🇳','নয়াদিল্লি, ভারত','New Delhi, India','Asia/Kolkata',28.61,77.21],
['🇸🇦','রিয়াদ, সৌদি আরব','Riyadh, Saudi Arabia','Asia/Riyadh',24.71,46.68],
['🇬🇧','লন্ডন, যুক্তরাজ্য','London, UK','Europe/London',51.51,-.13],
['🇺🇸','নিউ ইয়র্ক সিটি, যুক্তরাষ্ট্র','New York City, USA','America/New_York',40.71,-74.01]];
var box=document.getElementById('wc'),D=Math.PI/180;
var ARC='M37 160A185.5 148 0 0 1 408 160';
box.innerHTML=C.map(function(){return '<article><div class="box"><h3></h3><svg viewBox="0 0 440 168" aria-hidden="true">'
 +'<path d="'+ARC+'" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-dasharray="9 9"/>'
 +'<path class="done" d="'+ARC+'" fill="none" stroke="#f2b33d" stroke-width="5" stroke-linecap="round"/>'
 +'<g class="sun"><circle r="23" fill="#f2b33d" opacity=".28"/><circle r="13" fill="#f2b33d"/></g>'
 +'<text x="222" y="105" text-anchor="middle" font-size="34">🌙</text></svg>'
 +'<div class="r"><div><span></span><b></b></div><div><span></span><b></b></div><div><span></span><b></b></div></div>'
 +'<div class="now"></div></div></article>'}).join('');
function parts(d,tz){var o={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(d).forEach(function(p){o[p.type]=+p.value});return o}
function sunTimes(p,lat,lon){
  var mid=Date.UTC(p.year,p.month-1,p.day),n=(mid-Date.UTC(p.year,0,0))/864e5,B=2*Math.PI*(n-81)/364,
  eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),dec=-23.44*Math.cos(2*Math.PI*(n+10)/365)*D,
  h=Math.acos((Math.cos(90.833*D)-Math.sin(lat*D)*Math.sin(dec))/(Math.cos(lat*D)*Math.cos(dec)))/D*4,
  noon=720-4*lon-eot;
  return [new Date(mid+(noon-h)*6e4),new Date(mid+(noon+h)*6e4)];
}
function tick(){
  var en=document.documentElement.lang=='en',now=new Date();
  document.getElementById('wcH').textContent=en?'World Time Today':'আজকের বিশ্ব সময়';
  var num=function(n,w){return n.toLocaleString(en?'en-US':'bn-BD',{minimumIntegerDigits:w||1,useGrouping:false})};
  var clock=function(p,sec){var h=p.hour,s=num(h%12||12)+':'+num(p.minute,2)+(sec?':'+num(p.second,2):'');
    if(en)return s+(h<12?' AM':' PM');
    return (h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকাল':'রাত')+' '+s};
  C.forEach(function(c,i){
    var a=box.children[i],p=parts(now,c[3]),sp=a.querySelectorAll('.r span'),v=a.querySelectorAll('.r b');
    var sun=sunTimes(p,c[4],c[5]),f=(now-sun[0])/(sun[1]-sun[0]),day=f>=0&&f<=1,mins=Math.round((sun[1]-sun[0])/6e4);
    a.querySelector('h3').textContent=c[0]+' '+c[en?2:1];
    sp[0].textContent='🌅 '+(en?'Sunrise':'সূর্যোদয়');sp[1].textContent=en?'Day length':'দিনের দৈর্ঘ্য';sp[2].textContent='🌇 '+(en?'Sunset':'সূর্যাস্ত');
    v[0].textContent=clock(parts(sun[0],c[3]));
    v[1].textContent=num(Math.floor(mins/60))+(en?' h ':' ঘ. ')+num(mins%60)+(en?' m':' মি.');
    v[2].textContent=clock(parts(sun[1],c[3]));
    a.querySelector('.now').textContent=(en?'Time now: ':'এখন সময়: ')+clock(p,true);
    var done=a.querySelector('.done'),dot=a.querySelector('.sun');
    done.style.display=dot.style.display=day?'':'none';a.querySelector('text').style.display=day?'none':'';
    if(day){var len=done.getTotalLength(),pt=done.getPointAtLength(f*len);
      done.style.strokeDasharray=f*len+' '+len;dot.setAttribute('transform','translate('+pt.x+' '+pt.y+')')}
  });
}
tick();setInterval(tick,1000);

/* প্রতিটি শহরের আজকের আবহাওয়া */
var cw=document.getElementById('cw'),data=null,failed=false,got=null;
function kind(c){return c==0?['পরিষ্কার আকাশ','Clear sky','☀️']:c<3?['আংশিক মেঘলা','Partly cloudy','⛅']:c==3?['মেঘলা আকাশ','Overcast','☁️']
 :c<50?['কুয়াশা','Fog','🌫️']:c<60?['গুঁড়ি গুঁড়ি বৃষ্টি','Drizzle','🌦️']:c<70?['বৃষ্টি','Rain','🌧️']:c<80?['তুষারপাত','Snow','🌨️']
 :c<85?['দমকা বৃষ্টি','Rain showers','🌦️']:c<95?['তুষার বর্ষণ','Snow showers','🌨️']:['বজ্রসহ বৃষ্টি','Thunderstorm','⛈️']}
function show(){
  var en=document.documentElement.lang=='en',l=en?'en-GB':'bn-BD';
  var n=function(v,d){return v==null?'–':v.toLocaleString(en?'en-US':'bn-BD',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})};
  document.getElementById('cwH').textContent=en?'World Weather Today':'আজকের বিশ্ব আবহাওয়া';
  document.getElementById('cwS').textContent=(en?'Live data: Open-Meteo':'সরাসরি তথ্য: Open-Meteo')
    +(got?(en?' · Updated ':' · হালনাগাদ ')+got.toLocaleTimeString(l,{hour:'numeric',minute:'2-digit'}):'');
  cw.innerHTML=C.map(function(c,i){
    var country=c[en?2:1].split(', '), h='<article class="day today"><div class="dn">'+c[0]+' '+country[1]+'</div>';
    if(!data)return h+'<div class="dd">'+(failed?(en?'Weather unavailable':'আবহাওয়া পাওয়া যায়নি'):(en?'Loading…':'লোড হচ্ছে…'))+'</div></article>';
    var d=data[i].daily,k=kind(d.weather_code[0]);
    return h+'<div class="dd">'+country[0]+' · '+new Date(d.time[0]+'T12:00:00').toLocaleDateString(l,{day:'numeric',month:'long'})+'</div>'
     +'<div class="ic">'+k[2]+'</div><div class="tx">'+k[en?1:0]+'</div>'
     +'<div class="tp">'+n(d.temperature_2m_max[0])+'° <span>/ '+n(d.temperature_2m_min[0])+'°</span></div>'
     +'<div class="rn">💧 '+n(d.precipitation_probability_max[0])+'% · '+n(d.precipitation_sum[0],1)+(en?' mm':' মিমি')+'</div>'
     +'<div class="wd">🍃 '+n(d.wind_speed_10m_max[0])+(en?' km/h':' কিমি/ঘণ্টা')+'</div></article>';
  }).join('');
}
function load(){
  fetch('https://api.open-meteo.com/v1/forecast?latitude='+C.map(function(c){return c[4]})+'&longitude='+C.map(function(c){return c[5]})
   +'&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=1')
  .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){data=j;got=new Date();show()})
  .catch(function(){failed=true;show();setTimeout(load,60000)});
}
show();load();setInterval(load,18e5);
new MutationObserver(show).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

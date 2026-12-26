$(function(){

/* ================= কনফিগ ================= */
var CONFIG = {
  place: {bn:'কচুয়া কারিগরপাড়া', en:'Kochua Karigarpara'},
  locationPath: {
    bn:['কচুয়া কারিগরপাড়া','লালপুর','নাটোর','রাজশাহী'],
    en:['Kochua Karigarpara','Lalpur','Natore','Rajshahi']
  },
  lat: 24.37, lon: 89.03,
  hijriOffset: 0,
  refreshMin: 30,
  slideSeconds: 6,
  menu: [
    {id:'home',     bn:'হোম',                en:'Home'},
    {id:'solar',    bn:'অবস্থান',            en:'Positions'},
    {id:'map',      bn:'মানচিত্র',            en:'Map'},
    {id:'forecast', bn:'১০ দিনের পূর্বাভাস', en:'10-Day Forecast'},
    {id:'wcH',      bn:'বিশ্ব সময়',          en:'World Time'},
    {id:'cwH',      bn:'বিশ্ব আবহাওয়া',      en:'World Weather'},
    {id:'today',    bn:'আজকের বিস্তারিত',   en:'Today in Detail'},
    {id:'about',    bn:'সম্পর্কে',            en:'About'}
  ]
};

/* ================= ভাষা ================= */
var LANG = 'bn';
try{ var sv = localStorage.getItem('lang'); if(sv === 'bn' || sv === 'en') LANG = sv; }catch(e){}
// লিংকের ?lang=bn বা ?lang=en অগ্রাধিকার পায়
var urlLang = (location.search.match(/[?&]lang=(bn|en)\b/) || [])[1];
if(urlLang) LANG = urlLang;
function putLangInUrl(){ try{ var u = new URL(location.href); u.searchParams.set('lang', LANG); history.replaceState(null, '', u.href); }catch(e){} }
putLangInUrl();

var TXT = {
  bn: {
    siteTitle: function(p){ return p + ' আবহাওয়া'; },
    loading: 'তথ্য লোড হচ্ছে…',
    error: 'আবহাওয়ার তথ্য আনা যায়নি। ইন্টারনেট সংযোগ দেখে পাতাটি আবার লোড করুন।',
    forecastTitle: '১০ দিনের আবহাওয়া পূর্বাভাস',
    forecastSub: 'প্রতিদিনের সর্বোচ্চ ও সর্বনিম্ন তাপমাত্রা, বৃষ্টি ও বাতাস।',
    todayTitle: 'আজকের বিস্তারিত',
    todaySub: 'এই মুহূর্তের পরিমাপ।',
    aboutTitle: 'সম্পর্কে',
    about: function(p, min){ return 'এই ওয়েবসাইটে ' + p + ' এলাকার আবহাওয়ার পূর্বাভাস বাংলায় দেখানো হয়। তথ্য প্রতি ' + num(min) + ' মিনিটে নতুন করে আনা হয়।'; },
    source: 'তথ্যসূত্র: Open-Meteo আবহাওয়া এপিআই। পূর্বাভাস আনুমানিক, জরুরি সিদ্ধান্তে বাংলাদেশ আবহাওয়া অধিদপ্তরের বার্তা দেখুন।',
    footer: function(p, y){ return '© ' + num(y) + ' ' + p + ' আবহাওয়া'; },
    menuToggle:'মেনু', prevSlide:'আগের স্লাইড', nextSlide:'পরের স্লাইড', slideN:'স্লাইড ', nowAria:'বর্তমান সময়',
    langAria:'ভাষা',
    now:'এখন', nowIn:function(p){ return p + 'য় এখন'; },
    feels:'অনুভূত ', humid:'আর্দ্রতা ',
    rainWind:'আজ বৃষ্টি ও বাতাস',
    rainHigh:'আজ বৃষ্টির সম্ভাবনা বেশি, ছাতা সঙ্গে রাখুন।', rainMid:'আজ কিছু সময় বৃষ্টি হতে পারে।', rainLow:'আজ বৃষ্টির সম্ভাবনা কম।',
    rainChance:'বৃষ্টির সম্ভাবনা ', rain:'বৃষ্টি ', wind:'বাতাস ',
    sunTitle:'সূর্যোদয় ও সূর্যাস্ত', sunText:'আজ সকালে ও সন্ধ্যায় আকাশের হিসাব।', sunrise:'সূর্যোদয় ', sunset:'সূর্যাস্ত ',
    timeNow:'এখন সময়:', hoursTitle:'আগামী ২৪ ঘণ্টা', nowLabel:'এখন', dayLen:'দিনের দৈর্ঘ্য', hShort:' ঘ. ', mShort:' মি.',
    unitC:'°সে', unitMm:' মিমি', unitKmh:' কিমি/ঘণ্টা',
    lastUpd:'সর্বশেষ হালনাগাদ: ',
    bTemp:'তাপমাত্রা', bFeels:'অনুভূত তাপমাত্রা', bHum:'আর্দ্রতা', bWind:'বাতাসের গতি', bRain:'বর্তমান বৃষ্টি',
    today:'আজ', tomorrow:'আগামীকাল', unknown:'অজানা',
    dateLabels:['বাংলা','আরবি','ইংরেজি'], eraBn:' বঙ্গাব্দ', eraHj:' হিজরি', eraCe:' খ্রিষ্টাব্দ'
  },
  en: {
    siteTitle: function(p){ return p + ' Weather'; },
    loading: 'Loading data…',
    error: 'Could not load weather data. Please check your internet connection and reload the page.',
    forecastTitle: '10-Day Weather Forecast',
    forecastSub: 'Daily high and low temperature, rain and wind.',
    todayTitle: 'Today in Detail',
    todaySub: 'Measurements right now.',
    aboutTitle: 'About',
    about: function(p, min){ return 'This website shows the weather forecast for the ' + p + ' area. Data is refreshed every ' + min + ' minutes.'; },
    source: 'Source: Open-Meteo weather API. Forecasts are approximate; for urgent decisions follow Bangladesh Meteorological Department warnings.',
    footer: function(p, y){ return '© ' + y + ' ' + p + ' Weather'; },
    menuToggle:'Menu', prevSlide:'Previous slide', nextSlide:'Next slide', slideN:'Slide ', nowAria:'Current time',
    langAria:'Language',
    now:'now', nowIn:function(p){ return 'Now in ' + p; },
    feels:'Feels like ', humid:'Humidity ',
    rainWind:'Rain & wind today',
    rainHigh:'High chance of rain today, keep an umbrella.', rainMid:'It may rain for a while today.', rainLow:'Low chance of rain today.',
    rainChance:'Chance of rain ', rain:'Rain ', wind:'Wind ',
    sunTitle:'Sunrise & Sunset', sunText:'The sky timings for this morning and evening.', sunrise:'Sunrise ', sunset:'Sunset ',
    timeNow:'Time now:', hoursTitle:'Next 24 hours', nowLabel:'Now', dayLen:'Day length', hShort:' h ', mShort:' m',
    unitC:'°C', unitMm:' mm', unitKmh:' km/h',
    lastUpd:'Last updated: ',
    bTemp:'Temperature', bFeels:'Feels like', bHum:'Humidity', bWind:'Wind speed', bRain:'Current rain',
    today:'Today', tomorrow:'Tomorrow', unknown:'Unknown',
    dateLabels:['Bangla','Arabic','English'], eraBn:' BS', eraHj:' AH', eraCe:' CE'
  }
};
function T(){ return TXT[LANG]; }
function L(o){ return o[LANG]; }
function P(){ return L(CONFIG.place); }

var TZ = 'Asia/Dhaka';
var API = 'https://api.open-meteo.com/v1/forecast'
  + '?latitude=' + CONFIG.lat + '&longitude=' + CONFIG.lon
  + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day'
  + '&hourly=temperature_2m,weather_code,is_day'
  + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset'
  + '&timezone=Asia%2FDhaka&forecast_days=10';

/* ----- সহায়ক ----- */
function num(n){ var s = String(n); return LANG === 'bn' ? s.replace(/\d/g, function(d){ return '০১২৩৪৫৬৭৮৯'[d]; }) : s; }
function bn(n){ return num(n); }
function r(n){ return Math.round(n); }
function loc(){ return LANG === 'bn' ? 'bn-BD' : 'en-GB'; }
var WC = {
  0:['পরিষ্কার আকাশ','Clear sky','☀️'],1:['প্রায় পরিষ্কার','Mostly clear','🌤️'],2:['আংশিক মেঘলা','Partly cloudy','⛅'],3:['মেঘলা আকাশ','Overcast','☁️'],
  45:['কুয়াশা','Fog','🌫️'],48:['ঘন কুয়াশা','Dense fog','🌫️'],
  51:['হালকা গুঁড়ি বৃষ্টি','Light drizzle','🌦️'],53:['গুঁড়ি বৃষ্টি','Drizzle','🌦️'],55:['ঘন গুঁড়ি বৃষ্টি','Heavy drizzle','🌦️'],
  61:['হালকা বৃষ্টি','Light rain','🌧️'],63:['মাঝারি বৃষ্টি','Moderate rain','🌧️'],65:['ভারী বৃষ্টি','Heavy rain','🌧️'],
  80:['হালকা বৃষ্টির ঝাপটা','Light showers','🌦️'],81:['বৃষ্টির ঝাপটা','Showers','🌧️'],82:['প্রবল বৃষ্টি','Violent showers','⛈️'],
  95:['বজ্রসহ বৃষ্টি','Thunderstorm','⛈️'],96:['শিলাবৃষ্টিসহ ঝড়','Thunderstorm with hail','⛈️'],99:['প্রবল ঝড়','Severe thunderstorm','⛈️']
};
function wc(c){ var w = WC[c]; return w ? [LANG === 'bn' ? w[0] : w[1], w[2]] : [T().unknown, '🌡️']; }
function period(h){ return LANG === 'bn' ? (h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত') : (h < 12 ? 'AM' : 'PM'); }
function clockStr(h, m, s){
  var hh = h % 12 || 12, tail = (s !== undefined ? ':' + num(s) : '');
  return LANG === 'bn' ? period(h) + ' ' + num(hh) + ':' + num(m) + tail : hh + ':' + m + tail + ' ' + period(h);
}
function timeBn(iso){ var t = iso.split('T')[1].split(':'); return clockStr(+t[0], t[1]); }
function dayName(iso, i){
  if(i === 0) return T().today;
  if(i === 1) return T().tomorrow;
  return new Date(iso + 'T12:00:00').toLocaleDateString(loc(), {weekday:'long'});
}
function dateBn(iso){ return new Date(iso + 'T12:00:00').toLocaleDateString(loc(), {day:'numeric', month:'long'}); }
function esc(s){ return $('<div>').text(s).html(); }

/* ================= কাঠামো তৈরি (ভাষা বদলালে আবার চলে) ================= */
var activeId = 'home', lastData = null;
function build(){
  var t = T(), p = P();
  document.documentElement.lang = LANG;
  document.title = t.siteTitle(p);
  $('#logo').text(t.siteTitle(p));
  $('.burger').attr('aria-label', t.menuToggle);
  $('.prev').attr('aria-label', t.prevSlide);
  $('.next').attr('aria-label', t.nextSlide);

  var items = $.map(CONFIG.menu, function(m){
    return '<li><a href="#' + m.id + '"' + (m.id === activeId ? ' class="on"' : '') + '>' + esc(L(m)) + '</a></li>';
  }).join('');
  $('#tools').html(
      '<div class="lang" role="group" aria-label="' + t.langAria + '">'
    + '<button type="button" data-lang="bn"' + (LANG === 'bn' ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>বাংলা</button>'
    + '<button type="button" data-lang="en"' + (LANG === 'en' ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>English</button>'
    + '</div>');
  $('#menu').html(items);

  $('#err').text(t.error);
  $('#fc').html(
    '<section class="blk" id="forecast"><h2>' + t.forecastTitle + '</h2><p class="sub">' + t.forecastSub + ' <span id="upd"></span></p><div class="grid" id="grid"></div></section>'
  );
  $('#app').html(
    '<section class="blk" id="today"><h2>' + t.todayTitle + '</h2><p class="sub">' + t.todaySub + '</p><div class="detail" id="detail"></div></section>'
   +'<section class="blk" id="about"><h2>' + t.aboutTitle + '</h2><p class="sub">' + t.about(p, CONFIG.refreshMin) + '</p></section>'
  );
  $('#note').text(t.source);
  $('#foot').html(
    '<div class="ft-fc"><h3 class="ft-h">📅 ' + t.forecastTitle + '</h3><div class="ft-row" id="ftGrid"><span>' + t.loading + '</span></div></div>'
   +'<div class="copy">' + esc(t.footer(p, new Date().getFullYear())) + '</div>'
  );
}

/* ================= তারিখ ================= */
var BN_MONTHS = {
  bn:['বৈশাখ','জ্যৈষ্ঠ','আষাঢ়','শ্রাবণ','ভাদ্র','আশ্বিন','কার্তিক','অগ্রহায়ণ','পৌষ','মাঘ','ফাল্গুন','চৈত্র'],
  en:['Boishakh','Joishtho','Asharh','Srabon','Bhadro','Ashwin','Kartik','Ogrohayon','Poush','Magh','Falgun','Choitro']
};
var AR_MONTHS = {
  bn:['মুহাররম','সফর','রবিউল আউয়াল','রবিউস সানি','জমাদিউল আউয়াল','জমাদিউস সানি','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'],
  en:['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Shaban','Ramadan','Shawwal','Dhu al-Qadah','Dhu al-Hijjah']
};
function isLeap(y){ return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
function banglaDate(y, m, d){
  var start = Date.UTC(y, 3, 14), today = Date.UTC(y, m - 1, d), by = y - 593;
  if(today < start){ start = Date.UTC(y - 1, 3, 14); by = y - 594; }
  var sy = new Date(start).getUTCFullYear();
  var lens = [31,31,31,31,31,30,30,30,30,30, isLeap(sy + 1) ? 30 : 29, 30];
  var left = Math.round((today - start) / 86400000), i = 0;
  while(left >= lens[i]){ left -= lens[i]; i++; }
  return num(left + 1) + ' ' + BN_MONTHS[LANG][i] + ' ' + num(by) + T().eraBn;
}
/* সময় অনুযায়ী তারিখ বদল:
   বাংলা  → সূর্যোদয়ে বদলায়
   আরবি   → সূর্যাস্তে (মাগরিব) বদলায়
   ইংরেজি → রাত ১২টায় বদলায় */
function dhakaNow(){
  var o = {};
  $.each(new Intl.DateTimeFormat('en-GB', {year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23', timeZone:TZ}).formatToParts(new Date()), function(_, x){ o[x.type] = +x.value; });
  return {y:o.year, m:o.month, d:o.day, min:o.hour * 60 + o.minute};
}
function isoMin(iso){ var t = iso.split('T')[1].split(':'); return (+t[0]) * 60 + (+t[1]); }
function sunTimes(n){
  var sr = 6 * 60, ss = 18 * 60;                      // তথ্য আসার আগের আনুমানিক সময়
  if(lastData){
    var key = n.y + '-' + ('0' + n.m).slice(-2) + '-' + ('0' + n.d).slice(-2);
    var i = lastData.daily.time.indexOf(key);
    if(i > -1){ sr = isoMin(lastData.daily.sunrise[i]); ss = isoMin(lastData.daily.sunset[i]); }
  }
  return {sr:sr, ss:ss};
}
function shiftDay(y, m, d, k){ var x = new Date(Date.UTC(y, m - 1, d + k)); return {y:x.getUTCFullYear(), m:x.getUTCMonth() + 1, d:x.getUTCDate()}; }
function showDates(){
  var t = T(), n = dhakaNow(), s = sunTimes(n);
  var greg = {y:n.y, m:n.m, d:n.d};
  var bnD  = n.min < s.sr ? shiftDay(n.y, n.m, n.d, -1) : greg;   // সূর্যোদয়ের আগে আগের বাংলা দিন
  var hjD  = n.min >= s.ss ? shiftDay(n.y, n.m, n.d, 1) : greg;   // সূর্যাস্তের পর পরের আরবি দিন
  function noonOf(o){ return new Date(Date.UTC(o.y, o.m - 1, o.d, 6)); }
  function wdOf(o){ return noonOf(o).toLocaleDateString(loc(), {weekday:'long', timeZone:TZ}); }
  var items = [[t.dateLabels[0], wdOf(bnD) + ', ' + banglaDate(bnD.y, bnD.m, bnD.d)]];
  try{
    var hp = {}, hij = new Date(noonOf(hjD).getTime() + CONFIG.hijriOffset * 86400000);
    $.each(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {day:'numeric', month:'numeric', year:'numeric', timeZone:TZ}).formatToParts(hij), function(_, x){ hp[x.type] = x.value; });
    items.push([t.dateLabels[1], wdOf(hjD) + ', ' + num(hp.day) + ' ' + AR_MONTHS[LANG][+hp.month - 1] + ' ' + num(parseInt(hp.relatedYear || hp.year, 10)) + t.eraHj]);
  }catch(e){}
  items.push([t.dateLabels[2], noonOf(greg).toLocaleDateString(loc(), {weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:TZ}) + t.eraCe]);
  $('#datebar').html($.map(items, function(x){ return '<div><span>' + x[0] + ':</span> <b>' + esc(x[1]) + '</b></div>'; }).join(''));
}
setInterval(showDates, 60000);

/* ================= হিরো স্লাইডার ================= */
function tick(){
  var h = 0, m = '00', sec = '00';
  $.each(new Intl.DateTimeFormat('en-GB', {hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23', timeZone:TZ}).formatToParts(new Date()), function(_, x){
    if(x.type === 'hour') h = +x.value; if(x.type === 'minute') m = x.value; if(x.type === 'second') sec = x.value;
  });
  $('.clock').text('🕒 ' + clockStr(h, m, sec));
  $('#nowT').text(clockStr(h, m, sec));
}
setInterval(tick, 1000);
var cur = 0, timer;
function slidesFrom(d){
  var t = T(), p = P();
  if(!d) return [{cls:'s1', icon:'⛅', title:t.nowIn(p), text:t.loading}];
  var c = d.current, dl = d.daily, w = wc(c.weather_code), prob = dl.precipitation_probability_max[0];
  return [
    {cls:'s1', icon:w[1], title:t.nowIn(p), big:num(r(c.temperature_2m)), text:w[0],
     chips:[t.feels + num(r(c.apparent_temperature)) + '°', t.humid + num(c.relative_humidity_2m) + '%']},
    {cls:'s2', icon:'🌧️', title:t.rainWind,
     text: prob >= 60 ? t.rainHigh : prob >= 30 ? t.rainMid : t.rainLow,
     chips:[t.rainChance + num(prob) + '%', t.rain + num(dl.precipitation_sum[0].toFixed(1)) + t.unitMm, t.wind + num(r(dl.wind_speed_10m_max[0])) + t.unitKmh]},
    {cls:'s3', icon:'🌅', title:t.sunTitle, text:t.sunText,
     chips:[t.sunrise + timeBn(dl.sunrise[0]), t.sunset + timeBn(dl.sunset[0])]}
  ];
}
function renderSlides(d){
  var list = slidesFrom(d), t = T();
  $('#slides').html($.map(list, function(s){
    return '<div class="slide ' + s.cls + '"><div class="stop"><span class="loc">📍 ' + esc(L(CONFIG.locationPath).join(', ')) + '</span><span class="clock" aria-label="' + t.nowAria + '"></span></div><div class="wrap"><div><h1>' + esc(s.title) + '</h1>'
      + (s.big ? '<div class="big">' + s.big + '<small>' + t.unitC + '</small></div>' : '')
      + '<p>' + esc(s.text) + '</p>'
      + (s.chips ? '<div class="chips">' + $.map(s.chips, function(c){ return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>' : '')
      + '</div><div class="icon">' + s.icon + '</div></div></div>';
  }).join(''));
  $('#dots').html($.map(list, function(_, i){ return '<button aria-label="' + t.slideN + num(i + 1) + '"></button>'; }).join(''));
  go(Math.min(cur, list.length - 1));
  tick();
}
function go(n){
  var $s = $('.slide'); cur = (n + $s.length) % $s.length;
  $s.removeClass('on').eq(cur).addClass('on');
  $('#dots button').removeClass('on').eq(cur).addClass('on');
}
function auto(){ clearInterval(timer); timer = setInterval(function(){ go(cur + 1); }, CONFIG.slideSeconds * 1000); }
$('.next').on('click', function(){ go(cur + 1); auto(); });
$('.prev').on('click', function(){ go(cur - 1); auto(); });
$('#dots').on('click', 'button', function(){ go($(this).index()); auto(); });
$('.hero').on('mouseenter', function(){ clearInterval(timer); }).on('mouseleave', auto);

/* ================= আগামী ২৪ ঘণ্টা ও সূর্যের অবস্থান ================= */
function renderLive(d){
  if(!d) return;
  var t = T(), c = d.current, h = d.hourly;
  var hourNow = c.time.slice(0, 13);
  var list = [{label:t.nowLabel, code:c.weather_code, temp:c.temperature_2m, day:c.is_day}];
  $.each(h.time, function(i, time){
    if(time.slice(0, 13) <= hourNow || list.length >= 24) return;
    var hh = +time.slice(11, 13), h12 = hh % 12 || 12;
    list.push({label: LANG === 'bn' ? num(h12) + 'টা' : h12 + ' ' + period(hh),
               code:h.weather_code[i], temp:h.temperature_2m[i], day:h.is_day[i]});
  });
  var cards = $.map(list, function(x, i){
    var icon = (!x.day && x.code <= 1) ? '🌙' : wc(x.code)[1];
    return '<div class="hr' + (i === 0 ? ' now' : '') + '"><div class="h">' + x.label + '</div><div class="i" title="' + wc(x.code)[0] + '">' + icon + '</div><div class="t">' + num(r(x.temp)) + '°</div></div>';
  }).join('');

  var keep = $('.hours').scrollLeft() || 0;
  $('#live').html(
      '<div class="glass"><h2>' + t.hoursTitle + '</h2><div class="hours">' + cards + '</div></div>'
    + '<div class="sun-col"><div class="glass sun"><h2>' + t.sunTitle + '</h2>'
    + '<svg viewBox="0 0 600 220" aria-hidden="true">'
    + '<path d="M50 215 A250 200 0 0 1 550 215" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-dasharray="10 12"/>'
    + '<path id="sunPath" fill="none" stroke="#f2b33d" stroke-width="6" stroke-linecap="round"/>'
    + '<g id="sunDot"><circle r="30" fill="#f2b33d" opacity=".28"/><circle r="17" fill="#f2b33d"/></g></svg>'
    + '<div class="sun-row"><div><span>🌅 ' + t.sunrise + '</span><b id="srT"></b></div>'
    + '<div><span>' + t.dayLen + '</span><b id="dayLen"></b></div>'
    + '<div><span>🌇 ' + t.sunset + '</span><b id="ssT"></b></div></div></div>'
    + '<div class="now-time">' + t.timeNow + ' <span id="nowT"></span></div></div>'
  ).prop('hidden', false);
  $('.hours').scrollLeft(keep);
  updateSun();
  tick();
}
function updateSun(){
  if(!lastData || !$('#sunDot').length) return;
  var n = dhakaNow(), dl = lastData.daily;
  var key = n.y + '-' + ('0' + n.m).slice(-2) + '-' + ('0' + n.d).slice(-2);
  var i = Math.max(0, dl.time.indexOf(key));
  var sr = isoMin(dl.sunrise[i]), ss = isoMin(dl.sunset[i]), len = ss - sr;
  var p = Math.min(1, Math.max(0, (n.min - sr) / len));
  var x = 300 - 250 * Math.cos(Math.PI * p), y = 215 - 200 * Math.sin(Math.PI * p);
  $('#sunPath').attr('d', p > 0 ? 'M50 215 A250 200 0 0 1 ' + x + ' ' + y : '');
  $('#sunDot').attr('transform', 'translate(' + x + ' ' + y + ')').toggle(n.min >= sr && n.min <= ss);   // রাতে সূর্য লুকানো
  $('#srT').text(timeBn(dl.sunrise[i]));
  $('#ssT').text(timeBn(dl.sunset[i]));
  $('#dayLen').text(num(Math.floor(len / 60)) + T().hShort + num(len % 60) + T().mShort);
}
setInterval(updateSun, 60000);

/* ================= মেনু ও ভাষা বদল ================= */
$('.burger').on('click', function(){ $(this).attr('aria-expanded', $('.menu').toggleClass('open').hasClass('open')); });
$('#menu').on('click', 'a', function(){
  activeId = this.getAttribute('href').slice(1);
  $('#menu a').removeClass('on'); $(this).addClass('on'); $('.menu').removeClass('open');
});
$('#tools').on('click', '.lang button', function(){ setLang($(this).data('lang')); });

function setLang(l){
  if(l === LANG) return;
  LANG = l;
  putLangInUrl();
  try{ localStorage.setItem('lang', l); }catch(e){}
  build(); showDates(); renderSlides(lastData);
  if(lastData) render(lastData);
}

/* ================= ডেটা আনা ও দেখানো ================= */
var loadedDate = null;
function load(){ $.getJSON(API).done(render).fail(function(){ $('#err').show(); }); }

function render(d){
  var t = T();
  lastData = d;
  $('#err').hide();
  var c = d.current, dl = d.daily;
  loadedDate = c.time.slice(0, 10);
  $('#upd').text(t.lastUpd + timeBn(c.time) + (LANG === 'bn' ? '।' : '.'));
  renderSlides(d);
  showDates();
  renderLive(d);

  var boxes = [
    [num(r(c.temperature_2m)) + t.unitC, t.bTemp],
    [num(r(c.apparent_temperature)) + t.unitC, t.bFeels],
    [num(c.relative_humidity_2m) + '%', t.bHum],
    [num(r(c.wind_speed_10m)) + t.unitKmh, t.bWind],
    [num(c.precipitation.toFixed(1)) + t.unitMm, t.bRain]
  ];
  $('#detail').html($.map(boxes, function(b){ return '<div class="box"><b>' + b[0] + '</b><span>' + b[1] + '</span></div>'; }).join(''));

  $('#grid').html($.map(dl.time, function(date, i){
    var x = wc(dl.weather_code[i]);
    return '<div class="day' + (i === 0 ? ' today' : '') + '">'
      + '<div class="dn">' + dayName(date, i) + '</div><div class="dd">' + dateBn(date) + '</div>'
      + '<div class="ic">' + x[1] + '</div><div class="tx">' + x[0] + '</div>'
      + '<div class="tp">' + num(r(dl.temperature_2m_max[i])) + '° <span>/ ' + num(r(dl.temperature_2m_min[i])) + '°</span></div>'
      + '<div class="rn">💧 ' + num(dl.precipitation_probability_max[i]) + '% · ' + num(dl.precipitation_sum[i].toFixed(1)) + t.unitMm + '</div>'
      + '<div class="wd">🍃 ' + num(r(dl.wind_speed_10m_max[i])) + t.unitKmh + '</div></div>';
  }).join(''));

  $('#ftGrid').html($.map(dl.time, function(date, i){
    var x = wc(dl.weather_code[i]);
    return '<div class="ft-d' + (i === 0 ? ' today' : '') + '"><b>' + dayName(date, i) + '</b><div>' + dateBn(date) + '</div>'
      + '<div class="i">' + x[1] + '</div>'
      + '<div class="t">' + num(r(dl.temperature_2m_max[i])) + '° <span>/ ' + num(r(dl.temperature_2m_min[i])) + '°</span></div>'
      + '<div class="r">💧 ' + num(dl.precipitation_probability_max[i]) + '%</div></div>';
  }).join(''));
}

/* ================= শুরু ================= */
build(); showDates(); renderSlides(null); auto();
load();
setInterval(load, CONFIG.refreshMin * 60000);
setInterval(function(){
  var now = new Date().toLocaleDateString('en-CA', {timeZone:TZ});
  if(loadedDate && now !== loadedDate) load();
}, 60000);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) load(); });

});

// স্থির লেখাগুলোর বাংলা ও ইংরেজি রূপ
(function(){
var list=[
 ['#solar h2','Sun, Earth and Moon Positions'],
 ['#solar .distances .se','Sun to Earth: about 149.6 million km on average'],
 ['#solar .distances .em','Earth to Moon: about 384,000 km on average'],
 ['#solar > p','The first distance is about 389 times the second. Sizes and distances are not drawn to scale.'],
 ['#focus option[value=earth]','Earth'],['#focus option[value=moon]','Moon'],['#focus option[value=sun]','Sun'],
 ['#flightsTitle','Live Flight Tracker'],
 ['.flights h2 + p','Aircraft in the sky over Bangladesh and nearby right now. Drag to move, zoom, and click a plane for details.'],
 ['.flights a','Open in Flightradar24 if the map does not appear']
];
var items=list.map(function(x){var e=document.querySelector(x[0]);return e&&[e,e.textContent,x[1]]}).filter(Boolean);
[['#speed','Speed'],['#zoom','Zoom'],['#focus','View']].forEach(function(x){
  var t=document.querySelector(x[0]).parentNode.firstChild;items.push([t,t.textContent,x[1]+' ']);
});
function apply(){var en=document.documentElement.lang=='en';items.forEach(function(i){i[0].textContent=i[en?2:1]})}
apply();
new MutationObserver(apply).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

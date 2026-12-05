(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var NS='http://www.w3.org/2000/svg';
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

/* ---------- 1. Hanukkia ---------- */
var params=new URLSearchParams(location.search);
function heute(){
  var s=params.get('tag');
  if(s&&/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
}
var tag=heute();
var tage=Math.round((Date.UTC(+tag.slice(0,4),+tag.slice(5,7)-1,+tag.slice(8,10))-Date.UTC(2026,11,4))/864e5);
var nachtHeute=tage+1; // 04.12. = 1. Nacht
var nacht=Math.min(8,Math.max(1,nachtHeute));
var datumDe=tag.slice(8,10)+'.'+tag.slice(5,7)+'.'+tag.slice(0,4);
var ordnung=['','ersten','zweiten','dritten','vierten','fünften','sechsten','siebten','achten'];

var SLOTS=[0,1,2,3,4,5,6,7,8], SCHAMASCH=4;
var X=function(s){return 50+s*57.5};
var Y=200;
var svg=$('hanukkia');
var defs=el('defs',{},svg);
var rg=el('radialGradient',{id:'gl'},defs);
el('stop',{offset:'0','stop-color':'#ffd76a','stop-opacity':'.75'},rg);
el('stop',{offset:'1','stop-color':'#ffb000','stop-opacity':'0'},rg);
var mg=el('linearGradient',{id:'metall',x1:'0',x2:'1'},defs);
el('stop',{offset:'0','stop-color':'#8a6a1a'},mg);el('stop',{offset:'.5','stop-color':'#e8c968'},mg);el('stop',{offset:'1','stop-color':'#8a6a1a'},mg);
// Leuchter
el('path',{d:'M '+(X(0)-18)+' '+(Y+6)+' Q '+X(4)+' '+(Y+50)+' '+(X(8)+18)+' '+(Y+6),stroke:'url(#metall)','stroke-width':'9',fill:'none','stroke-linecap':'round'},svg);
el('rect',{x:X(4)-6,y:Y+26,width:12,height:'62',fill:'url(#metall)'},svg);
el('path',{d:'M '+(X(4)-70)+' 292 Q '+X(4)+' 250 '+(X(4)+70)+' 292 Z',fill:'url(#metall)'},svg);
el('rect',{x:X(4)-6,y:Y-52,width:12,height:'54',fill:'url(#metall)'},svg);
var kerzen={};
var rechts=[8,7,6,5,3,2,1,0]; // Nacht 1 = ganz rechts
SLOTS.forEach(function(s){
  var sch=s===SCHAMASCH, y=sch?Y-52:Y, h=sch?74:64;
  var g=el('g',{},svg);
  el('rect',{x:X(s)-11,y:y-4,width:22,height:'8',rx:'3',fill:'url(#metall)'},g);
  var gl=el('circle',{cx:X(s),cy:y-h-14,r:sch?44:36,fill:'url(#gl)',class:'glow'},g);
  var k=el('rect',{x:X(s)-7,y:y-h,width:14,height:h,rx:'2',fill:sch?'#2c56b0':'#f2ead8',stroke:'#8a6a1a','stroke-width':'1'},g);
  el('line',{x1:X(s),x2:X(s),y1:y-h,y2:y-h-5,stroke:'#222','stroke-width':'1.5'},g);
  var f=el('path',{d:'M '+X(s)+' '+(y-h-6)+' C '+(X(s)+10)+' '+(y-h-16)+' '+(X(s)+4)+' '+(y-h-28)+' '+X(s)+' '+(y-h-34)+' C '+(X(s)-4)+' '+(y-h-28)+' '+(X(s)-10)+' '+(y-h-16)+' '+X(s)+' '+(y-h-6)+' Z',fill:'#ffb21e',stroke:'#ff7a00','stroke-width':'1.2',class:'flamme',style:'animation-delay:'+(s*0.07)+'s'},g);
  el('ellipse',{cx:X(s),cy:y-h-14,rx:'2.6',ry:'6',fill:'#fff6c8',class:'flamme',style:'animation-delay:'+(s*0.05)+'s','data-in':'1'},g);
  kerzen[s]={g:g,kerze:k,flamme:f,glow:gl,innen:g.lastChild};
});
var timers=[];
function belegt(n){var m={};m[SCHAMASCH]=1;for(var i=0;i<n;i++)m[rechts[i]]=1;return m}
function zeigeNacht(n,sofortAnzuenden){
  timers.forEach(clearTimeout);timers=[];nacht=n;
  var b=belegt(n);
  SLOTS.forEach(function(s){
    var k=kerzen[s];
    k.kerze.style.display=b[s]?'':'none';
    k.flamme.classList.remove('an');k.innen.classList.remove('an');k.glow.classList.remove('an');
    k.g.style.opacity=b[s]?1:.35;
    if(!b[s]){k.flamme.style.display='none';k.innen.style.display='none';k.glow.style.display='none'}
    else{k.flamme.style.display='';k.innen.style.display='';k.glow.style.display=''}
  });
  baueNaechte();
  $('anzuenden').disabled=false;
  if(sofortAnzuenden)anzuenden();
}
function an(s){var k=kerzen[s];k.flamme.classList.add('an');k.innen.classList.add('an');k.glow.classList.add('an')}
function anzuenden(){
  timers.forEach(clearTimeout);timers=[];
  SLOTS.forEach(function(s){var k=kerzen[s];k.flamme.classList.remove('an');k.innen.classList.remove('an');k.glow.classList.remove('an')});
  var folge=[SCHAMASCH];for(var i=0;i<nacht;i++)folge.push(rechts[i]);
  folge.forEach(function(s,i){timers.push(setTimeout(function(){an(s);if(i===folge.length-1)$('anzuenden').textContent='🕯️ Nochmal anzünden'},i*900+200))});
  $('anzuenden').textContent='🕯️ Es leuchtet …';
}
function baueNaechte(){
  var h='';
  for(var i=1;i<=8;i++)h+='<button type="button" data-n="'+i+'" class="'+(i===nacht?'sel':'')+'" title="'+(i===nachtHeute?'heute':'')+'">'+i+(i===nachtHeute?'•':'')+'</button>';
  $('naechte').innerHTML=h;
}
$('naechte').addEventListener('click',function(e){var n=+e.target.getAttribute('data-n');if(n){$('anzuenden').textContent='🕯️ Erste Kerze anzünden';zeigeNacht(n,false)}});
$('anzuenden').addEventListener('click',anzuenden);
$('loeschen').addEventListener('click',function(){$('anzuenden').textContent='🕯️ Erste Kerze anzünden';zeigeNacht(nacht,false)});
// Texte
var kt,sh;
if(nachtHeute<1){kt='Hanukka 5787 beginnt am 04.12.2026 abends. Hier siehst du die 1. Nacht als Vorschau.';sh='Hanukka dauert acht Nächte, vom Abend des 04.12. bis zum 12.12.2026.'}
else if(nachtHeute>8){kt='Hanukka 5787 ist vorbei (04.–12.12.2026). Du siehst die 8. Nacht.';sh='Nächstes Jahr wieder: Ein Licht mehr jeden Abend.'}
else{kt='Heute, '+datumDe+', ist die '+nachtHeute+'. Nacht von Hanukka 5787: '+nachtHeute+(nachtHeute===1?' Kerze':' Kerzen')+' plus Schamasch (Diener-Kerze). Mit dem Knopf zündest du die erste Kerze an und dann weiter bis zur heutigen Nacht.';
  sh=(tag==='2026-12-05')?'Heute ist Schabbat. Hanukka-Kerzen werden heute erst nach Schabbat-Ende (Hawdala) angezündet: heute Nacht brennen 2 Kerzen plus Schamasch. Die Animation hier ist das Bild dazu.':'Hanukka 5787 dauert acht Nächte, vom Abend des 04.12. bis zum 12.12.2026. Jede Nacht kommt ein Licht dazu.'}
$('kerzenText').textContent=kt;$('schabbatHinweis').textContent=sh;
zeigeNacht(nacht,false);

/* ---------- 2. Dreidel ---------- */
var BUCH=['נ','ג','ה','ש'], NAME=['Nun','Gimel','He','Schin'];
var prisma=$('prisma');
BUCH.forEach(function(b,i){var d=document.createElement('div');d.className='flaeche';d.textContent=b;d.style.transform='rotateY('+(i*90)+'deg) translateZ(48px)';prisma.appendChild(d)});
var winkel=0,dreht=false;
function setW(a){prisma.style.transform='rotateX(-12deg) rotateY('+a+'deg)'}
function dreheDreidel(ziel,fertig){
  dreht=true;
  var start=winkel, base=-ziel*90;
  var end=start-(((start-base)%360)+360)%360-360*(5+Math.floor(Math.random()*3)); // dreht in negative Richtung
  var dauer=2800,t0=performance.now();
  var body=$('dreidelKoerper');
  (function f(t){
    var p=Math.min(1,(t-t0)/dauer),e=1-Math.pow(1-p,3);
    winkel=start+(end-start)*e;setW(winkel);
    var wob=(1-p)*0+(p>.8?Math.sin((p-.8)*40)*4*(1-p)*5:0);
    body.style.transform='rotate('+wob+'deg)';
    if(p<1)requestAnimationFrame(f);else{winkel=end;setW(end);body.style.transform='';dreht=false;fertig()}
  })(t0);
}
var anzSp=2, sp=[], topf=0, dran=0, zuege=0, MAXR=6, ende=false;
function neuesSpiel(n){
  if(n)anzSp=n;
  sp=[];for(var i=0;i<anzSp;i++)sp.push({n:'Spieler '+(i+1),g:10,z:0});
  topf=0;dran=0;zuege=0;ende=false;
  $('log').innerHTML='';$('ergebnis').innerHTML='Bereit zum Drehen.';
  zeichne();
  auktionZuruecksetzen();
}
function waehl(){
  var h='';for(var i=1;i<=4;i++)h+='<button type="button" data-p="'+i+'" class="'+(i===anzSp?'sel':'')+'">'+i+'</button> ';
  $('spielerWahl').innerHTML=h;
}
$('spielerWahl').addEventListener('click',function(e){var p=+e.target.getAttribute('data-p');if(p&&!dreht){neuesSpiel(p);waehl()}});
function logge(t){var d=document.createElement('div');d.textContent=t;$('log').insertBefore(d,$('log').firstChild)}
function zeichne(){
  $('topf').textContent=topf;
  $('spielerListe').innerHTML=sp.map(function(s,i){return '<div class="sp'+(i===dran&&!ende?' dran':'')+'"><b>'+s.n+'</b>'+s.g+' 🍫 Gelt</div>'}).join('');
  $('runde').textContent=ende?'Spielende. Weiter zur Auktion!':'Runde '+(Math.floor(zuege/anzSp)+1)+' von '+MAXR+(sp[dran]?' · '+sp[dran].n+' ist dran':'');
  $('drehen').disabled=dreht||ende;
  if(auk)aukZeichne();
}
$('neuesSpiel').addEventListener('click',function(){if(!dreht)neuesSpiel()});
$('drehen').addEventListener('click',function(){
  if(dreht||ende)return;
  var s=sp[dran];
  if(s.g<=0&&topf===0&&sp.every(function(x){return x.g<=0})){ende=true;zeichne();return}
  $('drehen').disabled=true;
  var r=Math.floor(Math.random()*4);
  if(params.get('wurf')!==null&&/^[0-3]$/.test(params.get('wurf')))r=+params.get('wurf');
  // Einsatz
  if(topf===0){
    var ein=0;sp.forEach(function(x){if(x.g>0){x.g--;topf++;ein++}});
    logge('Alle legen 1 Gelt in den Topf ('+ein+' 🍫).');
  }
  zeichne();$('drehen').disabled=true;
  dreheDreidel(r,function(){
    var t='';
    if(s.g<=0&&r!==1&&r!==2){t=s.n+' hat kein Gelt mehr und setzt aus.'}
    if(r===0)t=s.n+': נ Nun, nichts passiert.';
    if(r===1){s.g+=topf;t=s.n+': ג Gimel, nimmt den ganzen Topf ('+topf+' 🍫)!';topf=0}
    if(r===2){var h=Math.ceil(topf/2);s.g+=h;topf-=h;t=s.n+': ה He, nimmt die Hälfte ('+h+' 🍫).'}
    if(r===3){if(s.g>0){s.g--;topf++;t=s.n+': ש Schin, legt 1 Gelt in den Topf.'}else t=s.n+': ש Schin, hat aber kein Gelt.'}
    $('ergebnis').innerHTML='<b>'+BUCH[r]+' '+NAME[r]+'</b><br>'+t.replace(/^[^:]+: /,'');
    logge(t);s.z++;zuege++;dran=(dran+1)%anzSp;
    if(zuege>=MAXR*anzSp){ende=true;var m=Math.max.apply(null,sp.map(function(x){return x.g}));var w=sp.filter(function(x){return x.g===m}).map(function(x){return x.n}).join(', ');
      logge('Spielende! Meiste Schoko-Münzen: '+w+' mit '+m+' 🍫. Weiter zur Auktion.');$('ergebnis').innerHTML+='<br>🏁 Spielende: '+w+' ('+m+' 🍫)'}
    zeichne();
  });
});

/* ---------- 3. Auktion ---------- */
var LOSE=[
 {n:'Der Lunch-Platz',t:'Ein Platz am Tisch beim Mittagessen mit dem weisen Lehrer. Symbolisch: ein Platz für das Lernen, das Zuhören und die Frage, die man schon immer stellen wollte.',w:9},
 {n:'Eine Burg-Patenschaft',t:'Patenschaft für eine der drei Burgen der Buffett-Burg. Symbolisch: Du hältst die Mauer instand und schaust, dass der Graben breit bleibt.',w:7},
 {n:'Ein Fidelio-Lied',t:'Ein Lied von Fidelio, gewidmet dem Gewinner oder der Gewinnerin. Symbolisch: eine Strophe zum Mitsingen.',w:6}
];
var auk=null, STUFE=[4000,7000,10000], aukTimer=null;
function auktionZuruecksetzen(){
  if(aukTimer){clearInterval(aukTimer);aukTimer=null}
  auk=null;$('losbuehne').hidden=true;$('auktionErgebnis').innerHTML='';$('auktionStart').disabled=false;$('auktionStart').textContent='🔨 Auktion eröffnen';
}
$('auktionStart').addEventListener('click',function(){
  if(dreht)return;
  auk={los:0,hoch:0,wer:-1,zeit:0,fertig:false,bot:0,gew:[],stufe:0,botTimer:null};
  $('losbuehne').hidden=false;$('auktionErgebnis').innerHTML='';$('auktionStart').disabled=true;
  neuesLos();
  if(aukTimer)clearInterval(aukTimer);aukTimer=setInterval(tick,200);
});
function neuesLos(){
  var l=LOSE[auk.los];
  auk.hoch=0;auk.wer=-1;auk.zeit=0;auk.fertig=false;auk.stufe=0;auk.bot=Math.min(l.w,Math.max(3,l.w-1+Math.floor(Math.random()*3)));
  $('losNr').textContent='Los '+(auk.los+1)+' von '+LOSE.length;$('losName').textContent=l.n;$('losText').textContent=l.t;
  $('ruf').className='ruf';$('ruf').textContent='Wer bietet? Ausruf: 1 🍫';$('naechstesLos').hidden=false;$('naechstesLos').textContent='Los zurückstellen ▶';
  aukZeichne();
}
function aukZeichne(){
  if(!auk)return;
  $('hoechst').textContent=auk.hoch?auk.hoch:'–';
  $('hoechstWer').textContent=auk.wer>=0?'('+(auk.wer===99?'Gast am Tisch':sp[auk.wer].n)+')':'';
  var h='';
  sp.forEach(function(s,i){
    var min=auk.hoch+1;
    h+='<div class="bi"><b>'+s.n+'</b> · '+s.g+' 🍫<div class="bt">'+
      [1,3].map(function(d){var b=auk.hoch+d;return '<button type="button" data-s="'+i+'" data-b="'+b+'"'+((auk.fertig||auk.wer===i||s.g<b)?' disabled':'')+'>'+(auk.hoch?'+'+d+' → '+b:'Gebot '+b)+'</button>'}).join('')+'</div></div>';
  });
  h+='<div class="bi"><b>Gast am Tisch</b> · Spielgeld-Bieter<div class="klein">bietet von allein mit</div></div>';
  $('bieter').innerHTML=h;
}
$('bieter').addEventListener('click',function(e){
  var i=e.target.getAttribute('data-s');if(i===null||!auk||auk.fertig)return;
  gebot(+i,+e.target.getAttribute('data-b'));
});
function gebot(wer,b){
  if(b<=auk.hoch||(wer<99&&sp[wer].g<b))return;
  auk.hoch=b;auk.wer=wer;auk.zeit=performance.now();auk.stufe=0;
  $('ruf').className='ruf';$('ruf').textContent=(wer===99?'Gast am Tisch':sp[wer].n)+' bietet '+b+' 🍫';
  $('naechstesLos').hidden=true;aukZeichne();
  if(wer!==99&&auk.bot>=b+1){
    clearTimeout(auk.botTimer);
    auk.botTimer=setTimeout(function(){
      if(!auk||auk.fertig||auk.wer===99)return;
      if(auk.bot>=auk.hoch+1&&Math.random()<.8)gebot(99,Math.min(auk.bot,auk.hoch+1+(Math.random()<.3?1:0)));
    },1200+Math.random()*1200);
  }
}
function tick(){
  if(!auk||auk.fertig||!auk.hoch)return;
  var d=performance.now()-auk.zeit;
  if(auk.stufe<1&&d>=STUFE[0]){auk.stufe=1;$('ruf').textContent='Zum Ersten … ('+auk.hoch+' 🍫)'}
  else if(auk.stufe<2&&d>=STUFE[1]){auk.stufe=2;$('ruf').textContent='Zum Zweiten … ('+auk.hoch+' 🍫)'}
  else if(auk.stufe<3&&d>=STUFE[2]){auk.stufe=3;zuschlag()}
}
function zuschlag(){
  auk.fertig=true;clearTimeout(auk.botTimer);
  var l=LOSE[auk.los],w=auk.wer===99?'Gast am Tisch':sp[auk.wer].n;
  if(auk.wer!==99)sp[auk.wer].g-=auk.hoch;
  $('ruf').className='ruf hammer';$('ruf').textContent='Zum Dritten – verkauft an '+w+' für '+auk.hoch+' 🍫! 🔨';
  var z=document.createElement('div');z.className='zeile';z.innerHTML='<b>'+l.n+'</b> → '+w+' für '+auk.hoch+' 🍫 Spielgeld';
  $('auktionErgebnis').appendChild(z);
  auk.gew.push(l.n+': '+w);
  nachLos();
}
function nachLos(){
  var b=$('naechstesLos');b.hidden=false;
  b.textContent=auk.los>=LOSE.length-1?'Auktion abschließen ✔':'Nächstes Los ▶';
  zeichneSp();aukZeichne();
}
function zeichneSp(){$('topf').textContent=topf;$('spielerListe').innerHTML=sp.map(function(s,i){return '<div class="sp'+(i===dran&&!ende?' dran':'')+'"><b>'+s.n+'</b>'+s.g+' 🍫 Gelt</div>'}).join('')}
$('naechstesLos').addEventListener('click',function(){
  if(!auk)return;
  if(!auk.fertig){ // unverkauft
    var z=document.createElement('div');z.className='zeile';z.innerHTML='<b>'+LOSE[auk.los].n+'</b> → blieb unverkauft, die Burg behält es.';$('auktionErgebnis').appendChild(z);auk.fertig=true;
  }
  if(auk.los>=LOSE.length-1){
    clearInterval(aukTimer);aukTimer=null;
    $('ruf').className='ruf';$('ruf').textContent='Die Auktion ist beendet. Danke fürs Mitbieten!';
    $('naechstesLos').hidden=true;$('auktionStart').disabled=false;$('auktionStart').textContent='🔨 Auktion nochmal eröffnen';
    var f=document.createElement('div');f.className='zeile';f.innerHTML='Spielgeld, keine echte Auktion. Nichts davon ist ein Anspruch oder eine Zusage.';$('auktionErgebnis').appendChild(f);
    $('bieter').innerHTML='';
    return;
  }
  auk.los++;neuesLos();
});

/* ---------- Musik ---------- */
var au=$('liedAudio'),pb=$('liedPlay');
function fm(t){t=Math.floor(t||0);return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
pb.addEventListener('click',function(){if(au.paused){var p=au.play();if(p&&p.catch)p.catch(function(){})}else au.pause()});
au.addEventListener('play',function(){pb.setAttribute('aria-pressed','true');pb.textContent='⏸ Fidelios Lied pausieren'});
au.addEventListener('pause',function(){pb.setAttribute('aria-pressed','false');pb.textContent='▶ Fidelios Lied „Der Graben bleibt breit“'});
au.addEventListener('timeupdate',function(){$('liedZeit').textContent=fm(au.currentTime)+' / 3:56'});

waehl();neuesSpiel(2);
})();

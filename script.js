/* Rules
 1. Each purchase is its own receipt, printed at a set time (8:12, 12:40, 3:30, 6:20, 10:45).
 2. When a new receipt appears the previous one is torn away.
 3. Store sets branding, typeface and paper; the printer slot never changes.
 4. Spending only goes up: every receipt carries a DAY TO DATE line, the ledger adds up what the day has cost.
 5. Awake counts from 7:00 AM; the balance starts at $200 and can run out. */
var ALLOW=200, WAKE=420;
var R=[
{m:492,cls:'r-sbux',tax:.0775,pay:'VISA ****4242',pol:'Returns within 30 days with receipt.',
 head:'<div class="logo">★</div><b class="name">STARBUCKS</b><div>Store #18234 · San Diego, CA</div>',
 items:[['Grande Iced Coffee',4.95],['Blueberry Muffin',4.25]]},
{m:760,cls:'r-sushi',tax:0,pay:'CASH',pol:'No returns on food. Tax inclusive.',
 head:'<b class="name">Check #100654-1</b><div>Table #500</div>',
 items:[['1 Sashimi',18],['1 Greens',9],['1 Pork Belly',10],['1 Ocean Trout',16]]},
{m:930,cls:'r-bowl',tax:.08,pay:'Apple Pay',pol:'Bowls are final sale. Come again!',
 head:'<b class="name">the grain bowl</b><div>granola · berries · honey</div>',
 items:[['Berry Granola Bowl',9.5],['Honey drizzle',1],['Cold brew',4.5]]},
{m:1100,cls:'r-mkt',tax:0,pay:'DEBIT ****4242',pol:'Returns within 14 days. Produce excluded.',
 head:'<b class="name">MarketFresh</b><div>4230 Willow Street · Riverton</div>',
 items:[['Oat milk',5.49],['Eggs, dozen',6.29],['Sourdough loaf',6.99],['Bananas',2.1],['Chicken thighs',11.8],['Jasmine rice 5lb',8.99],['Roma tomatoes',4.5],['Baby spinach',3.99],['Olive oil',12.49],['Greek yogurt',5.99],['Dish soap',3.79]]},
{m:1365,cls:'r-ice',tax:0,pay:'VISA ****4242',pol:'Melted is not refundable.',
 head:'<b class="name">ICE CREAM SHOP</b>',
 items:[['A01 CUP-SMALL',2.25],['A05 CONE-LARGE',3.75],['T02 SUNDAE',4.95],['T07 BANANA SPLIT',5.5],['D06 MILKSHAKE',3.25]]}
];
R.forEach(function(r){r.sub=r.items.reduce(function(a,i){return a+i[1]},0);r.taxAmt=r.sub*r.tax;r.total=r.sub+r.taxAmt;});
function $(i){return document.getElementById(i)}
function money(n){return (n<0?'-':'')+'$'+Math.abs(n).toFixed(2)}
function clock12(m){var h=Math.floor(m/60),mm=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+(mm<10?'0':'')+mm+' '+ap}
function receipt(i){
  var r=R[i],d=0,k;for(k=0;k<=i;k++)d+=R[k].total;
  var rows=r.items.map(function(x){return '<div class="row"><span>'+x[0]+'</span><span>'+x[1].toFixed(2)+'</span></div>'}).join('');
  return r.head.replace(/^/,'<div class="hd">')+'</div>'+'<div class="fine" style="text-align:center">'+clock12(r.m)+'</div><hr>'+rows+'<hr>'
   +'<div class="row"><span>SUBTOTAL</span><span>'+r.sub.toFixed(2)+'</span></div>'
   +'<div class="row"><span>TAX'+(r.tax?' '+(r.tax*100).toFixed(2)+'%':'')+'</span><span>'+r.taxAmt.toFixed(2)+'</span></div>'
   +'<div class="row tot"><span>TOTAL</span><span>'+r.total.toFixed(2)+'</span></div>'
   +'<div class="row"><span>PAID</span><span>'+r.pay+'</span></div>'
   +'<div class="row dtd"><span>DAY TO DATE</span><span>'+d.toFixed(2)+'</span></div>'
   +'<div class="bar"></div><div class="fine">'+r.pol+'</div>';
}
/* sound: printer chatter and a scrunch when torn */
var ac=null,snd=false;
function noise(dur,g){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();var n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var s=ac.createBufferSource();s.buffer=b;var gn=ac.createGain();gn.gain.value=g;s.connect(gn);gn.connect(ac.destination);s.start();}catch(e){}}
function ctx(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function noiseAt(when,dur,g,freq,q){try{ctx();var n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var s=ac.createBufferSource();s.buffer=b;var f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;var gn=ac.createGain();gn.gain.value=g;s.connect(f);f.connect(gn);gn.connect(ac.destination);s.start(ac.currentTime+when);}catch(e){}}
/* thermal printer: stepper motor whine, head buzz per line, paper-feed ratchet */
function chatter(){if(!snd)return;try{ctx();var T=ac.currentTime,o=ac.createOscillator(),og=ac.createGain(),lp=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(70,T);o.frequency.linearRampToValueAtTime(118,T+.3);lp.type='lowpass';lp.frequency.value=650;og.gain.setValueAtTime(0,T);og.gain.linearRampToValueAtTime(.05,T+.15);og.gain.setValueAtTime(.05,T+3.2);og.gain.linearRampToValueAtTime(0,T+3.45);o.connect(lp);lp.connect(og);og.connect(ac.destination);o.start(T);o.stop(T+3.5);
for(var t=.1;t<3.3;t+=.14){noiseAt(t,.1,.07,4200,1.2);noiseAt(t+.02,.04,.05,1800,2)}
for(var k=.1;k<3.3;k+=.03)noiseAt(k,.006,.05,5000,3);
noiseAt(3.45,.05,.15,2500,1);}catch(e){}}
function crumpleSound(){try{ctx();var i;for(i=0;i<50;i++){noiseAt(Math.pow(Math.random(),.8)*1.25,.012+Math.random()*.05,.07+Math.random()*.2,1400+Math.random()*6000,.7)}noiseAt(.08,.16,.2,900,.6);noiseAt(.45,.14,.22,1200,.6);noiseAt(.9,.12,.2,2400,.8);noiseAt(1.28,.07,.16,600,.8);noiseAt(1.77,.05,.14,260,.9);noiseAt(2.1,.04,.1,260,.9);}catch(e){}}
var STORE=['STARBUCKS','SUSHI LUNCH','GRAIN BOWL','MARKETFRESH','ICE CREAM SHOP'];
/* right-hand list of today's five purchases and where each one stands */
function renderPlan(){
  $('plan').innerHTML=R.map(function(r,i){
    var c,t;
    if(paid[i]){c='paid';t='PAID ✓'}
    else if(i===cur){c='due';t='DUE NOW'}
    else if(i<cur){c='missed';t='NOT PAID'}
    else{c='next';t='UPCOMING'}
    return '<li class="'+c+'"><span class="t">'+clock12(r.m)+'</span><span class="n">'+STORE[i]+'</span><span class="a">'+money(r.total)+'</span><span class="s">'+t+'</span></li>';
  }).join('');
}
var pd=new Date(),PIN=('0000'+((pd.getDate()*137+(pd.getMonth()+1)*911+1234)%10000)).slice(-4);
$('pin').textContent=PIN;
var stage=$('stage'),card=$('card'),cur=-2,token=0,shown=-1,paid=[],state='nosale',buf='';
$('keys').innerHTML=['1','2','3','4','5','6','7','8','9','✕','0','✓'].map(function(k,i){return '<button data-k="'+k+'">'+k+'</button>'}).join('');
function beep(f,d){if(!snd)return;try{ctx();var o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.04;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);}catch(e){}}
function lcd(){
  var l1,l2,l3,hint='',warn=false,nx=R[cur+1];
  if(state==='nosale'){l1='POP-PAY';l2='NO SALE YET';l3='NEXT '+clock12(R[0].m);}
  else if(state==='due'){l1=STORE[cur];l2=money(R[cur].total);l3='▼ INSERT CARD';hint='Tap the card to insert it.';}
  else if(state==='pin'){l1='ENTER PIN';l2=new Array(buf.length+1).join('● ')+new Array(5-buf.length).join('_ ');l3='CHECK THE NOTE ↑';hint='Tap the keys or type your 4-digit PIN. ✕ clears.';}
  else if(state==='wrong'){l1='WRONG PIN';l2='✕ ✕ ✕ ✕';l3='TRY AGAIN';warn=true;}
  else if(state==='ok'){l1='APPROVED ✓';l2=money(R[cur].total);l3='PRINTING…';}
  else{l1='THANK YOU ♥';l2=STORE[cur];l3=nx?'NEXT '+clock12(nx.m):'SEE YOU TOMORROW';hint='Click the receipt to crumple it.';}
  $('l1').textContent=l1;$('l2').textContent=l2;$('l3').textContent=l3;$('l3').className=state==='due'?'blink':'';
  $('lcdbox').classList.toggle('warn',warn);card.classList.toggle('ask',state==='due');$('hint').textContent=hint;
  renderPlan();
}
function piece(deck){
  var s=document.createElement('i'),a=Math.random()*Math.PI*2,r=80+Math.random()*140;
  s.className='cf';s.style.background=['#f2709c','#f5b942','#2fa37a','#3d5af1'][Math.floor(Math.random()*4)];deck.appendChild(s);
  s.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate('+(Math.cos(a)*r).toFixed(0)+'px,'+(Math.sin(a)*r-60).toFixed(0)+'px) rotate('+Math.floor(Math.random()*720)+'deg)',opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  setTimeout(function(){s.remove()},1500);
}
function confetti(){for(var i=0;i<40;i++)piece($('deck'))}
function insert(){if(state!=='due')return;state='pin';buf='';card.classList.add('in');noiseAt(0,.08,.2,500,.8);beep(520,.08);lcd();}
function eject(){card.classList.remove('in')}
function submit(){
  if(state!=='pin'||buf.length!==4)return;
  var i=cur,m=$('machine');
  if(buf===PIN){
    paid[i]=true;state='ok';lcd();confetti();beep(880,.12);setTimeout(function(){beep(1320,.2)},130);
    setTimeout(function(){if(cur===i)printReceipt(i)},500);
    setTimeout(function(){if(cur===i){state='done';buf='';eject();lcd()}},1500);
  }else{
    state='wrong';lcd();beep(180,.35);m.classList.remove('shake');void m.offsetWidth;m.classList.add('shake');
    setTimeout(function(){if(state==='wrong'){state='pin';buf='';lcd()}},900);
  }
}
function key(k){
  if(state!=='pin')return;
  beep(500+Math.random()*300,.05);
  if(k==='✕'){if(buf){buf=''}else{state='due';eject()}lcd();return;}
  if(k==='✓'){submit();return;}
  if(buf.length<4){buf+=k;lcd();if(buf.length===4)setTimeout(submit,350);}
}
$('keys').addEventListener('click',function(ev){var b=ev.target.closest('button');if(b)key(b.getAttribute('data-k'))});
card.addEventListener('click',insert);
card.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();insert()}});
document.addEventListener('keydown',function(ev){
  if(ev.target.tagName==='INPUT'||ev.target.tagName==='BUTTON'||state!=='pin')return;
  if(ev.key.length===1&&ev.key>='0'&&ev.key<='9')key(ev.key);
  else if(ev.key==='Backspace'&&buf){buf=buf.slice(0,-1);lcd()}
  else if(ev.key==='Enter')key('✓');
});
function mount(i){
  var el=document.createElement('div');
  el.className='receipt '+R[i].cls+' print';el.innerHTML=receipt(i);el.dataset.t=Date.now();
  stage.style.overflow='';stage.innerHTML='';stage.appendChild(el);chatter();
}
function printReceipt(i){
  var t=++token,old=stage.firstElementChild;
  shown=i;
  if(old&&!old.classList.contains('gone')&&!old.dataset.crushed){old.classList.remove('print');old.classList.add('tear');if(snd)noise(.3,.18);setTimeout(function(){if(t===token)mount(i)},650);}
  else mount(i);
}
function clockChange(idx){
  cur=idx;buf='';eject();
  if(idx<0){state='nosale';token++;stage.style.overflow='';stage.innerHTML='';shown=-1;}
  else if(paid[idx]){state='done';printReceipt(idx);}
  else{state='due';if(shown>idx){token++;stage.style.overflow='';stage.innerHTML='';shown=-1;}}
  lcd();
}
/* click a receipt: it crumples like real paper (wrinkle displacement + shading), then becomes a ball that is tossed */
function finishCrush(el){
  if(!stage.contains(el))return;
  stage.style.overflow='';
  var nx=R[cur+1];
  stage.innerHTML='<div class="gone">'+(nx?'Receipt crumpled. Next one is due at '+clock12(nx.m)+'.':'Receipt crumpled. That was the last one today.')+'</div>';
}
function crush(el){
  var w=el.offsetWidth,h=el.offsetHeight,paper=(getComputedStyle(el).getPropertyValue('--paper')||'').trim()||'#f6f4ee';
  el.dataset.crushed='1';
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){finishCrush(el);return;}
  var D=$('crD'),C=$('crC'),sx1=76/w,sy1=76/h,t0=null,dur=1300,BD=74;
  var box=document.createElement('div'),ball=document.createElement('div');
  box.style.cssText='position:absolute;left:'+el.offsetLeft+'px;top:'+el.offsetTop+'px;width:'+w+'px;height:'+h+'px;pointer-events:none;z-index:5';
  ball.style.cssText='position:absolute;width:'+BD+'px;height:'+BD+'px;left:'+(w/2-BD/2)+'px;top:'+(h/2-BD/2)+'px;opacity:0;border-radius:48% 52% 50% 50%/52% 48% 52% 48%;background-color:'+paper+';'
   +'background-image:radial-gradient(circle at 32% 28%,rgba(255,255,255,.7),transparent 42%),linear-gradient(35deg,transparent 47%,rgba(0,0,0,.2) 50%,transparent 53%),linear-gradient(130deg,transparent 40%,rgba(0,0,0,.16) 43%,transparent 46%),conic-gradient(from '+Math.floor(Math.random()*360)+'deg,rgba(0,0,0,.22),transparent 14%,rgba(255,255,255,.45) 27%,rgba(0,0,0,.26) 41%,transparent 54%,rgba(255,255,255,.35) 68%,rgba(0,0,0,.22) 84%,rgba(0,0,0,.22));'
   +'box-shadow:inset -7px -9px 14px rgba(0,0,0,.3),0 8px 12px rgba(0,0,0,.28)';
  box.appendChild(ball);stage.appendChild(box);stage.style.overflow='visible';
  el.classList.remove('print');el.style.filter='url(#crm)';el.style.transformOrigin='50% 50%';
  if(snd)crumpleSound();
  function step(now){
    if(!stage.contains(el))return;
    if(t0===null)t0=now;
    var p=Math.min(1,(now-t0)/dur),e=p*p*(3-2*p),pulse=1+Math.sin(p*16)*.05*(1-p),f=Math.max(0,(p-.72)/.28);
    D.setAttribute('scale',(80*e).toFixed(1));
    C.setAttribute('k1',(1.25*e).toFixed(2));C.setAttribute('k2',(1-e).toFixed(2));
    el.style.transform='scale('+((1+(sx1-1)*e)*pulse).toFixed(3)+','+((1+(sy1-1)*e)/pulse).toFixed(3)+') rotate('+(Math.sin(p*10)*5*(1-p)+e*24).toFixed(1)+'deg)';
    ball.style.opacity=f;el.style.opacity=1-f;
    if(p<1){requestAnimationFrame(step);return;}
    el.style.visibility='hidden';
    ball.animate([
      {offset:0,opacity:1,transform:'translate(0px,0px) rotate(0deg)',easing:'ease-out'},
      {offset:.22,opacity:1,transform:'translate(60px,-90px) rotate(200deg)',easing:'ease-in'},
      {offset:.48,opacity:1,transform:'translate(130px,10px) rotate(400deg)',easing:'ease-out'},
      {offset:.63,opacity:1,transform:'translate(160px,-25px) rotate(480deg)',easing:'ease-in'},
      {offset:.8,opacity:1,transform:'translate(185px,15px) rotate(560deg)'},
      {offset:1,opacity:0,transform:'translate(205px,45px) rotate(640deg)'}
    ],{duration:1000,fill:'both'});
    setTimeout(function(){finishCrush(el)},1100);
  }
  requestAnimationFrame(step);
}
stage.addEventListener('click',function(ev){
  var el=ev.target.closest('.receipt');
  if(!el||el.classList.contains('tear')||el.dataset.crushed)return;
  if(el.dataset.t&&Date.now()-el.dataset.t<3500)return;
  crush(el);
});
var override=null;
function now(){if(override!==null)return override;var d=new Date();return d.getHours()*60+d.getMinutes()}
function tick(){
  var m=now(),idx=-1,k;for(k=0;k<R.length;k++)if(R[k].m<=m)idx=k;
  if(idx!==cur)clockChange(idx);
  var spent=0,items=0;for(k=0;k<=idx;k++){spent+=R[k].total;items+=R[k].items.length}
  var aw=m>=WAKE?m-WAKE:0,bal=ALLOW-spent;
  $('lt').textContent=idx>=0?clock12(R[idx].m):'—';
  $('ls').textContent=money(spent);
  $('li').textContent=items;
  $('lh').textContent=Math.floor(aw/60)+'h '+('0'+aw%60).slice(-2)+'m';
  $('lb').textContent=money(bal);$('lb').className=bal<0?'over':'';
  $('clock').textContent=(override!==null?'Testing ':'Live · ')+clock12(m);
  $('scrub').value=m;
}
$('tools').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.id==='snd'){snd=!snd;b.textContent='Sound: '+(snd?'on':'off');b.setAttribute('aria-pressed',snd);if(snd)noise(.05,.1);return;}
  var v=b.getAttribute('data-m');override=v==='now'?null:+v;
  [].forEach.call(this.querySelectorAll('button[data-m]'),function(x){x.setAttribute('aria-pressed',x===b)});
  tick();
});
$('scrub').addEventListener('input',function(){override=+this.value;[].forEach.call(document.querySelectorAll('button[data-m]'),function(x){x.setAttribute('aria-pressed','false')});tick();});
/* scale the machine + longest receipt so they fill the middle panel (desktop only) */
function fit(){
  var col=document.querySelector('.center'),p=document.querySelector('.printer');
  p.style.transform='';p.style.marginTop='';
  if(window.innerWidth<=1100)return;
  var probe=document.createElement('div'),mh=0;
  probe.style.cssText='position:absolute;left:-9999px;top:0;width:284px;visibility:hidden';
  document.body.appendChild(probe);
  R.forEach(function(r,i){var e=document.createElement('div');e.className='receipt '+r.cls;e.innerHTML=receipt(i);probe.appendChild(e);mh=Math.max(mh,e.offsetHeight+10);probe.removeChild(e)});
  document.body.removeChild(probe);
  var total=p.offsetHeight-stage.offsetHeight+mh+14,
      s=Math.min((col.clientHeight-40)/total,(col.clientWidth-40)/300,1.6);
  s=Math.max(.55,s);
  p.style.transformOrigin='top center';
  p.style.transform='scale('+s.toFixed(3)+')';
  p.style.marginTop=Math.max(0,(col.clientHeight-total*s)/2).toFixed(0)+'px';
}
window.addEventListener('resize',fit);fit();setTimeout(fit,400);
tick();setInterval(tick,5000);
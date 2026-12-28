/* Behaviour shared by every page: language, menu, essay row, topic filter, enquiry form, chart reveal. */
(function(){
var d=document,$=function(i){return d.getElementById(i)},root=d.documentElement,rtl=root.dir==='rtl';
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function shut(){$('lp').hidden=true;$('lb').setAttribute('aria-expanded','false')}
d.addEventListener('click',function(e){
 var t=e.target,pick=t.closest('#lp a,.fl a'),lb=t.closest('#lb'),mb=t.closest('#mb'),rb=t.closest('[data-r]'),ch=t.closest('button[data-t]');
 if(pick)try{localStorage.setItem('lang',pick.lang)}catch(x){}
 if(lb){var o=$('lp').hidden;$('lp').hidden=!o;lb.setAttribute('aria-expanded',o)}else if(!t.closest('#lp'))shut();
 if(mb)mb.setAttribute('aria-expanded',$('mn').classList.toggle('on'));
 if(rb){var u=$('rl');u.scrollBy({left:+rb.dataset.r*(rtl?-1:1)*u.firstElementChild.offsetWidth,behavior:still?'auto':'smooth'})}
 if(ch){
  d.querySelectorAll('button[data-t]').forEach(function(b){b.setAttribute('aria-pressed',b===ch)});
  var k=ch.dataset.t,on=[];
  d.querySelectorAll('.lst>li').forEach(function(l){l.hidden=k!=='-1'&&l.dataset.k!==k;l.className='big4';if(!l.hidden)on.push(l)});
  var q=on.length%4;on.slice(0,q).forEach(function(l){l.classList.add('c'+q)});if(on.length%2&&on[0])on[0].classList.add('od');
 }
});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('lp').hidden){shut();$('lb').focus()}});
function mail(s,L){
 var A=atob('cGFydG5lckBwcml0aXJhamJyYWhtYS5pbg==');
 location.href='mailto:'+A+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(L.join('\n')+'\n');
 var p=$('sent');p.textContent=p.dataset.m+' ';var a=d.createElement('a');a.href='mailto:'+A;a.textContent=A;a.dir='ltr';p.append(a);
}
/* the state brief request on the page for companies works the same way */
var b=$('brq');
if(b)b.addEventListener('submit',function(e){
 e.preventDefault();var L=[];
 ['fn','fo','fs','fd'].forEach(function(i){var x=$(i),v=x.value.trim();if(v)L.push(x.closest('.fld').querySelector('span').textContent+': '+v)});
 mail('Pritiraj & Partners | State brief request | '+[$('fs').value.trim(),$('fo').value.trim()].filter(Boolean).join(' | '),L);
});
/* the enquiry form writes an email in the visitor's own app; nothing is sent or stored from here */
var f=$('enq');
if(f){
 var pre=function(){if(location.hash==='#investor')$('ty1').checked=true;if(location.hash==='#other')$('ty2').checked=true};
 pre();addEventListener('hashchange',pre);
 f.addEventListener('submit',function(e){
  e.preventDefault();
  var org=$('fo').value.trim(),k=[0,1,2].filter(function(i){return $('ty'+i).checked})[0]||0,L=[];
  /* only the questions shown for the chosen enquiry type go into the message */
  ['fn','fo','fr'+k,'fd'].forEach(function(i){var x=$(i),v=x.options?(x.value===''?'':x.options[x.selectedIndex].text):x.value.trim(),l=x.closest('.fld');if(v)L.push((l.querySelector('span[data-g="'+k+'"]')||l.querySelector('span')).textContent+': '+v)});
  var s=['Pritiraj & Partners | Advice enquiry','East & Ember | Investor enquiry','Enquiry | www.pritirajbrahma.in'][k]+(org?' | '+org:'');
  mail(s,L);
 });
}
/* a picture that cannot load leaves its caption, not an empty frame */
d.querySelectorAll('.es .ph img').forEach(function(i){var x=function(){i.closest('.ph').classList.add('no');i.remove()};i.onerror=x;if(i.complete&&!i.naturalWidth)x()});
if('IntersectionObserver' in window&&!still){
 var io=new IntersectionObserver(function(q){q.forEach(function(e){if(e.isIntersecting){e.target.classList.add('go');io.unobserve(e.target)}})},{threshold:.2});
 d.querySelectorAll('.es .px-fig').forEach(function(g){if(g.querySelector('.px-bar,.px-seg')&&g.getBoundingClientRect().top>innerHeight){g.classList.add('wait');io.observe(g)}});
}
var h=d.querySelector('.hero');if(h&&window.Sky)d.fonts.ready.then(function(){Sky.start(h)});
})();

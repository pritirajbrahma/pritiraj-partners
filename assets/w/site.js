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
/* Sends the form to the company inbox when the page names a sender, and falls back to the visitor's own email. */
/* Many computers have no email app set up, so a mailto link alone can do nothing there. A phone opens its
   email app at once; every visitor also gets Gmail, Outlook, the email app and a copy button. */
function mail(s,L,kind,about){
 var p=$('sent'),u=p.dataset.u;if(!u)return ways(s,L);
 var st=p.dataset.s.split('|'),b=p.closest('form').querySelector('button.btn'),stop=window.AbortController&&new AbortController(),tm=stop&&setTimeout(function(){stop.abort()},20000);
 b.disabled=true;p.textContent=st[0];
 var no=function(){ways(s,L,st[2])};
 fetch(u,{method:'POST',body:JSON.stringify({kind:kind,about:about,email:$('fe').value.trim(),website:$('fw').value,text:L.join('\n')}),signal:stop&&stop.signal}).then(function(r){return r.json()}).then(function(r){
  if(!r.ok)return no();p.closest('form').reset();p.textContent=st[1];
 }).catch(no).then(function(){clearTimeout(tm);b.disabled=false});
}
function ways(s,L,m){
 var A=atob('cGFydG5lckBwcml0aXJhamJyYWhtYS5pbg=='),E=encodeURIComponent,T=L.join('\n')+'\n',p=$('sent'),w=p.dataset.w.split('|');
 var q='subject='+E(s)+'&body='+E(T),M='mailto:'+A+'?'+q;
 p.textContent=m||p.dataset.m;
 var c=d.createElement('span');c.className='ways';
 [['Gmail','https://mail.google.com/mail/?view=cm&fs=1&to='+E(A)+'&su='+E(s)+'&body='+E(T)],['Outlook','https://outlook.office.com/mail/deeplink/compose?to='+E(A)+'&'+q],[w[0],M]].forEach(function(x,i){
  var a=d.createElement('a');a.className='btn dark';a.textContent=x[0];a.href=x[1];if(i<2){a.target='_blank';a.rel='noopener noreferrer';a.lang='en'}c.append(a);
 });
 var b=d.createElement('button'),n=d.createElement('span');b.type='button';b.className='btn dark';b.textContent=w[1];n.className='cpd';
 b.onclick=function(){
  var ok=function(){n.textContent=w[2]+' ';var z=d.createElement('a');z.href='mailto:'+A;z.textContent=A;z.dir='ltr';n.append(z)};
  var old=function(){var x=d.createElement('textarea');x.value=T;x.style.cssText='position:fixed;opacity:0';d.body.append(x);x.select();try{if(d.execCommand('copy'))ok()}finally{x.remove();b.focus()}};
  if(navigator.clipboard)navigator.clipboard.writeText(T).then(ok,old);else old();
 };
 c.append(b);p.append(c,n);
 if(!m&&matchMedia('(pointer:coarse) and (hover:none)').matches)location.href=M;else c.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'});
}
/* the state brief request on the page for companies works the same way */
var b=$('brq');
if(b)b.addEventListener('submit',function(e){
 e.preventDefault();var L=[];
 ['fn','fe','fo','fs','fd'].forEach(function(i){var x=$(i);if(!x)return;var v=x.value.trim();if(v)L.push(x.closest('.fld').querySelector('span').firstChild.textContent.trim()+': '+v)});
 mail('Pritiraj & Partners | State brief request | '+[$('fs').value.trim(),$('fo').value.trim()].filter(Boolean).join(' | '),L,'brief',[$('fs').value.trim(),$('fo').value.trim()].filter(Boolean).join(' | '));
});
/* the enquiry form goes to the company inbox, or to the visitor's own email when that cannot be reached */
var f=$('enq');
if(f){
 var pre=function(){if(location.hash==='#investor')$('ty1').checked=true;if(location.hash==='#other')$('ty2').checked=true};
 pre();addEventListener('hashchange',pre);
 f.addEventListener('submit',function(e){
  e.preventDefault();
  var org=$('fo').value.trim(),k=[0,1,2].filter(function(i){return $('ty'+i).checked})[0]||0,L=[];
  /* only the questions shown for the chosen enquiry type go into the message */
  ['fn','fe','fo','fr'+k,'fd'].forEach(function(i){var x=$(i);if(!x)return;var v=x.options?(x.value===''?'':x.options[x.selectedIndex].text):x.value.trim(),l=x.closest('.fld');if(v)L.push((l.querySelector('span[data-g="'+k+'"]')||l.querySelector('span')).firstChild.textContent.trim()+': '+v)});
  var s=['Pritiraj & Partners | Advice enquiry','East & Ember | Investor enquiry','Enquiry | www.pritirajbrahma.in'][k]+(org?' | '+org:'');
  mail(s,L,['advice','investor','other'][k],org);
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

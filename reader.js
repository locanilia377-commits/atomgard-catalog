'use strict';
const data=window.BOOK, $=s=>document.querySelector(s);
const vp=$('#viewport'),area=$('#area'),book=$('#book'),right=$('#page'),left=$('#leftpage'),leftside=$('#leftside'),rt=$('#targets'),lt=$('#lefttargets'),canvas=$('#turn'),cx=canvas.getContext('2d'),shadow=$('#shadow'),panel=$('#panel'),results=$('#results'),lookup=$('#search');
$('#binding').innerHTML=Array.from({length:20},()=>'<i class="coil"></i>').join('');
const cache=new Map(), clip=(x,a,b)=>Math.max(a,Math.min(b,x)), motion=matchMedia('(prefers-reduced-motion: reduce)'), path=n=>window.INLINE?.[n-1]||('p/'+String(n).padStart(3,'0')+'.webp');
const spread=n=>n<=1?1:n-n%2;
const pair=k=>k===1?[null,1]:[k,k+1<=data.n?k+1:null];
const next=k=>k===1?2:k+2,prev=k=>k===2?1:k-2;
let n=clip(Number(location.hash.match(/^#p=(\d+)$/)?.[1]||1),1,data.n), k=spread(n), zoom=1, fitted=1, busy=false, hold=null, frame=null;
function pic(i){if(!i)return null;if(cache.has(i))return cache.get(i);const im=new Image();im.decoding='async';im.src=path(i);cache.set(i,im);if(cache.size>18)for(const h of cache.keys()){if(Math.abs(h-n)>6)cache.delete(h);if(cache.size<=14)break;}return im}
function ready(i){if(!i)return Promise.resolve(null);const im=pic(i);return new Promise(resolve=>{if(im.complete)return resolve(im.naturalWidth?im:null);im.addEventListener('load',()=>resolve(im),{once:true});im.addEventListener('error',()=>resolve(null),{once:true})})}
function fit(){let mobile=innerWidth<=740,pad=mobile?26:48;heightFit();function heightFit(){fitted=Math.floor(Math.max(175,Math.min(innerWidth-pad,1370,Math.max(134,innerHeight-(mobile?160:185))*2*data.ratio)))}
 area.style.setProperty('--bookW',Math.floor(fitted*zoom)+'px');area.style.setProperty('--viewportW',Math.floor(fitted*zoom+pad)+'px');vp.classList.toggle('zoom',zoom>1);$('#actual').textContent=Math.round(zoom*100)+'%';$('#minus').disabled=zoom<=1;$('#plus').disabled=zoom>=2.6;}
function setZoom(z){zoom=clip(z,1,2.6);fit();if(zoom===1){vp.scrollTop=0;vp.scrollLeft=0;}}
function title(i){if(i===1)return 'Обложка';let t=null;for(const a of data.toc)if(a[2]<=i&&(!t||a[2]>=t[2]))t=a;return t?.[1]||'Каталог';}
function node(tag,txt){const e=document.createElement(tag);e.textContent=txt;return e}
function paintLeaves(l,r){leftside.hidden=!l;book.classList.toggle('closed',!l);if(l){left.src=path(l);left.alt='ATOMGARD. Страница '+l+' из '+data.n;}else{left.removeAttribute('src');left.alt='';}
 if(r){right.src=path(r);right.alt='ATOMGARD. Страница '+r+' из '+data.n;right.hidden=false;}else{right.hidden=true;right.removeAttribute('src');right.alt='';}}
function links(leaf,i){leaf.replaceChildren();if(!i)return;for(const [rect,d] of data.pages[i-1][1]){const [x,y,w,h]=rect;if(w<0||h<0)continue;
 const a=document.createElement('a');a.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+w*100+'%;height:'+h*100+'%';
 if(typeof d==='number'){a.href='#p='+d;a.title='Открыть страницу '+d;a.onclick=e=>{e.preventDefault();jump(d)}}else{a.href=d;a.target='_blank';a.rel='noopener noreferrer';a.title='Открыть ссылку из каталога';} a.setAttribute('aria-label',a.title);leaf.append(a);}}
function present(page,hash=true){n=page;k=spread(n);const [l,r]=pair(k);paintLeaves(l,r);links(lt,l);links(rt,r);
 $('#num').value=n;$('#total').textContent='/ '+data.n;$('#chapter').textContent=title(n);$('#spreadcount').textContent=(l&&r?l+'–'+r:(l||r))+' / '+data.n;$('#progress').style.width=(r||l)/data.n*100+'%';
 $('#prev').disabled=k<=1;$('#next').disabled=next(k)>data.n;$('#live').textContent=l&&r?'Разворот '+l+'–'+r+' из '+data.n:'Страница '+(l||r)+' из '+data.n;
 if(hash){try{history.replaceState(null,'','#p='+n)}catch{}}
 for(let i=Math.max(k-3,1);i<=Math.min(k+6,data.n);i++)pic(i);
}
function end(){frame=null;book.classList.remove('animating','grabbing');shadow.style.opacity='0'}
function start(low,high,front,back,at=.7){
 const full=book.clientWidth,W=full/2,H=book.clientHeight,D=Math.min(devicePixelRatio||1,1.7),ov=full*.13,oy=H*.25;
 canvas.width=Math.ceil(full*1.26*D);canvas.height=Math.ceil(H*1.5*D);frame={front,back,W,H,D,x0:ov+W,y0:oy,at};
 paintLeaves(pair(low)[0],pair(high)[1]);book.classList.remove('closed');book.classList.add('animating');
}
function draw(p){
 if(!frame)return;
 const {front,back,W,H,D,x0,y0,at}=frame,N=58,sl=W/N;let theta=Math.PI*clip(p,0,1),flex=Math.sin(theta)*.72,X=0,Z=0;
 cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,canvas.width/D,canvas.height/D);
 const s=[];
 for(let i=0;i<=N;i++){let u=i/N,q=theta+flex*(1.23*u**1.95-.24);if(i){X+=Math.cos(q)*sl;Z+=Math.sin(q)*sl;}
  let sc=1/(1-Z*.115/W), lean=(at-.5)*H*Math.sin(theta)*u*.10;s.push([x0+X*sc,y0+H*(1-sc)/2+lean,H*sc,q]);
 }
 shadow.style.opacity=String(Math.sin(theta)*.75);shadow.style.background='linear-gradient(90deg,transparent 27%,#02030b80 48%,#0009 50%,#0a0a0d42 63%,transparent 84%)';
 for(let i=0;i<N;i++){const [x,y,h,q]=s[i],nx=s[i+1][0],ny=s[i+1][1],w=nx-x,f=w>=0,im=f?front:back;
  if(Math.abs(w)<.045)continue;
  cx.save();cx.transform(w/sl,(ny-y)/sl,0,h/H,x,y);
  if(!f){cx.translate(sl,0);cx.scale(-1,1)}
  if(im?.naturalWidth)cx.drawImage(im,(f?i:N-1-i)*im.naturalWidth/N,0,im.naturalWidth/N,im.naturalHeight,-.32,0,sl+.64,H);
  else{cx.fillStyle='#e5e2dc';cx.fillRect(-.32,0,sl+.64,H)}
  cx.fillStyle='rgba(12,13,20,'+(Math.abs(Math.sin(q))*.26)+')';cx.fillRect(-.32,0,sl+.64,H);
  const glow=Math.sin(theta)*.12*Math.max(0,Math.cos((i/N-.76)*Math.PI*3));cx.fillStyle='rgba(255,251,242,'+glow+')';cx.fillRect(-.3,0,sl+.6,H);
  if(i===N-1){cx.fillStyle='#eee9e2';cx.fillRect(f?sl-.8:0,0,.8,H);}cx.restore();
 }
}
function tween(from,to,ms,done){const t0=performance.now();function task(t){const a=clip((t-t0)/ms,0,1),u=a<.5?2*a*a:1-2*(1-a)*(1-a);draw(from+(to-from)*u);if(a<1)requestAnimationFrame(task);else done()}requestAnimationFrame(task)}
function assets(lo,hi){const [a,b]=pair(lo),[c,d]=pair(hi);return [a,b,c,d];}
async function navigate(dest){
 if(busy||dest===n||dest<1||dest>data.n)return;const N=spread(dest);
 if(N===k){present(dest);return;}
 busy=true;const lo=Math.min(k,N),hi=Math.max(k,N),d=N>k;
 if((next(lo)!==hi)||motion.matches||zoom>1){const [a,b]=pair(N);await Promise.all([ready(a),ready(b)]);present(dest);busy=false;return}
 const a=await Promise.all(assets(lo,hi).map(ready));
 if(!a[1]||!a[2]){present(dest);busy=false;return}
 start(lo,hi,a[1],a[2]);draw(d?0:1);tween(d?0:1,d?1:0,620,()=>{end();present(dest);busy=false});
}
function jump(dest){const x=clip(Number(dest)||n,1,data.n);if(panel.open)panel.close();if(x===n){$('#num').value=n;return}navigate(x)}
book.addEventListener('pointerdown',e=>{if(busy||zoom>1||e.button!==0||e.target.closest('a'))return;const b=book.getBoundingClientRect();hold={pid:e.pointerId,x:e.clientX,y:e.clientY,at:clip((e.clientY-b.top)/b.height,.12,.88),date:performance.now(),p:0};});
book.addEventListener('pointermove',e=>{
 const h=hold;if(!h||h.pid!==e.pointerId||busy)return;const dx=e.clientX-h.x,dy=e.clientY-h.y;if(Math.abs(dx)<9&&!h.d)return;if(Math.abs(dy)>Math.abs(dx)*1.15&&!h.d)return;
 if(!h.d){h.d=dx<0?1:-1;h.dest=h.d>0?next(k):prev(k);if(h.dest<1||h.dest>data.n){hold=null;return}
  book.setPointerCapture(e.pointerId);book.classList.add('grabbing');const lo=Math.min(k,h.dest),hi=Math.max(k,h.dest), ims=assets(lo,hi).map(pic);
  if(!motion.matches&&ims.every(i=>!i||(i.complete&&i.naturalWidth)))start(lo,hi,ims[1],ims[2],h.at);}
 h.p=clip(Math.abs(dx)/(fitted*.46),0,.94);if(frame)draw(h.d>0?h.p:1-h.p);
});
function release(e,cancel=false){const h=hold;if(!h||h.pid!==e.pointerId)return;hold=null;if(!h.d)return;
 const dx=e.clientX-h.x,dy=e.clientY-h.y,go=!cancel&&Math.abs(dx)>Math.abs(dy)*.75&&(Math.abs(dx)>fitted*.13||(Math.abs(dx)>28&&performance.now()-h.date<320));
 if(book.hasPointerCapture(e.pointerId))book.releasePointerCapture(e.pointerId);
 if(!frame){end();if(go)navigate(h.dest);return;}busy=true;
 const a=h.d>0?h.p:1-h.p,b=go?(h.d>0?1:0):(h.d>0?0:1);
 tween(a,b,Math.round(210+230*Math.abs(a-b)),()=>{end();present(go?h.dest:n);busy=false});}
book.addEventListener('pointerup',release);book.addEventListener('pointercancel',e=>release(e,true));book.addEventListener('dragstart',e=>e.preventDefault());
$('#prev').onclick=()=>navigate(prev(k));$('#next').onclick=()=>navigate(next(k));$('#plus').onclick=()=>setZoom(zoom>=2?2.6:zoom+.4);$('#minus').onclick=()=>setZoom(zoom>2?2:zoom-.4);$('#actual').onclick=()=>setZoom(1);
$('#goto').onsubmit=e=>{e.preventDefault();jump(parseInt($('#num').value,10));$('#num').blur()};$('#num').onfocus=e=>e.target.select();$('#num').onblur=()=>{$('#num').value=n};
const norm=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е');
function fill(q=''){
 results.replaceChildren();let rows=[];const s=norm(q.trim());
 if(s){const words=s.split(/\s+/);if(/^\d+$/.test(s)&&+s>=1&&+s<=data.n)rows.push(['Перейти к странице '+s,+s,'']);data.pages.forEach(([txt],i)=>{const m=norm(txt);if(words.every(w=>m.includes(w))){let a=m.indexOf(words[0]);rows.push([title(i+1),i+1,(a>35?'…':'')+txt.slice(Math.max(0,a-35),a+105)+'…']);}});}
 else{rows.push(['Обложка',1,'']);data.toc.filter(v=>v[2]>1).forEach(v=>rows.push([v[1],v[2],'']));}
 for(const [label,num,detail] of rows){const b=document.createElement('button');b.type='button';b.className='jump';b.append(node('b',num));let t=node('span',label);if(detail)t.append(node('small',detail));b.append(t);b.onclick=()=>jump(num);results.append(b)}
 if(!rows.length)results.append(node('p','Ничего не найдено. Попробуйте название серии или номер страницы.'));
}
$('#contents').onclick=()=>{lookup.value='';fill();panel.showModal();lookup.focus()};$('#close').onclick=()=>panel.close();lookup.oninput=()=>fill(lookup.value);lookup.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click()};
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
document.addEventListener('keydown',e=>{if(panel.open||e.target.closest('input,textarea,[contenteditable]')||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();navigate(prev(k));}if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();navigate(next(k));}
 if(e.key==='Home'){e.preventDefault();jump(1)}if(e.key==='End'){e.preventDefault();jump(data.n)}});
window.addEventListener('resize',fit,{passive:true});fit();present(n,false);

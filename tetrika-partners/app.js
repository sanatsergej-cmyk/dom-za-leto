'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function animate(el,opts){if(!motion.matches && window.gsap) gsap.from(el,{duration:.65,ease:'power3.out',...opts})}
const params=new URLSearchParams(location.search), offline=location.protocol==='file:';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const staticPreview=offline||location.hostname.endsWith('.github.io');
const host=staticPreview?read('tp-site'):location.hostname;
const site=Object.hasOwn(sites,host)?sites[host]:sites['network.localhost'];
const key='tp-1-'+site.id, saved=read(key)||{};
const modelBy=code=>catalog.houses.find(x=>x.code===code);
const roleList=['Частный покупатель','Риелтор','Инвестор','Девелопер','Владелец земли','Туристический бизнес'];
const lands=['Есть участок','Ищу участок','Пока не определился'], payments=['Свои средства','Ипотека','Пока не определился'];
const valid=(list,v)=>list.includes(v)?v:list[0];
const chosen=$('.choose')?.dataset.house;
const house=modelBy(chosen)||modelBy(params.get('model'))||modelBy(saved.model);
const variant=params.get('offer')==='90'?'90':'30';
const firstPack=variant==='90'?6:2;
if($('.hero'))write(key+'-offer',firstPack);
const pack=Number(params.get('pack')||saved.pack||read(key+'-offer')||firstPack);
let state={model:house?.code||'89',pack:catalog.packages[pack-1]?.id||4,role:valid(roleList,saved.role),land:valid(lands,saved.land||lands[2]),payment:valid(payments,saved.payment||payments[2])};
function save(){write(key,state);$('.save').classList.add('chosen')}
if(house||params.has('pack'))save();
all('[data-region]').forEach(el=>el.textContent=site.region);
function modal(id){
 const el=$('#'+id); if(el.open)return;
 $('dialog[open]')?.close();el.showModal();el.scrollTop=0;animate(el,{y:18,opacity:.4,duration:.34});
}
all('dialog').forEach(el=>el.addEventListener('click',e=>{
 if(e.target.closest('[data-close]')||el.id==='menu'&&e.target.closest('a'))el.close();
 if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}
}));
all('[data-modal]').forEach(el=>el.onclick=()=>modal(el.dataset.modal));
all('[data-site]').forEach(b=>b.onclick=()=>{
 if(staticPreview){write('tp-site',b.dataset.site);location.reload()}
 else{const url=new URL(location.href);url.hostname=b.dataset.site;url.search='';location.assign(url)}
});
all('[data-role]').forEach(b=>b.onclick=()=>{state.role=b.dataset.role;save()});
function active(buttons,b){buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)))}
const durations=all('[data-schedule]');
function schedule(days){
 if(!durations.length)return;
 active(durations,durations.find(el=>el.dataset.schedule===days));
 $('#shell').hidden=days!=='30';$('#engineered').hidden=days!=='90';
}
schedule(variant);
durations.forEach(b=>b.onclick=()=>{
 schedule(b.dataset.schedule);
 animate($('.schedule:not([hidden])'),{opacity:.4,y:8,duration:.36});
});
const phases=all('[data-phase]');
phases.forEach((b,i)=>b.onclick=()=>{
 active(phases,b);
 ['.photoviz img','.notes>div'].forEach(selector=>{
   const els=all(selector);
   els.forEach((el,j)=>el.hidden=i!==j);
   animate(els[i],{opacity:.6,duration:.45,clearProps:'opacity'});
 });
});
if($('.hero')){
 if(variant==='90'){
   $('#term').textContent='90 дней';
   $('#promise').textContent='От согласования проекта до предчистовой отделки с инженерией. Проверим, подойдёт ли вашему участку график на три месяца.';
 }
 animate('.term path',{strokeDasharray:1,strokeDashoffset:1,delay:.42,duration:.83,clearProps:'strokeDasharray,strokeDashoffset'});
 animate('.scene img',{scale:1.055,duration:2.1});
 animate('.pitch>*',{y:25,opacity:0,stagger:.09,duration:1});
 let change=0;
 all('[data-scene]').forEach(b=>b.onclick=async()=>{
   const token=++change, image=new Image();
   image.src=b.querySelector('img').src;image.alt='Архитектурная концепция · '+b.ariaLabel;
   await image.decode();if(token!==change)return;
   active(all('[data-scene]'),b);
   const old=all('.scene img');$('.scene').append(image);
   if(motion.matches||!window.gsap)old.forEach(x=>x.remove());
   else animate(image,{opacity:0,scale:1.045,duration:1.1,onComplete:()=>old.forEach(x=>x.remove())});
 });
 $('.watch').onclick=()=>{if(!motion.matches)$('video').play().catch(()=>{})};
}
function setView(block,view,h){
 const img=block.querySelector('img');block.classList.toggle('plan',view==='plan');
 const source=view==='site'?'house49':view==='house'&&h.model===49?'front':view+h.model;

 img.src='assets/'+source+'.webp';img.alt=(view==='plan'?'Планировка · ':'')+'Дом '+h.model;
 animate(img,{opacity:.3,y:6,duration:.42,clearProps:'transform,opacity'});
}
all('[data-view]').forEach(b=>b.onclick=()=>{
 active(all('[data-view]'),b);all('.card .visual').forEach((v,i)=>setView(v,b.dataset.view,catalog.houses[i]))
});
all('[data-show]').forEach(b=>b.onclick=()=>{
 active(all('[data-show]'),b);setView($('.detail .visual'),b.dataset.show,modelBy(chosen))
});
if($('[data-enlarge]'))$('[data-enlarge]').onclick=()=>{const large=new Image();large.alt='Планировка Дома '+modelBy(chosen).model;large.src='assets/plan'+modelBy(chosen).model+'.webp';$('#large').replaceChildren(large);modal('zoom')};
const dots=all('[data-layer]'),layers=all('.panel details');
layers.forEach((d,i)=>{
 dots[i].onclick=()=>{d.open=true};
 d.ontoggle=()=>{active(dots,dots[layers.findIndex(x=>x.open)]);if(d.open)animate(d.querySelector('p'),{opacity:.3,y:5,duration:.4})}
});
const video=$('video'),chapters=all('[data-time]');
if(video){
 chapters.forEach(b=>b.onclick=()=>{
   const seek=()=>{video.currentTime=+b.dataset.time;video.play().catch(()=>{})};
   if(video.readyState)seek();else{video.preload='auto';video.addEventListener('loadedmetadata',seek,{once:true});video.load();video.play().catch(()=>{})}
 });
 video.ontimeupdate=()=>{
   const current=chapters.filter(b=>+b.dataset.time<=video.currentTime).pop();
   chapters.forEach(b=>b.classList.toggle('current',b===current))
 };
}
const money=n=>n===null?'По запросу':n.toLocaleString('ru-RU')+' ₽';
function info(){
 const h=modelBy(state.model), p=catalog.packages[state.pack-1], n=h.prices[p.id-1];
 const note=n===null?'Индивидуальная смета. Цена в каталоге не указана.':'Ориентир по смете Симферополя. Местная цена, доставка, условия оплаты и работы на участке уточняются. Не оферта.';
 return {h,p,n,note};
}
function renderEstimate(scroll=false){
 const {h,p,n,note}=info();
 $('#model').value=h.code;
 active(all('.pick'),$('.pick[data-pack="'+p.id+'"]'));
 const rows=catalog.rows.filter(row=>row[1]<=p.id).map(([item,start])=>'<li>'+item+(start===6&&item!=='Внутренняя штукатурка'?' — по согласованной смете':'')+'</li>').join('');
 const estimate=$('#estimate');
 estimate.innerHTML='<h3>Дом '+h.model+' · '+p.title+'</h3><p>'+p.desc+' '+p.note+'</p><details><summary>Состав работ и материалов</summary><ul>'+rows+'</ul></details><strong class="price">'+money(n)+'</strong><small>'+note+'</small><button class="cta">Подготовить расчёт <span>→</span></button>';
 if(p.id===2||p.id===6){
   const detail=document.createElement('a');
   detail.href='technology.html?offer='+(p.id===6?'90':'30')+'#timing';
   detail.className='line stage-link';
   detail.textContent=p.id===6?'Посмотреть пример графика':'Что входит в срок сборки';
   estimate.insertBefore(detail,estimate.querySelector('button'));
 }
 const budgetLink=document.createElement('a');
 budgetLink.className='line computed-link';budgetLink.href='equipment.html#budget';
 budgetLink.textContent='Смета с дополнительными расходами ↗';estimate.append(budgetLink);
 window.dispatchEvent(new Event('pricingchange'));
 estimate.querySelector('button').onclick=()=>step(1);
 if(scroll&&innerWidth<=860)estimate.scrollIntoView({block:'nearest'});
 animate(estimate.querySelector('h3'),{y:6,opacity:.4,duration:.35})
}
if($('#model')){
 $('#brief').addEventListener('close',()=>{
   if(chosen && state.model!==chosen) location.href='house-'+modelBy(state.model).model+'.html?pack='+state.pack+'#packages';
   else renderEstimate();
 });
 renderEstimate();
 $('#model').onchange=e=>{
   state.model=e.target.value;save();
   if(chosen){location.href='house-'+modelBy(state.model).model+'.html?pack='+state.pack+'#packages'}
   else renderEstimate()
 };
 all('.pick').forEach(b=>b.onclick=()=>{state.pack=+b.dataset.pack;save();renderEstimate(true)});
}
function select(label,name,items){
 return '<label>'+label+'<select name="'+name+'">'+items.map(i=>{
 const [val,title]=Array.isArray(i)?i:[i,i];
 return '<option value="'+val+'" '+(state[name]==val?'selected':'')+'>'+title+'</option>'
 }).join('')+'</select></label>'
}
function summary(){
 const {h,p,n,note}=info();
 return '<div class="spec">'+[['Регион',site.region],['Проект','Дом '+h.model+' · '+h.area+' м²'],['Комплектация',p.title],['Участок',state.land],['Оплата',state.payment],['Для кого',state.role]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><strong class="price">'+money(n)+'</strong><small>'+note+'</small>'
}
const steps=$('#steps');
function step(index){
 const {h,p}=info();
 let content='',title='',action='';
 if(index===0){
   title='Проект и комплектация';
   content=select('Проект','model',catalog.houses.map(x=>[x.code,'Дом '+x.model+' · '+x.area+' м²']))+select('Комплектация','pack',catalog.packages.map(x=>[x.id,x.title]))+'<a class="line" id="compare" href="equipment.html#packages">Сравнить состав работ</a>';
   action='К параметрам участка';
 }else if(index===1){
   title='Участок и оплата';content='<p>Дом '+h.model+' · '+p.title+'</p>'+select('Участок','land',lands)+select('Способ оплаты','payment',payments)+select('Кто выбирает дом','role',roleList);
   action='Посмотреть расчёт';
 }else if(index===2){
   const b=read(key+':budget-'+state.model+'-'+state.pack);
   const budget=b?.fields?'<p class="notice">Бюджет с дополнениями и резервом · '+(Number.isFinite(b.total)?money(b.total):'Заполните смету')+'</p>':'';
   title='Предварительный расчёт';content=summary()+budget+'<p class="notice">Это черновик. Проверьте параметры перед переходом в демо-бот. Заявка никуда не отправится.</p>';
   action='Перейти в демо-бот';
 }else{
   title='Демо-бот Тетрики';
   content='<p>Дом '+h.model+' · '+p.title+' · '+site.region+'</p><div class="notice">Локальный просмотр диалога. Telegram и CRM не подключены.</div><div id="chat"></div>';
   action='Начать диалог';
 }
 steps.innerHTML='<h2 tabindex="-1">'+title+'</h2>'+content+'<button id="next" class="cta">'+action+'</button>'+(index?'<button class="back">Назад</button>':'');
 if(index===0)steps.insertAdjacentHTML('beforeend','<a href="configurator.html" class="line">Полный конфигуратор ↗</a>');
 if(index===2)steps.insertAdjacentHTML('beforeend','<br><a href="offer.html" class="line">Открыть предложение ↗</a>');
 modal('brief');$('#brief').scrollTop=0;steps.querySelector('h2').focus({preventScroll:true});
 steps.querySelectorAll('select').forEach(el=>el.onchange=()=>{state[el.name]=el.name==='pack'?Number(el.value):el.value;save();if($('#model')&&(!chosen||chosen===state.model))renderEstimate()});
 if($('.back'))$('.back').onclick=()=>step(index-1);
 $('#next').onclick=async()=>{
   save();
   if(index<3){step(index+1);return}
   const btn=$('#next');btn.disabled=true;
   try{
     if(!staticPreview&&location.port==='8768'){
       const response=await fetch('/demo/draft',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...state,version:catalog.version})});
       if(!response.ok)throw Error();
       const draft=await response.json();
       if(draft.partner!==site.id)throw Error()
     }
     const article=state.land===lands[0]?'site':'kit';
     $('#chat').innerHTML='<p>Ваш выбор сохранён. Для уточнения расчёта пригодятся сведения об участке и маршруте доставки.</p><a class="row" href="'+article+'.html">'+(article==='site'?'Подготовка к доставке':'Сравнение комплектаций')+' ↗</a><a class="row" href="technology.html#panel">Разрез панели ↗</a><a class="row" href="house-'+h.model+'.html">План дома '+h.model+' ↗</a>';
     btn.textContent='Вернуться на сайт';btn.onclick=()=>$('#brief').close();btn.disabled=false;
   }catch{$('#chat').textContent='Не удалось записать черновик на стенде. Выбор сохранён в браузере.';btn.textContent='Повторить';btn.disabled=false}
 };
}
all('[data-brief]').forEach(b=>b.onclick=()=>step(0));

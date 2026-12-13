'use strict';
(()=>{
const el=id=>document.getElementById(id);
const clean=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legacy=()=>{
 const fragment=location.hash.slice(1);
 if(!Object.hasOwn(previousLinks,fragment))return;
 const target=previousLinks[fragment];
 if(target.includes('.html')){const dest=new URL(target,location.href);dest.search=location.search;location.replace(dest.href)}
 else{
  const node=el(target);if(node){
    if(target==='timing'&&['calendar','schedule'].includes(fragment))schedule('90');
    requestAnimationFrame(()=>node.scrollIntoView());
  }
 }
};
window.addEventListener('hashchange',legacy);
window.addEventListener('load',legacy);
const marked='ДЛЯ ВНУТРЕННЕЙ РАБОТЫ · НЕ ДЛЯ ОТПРАВКИ';
const idFor=part=>key+':'+part;
const idPair=()=>state.model+'-'+state.pack;
const get=part=>read(idFor(part))||{};
const put=(part,val)=>write(idFor(part),val);
const selected=()=>info().h;
const moneyText=n=>Number.isFinite(n)?money(Math.round(n)):'—';
const rows=arr=>'<div class="spec">'+arr.map(([title,value])=>'<div>'+clean(title)+'<b>'+clean(value)+'</b></div>').join('')+'</div>';
const result=(label,sum,items=[],extra='')=>'<small>'+clean(label)+'</small><strong class="result-value">'+moneyText(sum)+'</strong>'+rows(items)+extra;
const bar=(list)=>'<div class="calcbar">'+list.map(n=>'<span style="width:'+Math.min(100,Math.max(0,n*100))+'%"></span>').join('')+'</div>';
const cover=h=>h.model===49?'front':'house'+h.model;
const image=(src,title,cls='')=>'<img class="'+cls+'" src="assets/'+src+'.webp" alt="'+clean(title)+'">';
const val=id=>el(id).value;
function number(id){let n=el(id);return n.value!==''&&n.validity.valid&&Number.isFinite(n.valueAsNumber)?n.valueAsNumber:null}
const ready=(...values)=>values.every(Number.isFinite);
const set=(id,value)=>{el(id).innerHTML=value};
const text=(id,value)=>{el(id).textContent=value};
const on=(id,fn)=>{if(el(id))el(id).addEventListener('click',fn)};
const inputs=(selector,fn)=>all(selector).forEach(n=>n.addEventListener('input',fn));
const packName=p=>catalog.packages[p-1].title;
function download(name,data,json=false){
 const src=json?JSON.stringify({notice:marked,...data},null,2):marked+'\nТетрика · '+site.region+' · Дом '+selected().model+' · '+packName(state.pack)+'\n\n'+data;
 const a=document.createElement('a');a.download=name+(json?'.json':'.txt');a.href=URL.createObjectURL(new Blob([src],{type:json?'application/json':'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function record(ids){return Object.fromEntries(ids.map(id=>[id,el(id).type==='checkbox'?el(id).checked:val(id)]))}
function restore(ids,source){
 for(const id of ids){
  const n=el(id),x=source[id];
  if(n.type==='checkbox')n.checked=!!x;else if(n.nodeName==='SELECT')n.value=Array.from(n.options).some(o=>o.value===x)?x:n.options[0].value;
  else n.value=x??n.defaultValue;
 }
}
function bind(section,slot,fn){
 const nodes=all('#'+section+' input[id],#'+section+' textarea[id],#'+section+' select[id]').filter(n=>!n.id.startsWith('project-'));
 const ids=nodes.map(n=>n.id);restore(ids,get(slot));
 function update(){put(slot,record(ids));fn(record(ids))}
 nodes.forEach(n=>n.oninput=update);update()
}
function table(head,body){
 return '<div class="tablebox" tabindex="0"><table><thead><tr>'+head.map(x=>'<th>'+clean(x)+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr><th scope="row">'+clean(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+clean(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
all('[data-full]').forEach(b=>b.onclick=()=>{el('big-picture').replaceChildren(b.querySelector('img').cloneNode(true));text('big-title',b.innerText);modal('lightbox')});
if(el('project-model')){
 el('project-model').value=state.model;el('project-pack').value=state.pack;
 const pick=()=>{state.model=val('project-model');state.pack=+val('project-pack');save();const dest=new URL(location.href);dest.searchParams.delete('model');dest.searchParams.delete('pack');if(dest.href!==location.href)history.replaceState(null,'',dest.href);location.reload()};
 el('project-model').onchange=pick;el('project-pack').onchange=pick;
}
if(el('comparison')){
 const compare=()=>{
  const a=[modelBy(val('left')),modelBy(val('right'))],p=Number(val('cpack'));
  const list=(key,unit='')=>a.map(h=>h[key]+unit);
  set('comparison','<div class="comparison">'+a.map(h=>'<a href="house-'+h.model+'.html?pack='+p+'">'+image(cover(h),'Дом '+h.model)+'<h3>Дом '+h.model+' ↗</h3></a>').join('')+'</div>'+table(['Параметр',...a.map(h=>'Дом '+h.model)],[['Площадь помещений',...list('area',' м²')],['Кухня-гостиная',...list('kitchen',' м²')],['Спальни',...list('beds')],['Санузлы',...list('baths')],['Ориентир',...a.map(h=>money(h.prices[p-1]))]])+(a[0]===a[1]?'<p>Выбрана одна модель. Смените второй проект для сравнения.</p>':''))
 };
 inputs('#compare select',compare);compare()
}
if(el('quiz')){
 el('plot-status').value=state.land;
 const suggest=()=>{
  const choices=catalog.houses.filter(x=>x.beds>=+val('beds'));
  const h=val('priority')==='Компактность'?choices[0]:choices.at(-1);
  set('suggestion','<div class="duo">'+image(cover(h),'Дом '+h.model)+'<div><h3>Дом '+h.model+'</h3><p>'+h.area+' м² помещений · Спален — '+h.beds+'<br>Кухня-гостиная — '+h.kitchen+' м².</p><a class="cta" href="house-'+h.model+'.html">Открыть проект ↗</a><br><a class="line" href="land.html?model='+h.code+'">Перейти к участку ↗</a></div></div>')
 };
 inputs('#quiz select',()=>{state.land=val('plot-status');save();suggest()});suggest()
}
if(el('matrix')){
 const draw=()=>{
  const a=+val('pack-a'),b=+val('pack-b'),h=selected();
  const content=catalog.rows.filter(([,start])=>!el('only-diff').checked||(a>=start)!==(b>=start)).map(([title,start])=>[title,...[a,b].map(pack=>pack<start?'—':start===6&&!title.includes('штукатурка')?'По смете':'Входит')]);
  content.push(['Дом '+h.model+' · Симферополь',money(h.prices[a-1]),money(h.prices[b-1])]);
  set('matrix',table(['Работы',packName(a),packName(b)],content));
 };
 inputs('#package-compare input,#package-compare select',draw);window.addEventListener('pricingchange',draw);draw()
}
function budgetData(){return get('budget-'+idPair())}
if(el('budget')){
 const ids=['base-cost','reserve',...catalog.extras.flatMap(x=>['add-'+x.id,'cost-'+x.id])];
 function loadBudget(){
  const {h,p,n}=info();const saved=budgetData();
  text('budget-house','Дом '+h.model+' · '+p.title);
  text('budget-note',n===null?'Введите стоимость из вашей сметы.':'Для примера взята смета Симферополя. Замените сумму на согласованную для вашего региона.');
  restore(ids,saved.fields||{'base-cost':n??'',reserve:'0'});calculate()
 }
 function calculate(){
  const base=number('base-cost'),rate=number('reserve');
  let extra=0,missing=false;const chosen=[];
  for(const x of catalog.extras){
   const enabled=el('add-'+x.id).checked;
   el('cost-'+x.id).disabled=!enabled;
   if(!enabled)continue;
   const amount=number('cost-'+x.id);if(amount===null)missing=true;else extra+=amount;
   chosen.push([x.title,amount]);
  }
  const complete=ready(base,rate)&&!missing,sub=(base??0)+extra,buffer=complete?Math.round(sub*rate/100):null;
  const total=complete?sub+buffer:null;
  const ds={fields:record(ids),total,base,extra,buffer,chosen,rate};
  put('budget-'+idPair(),ds);
  set('budget-result',result('Плановый бюджет',total,[['Комплектация',moneyText(base)],['Дополнения',moneyText(extra)],['Резерв',moneyText(buffer)]],complete?bar([base/total,extra/total,buffer/total])+'<small>Сумма с резервом по введённым данным. Стоимость в вашем регионе уточняется.</small>':'<p>Проверьте базовую сумму, резерв и каждую выбранную статью. Известные расходы без резерва — '+moneyText(sub)+'.</p>'));
 }
 on('reset-budget',()=>{put('budget-'+idPair(),{});loadBudget()});
 on('budget-download',()=>{const d=budgetData();download('Смета','Основа · '+moneyText(d.base)+'\n'+d.chosen.map(([name,v])=>name+' · '+moneyText(v)).join('\n')+'\nРезерв · '+moneyText(d.buffer)+'\nПлановый бюджет · '+moneyText(d.total)+'\n'+info().note)});
 inputs('#budget input',calculate);window.addEventListener('pricingchange',loadBudget);loadBudget()
}
const factor=(r,y)=>r===0?1/(y*12):(r/1200)/-Math.expm1(-y*12*Math.log1p(r/1200));
if(el('calculator')){
 const slot='finance-'+idPair(),old=get(slot),budget=budgetData();
 const ids=['cost','deposit','rate','years','pay-goal','own','rev-rate','rev-years'];
 let mode=old.mode||'loan';
 const sum=budget.fields?budget.total:info().n;
 restore(ids,old.fields||{cost:sum??''});
 let synced=old.synced!==false;
 if(synced)el('cost').value=sum??'';
 function calc(){
  const cost=number('cost'),own=mode==='cash'?cost:number('deposit'),r=number('rate'),years=number('years');
  el('loan-inputs').hidden=mode==='cash';
  active(all('[data-mode]'),$('[data-mode="'+mode+'"]'));
  text('fin-source',cost!==null&&cost===info().n?'Сумма по смете Симферополя. Уточните условия в вашем регионе.':cost!==null&&cost===budget.total?'Плановый бюджет из вашей сметы. Региональные цены требуют проверки.':'Расчёт по введённым данным.');
  let data={mode,synced,fields:record(ids)};
  const good=ready(cost,own)&&own<=cost&&(cost===own||ready(r,years));
  el('finance-download').disabled=!good;set('terms','');set('finance-cases','');
  if(!good)set('fin-total','<h3>Ежемесячный платёж</h3><p>'+(cost!==null&&own>cost?'Взнос превышает бюджет.':'Проверьте бюджет, взнос, годовую ставку и срок. Укажите 0 для расчёта без процентов.')+'</p>');
  else{
   const loan=cost-own,payment=loan?loan*factor(r,years):0,interest=loan?Math.max(0,payment*years*12-loan):0;
   data={...data,cost,own,loan,payment,interest,total:cost+interest};
   set('fin-total',result(mode==='cash'?'Своими средствами':'Платёж в месяц',mode==='cash'?cost:payment,[['Собственные средства',moneyText(own)],['Кредит',moneyText(loan)],['Проценты за весь срок',moneyText(interest)],['Общие расходы',moneyText(cost+interest)]],bar([own/cost,loan/cost])+(loan===0?'<small>Кредит не требуется.</small>':'')));
   if(loan>0){
    const terms=[...new Set([10,15,20,25,30,years])].sort((a,b)=>a-b),max=loan*factor(r,terms[0]);
    set('terms','<h3>Как срок меняет платёж</h3><div class="termgrid">'+terms.map(t=>{const p=loan*factor(r,t);return '<button data-years="'+t+'" aria-pressed="'+(t===years)+'">'+t+' лет<b>'+moneyText(p)+'</b>в месяц'+bar([p/max])+'<small>Проценты<br>'+moneyText(Math.max(0,p*t*12-loan))+'</small></button>'}).join('')+'</div>');
    all('[data-years]').forEach(b=>b.onclick=()=>{el('years').value=b.dataset.years;calc();$('[data-years][aria-pressed=true]').focus({preventScroll:true})});
    set('finance-cases','<h3>Три варианта оплаты</h3>'+table(['Взнос','В месяц','Проценты'],[own,Math.round(own+loan*.25),cost].map(v=>{const p=(cost-v)*factor(r,years);return [moneyText(v),moneyText(p),moneyText(Math.max(0,p*years*12-cost+v))]})))
   }
  }
  const target=number('pay-goal'),cash=number('own'),rr=number('rev-rate'),yy=number('rev-years'),possible=ready(target,cash,rr,yy)?target/factor(rr,yy):null;
  const ceiling=possible===null?null:Math.floor(possible+cash);
  set('ceiling',result('Бюджет покупки',ceiling,[['Кредит',moneyText(possible)],['Свои средства',moneyText(cash)]],ceiling>1e9?'<small>Верхний предел прямого расчёта — 1 млрд ₽.</small>':''));
  el('use-reverse').disabled=ceiling===null||ceiling>1e9;
  el('use-reverse').onclick=()=>{synced=false;restore(['cost','deposit','rate','years'],{cost:ceiling,deposit:cash,rate:rr,years:yy});mode='loan';calc();el('calculator').scrollIntoView()};
  put(slot,data)
 }
 all('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;state.payment=mode==='cash'?payments[0]:payments[1];save();calc()});
 el('from-budget').disabled=!Number.isFinite(sum);
 if(!Number.isFinite(sum))el('from-budget').textContent='Сначала заполните смету или укажите бюджет вручную';
 on('from-budget',()=>{synced=true;el('cost').value=sum;calc()});
 on('finance-download',()=>download('Платёж',el('fin-total').innerText+'\n'+(mode==='loan'?'Ставка '+val('rate')+'% · Срок '+val('years')+' лет':'')+'\n'+el('fin-source').innerText+'\nБез страхования и комиссий. Не предложение банка.'));
 ids.forEach(id=>el(id).oninput=()=>{if(id==='cost')synced=false;state.payment=mode==='cash'?payments[0]:payments[1];save();calc()});calc()
}
if(el('rent')){
 const ids=['units','nights','tariff','occupancy','capital','plot-cost','fixed','variable'];
 restore(ids,get('rental').fields||{});
 function run(){
  const a=ids.map(number),fields=record(ids);
  if(!ready(...a)){
   set('economy','<h3>Результат за год</h3><p>Заполните все поля. Если расходов по статье нет, укажите ноль.</p>');el('rent-download').disabled=true;put('rental',{fields});return
  }
  const [n,d,t,o,b,l,f,v]=a,gross=n*d*t*o/100,expenses=f+gross*v/100,net=gross-expenses;
  const payback=net>0&&b+l>0?((b+l)/net).toLocaleString('ru-RU',{maximumFractionDigits:2})+' г.':'Не определяется';
  set('economy',result('Операционный результат за год',net,[['Выручка',moneyText(gross)],['Расходы',moneyText(expenses)],['Вложения',moneyText(b+l)],['Окупаемость',payback]]));
  el('rent-download').disabled=false;put('rental',{fields,net,payback});
 }
 inputs('#rent input',run);run();on('rent-download',()=>download('Аренда',ids.map(id=>el(id).parentElement.innerText+' '+val(id)).join('\n')+'\n'+el('economy').innerText+'\nБез налогов, финансирования и изменения тарифов.'))
}

if(el('plot-w')){
 const slot='land-'+state.model;
 put(slot,{...get(slot),'land-state':state.land});
 bind('plan',slot,d=>{
  state.land=d['land-state'];save();
  const w=number('plot-w'),h=number('plot-h'),margin=number('gap');
  const a=number(d.rotate?'home-h':'home-w'),b=number(d.rotate?'home-w':'home-h');
  const area=ready(w,h)?w*h:number('plot-area'),houseArea=ready(a,b)?a*b:selected().model;
  el('plot-area').disabled=ready(w,h);
  text('plot-result',area?'Участок '+area.toLocaleString('ru-RU')+' м². Доля дома по '+(ready(a,b)?'введённым размерам':'номинальному контуру')+' — '+(100*houseArea/area).toLocaleString('ru-RU',{maximumFractionDigits:1})+'%.':'Укажите площадь или размеры участка.');
  text('cad-note',!d.cad?'':/^\d{2}:\d{2}:\d{6,7}:\d+$/.test(d.cad)?'Формат распознан. Данные реестра не проверялись.':'Сверьте формат номера, включая двоеточия.');
  if(!ready(w,h,margin)){set('plot-view',image(cover(selected()),'Дом '+selected().model+' на участке'));return}
  const scale=Math.min(370/w,280/h),x=(420-w*scale)/2,y=(330-h*scale)/2;
  const rect=(left,top,width,height,fill)=>'<rect x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'" fill="'+fill+'" rx="2"/>';
  let drawing=rect(x,y,w*scale,h*scale,'#dce5d5');
  if(2*margin<Math.min(w,h))drawing+=rect(x+margin*scale,y+margin*scale,(w-2*margin)*scale,(h-2*margin)*scale,'#f8f6ed');
  const horiz=['Слева','Справа'].includes(d.entry),direction=['Слева','Сверху'].includes(d.entry)?-1:1;
  const at=d.pos==='По центру'?0:(d.pos==='Ближе к въезду'?1:-1)*direction;
  if(ready(a,b)&&a+2*margin<=w&&b+2*margin<=h){
   const left=210-a*scale/2+(horiz?at*(w-a-2*margin)*scale/2:0),top=165-b*scale/2+(horiz?0:at*(h-b-2*margin)*scale/2);
   drawing+=rect(left,top,a*scale,b*scale,'#384d43');
   if(a*scale>60&&b*scale>24)drawing+='<text fill="white" x="'+(left+a*scale/2)+'" y="'+(top+b*scale/2+5)+'">Дом '+selected().model+'</text>';
  }else text('plot-result',el('plot-result').innerText+(ready(a,b)?' Дом с такими отступами не помещается.':' Укажите обе стороны дома для схемы.'));
  drawing+=horiz?rect(206+direction*w*scale/2,143,8,44,'#dc5c22'):rect(188,161+direction*h*scale/2,44,8,'#dc5c22');
  const zones=[d.parking?'Парковка':'',d.rest?'Место отдыха':'',d.green?'Озеленение':''].filter(Boolean);
  set('plot-view','<svg viewBox="0 0 420 330" role="img" aria-label="Эскиз размещения дома" font-size="14" text-anchor="middle">'+drawing+'<text x="210" y="17">'+w+' м</text><text transform="translate(16 165) rotate(-90)">'+h+' м</text></svg><div class="plot-key">Оранжевый — въезд. Зелёный — дом.</div><small>'+clean(zones.join(' · '))+'</small>');
 });
 on('plot-download',()=>download('Участок',Object.entries(get(slot)).map(([i,v])=>[el(i).parentNode.firstChild.textContent||el(i).parentNode.innerText,typeof v==='boolean'?(v?'да':'нет'):v].join(' · ')).join('\n')+'\n'+el('plot-result').innerText+'\nТребуется проверка по проекту.'))
}
const optSlot='design-'+state.model;
if(el('styles')){
 const prefs=get(optSlot),pickers=all('[data-option]'),smart=all('[id^=smart-]');
 const ral=['RAL 1015 / 8019','RAL 7031 / 7015','RAL 7033 / 7016','RAL 7023 / 1013 / 7024'];
 const show=()=>{
  pickers.forEach(b=>b.setAttribute('aria-pressed',String(prefs[b.dataset.option]===b.dataset.value)));
  const palette=all('[data-option="Палитра"]').findIndex(b=>b.getAttribute('aria-pressed')==='true');
  text('ral',palette<0?'':ral[palette]+' · Проверьте цвет по образцам.');
  prefs.smart=smart.filter(n=>n.checked).map(n=>n.parentElement.innerText);put(optSlot,prefs)
 };
 smart.forEach(n=>{n.checked=(prefs.smart||[]).includes(n.parentElement.innerText);n.onchange=show});
 pickers.forEach(b=>b.onclick=()=>{prefs[b.dataset.option]=b.getAttribute('aria-pressed')==='true'?'':b.dataset.value;show()});
 set('plan-preview',image('plan'+selected().model,'Планировка Дома '+selected().model));show()
}
if(el('control')){
 const checks=all('[data-from]');checks.forEach(box=>box.hidden=+box.dataset.from>state.pack);
 const visible=checks.filter(box=>!box.hidden).map(n=>n.querySelector('input'));
 const refresh=()=>{
  const done=visible.filter(n=>n.checked).length;
  el('progress').max=visible.length;el('progress').value=done;text('progress-label','Проверено '+done+' из '+visible.length)
 };
 bind('control','checks-'+idPair(),refresh);
 on('clear-checks',()=>{visible.forEach(n=>n.checked=false);visible[0].dispatchEvent(new Event('input'))});
 on('checks-export',()=>download('Приёмка',visible.map(n=>(n.checked?'[✓] ':'[ ] ')+n.parentNode.innerText).join('\n')+'\nЗамечания\n'+val('remarks')))
}
if(el('register')){
 const boxes=all('.evidence input');
 function proof(){
  const names=boxes.filter(b=>b.checked).map(b=>b.parentNode.innerText);
  text('proof-count','Выбрано '+names.length+' из '+boxes.length);el('proof-export').disabled=!names.length;
  text('all-docs',names.length===boxes.length?'Снять отметки':'Отметить всё');put('evidence',{names})
 }
 boxes.forEach(b=>{b.checked=(get('evidence').names||[]).includes(b.parentNode.innerText);b.oninput=proof});
 on('all-docs',()=>{const v=!boxes.every(b=>b.checked);boxes.forEach(b=>b.checked=v);proof()});
 on('proof-export',()=>download('Документы','Просим предоставить применимые материалы с номером, датой и областью действия.\n\n'+boxes.filter(b=>b.checked).map(b=>b.closest('.evidence').innerText).join('\n\n')));proof()
}
if(el('query')){
 function filter(){
  const q=val('query').toLowerCase().trim().replaceAll('ё','е'),cat=val('category');
  const list=all('[data-category]');
  list.forEach(n=>{n.hidden=!(cat==='Все темы'||cat===n.dataset.category)||!n.textContent.toLowerCase().replaceAll('ё','е').includes(q)});
  const found=list.filter(n=>!n.hidden).length;
  text('found',found?'Вопросов по теме — '+found:'Ничего не найдено. Измените запрос или выберите все темы.')
 }
 inputs('.faq input,.faq select',filter);filter();
 if(location.hash.startsWith('#faq-')){const item=el(location.hash.slice(1));if(item)item.open=true}
}
if(el('request')){
 const now=new Date();el('tour-date').min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 bind('request','visit-'+state.model,d=>{
   const ok=!!d['tour-date']&&el('tour-date').validity.valid&&number('people')!==null;
   el('tour-request').disabled=!ok;text('date-status',ok?'Дата требует подтверждения партнёром.':'Укажите сегодняшнюю или будущую дату и число участников.')
 });
 on('tour-request',()=>download('Экскурсия',[val('tour-type'),val('tour-date'),'Участников · '+val('people'),val('questions'),'Дата не подтверждена.'].join('\n')))
}
if(el('partner-form')){
 bind('partner-form','partner',()=>{});
 el('partner-form').addEventListener('input',()=>{state.role=val('partner-role');save()});
 on('partner-file',()=>download('Бриф',[val('partner-role'),val('partner-type'),'Количество · '+val('partner-count'),'Бюджет · '+moneyText(number('partner-budget')),val('partner-note')].join('\n')))
}
function brief(){
 const {p,h,n,note}=info(),bd=budgetData(),f=get('finance-'+idPair()),o=get(optSlot),land=get('land-'+h.code),visit=get('visit-'+h.model),partner=get('partner');
 const sections=[['Параметры проекта',[['Регион',site.region],['Модель','Дом '+h.model],['Площадь помещений',h.area+' м²'],['Готовность',p.title],['Участок',state.land],['Оплата',state.payment],['Роль',state.role]]]];
 const design=Object.entries(o).filter(([k,x])=>k!=='smart'&&x);
 if(o.smart?.length)design.push(['Умный дом',o.smart.join(', ')]);
 if(design.length)sections.push(['Отделка и опции',design]);
 if(land['plot-use'])sections.push(['Участок',[['Сценарий',land['plot-use']],['Размеры',land['plot-w']&&land['plot-h']?land['plot-w']+' × '+land['plot-h']+' м':land['plot-area']?land['plot-area']+' м²':'Уточняются'],['Въезд',land.entry],['Район',land.district||'Не указан'],['Пожелания',[land.parking?'Парковка':'',land.rest?'Отдых':'',land.green?'Озеленение':''].filter(Boolean).join(' · ')||'—']]]);
 sections.push(['Стоимость',[['Ориентир по каталогу',money(n)],...(bd.fields?[['Стоимость в смете',moneyText(bd.base)],...bd.chosen.map(([name,v])=>[name,moneyText(v)]),['Резерв',moneyText(bd.buffer)],['Плановый бюджет',moneyText(bd.total)]]:[])]]);
 if(f.cost&&(!f.synced||!bd.fields||f.cost===bd.total))sections.push(['Финансирование',[['Бюджет расчёта',moneyText(f.cost)],['Свои средства',moneyText(f.own)],['В месяц',moneyText(f.payment)],['Общие расходы',moneyText(f.total)],...(f.loan?[['Условия',f.fields.rate+'% · '+f.fields.years+' лет']]:[])]]);
 if(get('rental').fields?.tariff&&state.role!=='Частный покупатель')sections.push(['Аренда',[['Результат за год',moneyText(get('rental').net)],['Простая окупаемость',get('rental').payback||'—']]]);
 if(get('evidence').names?.length)sections.push(['Запрос документов',get('evidence').names.map((v,i)=>[i+1,v])]);
 if(visit['tour-date'])sections.push(['Встреча к согласованию',[[visit['tour-type'],visit['tour-date']],['Участников',visit.people]]]);
 if(partner['partner-type']&&state.role!=='Частный покупатель')sections.push(['Партнёрский проект',[['Задача',partner['partner-type']],['Домов',partner['partner-count']],['Бюджет',partner['partner-budget']||'—']]]);
 const body=sections.map(([name,values])=>'<h3>'+name+'</h3>'+rows(values));
 set('project-photos',image(cover(h),'Дом '+h.model)+image('plan'+h.model,'Планировка','planpic'));
 set('brief-spec',body[0]+'<p>'+clean(p.desc+' '+p.note)+'</p>');
 set('dossier',body.slice(1).join('')+'<p>'+clean(note)+'</p>'+(f.cost&&bd.fields&&bd.total!==f.cost?'<p class="mini-note">Бюджет ипотеки отличается от текущей сметы. Сверьте суммы перед обсуждением.</p>':'')+'<small>Условия строительства и срок фиксируются в договоре после проверки участка.</small>');
 on('offer-download',()=>download('Предложение',el('brief-spec').innerText+'\n'+el('dossier').innerText));
}
if(el('brief-spec')){
 brief();
 const parts=['design-'+state.model,'finance-'+idPair(),'budget-'+idPair(),'land-'+state.model,'evidence','partner','visit-'+state.model,'rental'];
 on('save-project',()=>download('Тетрика-проект',{version:'tp3',state,records:Object.fromEntries(parts.map(k=>[k,get(k)]))},true));
 if(el('load-project'))el('load-project').onchange=async e=>{
   try{
    const file=e.target.files[0];if(!file)return;if(file.size>150000)throw Error();
    const obj=JSON.parse(await file.text()),s=obj.state;
    if(obj.version!=='tp3'||!modelBy(s.model)||!Number.isInteger(s.pack)||!packName(s.pack)||!roleList.includes(s.role)||!lands.includes(s.land)||!payments.includes(s.payment))throw Error();
    const pair=s.model+'-'+s.pack,allowed=['design-'+s.model,'finance-'+pair,'budget-'+pair,'land-'+s.model,'evidence','partner','visit-'+s.model,'rental'];
    const data=Object.entries(obj.records);
    if(data.some(([k,v])=>!allowed.includes(k)||!v||typeof v!=='object'||Array.isArray(v)))throw Error();
    for(const [k,v] of data){
      if(v.chosen&&(!Array.isArray(v.chosen)||!v.chosen.every(a=>Array.isArray(a)&&typeof a[0]==='string')))throw Error();
      if(v.names&&!Array.isArray(v.names)||v.smart&&!Array.isArray(v.smart)||v.cost&&!v.fields)throw Error();
      if(JSON.stringify(v).match(/"(__proto__|constructor|prototype)"/))throw Error();
    }
    if(!confirm('Восстановить сохранённую подборку в этом браузере? Текущие параметры этой модели будут заменены.'))return;
    data.forEach(([k,v])=>put(k,v));state={model:s.model,pack:s.pack,land:s.land,payment:s.payment,role:s.role};save();location.assign('configurator.html')
   }catch{text('file-info','Проверьте файл. Нужен JSON, сохранённый в этом конфигураторе.')}
 }
}
})();

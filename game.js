'use strict';
const $=s=>document.querySelector(s), modal=$('#modal'), app=$('#app');
const paths={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v4m-7 3h7M6 6h1m10 0h1M6 17h1',
 tree:'M10 3h4v4h-4zM3 16h5v5H3zM16 16h5v5h-5zM12 7v5m-6 4v-4h12v4',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3',
 award:'M6 2h12v11l-6 4-6-4zM9 15l-2 7 5-2 5 2-2-7M9 8h6m-3-3v6',
 redo:'M4 5v6h6M4 11a8 8 0 111 6',
 close:'M5 5l14 14M19 5 5 19',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'
};
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btn=(go,label,cls='btn')=>`<button class="${cls}" data-go="${go}">${label}</button>`;
const tool=(key,label,k)=>`<button class="ico" data-go="${key}" title="${label}" aria-label="${label}">${icon(k)}</button>`;
const line=(label,action='')=>`<div class="section"><h2>${label}</h2><i class="rule"></i>${action}</div>`;
const tag=s=>`<div class="eyebrow">${s}</div>`;
let timer,ctx,music,seq=0,sound=false,privateMode=false;
function note(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3300)}
const edition='chronicles-v3:', legacy='chronicles-v1';
let state={ends:[],runs:{},visited:[],base:''};
function problem(){
 if(!privateMode)note('Браузер ограничил сохранение. Прогресс этой вкладки может быть потерян после закрытия.');
 privateMode=true
}
function remember(k){
 if(!state.visited.includes(k))state.visited.push(k)
 if(k.length===5&&!state.ends.includes(k))state.ends.push(k)
}
function restore(){
 try{
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(edition))continue
   const part=key.slice(edition.length)
   if(/^[0-4]-[01]{0,3}$/.test(part))remember(part)
  }
  for(let i=0;i<5;i++){
   const b=localStorage.getItem(edition+'run:'+i)
   if(b!==null&&/^[01]{0,3}$/.test(b))state.runs[i]=b
  }
  state.base=localStorage.getItem(edition+'address')||''
 }catch{problem()}
}
try{
 const original=localStorage.getItem(legacy)
 if(original!==null&&localStorage.getItem(edition+'backup')===null)
  localStorage.setItem(edition+'backup',original)
}catch{problem()}
restore()
function saveBase(){try{localStorage.setItem(edition+'address',state.base)}catch{problem()}}
function record(b){
 state.runs[id]=b
 for(let i=0;i<=b.length;i++){
  const key=id+'-'+b.slice(0,i)
  remember(key)
  try{localStorage.setItem(edition+key,'1')}catch{problem()}
 }
 try{localStorage.setItem(edition+'run:'+id,b)}catch{problem()}
}
window.addEventListener('storage',e=>{
 if(!e.key?.startsWith(edition)||e.key.endsWith('backup'))return
 restore()
 if(['collection','awards','bio','home'].includes(page)){
  let y=scrollY;render();window.scrollTo(0,y)
 }else topbar()
 if(modal.open&&modal.querySelector('.tree')){let y=modal.scrollTop;tree();modal.scrollTop=y}
})

let page='home',id=0,bits='',foreign=false;
const c=()=>campaigns[id], at=(b=bits)=>c().nodes[parseInt('1'+b,2)-1], code=(i,b)=>i+'-'+b;
const count=i=>state.ends.filter(k=>k.startsWith(i+'-')).length;
const awards=()=>[
 ['Первый указ','Завершить одну главу',state.ends.length>0],
 ['По обе стороны','Принять оба первых решения в одной главе и дойти до финалов',campaigns.some((_,i)=>['0','1'].every(b=>state.ends.some(k=>k.startsWith(code(i,b)))))],
 ['Династия','Сыграть за всех пятерых',campaigns.every((_,i)=>count(i))],
 ['Архивист','Открыть восемь финалов одной главы',campaigns.some((_,i)=>count(i)===8)],
 ['Половина пути','Собрать двадцать финалов',state.ends.length>=20],
 ['Летописец','Открыть все сорок финалов',state.ends.length===40]
];
function topbar(){
 $('#nav').innerHTML=Object.entries({home:'Игра',collection:'Коллекция<small>'+state.ends.length+'/40</small>',awards:'Достижения',about:'О проекте'}).map(([v,t])=>btn(v,t,(['bio','play','end'].includes(page)?'home':page)===v?'selected':'')).join('');
 $('#tools').innerHTML=tool('music',sound?'Выключить музыку':'Включить музыку',sound?'sound':'mute')+tool('qr','QR-код игры','qr')+tool('full','На весь экран','full')
}
function home(){
 return `<div class="hero">${tag('Российская империя · 1801–1917')}<h1>Альтернативная<span>история России</span></h1><p>Примите три решения за одного из пяти императоров и узнайте, как могла измениться судьба страны.</p></div>`+
 line('Выберите императора')+`<div class="cards">${campaigns.map((a,i)=>btn('bio:'+i,`<img src="art/${i}.webp" alt="">${count(i)?'<span class="count">'+count(i)+'/8</span>':''}<span class="caption">${a.name}<small>${a.reign}</small></span>`,'card')).join('')}</div>
 <div class="row between space">${btn('sources',icon('book')+' Источники','act')}${btn('qr',icon('qr')+' Открыть на телефоне','act')}</div>`
}
const treeBtn=()=>btn('tree',icon('tree')+' Дерево решений','act');
const dictionary=[
 ['временнообязан','Временнообязанные крестьяне','Бывшие крепостные, которые уже получили личную свободу, но до выкупа надела продолжали нести повинности за его использование.'],
 ['блокад','Континентальная блокада','Попытка Наполеона лишить Британию рынков сбыта, запретив торговлю с ней в подвластных и союзных странах.'],
 ['политическ.{1,4} полици','Политическая полиция','Органы надзора, выявлявшие противников власти и следившие за их деятельностью.'],
 ['оброк','Оброк','Выплаты помещику деньгами или продуктами.'],
 ['барщин','Барщина','Обязательная работа крестьянина в хозяйстве помещика.'],
 ['земств','Земство','Выборное местное самоуправление. Ведало хозяйством уезда или губернии, в том числе дорогами и школами.'],
 ['земск','Земские деятели','Участники местного самоуправления. Их представители могли выступать с политическими предложениями.'],
 ['грамот','Уставная грамота','Документ о размере надела и обязанностях крестьян конкретного имения после реформы 1861 года.'],
 ['посредник','Мировой посредник','В ходе реформы 1861 года проверял условия наделения землёй и разбирал споры между владельцами и крестьянами.'],
 ['надел','Надел','Участок, предоставленный крестьянскому хозяйству или общине. Пользование землёй и собственность на неё различались.'],
 ['повинност','Повинности','Обязательные работы или платежи.'],
 ['(^|[^а-яё])сход','Сельский сход','Собрание крестьян, на котором решались дела сельского общества.'],
 ['крепостн','Крепостное право','Личная зависимость крестьян от владельца, ограничивавшая их право уйти или свободно выбирать работу.'],
 ['выкуп','Выкуп','В крестьянской реформе так называли приобретение земли в собственность за плату, часто с помощью государственной ссуды.'],
 ['описи','Опись','В этом сценарии письменный перечень работ и платежей, которые может требовать помещик.'],
 ['общин','Община','Сельское объединение крестьян, которое могло совместно распоряжаться землёй и отвечать за платежи.'],
 ['сослов','Сословие','Группа людей с особыми правами и обязанностями, установленными законом.'],
 ['гвард','Гвардия','Отборные воинские части, тесно связанные с двором. От их позиции могла зависеть передача престола.'],
 ['iii отдел','III отделение','Подразделение императорской канцелярии, ведавшее политическим надзором с июля 1826 года.'],
 ['каторг','Каторга','Наказание с принудительным тяжёлым трудом.'],
 ['государственн.{2,3} совет','Государственный совет','До 1906 года обсуждал законопроекты при царе. С 1906 года для принятия обычного закона требовалось одобрение и Совета, и Думы.'],
 ['совещательн','Совещательный голос','Можно обсуждать проекты и давать советы, но согласие совещательного органа для принятия решения не требуется.'],
 ['манифест','Манифест','Публичный акт монарха, которым он объявлял важное решение подданным.'],
 ['самодержав','Самодержавие','Порядок правления, при котором верховная власть принадлежит монарху.'],
 ['стач','Стачка','Согласованный отказ от работы ради экономических или политических требований.'],
 ['дум','Государственная дума','Выборная палата. В августе 1905 года предполагалась лишь совещательная роль, в октябре обещали участие в принятии законов.'],
 ['кабинет','Кабинет','Правительство, состоящее из министров.'],
 ['кадет','Кадеты','Участники Конституционно-демократической партии.'],
 ['отчужден','Отчуждение земли','Передача собственности другому лицу. При принудительном отчуждении согласия владельца не требуется.'],
 ['гарнизон','Гарнизон','Воинские части, размещённые в определённом городе или крепости.'],
 ['герцогств','Герцогство Варшавское','Созданное в 1807 году при поддержке Наполеона польское государство у западных границ России.'],
 ['коалиц','Коалиция','Союз нескольких государств для совместной борьбы.'],
 ['субсиди','Субсидия','Денежная помощь одного государства другому, здесь на военные расходы.'],
 ['автоном','Автономия','Право территории вести часть своих дел через собственные учреждения.'],
 ['нейтрал','Нейтралитет','Отказ от участия в войне на стороне одного из противников.'],
 ['выборн','Выборные','Люди, которым собрание поручило представлять его интересы.'],
 ['лорис','Михаил Лорис-Меликов','Министр внутренних дел, предлагавший привлечь общественных представителей к подготовке реформ.'],
 ['победоносцев','Константин Победоносцев','Обер-прокурор Синода, противник участия выборных в обсуждении общегосударственных реформ.'],
 ['витте','Сергей Витте','Государственный деятель, выступивший в октябре 1905 года за политические уступки.'],
 ['особ.{1,4} режим|охранени|чрезвычайн','Особый режим охраны','В 1881 году закон предусмотрел два уровня особых мер для отдельных местностей. При чрезвычайной охране власти получали более широкие полномочия.']
]
function terms(){
 const part=page==='bio'?c().bio:page==='end'?at().join(' ')+c().compares[parseInt(bits,2)]:at().join(' ')
 let items=dictionary.filter(([re])=>new RegExp(re,'i').test(part))
 if(id!==3)items=items.filter(a=>a[1]!=='Особый режим охраны')
 if(id!==2)items=items.filter(a=>!['посредник','выкуп','описи','(^|[^а-яё])сход'].includes(a[0]))
 if(id!==4)items=items.filter(a=>!['дум','стач','кадет'].includes(a[0]))
 if(items.some(a=>a[0]==='земств'))items=items.filter(a=>a[0]!=='земск')
 return items
}
const termBtn=()=>terms().length?btn('glossary',icon('book')+' Термины','act'):'';

const letters=b=>[...b].map(v=>'АБ'[+v]).join('–')
function diverged(b=bits){
 return [...b].findIndex((v,i)=>at(b.slice(0,i))[3+Number(v)]!==c().actual[i])
}
const sub=()=>`<div class="subnav">${btn('home','Все императоры','act')}<div class="row">${termBtn()}${treeBtn()}</div></div>`;
const portrait=()=>`<div class="frame"><img src="art/${id}.webp" alt="Портрет императора"><strong>${c().name} · ${c().reign}</strong></div>`;
function bio(){
 let a=c(),r=state.runs[id];
 return sub()+`<div class="layout">${portrait()}<section class="content">${tag('Годы жизни · '+a.life)}<h2>${a.name}</h2><p class="copy">${a.bio}</p>
 <div class="box space"><h3>${a.title}</h3><p>${a.span} · Три решения · Открыто ${count(id)} из 8 финалов</p><div class="row space">${r!=null?btn('resume',r.length===3?'Последний финал':'Продолжить','btn primary'):''}${btn('run:',r!=null?'Начать заново':'Начать главу',r!=null?'btn':'btn primary')}</div></div></section></div>`
}
function track(){
 return '<div class="track">'+[0,1,2,3].map(n=>`<button ${n>=bits.length?'disabled':''} class="${n===bits.length?'current':''}" data-go="run:${bits.slice(0,n)}">${n===3?'Итог':n<=bits.length?at(bits.slice(0,n))[0]:'Шаг '+(n+1)}</button>`).join('<i></i>')+'</div>'
}
function play(){
 const [y,title,story,a,b]=at(),n=bits.length
 return sub()+`<div class="layout">${portrait()}<section class="content">${track()}${tag((diverged()>=0?'Гипотеза':'Развилка')+' · '+y+' · '+(n+1)+' из 3')}<h2>${title}</h2><p class="copy">${story}</p><div class="space">${[a,b].map((s,k)=>btn('run:'+bits+k,'<b>'+['А','Б'][k]+'</b>'+s,'option')).join('')}</div><div class="row between space">${btn(n?'run:'+bits.slice(0,-1):'bio:'+id,n?'Назад':'Биография','act')}${n?btn('run:',icon('redo')+' Заново','act'):''}</div></section></div>`
}
function comparison(){
 const route=bits.replaceAll('0','А').replaceAll('1','Б').split('').join('–')
 const split=diverged()
 const step=split<0?'Исторический путь':'Расхождение на шаге '+(split+1)
 const actual=split<0?'':`<p class="turn">Вместо решения «${c().actual[split]}» вы выбрали «${at(bits.slice(0,split))[3+Number(bits[split])]}».</p>`
 return `<div class="turnLabel">${route} · ${step}</div>${actual}<p>${c().compares[parseInt(bits,2)]}</p>
 <details><summary>Хронология событий</summary><p>${c().facts}</p></details>`
}
function ending(){
 let a=c(),[title,story]=at()
 return sub()+`<section class="ending">${tag((foreign?'Чужой маршрут':'Финал '+(parseInt(bits,2)+1)+' из 8')+' · '+a.name)}<h2>${title}</h2>
 ${track()}<div class="summary">${bits.split('').map((v,n)=>{let o=at(bits.slice(0,n));return o[0]+' · '+'АБ'[+v]+' — '+o[3+Number(v)]}).join('  ·  ')}</div>
 <div class="grid"><article class="box"><h3>${diverged()<0?'Итог событий':'Возможный исход'}</h3>${story.split('\n\n').map(p=>'<p class="copy">'+p+'</p>').join('')}</article><article class="box"><h3>Как было на самом деле</h3>${comparison()}${btn('references',icon('book')+' Проверить факты','act space')}</article></div>
 <div class="row space">${btn('run:'+bits.slice(0,-1),'Изменить решение','btn primary')}${btn('run:','Начать заново')}${btn('share','Поделиться финалом')}${btn('qr',icon('qr')+' QR-код игры')}</div>
 <div class="wall" style="background-image:url(art/${[5,8,7,6,9][id]}.webp)"></div><p>${artTitles[[5,8,7,6,9][id]]} · Историческая иллюстрация</p></section>`
}
function collection(){
 return tag('Архив прохождений')+'<h2>Коллекция · '+state.ends.length+'/40</h2><p>Завершите главу, чтобы сохранить её финал на этом устройстве.</p><div class="space"></div>'+campaigns.map((a,i)=>line(a.name+' · '+count(i)+'/8',btn('bio:'+i,'Играть','act'))+'<div class="shelf">'+a.nodes.slice(7).map(([t],j)=>{
 const b=j.toString(2).padStart(3,'0')
 return state.ends.includes(code(i,b))?btn('open:'+i+b,t,'box gold'):`<button class="box off" disabled>${icon('lock')} Финал ${j+1}</button>`
 }).join('')+'</div>').join('')
}
function badges(){
 const ar=awards()
 return tag('Зал наград')+`<h2>Достижения · ${ar.filter(v=>v[2]).length}/6</h2><div class="grid">${ar.map(([t,h,ok])=>`<div class="box ${ok?'':'off'}"><h3>${icon(ok?'award':'lock')} ${t}</h3><p>${h}</p><div class="space">${ok?'Получено':'Пока закрыто'}</div></div>`).join('')}</div>`
}
const artTitles=[...campaigns.map(a=>'Портрет · '+a.name),'Пожар Москвы 1812 года','План Санкт-Петербурга 1744 года','Г. Мясоедов. Чтение Положения 19 февраля 1861 года','В. Тимм. Восстание декабристов','И. Репин. Манифестация 17 октября 1905 года'];
const link=([name,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`;
const refs=a=>a.sources.map(link).join('')+'<p class="space">Дополнительно для чтения</p><p>'+a.reading+'</p>';
function sources(){return btn('about','О проекте','act')+'<h2>Источники</h2><p>Материалы Президентской библиотеки, архивов и музеев. Для перехода к документам нужен интернет. Некоторые издания доступны полностью только в читальных залах.</p>'+campaigns.map(a=>`<details><summary>${a.name}</summary><p class="space">${a.facts}</p>${refs(a)}</details>`).join('')+'<details><summary>Портреты, живопись и карты</summary>'+artLinks.map((url,i)=>link([artTitles[i],url])).join('')+'</details><p class="space">Шрифт Literata · SIL OFL. QR Code Generator · Kazuhiko Arase, MIT. Музыка синтезируется в браузере.</p>'}
function about(){return tag('РТУ МИРЭА · ККСО-14-26')+`<h2>Об игре</h2><div class="grid"><div class="box"><h3>Альтернативная история России</h3><p class="copy">Зачем преследовать Наполеона за пределами России? Что останется от обещания свободы без права на землю? Пройдите одну главу дважды и сравните последствия своих решений.</p><p class="space">Авторы проекта</p><h3>Любавин Максим<br>Пустовойт Серафим</h3>${btn('sources','Источники и иллюстрации','btn space')}</div>
 <div class="box"><h3>Где начинается гипотеза</h3><p>Ситуации передают смысл исторических решений в упрощённой форме. После первого отклонения от реального пути события, даты и последствия условны. В финале можно увидеть точку расхождения и сверить факты с источниками. Даты в России до 1918 года даны по старому стилю.</p><p class="space">Коллекция хранится в браузере. В этой редакции новая коллекция. Результаты прежних сценариев сохраняются отдельно. В дереве можно вернуться к посещённым развилкам. Ссылки на чужие финалы не засчитываются в коллекцию.</p></div></div>`}
function render(){
 document.body.dataset.view=page;
 topbar();
 app.innerHTML=(page==='home'?'<div class="backdrop"></div>':'')+'<div id="view">'+({home,bio,play,end:ending,collection,awards:badges,about,sources})[page]()+'</div>';
 window.scrollTo(0,0)
}
function run(b){
 foreign=false;bits=b;state.runs[id]=bits;
 let k=code(id,b),before=awards().filter(v=>v[2]).length
 const fresh=b.length===3&&!state.ends.includes(k)
 record(b)
 if(fresh){
  let earned=awards().filter(v=>v[2]).length-before
  note(earned?'Получено достижений — '+earned:'Финал добавлен в коллекцию')
 }
 page=b.length===3?'end':'play';render()
}
function popup(t,s){
 modal.innerHTML=`<div class="row between"><h3>${t}</h3>${tool('close','Закрыть','close')}</div>${s}`
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function tree(){
 let lines='',items='',trail='', current=page==='bio'?'':bits
 for(let d=0;d<4;d++)for(let j=0;j<2**d;j++){
  const b=d?j.toString(2).padStart(d,'0'):'',active=current.startsWith(b)
  const seen=!d||state.visited.includes(code(id,b))||active
  const y=(j+.5)*8/2**d,x=12.5+d*25
  if(d){
   let y0=(Math.floor(j/2)+.5)*16/2**d
   lines+=`<path d="M${x-25} ${y0} H${x-12.5} V${y} H${x}" stroke="${active?'#ecc37a':'#6f6148'}" fill="none" vector-effect="non-scaling-stroke" stroke-width="${active?2:1}"/>`
  }
  const route=letters(b)||'Начало',node=at(b)
  const label=seen?node[d===3?0:1]:d===3?'Финал '+(j+1):'Шаг '+(d+1)
  const via=seen&&d?at(b.slice(0,-1))[3+Number(b.slice(-1))]:''
  const hint=[route,label,via].filter(Boolean).join(' · ')
  items+=`<button class="${active?'on':seen?'seen':''}" style="grid-column:${d+1};grid-row:${1+j*8/2**d}/span ${8/2**d}" ${seen?'':'disabled'} title="${hint}" aria-label="${hint}" data-go="${d===3?'open:'+id+b:'run:'+b}"><b>${route}</b><span>${label}</span></button>`
  if(active&&d)trail+=`<p><b>${at(b.slice(0,-1))[0]} · ${at(b.slice(0,-1))[1]}</b> — ${via}</p>`
 }
 popup('Дерево решений',`<p>${c().name} · ${count(id)}/8 финалов. Нажмите на открытое событие для перехода.</p><div class="tree"><svg viewBox="0 0 100 8" preserveAspectRatio="none">${lines}</svg>${items}</div>${trail?'<section class="trail"><h3>Решения на этом пути</h3>'+trail+'</section>':''}`)
}

function publicURL(){
 if(state.base && /^https:\/\//.test(state.base) && !/\.(?:chatgpt\.site|oaiusercontent\.com)(?:\/|$)/.test(state.base))return state.base
 if(location.protocol==='https:'&&!location.hostname.endsWith('.chatgpt.site')&&!/localhost|127\.0\.0\.1/.test(location.hostname))return location.href.split(/[?#]/)[0]
 return 'https://historia-project.github.io/history/'
}
let shareText=''
function qr(result=false){
 let u=publicURL(),url=u?u+(result?'#v3='+id+bits:''):''
 shareText=result?(diverged()<0?'Исторический путь · ':'Игровая гипотеза · ')+c().name+' · '+at()[0]+'\n'+at()[1]+(url?'\n'+url:''):url
 let img=''
 if(url){
 try{const q=qrcode(0,'M');q.addData(url);q.make();img=q.createSvgTag({cellSize:6,margin:24,scalable:true}).replace('<svg ','<svg class="qr" ')}
 catch{img='<p>Адрес слишком длинный для QR-кода.</p>'}
 }
 popup(result?'Поделиться финалом':'Играть на телефоне',`${img}${url?'<input id="url" aria-label="Ссылка на игру" readonly>':'<p class="space">После публикации на GitHub Pages QR-код появится автоматически. Для показа с компьютера укажите публичный адрес игры ниже.</p>'}
 <div class="row">${shareText?btn('copy',result?'Скопировать итог':'Скопировать ссылку'):''}${shareText&&navigator.share?btn('send','Поделиться'):''}</div><details ${u?'':'open'}><summary>Адрес публикации</summary><input id="base" type="url" placeholder="https://login.github.io/history/" aria-label="Публичный адрес сайта"><p id="msg"></p>${btn(result?'set:1':'set:0','Обновить QR-код')}</details>`)
 if(url)$('#url').value=url
 $('#base').value=u
}
function melody(){
 const t=ctx.currentTime,root=[146.83,116.54,130.81,110,146.83,174.61,130.81,110][seq%8];
 [root/2,root,root*1.5,root*2,root*([2.3784,2.52,3,2.67][seq%4])].forEach((f,i)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),start=t+i*.38
 osc.frequency.value=f;osc.type=i<2?'sine':'triangle';osc.connect(gain);gain.connect(ctx.destination)
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.043/(1+i*.7),start+.7);gain.gain.exponentialRampToValueAtTime(.0001,start+5.9);osc.start(start);osc.stop(start+6)
 });seq++
}
async function toggleSound(){
 try{if(sound){clearInterval(music);await ctx.close();sound=false}
 else{ctx=new(window.AudioContext||window.webkitAudioContext)();await ctx.resume();melody();music=setInterval(melody,3800);sound=true}topbar()}catch{note('В этом браузере звук недоступен')}
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('button[data-go]');if(!button)return
 const [go,v]=button.dataset.go.split(':')
 if(go==='set'){
 try{
 const u=new URL($('#base').value.trim());if(u.protocol!=='https:'||u.username||u.password||u.href.length>900)throw Error()
 u.hash='';u.search='';state.base=u.href;saveBase();qr(v==='1')
 }catch{$('#msg').textContent='Укажите полный адрес сайта с https://'}return
 }
 if(go==='copy'){
 try{await navigator.clipboard.writeText(shareText);button.textContent='Скопировано'}
 catch{const ta=document.createElement('textarea');ta.value=shareText;modal.append(ta);ta.select();button.textContent=document.execCommand('copy')?'Скопировано':'Выделите и скопируйте текст'}return
 }
 if(go==='send'){try{await navigator.share({text:shareText})}catch{}return}
 if(modal.open)modal.close()
 if(go==='close')return
 if(go==='music')return toggleSound()
 if(go==='full'){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{note('Полноэкранный режим недоступен. Используйте F11 или откройте сайт с домашнего экрана.')}return
 }
 if(go==='qr'||go==='share')return qr(go==='share')
 if(go==='glossary')return popup('Термины и имена',terms().map(([,name,desc])=>`<div class="definition"><b>${name}</b><p>${desc}</p></div>`).join(''))
 if(go==='tree')return tree()
 if(go==='references')return popup('Источники главы','<details open><summary>'+c().name+'</summary>'+refs(c())+'</details>')
 if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 if(go==='run')return run(v)
 if(go==='resume')return run(state.runs[id])
 if(go==='bio'){id=+v;bits='';foreign=false}
 if(go==='open'){id=+v[0];bits=v.slice(1);foreign=!state.ends.includes(code(id,bits));page='end'}else page=go
 render()
})
function openShared(){
 if(location.hash.startsWith('#end='))note('Этот маршрут относится к прежней редакции. Выберите императора для новой игры.')
 let m=location.hash.match(/^#v3=([0-4])([01]{3})$/)
 if(m){id=+m[1];bits=m[2];foreign=true;page='end'}else{page='home';foreign=false}
 render()
}
window.addEventListener('hashchange',openShared)
openShared()


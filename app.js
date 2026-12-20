'use strict'
const $ = s=>document.querySelector(s)
const all = s=>[...document.querySelectorAll(s)]
const make = (tag,cls='',str='')=>{
  const e=document.createElement(tag)
  e.className=cls
  e.textContent=str
  return e
}
const icons={
  plus:'M12 5v14M5 12h14',
  folder:'M3 19V5a1 1 0 0 1 1-1h5l3 3h7a2 2 0 0 1 2 2v1M3 19l3-8h16l-3 9H4z',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14M12 17v.2',
  pen:'m15 5 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
  upload:'M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 16V3m-5 5 5-5 5 5',
  download:'M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 3v13m-5-5 5 5 5-5',
  share:'M8 11l8-5M8 13l8 5M8.5 12a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 1 1 6.2 0M22 5a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 1 1 6.2 0M22 19a3.1 3.1 0 1 1-6.2 0 3.1 3.1 0 1 1 6.2 0',
  users:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3.3a4 4 0 0 1 0 7.4M18 15a4.5 4.5 0 0 1 4 4.5V21',
  sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  eye:'M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  gear:'M9.8 2h4.4l.7 2.4 2.3 1.3 2.4-.5 2.2 3.7-1.7 1.9v2.4l1.7 1.9-2.2 3.7-2.4-.5-2.3 1.3-.7 2.4H9.8l-.7-2.4-2.3-1.3-2.4.5-2.2-3.7 1.7-1.9v-2.4L2.2 8.9l2.2-3.7 2.4.5 2.3-1.3zM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 .7 6',
  trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
  x:'M6 6l12 12M18 6 6 18',
  cloud:'M6 18a5 5 0 0 1-1-9 7 7 0 0 1 13-1 5 5 0 0 1 1 10m-11-3 3 3 5-6'
}
function icon(name){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg')
  for(const [k,v] of Object.entries({class:'ico',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.85,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))s.setAttribute(k,v)
  const p=document.createElementNS(s.namespaceURI,'path')
  p.setAttribute('d',icons[name]);s.append(p)
  return s
}
function button(label,fn,cls='',symbol){
  const b=make('button',cls,cls.includes('icon')?'':label)
  b.type='button'; b.onclick=fn
  b.setAttribute('aria-label',label)
  if(symbol){b.prepend(icon(symbol)); b.title=label}
  return b
}
document.body.append($('#ui').content.cloneNode(true))
all('[data-i]').forEach(e=>e.prepend(icon(e.dataset.i)))
const palette=['#ff414d','#ff812b','#f4bd21','#19c879','#3b8bff','#9e53f5','#ea56a2','#24bccc']
const names=['Луна','Кай','Рин','Эйден','Зейн','Мира','Леон','Юми','Фрея','Рэй','Нокс','Скай','Финн','Акира','Тео','Астра']
const demoImages=JSON.parse($('#portraits').textContent)
const example=[[0,1,2],[5,6,3,7],[9,8,4],[10,12],[13,14],[11]]
const formats={'4:3':4/3,'1:1':1,'3:4':.75}
const uid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const fresh=()=>({title:'Мой тир-лист',ratio:'4:3',captions:true,cards:[],rows:Array.from('SABCDF',(name,i)=>({name,color:palette[i],ids:[]}))})
const embedded=JSON.parse($('#template').textContent)
const key=embedded?'friend-'+embedded.id:'editor'
let state=embedded||fresh(), db, busy=false, timer, saveTimer, demo=true
function notify(msg){
  clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false
  timer=setTimeout(()=>$('#toast').hidden=true,3800)
}
function status(msg){$('#status').replaceChildren(icon('cloud'),msg)}
function save(){
  clearTimeout(saveTimer)
  if(!db)return
  try{
    const tx=db.transaction('drafts','readwrite')
    tx.objectStore('drafts').put(state,key)
    tx.oncomplete=()=>status('Сохранено в этом браузере')
    tx.onabort=()=>status('Не удалось сохранить черновик. Скачай шаблон.')
  }catch{status('Автосохранение недоступно')}
}
function restore(){
  return new Promise(resolve=>{
    const fail=()=>{status('Автосохранение недоступно');resolve()}
    try{
      const req=indexedDB.open('tierly-v1',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('drafts')
      req.onerror=fail
      req.onsuccess=()=>{
        db=req.result
        const get=db.transaction('drafts').objectStore('drafts').get(key)
        get.onsuccess=()=>{if(get.result)state=get.result;resolve()}
        get.onerror=fail
      }
    }catch{fail()}
  })
}
window.addEventListener('pagehide',()=>{if(saveTimer)save()})
const dialog=$('#dialog'),content=$('#content'),bottom=$('#bottom')
function modal(title,action,onSubmit){
  $('#modalTitle').textContent=title
  content.replaceChildren();bottom.replaceChildren()
  if(action){
    const confirm=make('button','btn primary',action)
    confirm.type='submit';bottom.append(confirm)
  }
  $('#form').onsubmit=e=>{
    e.preventDefault()
    if(onSubmit?.()!==false)dialog.close()
  }
  if(!dialog.open)dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==0&&!dialog.matches(':hover'))dialog.close()}
const paragraph=str=>content.append(make('p','',str))
function field(label,value,max){
  const el=make('label','',label),input=make('input','field')
  input.value=value;input.maxLength=max;input.placeholder=label
  el.append(input);content.append(el)
  input.focus();input.select()
  return input
}
function ask(title,msg,action,fn){
  modal(title,action,fn);paragraph(msg)
  bottom.prepend(button('Отмена',()=>dialog.close(),'btn'))
}
function rowOf(id){return state.rows.findIndex(row=>row.ids.includes(id))}
function move(id,index,before){
  if(before===id)return
  const old=rowOf(id)
  if(old>=0)state.rows[old].ids=state.rows[old].ids.filter(x=>x!==id)
  if(index>=0){
    const ids=state.rows[index].ids,at=ids.indexOf(before)
    ids.splice(at<0?ids.length:at,0,id)
  }
  refresh()
}
function cardElement(c,isDemo=false,small=false){
  const name=c.name||'Без подписи'
  const b=button(name,()=>editCard(c,isDemo),small?'thumb drag':'card drag')
  b.replaceChildren()
  const pic=make('img');pic.alt='';pic.src=c.src;pic.draggable=false
  b.title=name;b.append(pic);b.dataset.id=c.id
  if(!small&&state.captions&&c.name)b.append(make('span','',c.name))
  if(isDemo)b.dataset.sample='true'
  return b
}
function drawBoard(){
  const board=$('#board')
  board.replaceChildren()
  const lookup=new Map(state.cards.map(c=>[c.id,c]))
  state.rows.forEach((r,i)=>{
    const row=make('div','row'),zone=make('div','zone')
    const edit=()=>editRow(i)
    const grade=button(r.name,edit,'grade'+(r.name.length>3?' long':''))
    grade.style.background=r.color;grade.title='Изменить ряд'
    row.dataset.row=i
    for(const id of r.ids)zone.append(cardElement(lookup.get(id)))
    if(demo)for(const id of example[i]||[])zone.append(cardElement({id:'s'+id,name:names[id],src:demoImages[id]},true))
    row.append(grade,zone,button('Настроить ряд '+r.name,edit,'icon gear','gear'))
    board.append(row)
  })
}
function drawBank(){
  const list=$('#list'),scroll=list.scrollTop
  list.replaceChildren()
  const loaded=!!state.cards.length
  $('#bank').classList.toggle('loaded',loaded)
  $('#clear').hidden=!loaded||!!embedded
  $('#hint').hidden=!loaded
  $('#count').textContent=state.cards.length
  $('#bank').dataset.row=-1
  const pool=make('div');pool.id='pool'
  for(const c of state.cards){
    if(rowOf(c.id)>=0)continue
    if(embedded){pool.append(cardElement(c));continue}
    const line=make('div','entry'),input=make('input')
    input.value=c.name;input.placeholder='Подпись';input.maxLength=60
    input.setAttribute('aria-label','Подпись персонажа')
    input.oninput=()=>{c.name=input.value;clearTimeout(saveTimer);saveTimer=setTimeout(save,300)}
    input.onchange=()=>{line.firstChild.title=c.name;line.firstChild.setAttribute('aria-label',c.name||'Без подписи')}
    line.append(cardElement(c,false,true),input,button('Удалить персонажа',()=>removeCard(c),'icon danger','x'))
    list.append(line)
  }
  if(embedded&&pool.children.length)list.append(pool)
  if(loaded&&!list.children.length)list.append(make('p','done','Все персонажи расставлены'))
  list.scrollTop=scroll
}
function drawFormat(){
  const ratio=formats[state.ratio]
  const size=ratio===4/3?1:ratio===1?.9:.78
  document.documentElement.style.setProperty('--cw','calc(var(--w) * '+size+')')
  document.documentElement.style.setProperty('--ch','calc(var(--cw) / '+ratio+')')
  all('[data-ratio]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ratio===state.ratio)))
  $('#captions').checked=state.captions
}
function refresh(persist=true){
  demo=!state.cards.length&&demoImages.length>0
  $('#title').textContent=state.title
  $('#demo').hidden=!demo
  $('#reset').hidden=demo||!state.rows.some(r=>r.ids.length)
  $('#boardTitle').replaceChildren(icon('layers'),demo?'Превью тир-листа':'Тир-лист')
  drawFormat();drawBank();drawBoard()
  if(persist)save()
}
function activateDemo(){
  if(!demo)return
  state.rows.forEach((r,i)=>{
    for(const id of example[i]||[]){
      const c={id:'s'+id,name:names[id],src:demoImages[id]}
      state.cards.push(c);r.ids.push(c.id)
    }
  })
  refresh()
}
function removeCard(c){
  ask('Удалить персонажа?',c.name||'Карточка исчезнет из шаблона.','Удалить',()=>{
    state.cards=state.cards.filter(item=>item!==c)
    for(const r of state.rows)r.ids=r.ids.filter(id=>id!==c.id)
    refresh()
  })
}
function editCard(c,isDemo){
  if(isDemo){
    modal(c.name,'Использовать пример',activateDemo)
    const pic=make('img');pic.src=c.src;pic.alt=c.name;content.append(pic)
    paragraph('Это персонаж из примера. Загрузи свои картинки или возьми весь набор из примера за основу.')
    bottom.prepend(button('Загрузить свои',()=>{dialog.close();$('#files').click()},'btn'))
    return
  }
  modal('Карточка персонажа','Готово',()=>{c.name=input.value.trim();refresh()})
  const pic=make('img');pic.src=c.src;pic.alt=c.name;content.append(pic)
  const input=embedded?{value:c.name}:field('Подпись',c.name,60)
  if(embedded)paragraph(c.name)
  paragraph('Переместить в ряд')
  const choices=make('div','choices')
  state.rows.forEach((r,i)=>{
    const b=button(r.name,()=>{c.name=input.value.trim();move(c.id,i);dialog.close()},'chip'+(i===rowOf(c.id)?' active':''))
    b.style.background=r.color;choices.append(b)
  })
  if(rowOf(c.id)>=0)choices.append(button('В список',()=>{c.name=input.value.trim();move(c.id,-1);dialog.close()},'btn'))
  content.append(choices)
  if(!embedded)bottom.prepend(button('Удалить',()=>removeCard(c),'btn danger'))
}
function editRow(i){
  const r=state.rows[i],newRow=!r
  modal(newRow?'Добавить ряд':'Настройки ряда',newRow?'Добавить':'Сохранить',()=>{
    if(!name.value.trim()){name.focus();return false}
    const props={name:name.value.trim(),color:color.value}
    if(newRow)state.rows.push({...props,ids:[]})
    else Object.assign(r,props)
    refresh()
  })
  const name=field('Название ряда',r?.name||'',28)
  const colors=make('div','choices'),color=make('input')
  color.type='color';color.value=r?.color||palette[i%palette.length];color.ariaLabel='Свой цвет'
  function setColor(){
    Array.from(colors.children).forEach(b=>b.classList.toggle('active',b.dataset.color===color.value))
  }
  for(const hex of palette){
    const b=button('',()=>{color.value=hex;setColor()},'chip')
    b.style.background=hex;b.dataset.color=hex;b.ariaLabel='Цвет '+hex;colors.append(b)
  }
  color.oninput=setColor;colors.append(color);setColor();content.append(colors)
  if(r){
    const controls=make('div','choices')
    for(const step of [-1,1]){
      const b=button(step<0?'Выше':'Ниже',()=>{
        Object.assign(r,{name:name.value.trim()||r.name,color:color.value})
        state.rows.splice(i,1);state.rows.splice(i+step,0,r);refresh();dialog.close()
      },'btn')
      b.disabled=!state.rows[i+step];controls.append(b)
    }
    content.append(controls)
    if(state.rows.length>1)bottom.prepend(button('Удалить ряд',()=>{
      state.rows.splice(i,1);refresh();dialog.close()
    },'btn danger'))
  }
}
$('#rename').onclick=()=>{
  modal('Название тир-листа','Сохранить',()=>{state.title=name.value.trim()||'Мой тир-лист';refresh()})
  const name=field('Название',state.title,80)
}
$('#addRow').onclick=()=>editRow(state.rows.length)
$('#reset').onclick=()=>ask('Сбросить оценки?','Все карточки вернутся в список персонажей.','Сбросить',()=>{state.rows.forEach(r=>r.ids=[]);refresh()})
function clearCards(){
  state.cards=[];state.rows.forEach(r=>r.ids=[])
}
$('#clear').onclick=()=>ask('Убрать всех персонажей?','Из шаблона исчезнут все картинки и подписи. Настройки рядов сохранятся.','Убрать',()=>{clearCards();refresh()})
$('#new').onclick=()=>ask('Создать новый тир-лист?','Новый черновик заменит текущий в этом браузере. Чтобы сохранить персонажей, сначала скачай шаблон.','Создать',()=>{state=fresh();refresh()})
$('#demo').onclick=()=>{
  modal('Пример тир-листа','Использовать пример',activateDemo)
  paragraph('Это демонстрационные персонажи. Загрузи свои картинки, и пример исчезнет. Можно также взять этих персонажей за основу.')
  bottom.prepend(button('Закрыть',()=>dialog.close(),'btn'))
}
$('#help').onclick=()=>{
  modal('Как это работает','Понятно')
  paragraph('Выбери одно или несколько изображений. Измени подписи в списке или нажми на портрет, чтобы открыть карточку.')
  paragraph('Названия и цвета рядов меняются по нажатию на букву или шестерёнку.')
  paragraph('Нажми «Поделиться шаблоном» и отправь скачанный HTML-файл друзьям. Внутри будут все картинки и подписи, а ряды останутся пустыми.')
  paragraph('Перетаскивай портреты в ряды или выбирай ряд нажатием на карточку. «Скачать PNG» сохранит картинку с оценками.')
}
all('[data-ratio]').forEach(b=>b.onclick=()=>{state.ratio=b.dataset.ratio;drawFormat();save()})
$('#captions').onchange=e=>{state.captions=e.target.checked;refresh()}

function loadImage(src){
  return new Promise((resolve,reject)=>{
    const image=new Image()
    image.onload=()=>resolve(image);image.onerror=reject;image.src=src
  })
}
async function convert(file){
  const url=URL.createObjectURL(file)
  try{
    const img=await loadImage(url)
    const canvas=make('canvas')
    const scale=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight))
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height)
    return {name:file.name.replace(/\.[^.]*$/,'').slice(0,60),src:canvas.toDataURL('image/webp',.9),id:uid()}
  }finally{URL.revokeObjectURL(url)}
}
async function addFiles(files){
  if(embedded||busy||!files.length)return
  busy=true
  const label=$('.choose'),items=[],target=state
  let skipped=0
  for(const [i,f] of files.entries()){
    label.textContent='Загрузка '+(i+1)+' из '+files.length
    try{
      if(!/^image\/(png|jpe?g|gif|webp|avif)$/i.test(f.type))throw Error()
      items.push(await convert(f))
    }catch{skipped++}
  }
  busy=false;label.replaceChildren(icon('upload'),'Выбрать файлы')
  if(target!==state)return
  if(items.length){state.cards.push(...items);refresh();$('#list').scrollTop=$('#list').scrollHeight}
  if(skipped)notify('Не удалось прочитать файлов — '+skipped+'. Попробуй PNG, JPG или WebP.')
}
$('#upload').onclick=()=>$('#files').click()
$('#files').onchange=e=>{addFiles([...e.target.files]);e.target.value=''}
document.addEventListener('dragover',e=>{e.preventDefault();$('#upload').classList.add('over')})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#upload').classList.remove('over')})
document.addEventListener('drop',e=>{
  e.preventDefault();$('#upload').classList.remove('over')
  addFiles([...e.dataTransfer.files])
})
document.addEventListener('paste',e=>{
  if(!dialog.open&&e.clipboardData.files.length)addFiles([...e.clipboardData.files])
})
let drag=null,suppress=false
function track(x,y){
  const el=document.elementFromPoint(x,y)
  const target=el?.closest('[data-row]')
  if(drag.target!==target){
    drag.target?.classList.remove('over');target?.classList.add('over');drag.target=target
  }
  drag.before=null
  if(target?.classList.contains('row')){
    for(const card of target.querySelectorAll('.card')){
      if(card===drag.el)continue
      const rect=card.getBoundingClientRect()
      if(y<rect.top||y<rect.bottom&&x<rect.left+rect.width/2){drag.before=card.dataset.id;break}
    }
  }
}
function autoScroll(){
  if(!drag?.ghost)return
  const dy=drag.y<60?-12:drag.y>innerHeight-65?12:0
  if(dy){window.scrollBy(0,dy);track(drag.x,drag.y)}
  requestAnimationFrame(autoScroll)
}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.drag')
  if(!el||drag||e.button!==0)return
  suppress=false
  drag={el,x:e.clientX,y:e.clientY,id:e.pointerId}
})
document.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const x=e.clientX,y=e.clientY
  if(!drag.ghost){
    if(Math.hypot(drag.x-x,drag.y-y)<6)return
    drag.el.setPointerCapture(e.pointerId)
    drag.ghost=drag.el.cloneNode(true);drag.ghost.classList.add('ghost')
    document.body.append(drag.ghost);document.body.classList.add('moving')
    drag.el.classList.add('dragging')
    requestAnimationFrame(autoScroll)
  }
  drag.ghost.style.left=x+'px';drag.ghost.style.top=y+'px'
  drag.x=x;drag.y=y;track(x,y)
})
function stopDrag(e){
  if(!drag||e.pointerId!==drag.id)return
  const {el,target,before,ghost}=drag;drag=null
  if(!ghost)return
  suppress=true;setTimeout(()=>suppress=false,250)
  el.classList.remove('dragging');ghost.remove();document.body.classList.remove('moving')
  target?.classList.remove('over')
  if(e.type==='pointerup'&&target){
    if(el.dataset.sample)activateDemo()
    move(el.dataset.id,Number(target.dataset.row),before)
  }
}
document.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true)
document.addEventListener('pointerup',stopDrag)
document.addEventListener('pointercancel',stopDrag)
function download(blob,ext){
  const a=make('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download=state.title.replace(/[\\/:*?"<>|]/g,'-')+ext
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function templateBlob(){
  const data={...state,id:uid(),rows:state.rows.map(({name,color})=>({name,color,ids:[]}))}
  const encoded=JSON.stringify(data).replace(/</g,'\\u003c')
  const html='<!doctype html><html lang="ru"><head>'+
    ['meta[charset]','meta[name=viewport]','meta[name=theme-color]','title','link[rel=icon]','#style'].map(s=>$(s).outerHTML).join('')+
    '</head><body><script id="template" type="application/json">'+encoded+'<\/script>'+
    '<script id="portraits" type="application/json">[]<\/script>'+$('#ui').outerHTML+$('#code').outerHTML+'</body></html>'
  return new Blob([html],{type:'text/html;charset=utf-8'})
}
function shareFile(){
  download(templateBlob(),' — шаблон.html')
}
$('#share').onclick=()=>{
  if(busy)return notify('Дождись загрузки картинок')
  if(!state.cards.length){
    modal('Добавь персонажей','Выбрать файлы',()=>$('#files').click())
    paragraph('Загрузи картинки, чтобы собрать свой шаблон. Демонстрационные персонажи в него не попадут.')
    return
  }
  modal('Поделиться шаблоном','Скачать шаблон',shareFile)
  paragraph('В один HTML-файл войдут все твои персонажи ('+state.cards.length+'), их картинки, подписи и настройки рядов. Твои оценки останутся у тебя.')
  paragraph('Отправь файл друзьям. Им нужно скачать его и открыть в браузере. Интернет не нужен.')
  paragraph('Этот же файл можно загрузить обратно через «Открыть шаблон».')
  if(navigator.canShare&&navigator.share){
    const send=button('Отправить',async()=>{
      try{
        const file=new File([templateBlob()], 'Tierly.html',{type:'text/html'})
        if(!navigator.canShare({files:[file]}))throw Error()
        await navigator.share({files:[file]});dialog.close()
      }catch(e){if(e.name!=='AbortError'){send.remove();paragraph('На этом устройстве отправь скачанный HTML-файл вручную.')}}
    },'btn')
    if(navigator.canShare({files:[new File(['test'],'Tierly.html',{type:'text/html'})]}))bottom.prepend(send)
  }
}
function parseTemplate(text){
  const raw=text.match(/<script id="template" type="application\/json">([^<]+)<\/script>/)
  if(!raw)throw Error()
  const v=JSON.parse(raw[1])
  if(!Object.hasOwn(formats,v.ratio)||typeof v.title!=='string'||!v.rows.length||!v.cards.length)throw Error()
  const rows=v.rows.map(r=>{
    if(typeof r.name!=='string'||!/^#[0-9a-f]{6}$/i.test(r.color))throw Error()
    return {name:r.name.slice(0,28),color:r.color,ids:[]}
  })
  const cards=v.cards.map(c=>{
    if(typeof c.name!=='string'||!/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/]+=*$/i.test(c.src))throw Error()
    return {name:c.name.slice(0,60),src:c.src,id:uid()}
  })
  return {title:v.title.slice(0,80),rows,cards,ratio:v.ratio,captions:!!v.captions}
}
$('#open').onclick=()=>$('#import').click()
$('#import').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  try{
    const next=parseTemplate(await f.text())
    const apply=()=>{state=next;refresh()}
    if(state.cards.length)ask('Открыть шаблон?', '«'+next.title+'» заменит текущий черновик. Персонажей в файле — '+next.cards.length+'.','Открыть',apply)
    else apply()
  }catch{notify('Не удалось открыть файл. Выбери HTML-шаблон из Tierly.')}
}
async function exportPNG(){
  const btn=$('#png')
  btn.disabled=true
  try{
    await document.fonts.ready
    const width=1240, w=132, h=Math.round(w/formats[state.ratio]),gap=12, cols=7
    const rows=state.rows.map((r,i)=>{
      const cards=demo?(example[i]||[]).map(id=>({src:demoImages[id],name:names[id]})):r.ids.map(id=>state.cards.find(c=>c.id===id))
      return {...r,cards,height:Math.max(1,Math.ceil(cards.length/cols))*(h+gap)+gap}
    })
    const canvas=make('canvas')
    canvas.width=width;canvas.height=106+rows.reduce((n,r)=>n+r.height+2,0)
    if(canvas.height>32000)throw Error()
    const ctx=canvas.getContext('2d')
    const fill=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    const label=(s,x,y,sz,max,center=false)=>{
      ctx.fillStyle='white';ctx.textBaseline='middle';ctx.textAlign=center?'center':'left'
      ctx.font='800 '+sz+'px Manrope, sans-serif';ctx.fillText(s,x,y,max)
    }
    function wrap(text,max){
      const chars=Array.from(text.trim()),lines=[]
      while(chars.length){
        let n=Math.min(chars.length,max)
        if(chars.length>max){
          const space=chars.lastIndexOf(' ',max)
          if(space>max/3)n=space+1
        }
        lines.push(chars.splice(0,n).join('').trim())
      }
      return lines
    }
    fill('#111215',0,0,width,canvas.height);label(state.title,24,44,38,width-48)
    let top=84
    for(const r of rows){
      fill('#202124',22,top,width-44,r.height);fill(r.color,22,top,156,r.height)
      const lines=wrap(r.name,10)
      const step=Math.min(27,(r.height-8)/lines.length)
      lines.forEach((s,i)=>label(s,100,top+r.height/2+(i-(lines.length-1)/2)*step,r.name.length>4?Math.min(step-2,23):40,140,true))
      for(const [i,c] of r.cards.entries()){
        const img=await loadImage(c.src),x=194+i%cols*(w+gap), y=top+gap+Math.floor(i/cols)*(h+gap)
        const scale=Math.max(w/img.width,h/img.height)
        ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.clip()
        ctx.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale)
        if(state.captions&&c.name){
          const parts=wrap(c.name,Math.max(12,Math.ceil(c.name.length/2)))
          const dy=parts.length>2?14:18
          const depth=30+parts.length*dy
          const shade=ctx.createLinearGradient(0,y+h-depth,0,y+h)
          shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000e')
          fill(shade,x,y+h-depth,w,depth)
          parts.forEach((s,j)=>label(s,x+9,y+h-15-(parts.length-1-j)*dy,dy,w-18))
        }
        ctx.restore()
      }
      top+=r.height+2
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve))
    if(!blob)throw Error()
    download(blob,'.png')
  }catch{notify('Не удалось сохранить PNG. Попробуй уменьшить число рядов.')}
  finally{btn.disabled=false}
}
$('#png').onclick=()=>{
  const left=state.cards.filter(c=>rowOf(c.id)<0).length
  if(!demo&&left===state.cards.length)return notify('Сначала поставь хотя бы одного персонажа в ряд')
  if(left)ask('Скачать PNG?','На картинку попадут только персонажи в рядах. Осталось расставить — '+left+'.','Скачать',exportPNG)
  else exportPNG()
}
if(embedded){
  $('#new').hidden=true
  $('#upload').hidden=true
  $('#open').hidden=true
  $('#share').hidden=true
  $('#help').onclick=()=>{
    modal('Как расставить персонажей','Понятно')
    paragraph('Перетащи портрет в ряд или нажми на него и выбери оценку. Чтобы снять оценку, открой карточку и нажми «В список».')
    paragraph('Нажми «Скачать PNG», чтобы сохранить свою версию тир-листа картинкой.')
  }
}
document.body.inert=true
restore().then(()=>{refresh(false);document.body.inert=false})


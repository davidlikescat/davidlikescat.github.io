const STAGES={inbox:'검토 대기',go:'진행',draft:'초안',sched:'발행 예정',pub:'발행',check:'추가 확인',hold:'보류',pass:'제외'};
const TYPES={all:'전체',lead:'상품 리드',player:'선수 이야기',tour:'투어·대회'};
const KEY='celester-lead-state-v2';
let saved={};
try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(_){}
const ALL=WEEKS.flatMap(w=>w.items.map(x=>Object.assign(x,{week:w.id})));
// 이전 화면에서 고른 값을 옮겨 온다
try{
 if(!localStorage.getItem(KEY)){
  const old=JSON.parse(localStorage.getItem('celester-board-20270101'))||{};
  Object.keys(old).forEach(i=>{saved['w01-p'+String(+i+1).padStart(2,'0')]=old[i]});
 }
}catch(_){}
(window.DRAFTS||[]).forEach(d=>{const x=ALL.find(v=>v.id===d.lead);if(x){x.def='draft';x.draft=d.id}});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(_){}};
const stage=x=>(saved[x.id]&&saved[x.id].s)||x.def||'inbox';
const set=(id,k,v)=>{saved[id]=Object.assign({},saved[id],{[k]:v});save()};

const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const a=(href,text,cls,out)=>{const e=el('a',text,cls);e.href=href;if(out){e.target='_blank';e.rel='noopener'}return e};
const view=$('view');
const flag=t=>el('span',t||'확인 필요','flag');
const flagged=(tag,text,cls)=>{const e=el(tag,null,cls);text.split(/(\[확인 필요[^\]]*\])/).forEach(s=>{if(!s)return;e.append(s.startsWith('[확인 필요')?flag(s.slice(1,-1)):document.createTextNode(s))});return e};
const filter={type:'all',stage:'all'};

function menu(route){
 const s=$('side');s.textContent='';
 const b=el('div',null,'brand');b.append(el('span',null,'dot'),el('span','Celester'));s.append(b);
 const item=(h,t,cls,n)=>{const l=a(h,null,(cls||'')+(route===h?' on':''));l.append(el('span',t));if(n)l.append(el('b',String(n)));l.onclick=close;s.append(l)};
 item('#home','Home');
 s.append(el('h4','Weekly Leads'));
 WEEKS.slice().reverse().forEach(w=>item('#week/'+w.id,w.label,'sub',w.items.filter(x=>stage(x)==='inbox').length));
 s.append(el('h4','글감 관리'));
 item('#draft','Draft','',ALL.filter(x=>['go','draft','sched'].includes(stage(x))).length);
 item('#backup','백업·옮기기');
}
const close=()=>{document.body.classList.remove('open');$('veil').hidden=true};
$('burger').onclick=()=>{document.body.classList.add('open');$('veil').hidden=false};
$('veil').onclick=close;

function post(x){
 const p=a('#p/'+x.id,null,'post');
 let th;
 if(x.img&&x.img.length){th=el('img',null,x.cover?'thumb cover':'thumb');th.src=x.img[0];th.alt='';th.loading='lazy'}else th=el('div',x.word||TYPES[x.type],'thumb word');
 const t=el('div');
 const m=el('div');m.append(el('span',x.tag,'eyebrow'),el('span',STAGES[stage(x)],'state'));
 if(x.warn)m.append(flag());
 t.append(m,el('h3',x.t),el('div',x.n,'name'),el('div',x.st.find(t=>!t.startsWith('## ')),'teaser'));
 p.append(th,t);return p;
}
function hero(badge,title,sub){
 const h=el('div',null,'hero');h.append(el('span',badge,'badge'),el('h1',title),el('p',sub,'muted'));return h;
}
function chips(map,current,count,pick){
 const c=el('div',null,'chips');
 Object.entries(map).forEach(([k,v])=>{const b=el('button',v,k===current?'on':'');if(count)b.append(el('b',String(count(k))));b.onclick=()=>pick(k);c.append(b)});
 return c;
}

const opened=new Set();
function home(){
 const w=WEEKS[WEEKS.length-1];
 view.append(hero(w.label+' · '+w.range,'Celester Lead Board','골프 상품 글감과 선수, 대회 이야기를 주 단위로 모읍니다. 읽고, 고르고, 초안과 발행까지 관리합니다.'));
 [['player','선수 이야기'],['tour','투어·대회'],['lead','이번 주 추천 상품']].forEach(([k,title])=>{
  const list=w.items.filter(x=>x.type===k&&x.def!=='hold');
  view.append(el('h2',title+' '+list.length));
  const box=el('div');view.append(box);
  const btn=el('button',null,'loadmore');
  const fill=()=>{box.textContent='';(opened.has(k)?list:list.slice(0,3)).forEach(x=>box.append(post(x)));btn.textContent=opened.has(k)?'접기':'더보기 (+'+(list.length-3)+')'};
  btn.onclick=()=>{const was=opened.delete(k);if(!was)opened.add(k);fill();if(was)box.previousSibling.scrollIntoView({block:'start'})};
  fill();if(list.length>3)view.append(btn);
 });
 const more=a('#week/'+w.id,w.label+' 전체 보기','post');view.append(more);
}
function week(id){
 const w=WEEKS.find(v=>v.id===id)||WEEKS[WEEKS.length-1];
 view.append(hero(w.range,w.label,w.intro));
 const typed=()=>w.items.filter(x=>filter.type==='all'||x.type===filter.type);
 view.append(chips(TYPES,filter.type,k=>w.items.filter(x=>k==='all'||x.type===k).length,k=>{filter.type=k;render(true)}));
 view.append(chips(Object.assign({all:'모든 상태'},STAGES),filter.stage,k=>typed().filter(x=>k==='all'||stage(x)===k).length,k=>{filter.stage=k;render(true)}));
 const list=typed().filter(x=>filter.stage==='all'||stage(x)===filter.stage);
 list.forEach(x=>view.append(post(x)));
 if(!list.length)view.append(el('p','이 조건에 맞는 글감이 아직 없습니다.','muted'));
}
function detail(id){
 const i=ALL.findIndex(x=>x.id===id);if(i<0)return home();
 const x=ALL[i],w=WEEKS.find(v=>v.id===x.week),art=el('article');
 art.append(a('#week/'+w.id,'← '+w.label,'state'));
 const m=el('p');m.style.marginTop='18px';m.append(el('span',x.tag,'eyebrow'));
 art.append(m,el('h1',x.t),el('div',x.n,'name'));
 if(x.warn){const n=el('div',null,'note');n.append(flag(),' '+x.warn);art.append(n)}
 const split=x.type==='lead'&&x.img&&x.img.length>1;
 const figs=[...(split?x.img.slice(1).map(src=>({src,cap:x.n+' · 상품 사진 (게시 허락 전)',url:x.u})):[]),...(x.figs||[])];
 if(x.img&&x.img.length){const p=el('div',null,'pics');(split?x.img.slice(0,1):x.img).forEach(src=>{const g=el('img');g.src=src;g.alt=x.n;g.onerror=()=>g.remove();p.append(g)});art.append(p)}
 if(x.credit)art.append(a(x.credit.url,x.credit.text,'credit',true));
 const figure=f=>{const g=el('figure'),m=el('img');m.src=f.src;m.alt=f.cap;m.loading='lazy';m.onerror=()=>g.remove();const c=el('figcaption');c.append(a(f.url,f.cap,'',true));g.append(m,c);return g};
 let head=0;
 const free=figs.filter(f=>f.at===undefined);
 const endSection=()=>{const here=figs.filter(f=>f.at===head-1);here.forEach(f=>art.append(figure(f)));if(!here.length&&head>0&&free.length)art.append(figure(free.shift()))};
 x.st.forEach(t=>{if(t.startsWith('## ')){endSection();head++;art.append(el('h2',t.slice(3),'sub'))}else art.append(el('p',t,'story'))});
 endSection();
 [...free,...figs.filter(f=>f.at>=head)].forEach(f=>art.append(figure(f)));
 if(x.pitch){const n=el('section',null,'pitch');n.append(el('h2','편집장 노트'),el('h4','제목 후보'));const u=el('ul');x.pitch.titles.forEach(v=>u.append(el('li',v)));n.append(u,el('h4','이렇게 풀면 좋습니다'),el('p',x.pitch.angle),el('h4','발행 전 확인'),el('p',x.pitch.check));art.append(n)}
 const l=el('div',null,'links');if(x.u)l.append(a(x.u,'상품 보기','',true));x.s.forEach((s,j)=>l.append(a(s,'출처 '+(j+1),'',true)));art.append(l);
 const box=el('div',null,'manage');box.append(el('div','글감 상태','muted'),chips(STAGES,stage(x),null,k=>{set(x.id,'s',k);render(true)}));
 const note=el('input');note.placeholder='의견이나 메모';note.value=(saved[x.id]&&saved[x.id].m)||'';note.oninput=()=>set(x.id,'m',note.value);
 const day=el('input');day.type='date';day.value=(saved[x.id]&&saved[x.id].d)||'';day.onchange=()=>set(x.id,'d',day.value);
 box.append(note,el('div','발행 예정일','muted'),day);art.append(box);
 if(x.draft)art.insertBefore(a('#d/'+x.draft,'작성된 초안 보기 →','post'),box);
 const n=el('div',null,'nav2');
 n.append(i>0?a('#p/'+ALL[i-1].id,'← 이전 글','state'):el('span'),i<ALL.length-1?a('#p/'+ALL[i+1].id,'다음 글 →','state'):el('span'));
 art.append(n);view.append(art);
}
function draft(){
 view.append(hero('글감 관리','Draft','진행으로 고른 글감이 초안, 발행 예정, 발행으로 옮겨 갑니다.'));
 ['draft','go','sched','pub'].forEach(s=>{
  const list=ALL.filter(x=>stage(x)===s||(s==='draft'&&x.draft&&!['go','draft','sched','pub'].includes(stage(x))));
  view.append(el('h2',STAGES[s]+' '+list.length));
  list.sort((p,q)=>((saved[p.id]||{}).d||'9').localeCompare((saved[q.id]||{}).d||'9'));
  list.forEach(x=>{const p=post(x),d=(saved[x.id]||{}).d,w=(window.DRAFTS||[]).find(v=>v.id===x.draft);
   if(w){p.href='#d/'+w.id;const b=p.lastChild;b.querySelector('h3').textContent=w.title;b.append(el('span','원고 열기 · 사진 배치 · 본문 '+w.count+'자','eyebrow'),flag())}if(d)p.lastChild.append(el('div','발행 예정일 '+d,'name'));view.append(p)});
  if(!list.length)view.append(el('p','아직 없습니다.','muted'));
 });
 view.append(el('h2','이전에 만든 원고 페이지'));
 [['1월 2주차 초안 7건','https://davidlikescat.github.io/20261231_celester-jan-week2-preview/'],
  ['노리턴클럽 헤드커버 샘플','https://davidlikescat.github.io/20270101_celester-noreturnclub-headcover-sample/','2월 2일 발행 전에 상품 재고를 다시 봐야 합니다.'],
  ['썬마운틴 헤드커버 샘플','https://davidlikescat.github.io/20270101_celester-sunmountain-headcover-sample/']]
 .forEach(([t,u,w])=>{const l=a(u,null,'post',true),b=el('div');b.append(el('h3',t));if(w){const n=el('div',null,'note');n.append(flag(),' '+w);b.append(n)}l.append(b);view.append(l)});
}
function draftView(id){
 const d=(window.DRAFTS||[]).find(v=>v.id===id);if(!d)return draft();
 const art=el('article');art.append(a('#draft','← Draft','state'));
 const m=el('p');m.style.marginTop='18px';m.append(el('span','초안','eyebrow'),el('span','본문 '+d.count+'자 · '+d.date,'state'));
 art.append(m,el('h1',d.title),el('div','제목 후보: '+d.alts.join(' / '),'name'));
 d.blocks.forEach(([t,v,c])=>{
  if(t==='img'){const g=el('figure'),i=el('img');i.src=v;i.alt=c;i.loading='lazy';g.append(i,el('figcaption',c+' · 게시 허락 전 사진'));art.append(g)}
  else if(t==='note')art.append(el('div',v,'note'));
  else art.append(flagged('p',v,'story pre'));
 });
 const box=el('section',null,'pitch');const hh=el('h2','발행 전 ');hh.append(flag());box.append(hh);const u=el('ul');d.check.forEach(v=>u.append(el('li',v)));box.append(u);art.append(box);
 const copy=el('button','본문 복사','primary');
 copy.onclick=async()=>{const text=d.title+'\n\n'+d.blocks.map(([t,v,c])=>t==='p'?v:t==='img'?'[사진: '+c+']':'['+v+']').join('\n\n');
  try{await navigator.clipboard.writeText(text);copy.textContent='복사했습니다'}catch(_){const o=el('textarea');o.value=text;art.append(o);o.select()}};
 const l=el('div',null,'links');l.append(a('#p/'+d.lead,'원래 글감 보기'),a(d.src,'출처','',true));const op=el('div',null,'manage'),ta=el('textarea');op.append(el('h2','편집장 의견'),el('div','제목, 고칠 문장, 빼거나 더할 내용을 한꺼번에 적어 주세요. 이 기기에 자동 저장됩니다.','muted'));
 ta.value=(saved[d.id]&&saved[d.id].m)||'';ta.placeholder='의견을 적어 주세요';ta.oninput=()=>set(d.id,'m',ta.value);
 const send=el('button','의견 복사','primary');send.onclick=async()=>{if(!ta.value.trim()){send.textContent='의견을 먼저 적어 주세요';return}try{await navigator.clipboard.writeText('[초안 의견] '+d.title+'\n'+ta.value);send.textContent='복사했습니다'}catch(_){ta.select()}};
 op.append(ta,send);art.append(copy,op,l);view.append(art);
}
function backup(){
 view.append(hero('설정','백업·옮기기','상태와 메모는 이 기기의 브라우저에만 저장됩니다. 다른 기기나 다른 사람에게 넘길 때 아래 글을 복사해 붙여 넣으세요.'));
 const out=el('textarea');out.value=JSON.stringify(saved);out.readOnly=true;
 const copy=el('button','내 상태 복사','primary');copy.onclick=async()=>{try{await navigator.clipboard.writeText(out.value);copy.textContent='복사했습니다'}catch(_){out.select()}};
 const inp=el('textarea');inp.placeholder='받은 글을 여기에 붙여 넣기';
 const load=el('button','가져오기 (같은 글감은 덮어씀)','primary');
 load.onclick=()=>{try{const v=JSON.parse(inp.value);if(!v||typeof v!=='object'||Array.isArray(v))throw 0;
  Object.keys(v).forEach(k=>{if(ALL.some(x=>x.id===k)||(window.DRAFTS||[]).some(x=>x.id===k))saved[k]=v[k]});save();render(true);load.textContent='가져왔습니다'}catch(_){load.textContent='형식이 맞지 않습니다'}};
 view.append(el('h2','내보내기'),out,copy,el('h2','가져오기'),inp,load);
}
function render(keep){
 const y=scrollY,h=location.hash||'#home',[r,arg]=h.slice(1).split('/');
 view.textContent='';
 if(r==='week')week(arg);else if(r==='p')detail(arg);else if(r==='draft')draft();else if(r==='d')draftView(arg);else if(r==='backup')backup();else home();
 menu(h);
 scrollTo(0,keep===true?y:0);
}
addEventListener('hashchange',()=>{close();render()});
render();

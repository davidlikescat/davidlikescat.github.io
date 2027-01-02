const STAGES={inbox:'검토 대기',draft:'초안',review:'검수',pub:'발행',hold:'보류',pass:'드랍'};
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
Object.values(saved).forEach(v=>{if(v&&v.s==='sched')v.s='review';if(v&&v.s==='go')v.s='draft';if(v&&v.s==='check')v.s='hold'});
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
 item('#draft','Draft','',ALL.filter(x=>['draft','review'].includes(stage(x))).length);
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
 const m=el('div');m.append(el('span',x.tag,'eyebrow'),el('span',STAGES[stage(x)],'state s-'+stage(x)));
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
 const box=el('div',null,'manage'),cur=stage(x),row=el('div',null,'steps');
 const go=(label,cls,s)=>{const b=el('button',label,cls);b.onclick=()=>{saved[x.id]=Object.assign({},saved[x.id],{s,back:s==='inbox'});save();render(true)};row.append(b)};
 if(['draft','review','pub'].includes(cur)){
  box.append(el('h2','Draft 메뉴로 넘긴 글감'),el('div','지금 단계: '+STAGES[cur]+(x.draft?'':' · 원고 작성 전'),'muted'));
  row.append(a(x.draft?'#d/'+x.draft:'#draft','Draft에서 보기 →','btn primary'));go('글감으로 되돌리기','','inbox');
 }else{
  box.append(el('h2','이 글감을 어떻게 할까요'),el('div',cur==='inbox'?'초안으로 넘기면 Draft 메뉴로 이동합니다.':STAGES[cur]+' 상태입니다. 같은 버튼을 다시 누르면 풀립니다.','muted'));
  go('초안으로 넘기기 →','primary','draft');
  go('보류',cur==='hold'?'on':'',cur==='hold'?'inbox':'hold');
  go('드랍',cur==='pass'?'on':'drop',cur==='pass'?'inbox':'pass');
 }
 const note=el('input');note.placeholder='의견이나 메모';note.value=(saved[x.id]&&saved[x.id].m)||'';note.oninput=()=>set(x.id,'m',note.value);
 box.append(row,note);art.append(box);
 if(x.draft)art.insertBefore(a('#d/'+x.draft,'작성된 초안 보기 →','post'),box);
 const n=el('div',null,'nav2');
 n.append(i>0?a('#p/'+ALL[i-1].id,'← 이전 글','state'):el('span'),i<ALL.length-1?a('#p/'+ALL[i+1].id,'다음 글 →','state'):el('span'));
 art.append(n);view.append(art);
}
function draft(){
 view.append(hero('글감 관리','Draft','초안 → 검수 → 발행 순서로 넘기고, 내지 않을 글은 드랍합니다.'));
 ['draft','review','pub','pass'].forEach(s=>{
  const list=ALL.filter(x=>(stage(x)===s&&(s!=='pass'||x.draft))||(s==='draft'&&x.draft&&stage(x)==='inbox'&&!(saved[x.id]||{}).back));
  view.append(el('h2',STAGES[s]+' '+list.length));
  list.forEach(x=>{const p=post(x),w=(window.DRAFTS||[]).find(v=>v.id===x.draft);
   if(w){p.href='#d/'+w.id;const b=p.lastChild;b.querySelector('h3').textContent=w.title;b.append(el('span','원고 열기 · 사진 배치 · 본문 '+w.count+'자','eyebrow'),flag())}if(!w&&s!=='pass')p.lastChild.append(el('span','원고 작성 전','state'));view.append(p)});
  if(!list.length)view.append(el('p','아직 없습니다.','muted'));
 });
 view.append(el('h2','이전에 만든 원고 페이지'));
 [['1월 2주차 초안 7건','https://davidlikescat.github.io/20261231_celester-jan-week2-preview/'],
  ['노리턴클럽 헤드커버 샘플','https://davidlikescat.github.io/20270101_celester-noreturnclub-headcover-sample/','2월 2일 발행 전에 상품 재고를 다시 봐야 합니다.'],
  ['썬마운틴 헤드커버 샘플','https://davidlikescat.github.io/20270101_celester-sunmountain-headcover-sample/']]
 .forEach(([t,u,w])=>{const l=a(u,null,'post',true),b=el('div');b.append(el('h3',t));if(w){const n=el('div',null,'note');n.append(flag(),' '+w);b.append(n)}l.append(b);view.append(l)});
}
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(bytes,T)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
const pack=async o=>{const raw=new TextEncoder().encode(JSON.stringify(o));return window.CompressionStream?'z'+b64(await pipe(raw,CompressionStream)):'p'+b64(raw)};
const unpack=async s=>{let u=unb64(s.slice(1));if(s[0]==='z')u=await pipe(u,DecompressionStream);return JSON.parse(new TextDecoder().decode(u))};
const now=()=>{const t=new Date(),z=n=>String(n).padStart(2,'0');return (t.getMonth()+1)+'/'+t.getDate()+' '+z(t.getHours())+':'+z(t.getMinutes())};
const strmap=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([,v])=>typeof v==='string'||v===true));

function draftView(arg){
 const [id,query]=String(arg||'').split('?');
 const d=(window.DRAFTS||[]).find(v=>v.id===id);if(!d)return draft();
 const lead=ALL.find(v=>v.id===d.lead);
 const S=()=>saved[d.id]||{};
 const title=()=>S().t||d.title;
 const text=i=>(S().e||{})[i]??d.blocks[i][1];
 const note=i=>(S().c||{})[i]||'';
 const hidden=i=>!!(S().x||{})[i];
 const put=(k,i,v)=>{const o=Object.assign({},S()[k]);if(v===''||v===false)delete o[i];else o[i]=v;set(d.id,k,o)};
 const body=()=>d.blocks.map((b,i)=>b[0]==='p'&&!hidden(i)?text(i):'').filter(Boolean);
 const length=()=>{const t=body().join('\n');const end=t.indexOf('해외 구매대행 주문 방법');return (end<0?t:t.slice(0,end)).replace(/ ?\[확인 필요[^\]]*\]/g,'').trim().length};
 const open=()=>body().join('\n').split('[확인 필요').length-1;
 const report=()=>{
  const out=['[셀레스터 초안 검수] '+title(),'상태: '+STAGES[stage(lead)]+' · 본문 '+length()+'자 · 확인 필요 '+open()+'건',''];
  d.blocks.forEach(([t,v,c],i)=>{
   if(t==='p'&&!hidden(i))out.push(text(i));
   else if(t==='img')out.push(hidden(i)?'(사진 빼기: '+c+')':'[사진: '+c+']\n'+v);
   if(note(i))out.push('  >> 코멘트: '+note(i));
   out.push('');
  });
  if(S().m)out.push('[전체 의견]',S().m);
  return out.join('\n').replace(/\n{3,}/g,'\n\n');
 };

 const art=el('article');art.append(a('#draft','← Draft','state'));

 if(query&&query.startsWith('x=')){
  const bar=el('div','공유받은 수정본을 확인하는 중입니다.','note');art.append(bar);
  unpack(query.slice(2)).then(p=>{
   if(!p||p.id!==d.id)throw 0;
   bar.textContent='';bar.append(el('div','수정본을 받았습니다'+(STAGES[p.s]?' · 보낸 상태: '+STAGES[p.s]:'')+'. 불러오면 이 기기의 수정 내용을 덮어씁니다.'));
   const ok=el('button','수정본 불러오기','primary'),no=el('button','무시하기','primary');no.style.marginLeft='8px';
   ok.onclick=()=>{const v=p.v||{};saved[d.id]={t:typeof v.t==='string'?v.t:'',e:strmap(v.e),c:strmap(v.c),x:strmap(v.x),m:typeof v.m==='string'?v.m:''};
    if(STAGES[p.s])saved[d.lead]=Object.assign({},saved[d.lead],{s:p.s});save();location.hash='#d/'+d.id};
   no.onclick=()=>{location.hash='#d/'+d.id};
   bar.append(ok,no);
  }).catch(()=>{bar.textContent='공유 링크를 읽지 못했습니다. 링크가 잘렸는지 확인해 주세요.'});
 }

 const flow=el('div',null,'manage'),steps=el('div',null,'path'),cur=stage(lead);
 const move=s=>{
  if(s==='pub'&&open()&&!confirm('확인 필요 표시가 '+open()+'건 남아 있습니다. 그래도 발행으로 넘길까요?'))return;
  const h=((saved[d.lead]||{}).h||[]).concat([[s,now()]]).slice(-8);
  saved[d.lead]=Object.assign({},saved[d.lead],{s,h});save();render(true);
 };
 const log=(saved[d.lead]||{}).h||[],done=cur==='pub'||cur==='pass',reviewed=cur==='review'||cur==='pub'||log.some(h=>h[0]==='review');
 const step=(label,cls,fn)=>{const b=el('button',label,cls);if(fn)b.onclick=fn;else b.disabled=true;steps.append(b)};
 step(cur==='draft'?'초안':'✓ 초안',cur==='draft'?'now':'past',()=>move('draft'));
 step(cur==='review'?'검수':reviewed?'✓ 검수':'검수',cur==='review'?'now':reviewed?'past':'next',()=>move('review'));
 step(cur==='pub'?'✓ 발행':cur==='pass'?'✕ 드랍':'발행 / 드랍',cur==='pub'?'won':cur==='pass'?'lost':'next');
 const act=el('div',null,'steps');
 const action=(label,cls,s)=>{const b=el('button',label,cls);b.onclick=()=>move(s);act.append(b)};
 if(cur==='draft'){action('검수 시작 →','primary','review');action('드랍','drop','pass')}
 else if(cur==='review'){action('발행','primary','pub');action('드랍','drop','pass')}
 else action('검수로 되돌리기','','review');
 const guide={draft:'원고를 읽고 검수를 시작하세요.',review:'고치고 코멘트를 남긴 뒤, 발행할지 드랍할지 정해 주세요.',pub:'블로그에 올린 글입니다. 이 글감의 작업은 끝났습니다.',pass:'드랍한 원고입니다. 작업을 끝냅니다.'};
 flow.append(el('h2','진행 단계'),steps,el('div',guide[cur]||'단계를 골라 주세요.','muted'),act);
 if(log.length)flow.append(el('div','기록: '+log.filter(h=>STAGES[h[0]]).map(([s,t])=>STAGES[s]+' '+t).join(' → '),'muted'));
 art.append(flow);

 const editing=filter.edit===d.id;
 const head=el('p');head.style.marginTop='18px';
 const count=el('span',null,'state');const recount=()=>{count.textContent='본문 '+length()+'자 · '+d.date};recount();
 head.append(el('span',STAGES[cur]||'초안','eyebrow'),count);art.append(head);
 const toggle=el('button',editing?'편집 마치기':'본문 편집',editing?'on':'');toggle.onclick=()=>{filter.edit=editing?null:d.id;render(true)};art.append(toggle);

 const area=(value,onInput)=>{const t=el('textarea',null,'edit');t.value=value;const fit=()=>{t.style.height='auto';t.style.height=t.scrollHeight+4+'px'};t.oninput=()=>{onInput(t.value);fit()};setTimeout(fit);return t};
 const commentBox=(i,label)=>{
  const w=el('div',null,'cmt');
  const show=()=>{w.textContent='';const t=el('textarea');t.placeholder=label+'에 남길 코멘트';t.value=note(i);t.oninput=()=>put('c',i,t.value);w.append(t)};
  if(note(i))show();else{const b=el('button','+ '+label+' 코멘트','mini');b.onclick=()=>{show();w.firstChild.focus()};w.append(b)}
  return w;
 };
 if(editing){const t=el('input');t.value=title();t.oninput=()=>set(d.id,'t',t.value);art.append(t)}
 else art.append(el('h1',title()));
 art.append(el('div','제목 후보: '+d.alts.join(' / '),'name'));

 d.blocks.forEach(([t,v,c],i)=>{
  if(t==='img'){
   const g=el('figure',null,hidden(i)?'off':''),m=el('img');m.src=v;m.alt=c;m.loading='lazy';g.append(m,el('figcaption',c+' · 게시 허락 전 사진'+(hidden(i)?' · 빼기로 표시함':'')));
   const out=el('button',hidden(i)?'사진 다시 넣기':'사진 빼기','mini');out.onclick=()=>{put('x',i,!hidden(i));render(true)};
   art.append(g,out,commentBox(i,'사진'));
  }else if(t==='p'){
   art.append(editing?area(text(i),val=>{put('e',i,val===v?'':val);recount()}):flagged('p',text(i),'story pre'),commentBox(i,'문단'));
  }else art.append(el('div',v,'note'));
 });
 if(editing){const undo=el('button','원본으로 되돌리기','mini');undo.onclick=()=>{if(!confirm('고친 본문과 제목을 원본으로 되돌릴까요? 코멘트는 남습니다.'))return;set(d.id,'e',{});set(d.id,'t','');render(true)};art.append(undo)}

 const box=el('section',null,'pitch');const hh=el('h2','발행 전 ');hh.append(flag());box.append(hh);const u=el('ul');d.check.forEach(v=>u.append(el('li',v)));box.append(u);art.append(box);

 const op=el('div',null,'manage'),ta=el('textarea');op.append(el('h2','편집장 의견'),el('div','전체에 대한 의견을 적어 주세요. 이 기기에 자동 저장됩니다.','muted'));
 ta.value=S().m||'';ta.placeholder='의견을 적어 주세요';ta.oninput=()=>set(d.id,'m',ta.value);op.append(ta);art.append(op);

 const share=el('div',null,'manage');share.append(el('h2','보내기'),el('div','본문, 사진 주소, 코멘트를 함께 보냅니다. 상대가 이어서 고치려면 수정본 링크를 보내 주세요.','muted'));
 const row=el('div',null,'steps'),msg=el('div','', 'muted');
 const clip=async(v,ok)=>{try{await navigator.clipboard.writeText(v);msg.textContent=ok}catch(_){const t=el('textarea');t.value=v;share.append(t);t.select();msg.textContent='아래 글을 길게 눌러 복사해 주세요.'}};
 const btn=(label,fn,cls)=>{const b=el('button',label,cls);b.onclick=fn;row.append(b)};
 const link=async()=>location.origin+location.pathname+'#d/'+d.id+'?x='+await pack({id:d.id,s:stage(lead),v:S()});
 btn('공유하기',async()=>{const v=report();if(navigator.share){try{await navigator.share({title:title(),text:v})}catch(_){}}else clip(v,'복사했습니다. 붙여 넣어 보내 주세요.')},'primary');
 btn('메일로 보내기',()=>{location.href='mailto:?subject='+encodeURIComponent('[셀레스터 초안 검수] '+title())+'&body='+encodeURIComponent(report())});
 btn('수정본 링크 복사',async()=>{
  const ok='링크를 복사했습니다. 받은 사람이 열면 수정본을 불러올 수 있습니다.';
  try{await navigator.clipboard.write([new ClipboardItem({'text/plain':link().then(v=>new Blob([v],{type:'text/plain'}))})]);msg.textContent=ok}
  catch(_){clip(await link(),ok)}
 });
 btn('내용 복사',()=>clip(report(),'복사했습니다.'));
 share.append(row,msg);art.append(share);
 const l=el('div',null,'links');l.append(a('#p/'+d.lead,'원래 글감 보기'),a(d.src,'출처','',true));art.append(l);view.append(art);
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

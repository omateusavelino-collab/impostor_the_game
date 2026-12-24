'use strict';
/* ========= util ========= */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[rnd(a.length)];
const pickW=l=>{const t=l.reduce((s,x)=>s+x[1],0);let r=rnd(t);for(const[x,w]of l){if(r<w)return x;r-=w}return l[0][0]};
const uid=()=>Math.random().toString(36).slice(2,9);
const NCOL=12;
const VERSION='1.1.0';

/* ========= ícones (traço, sem emoji) ========= */
const IC={
 back:'<path d="M15 5l-7 7 7 7"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 tune:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 book:'<path d="M5 4.5A1.5 1.5 0 016.5 3H19v14H6.5A1.5 1.5 0 005 18.5v-14z"/><path d="M5 18.5A2.5 2.5 0 007.5 21H19v-4"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 01-8 0V4z"/><path d="M8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8M10 17h4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 pause:'<path d="M9 5v14M15 5v14"/>',
 play:'<path d="M8 5l11 7-11 7V5z"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.2A5 5 0 0121.5 19"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/>',
 up:'<path d="M6 15l6-6 6 6"/>',
 down:'<path d="M6 9l6 6 6-6"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
 pair:'<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
 help:'<path d="M9 9a3 3 0 116 0c0 2-3 2.5-3 4.5"/><path d="M12 18v.5"/>',
 shuffle:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 crown:'<path d="M4 8l4 4 4-6 4 6 4-4-2 11H6L4 8z"/>',
 home:'<path d="M4 11l8-7 8 7v9H4v-9zM10 20v-6h4v6"/>',
 repeat:'<path d="M4 12a8 8 0 0114-5l2 2M20 12a8 8 0 01-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>',
 vote:'<path d="M4 14h16v6H4zM8 14l2-9h4l2 9"/>',
 import:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 eyeoff:'<path d="M3 3l18 18M10.6 5.1A9.6 9.6 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 3.9M6.6 6.6A17 17 0 002 12s4 7 10 7a9.5 9.5 0 004.4-1.1"/>'
};
const ico=(n,cls='')=>`<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;

/* ========= store ========= */
const DEF={v:2,settings:{sound:true,vib:true,rm:false,anti:60},players:[],groups:[],
 cfg:{cats:['basico','comida','animais','lugares','objetos'],mode:'classico',imp:1,diff:'normal',timer:180,vote:'unico',voltas:1,firstCiv:true,partners:true,survival:false},
 scores:{},stats:{rounds:0,civ:0,imp:0},history:[],recent:[],qbag:[],lastQT:'',custom:[],tut:false};
let S;
try{S=Object.assign(JSON.parse(JSON.stringify(DEF)),JSON.parse(localStorage.getItem('impostor')||'{}'))}catch(e){S=JSON.parse(JSON.stringify(DEF))}
S.cfg=Object.assign({},DEF.cfg,S.cfg);S.settings=Object.assign({},DEF.settings,S.settings);
delete S.cfg.hint; if(!['easy','normal','hard'].includes(S.cfg.diff))S.cfg.diff='normal';
const fixP=(p,i)=>{if(typeof p.c!=='number')p.c=i%NCOL;delete p.color;delete p.emoji;return p};
S.players.forEach(fixP);S.groups.forEach(g=>g.players.forEach(fixP));
S.custom.forEach(c=>delete c.emoji);
const save=()=>{try{localStorage.setItem('impostor',JSON.stringify(S))}catch(e){}};
document.body.classList.toggle('rm',!!S.settings.rm);

/* ========= packs ========= */
function parse(w){const seen=new Set();return String(w||'').split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(x=>x[0]&&!seen.has(x[0].toLowerCase())&&seen.add(x[0].toLowerCase())).map(([w,h,s])=>({w,h:h||'',s:s||''}))}
const BASE=PACKS.map(p=>({id:p.id,name:p.name,words:parse(p.w)}));
const allPacks=()=>BASE.concat(S.custom.map(c=>({id:c.id,name:c.name,custom:true,words:parse(c.w)})));
const packById=id=>allPacks().find(p=>p.id===id);

/* ========= som e vibração ========= */
let AC=null;
function ac(){if(!S.settings.sound)return null;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return null}return AC}
function tone(f,d,type='sine',v=.15,t0=0,slide){const a=ac();if(!a)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
function noise(d,v=.2,t0=0,fq=1200){const a=ac();if(!a)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+t0;f.type='bandpass';f.frequency.value=fq;s.buffer=b;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(a.destination);s.start(t)}
const SFX={
 click:()=>tone(620,.05,'sine',.07),
 flip:()=>{noise(.16,.16,0,1800);tone(300,.14,'sine',.05,0,700)},
 tick:()=>tone(1000,.04,'square',.05),
 alarm:()=>{for(let i=0;i<3;i++)tone(880,.18,'square',.09,i*.25)},
 drum:()=>{let t=0;for(let i=0;i<22;i++){noise(.06,.25,t,200);t+=Math.max(.04,.16-i*.006)}},
 win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.14,i*.12)),
 lose:()=>{tone(220,.5,'sawtooth',.12,0,110);tone(233,.5,'sawtooth',.08,0,116)},
 sting:()=>{[392,494,587].forEach(f=>tone(f,.6,'triangle',.1))},
 buzz:()=>tone(140,.35,'sawtooth',.12,0,90),
 stamp:()=>{noise(.12,.3,0,300);tone(110,.2,'sine',.2,0,60)}
};
function vib(ms){if(!S.settings.vib)return;try{if(window.Android&&Android.vibrate)Android.vibrate(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
function vibPattern(arr){let t=0;arr.forEach((ms,i)=>{if(i%2===0)setTimeout(()=>vib(ms),t);t+=ms})}

/* ========= navegação ========= */
let stack=[],cur=null,G=null,timerInt=null,advOpen=false;
const SCREENS={},AFTER={},ACT={},SCLS={};
const GAMESCR=['reveal','clues','discuss','vote','suspense','last','interim'];
function go(name,p,back){clearInterval(timerInt);cur={name,p};if(!back)stack.push(cur);
 const cls=SCLS[name]?SCLS[name](p||{}):'';
 $('#app').innerHTML=`<div class="screen ${back?'back':''} ${cls}" id="scr" tabindex="-1">${SCREENS[name](p||{})}</div>`;
 if(AFTER[name])AFTER[name](p||{});
 const s=$('#scr');if(s)s.focus({preventScroll:true})}
function rerender(){const b=$('#scr .body'),st=b?b.scrollTop:0;const vals={};document.querySelectorAll('#scr input,#scr textarea').forEach(i=>{if(i.id)vals[i.id]=i.value});
 const s=$('#scr');s.style.animation='none';s.innerHTML=SCREENS[cur.name](cur.p||{});
 Object.keys(vals).forEach(id=>{const i=document.getElementById(id);if(i)i.value=vals[id]});
 if(AFTER[cur.name])AFTER[cur.name](cur.p||{});const nb=$('#scr .body');if(nb)nb.scrollTop=st}
function back(){if(!$('#modal').classList.contains('hidden')){closeModal();return}
 if(G&&GAMESCR.includes(cur.name)){confirmQuit();return}
 if(cur.name==='result'){home();return}
 stack.pop();const prev=stack[stack.length-1];if(!prev){if(window.Android&&Android.exit)Android.exit();else go('home');return}go(prev.name,prev.p,true)}
window.__back=back;
function home(){G=null;stack=[];go('home')}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;SFX.click();const f=ACT[el.dataset.a];if(f)f(el.dataset.v,el,e)});
function toast(msg,undo){const t=$('#toast');t.innerHTML=`<span>${esc(msg)}</span>`+(undo?'<button type="button" id="tu">Desfazer</button>':'');t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3200);if(undo)$('#tu').onclick=()=>{undo();t.classList.remove('show')}}
let modalClose=null;
function modal(html,onClose){const m=$('#modal');m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;m.classList.remove('hidden');modalClose=onClose||null;m.onclick=e=>{if(e.target===m)closeModal()}}
function closeModal(){const f=modalClose;modalClose=null;$('#modal').classList.add('hidden');if(f)f()}
function confirmQuit(){modal(`<h3>Sair da partida?</h3><p>O progresso desta rodada será perdido. O placar continua salvo.</p><button class="btn" data-a="closeModal" type="button">Continuar jogando</button><button class="btn sec" data-a="quit" type="button">Sair</button>`)}
const topbar=(t,o={})=>{const l=o.left===null?'<span style="width:48px"></span>':`<button class="iconbtn" type="button" data-a="back" aria-label="${o.left==='close'?'Sair da partida':'Voltar'}">${ico(o.left==='close'?'close':'back')}</button>`;return `<div class="top">${l}<h2>${t}</h2>${o.right||''}</div>`};
const av=(p,sz='')=>`<span class="av ${sz}" style="--c:var(--pc${p.c%NCOL})" aria-hidden="true">${esc([...p.name.trim()][0]||'?')}</span>`;
const P=id=>S.players.find(p=>p.id===id)||{name:'?',c:11};
const nextColor=()=>{const used=S.players.map(p=>p.c);for(let i=0;i<NCOL;i++)if(!used.includes(i))return i;return S.players.length%NCOL};
ACT.back=back;ACT.closeModal=closeModal;ACT.quit=()=>{closeModal();home()};ACT.go=v=>go(v);

/* ========= home ========= */
SCREENS.home=()=>{const can=S.players.length>=3;const names=S.players.slice(0,3).map(p=>esc(p.name)).join(', ')+(S.players.length>3?' e mais '+(S.players.length-3):'');
 return `<div class="home" style="display:flex;flex-direction:column;flex:1;min-height:0">
 <div class="bar"><button class="iconbtn" type="button" data-a="go" data-v="settings" aria-label="Ajustes">${ico('tune')}</button></div>
 <div class="mid">
  <div class="wordmark" aria-label="Impostor">Impostor<span class="cover" aria-hidden="true"></span></div>
  <p class="lead">Todo mundo sabe a palavra. Menos um.</p>
  <div class="bars" aria-hidden="true"><i></i><i></i><i></i></div>
 </div>
 <div class="acts">
  ${can?`<button class="quick" type="button" data-a="again"><span class="stack">${S.players.slice(0,4).map(p=>av(p,'sm')).join('')}</span><span><b>Jogar de novo</b><span class="small">${names}</span></span></button>`:''}
  <button class="btn big" type="button" data-a="play">${ico('play','fill')}Jogar</button>
  <div class="navrow">
   <button type="button" data-a="go" data-v="howto">${ico('book')}Como jogar</button>
   <button type="button" data-a="go" data-v="packs">${ico('grid')}Categorias</button>
   <button type="button" data-a="go" data-v="scores">${ico('trophy')}Placar</button>
  </div>
 </div></div>`};
ACT.play=()=>{if(!S.tut){S.tut=true;save();go('howto',{first:true})}else go('players')};
ACT.again=()=>startGame();

/* ========= jogadores ========= */
SCREENS.players=()=>`${topbar('Quem vai jogar?',{right:`<span class="side">${S.players.length}/20</span>`})}
<div class="body">
 <div class="addrow"><input id="pn" class="inp" maxlength="16" placeholder="Nome do jogador" enterkeyhint="done" autocomplete="off" aria-label="Nome do jogador"><button class="iconbtn" type="button" data-a="addP" aria-label="Adicionar jogador">${ico('plus')}</button></div>
 <div class="plist">${S.players.map(p=>`<button class="pl" type="button" data-a="pedit" data-v="${p.id}" aria-label="Editar ${esc(p.name)}">${av(p)}<span class="nm">${esc(p.name)}</span>${ico('edit')}</button>`).join('')}</div>
 ${S.players.length<3?`<p class="empty">${S.players.length?`Faltam ${3-S.players.length} para poder começar.`:'Adicione pelo menos 3 jogadores. Digite o nome e toque em mais.'}</p>`:''}
 ${S.groups.length||S.players.length>=3?`<div class="label"><span>Grupos salvos</span></div><div class="chips">${S.groups.map((g,i)=>`<button class="chip" type="button" data-a="loadG" data-v="${i}">${esc(g.name)} <small>${g.players.length}</small></button>`).join('')}${S.players.length>=3?`<button class="chip" type="button" data-a="saveG">${ico('plus')}Salvar este grupo</button>`:''}</div>`:''}
</div>
<div class="foot"><button class="btn" type="button" data-a="toCfg" ${S.players.length<3?'disabled':''}>Continuar</button></div>`;
AFTER.players=()=>{const i=$('#pn');i.addEventListener('keydown',e=>{if(e.key==='Enter')ACT.addP()})};
ACT.addP=()=>{const i=$('#pn');const n=(i.value||'').trim();if(!n){i.focus();return}
 if(S.players.length>=20){toast('Máximo de 20 jogadores');return}
 if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase())){toast('Esse nome já está na lista');return}
 S.players.push({id:uid(),name:n,c:nextColor()});save();i.value='';rerender();const ni=$('#pn');if(ni)ni.focus()};
const sheetPlayer=id=>{const p=P(id),i=S.players.findIndex(x=>x.id===id);
 return `<h3>${esc(p.name)}</h3><input id="rn" class="inp" maxlength="16" value="${esc(p.name)}" aria-label="Nome">
 <div class="swatches" role="group" aria-label="Cor">${Array.from({length:NCOL},(_,k)=>`<button type="button" class="${p.c===k?'on':''}" style="--c:var(--pc${k})" data-a="pcol" data-v="${id}:${k}" aria-label="Cor ${k+1}">${ico('check')}</button>`).join('')}</div>
 <div class="row"><button class="btn sec" type="button" data-a="pup" data-v="${id}" ${i===0?'disabled':''}>${ico('up')}Subir</button><button class="btn sec" type="button" data-a="pdn" data-v="${id}" ${i===S.players.length-1?'disabled':''}>${ico('down')}Descer</button></div>
 <button class="btn" type="button" data-a="pok" data-v="${id}">Pronto</button>
 <button class="btn sec" type="button" data-a="delP" data-v="${id}">${ico('trash')}Remover jogador</button>`};
let editId=null;
const commitName=()=>{const i=$('#rn');if(i&&editId){const v=i.value.trim();if(v&&!S.players.some(p=>p.id!==editId&&p.name.toLowerCase()===v.toLowerCase())){P(editId).name=v;save()}}};
ACT.pedit=id=>{editId=id;modal(sheetPlayer(id),()=>{commitName();editId=null;rerender()})};
const resheet=()=>{const i=$('#rn'),v=i?i.value:'';$('#modal .sheet').innerHTML=sheetPlayer(editId);$('#rn').value=v};
ACT.pcol=v=>{const[id,k]=v.split(':');P(id).c=+k;save();resheet()};
ACT.pup=id=>{commitName();const i=S.players.findIndex(p=>p.id===id);if(i>0){[S.players[i-1],S.players[i]]=[S.players[i],S.players[i-1]];save()}resheet()};
ACT.pdn=id=>{commitName();const i=S.players.findIndex(p=>p.id===id);if(i<S.players.length-1){[S.players[i+1],S.players[i]]=[S.players[i],S.players[i+1]];save()}resheet()};
ACT.pok=()=>{commitName();editId=null;closeModal()};
ACT.delP=id=>{editId=null;const idx=S.players.findIndex(p=>p.id===id),p=S.players[idx];S.players.splice(idx,1);save();closeModal();toast(`${p.name} removido`,()=>{S.players.splice(idx,0,p);save();rerender()})};
ACT.saveG=()=>modal(`<h3>Salvar grupo</h3><input id="gn" class="inp" maxlength="24" placeholder="Ex.: Galera da facul" aria-label="Nome do grupo"><button class="btn" type="button" data-a="saveGOk">Salvar</button>`);
ACT.saveGOk=()=>{const n=$('#gn').value.trim()||'Meu grupo';S.groups=S.groups.filter(g=>g.name!==n);S.groups.unshift({name:n,players:JSON.parse(JSON.stringify(S.players))});save();closeModal();rerender();toast('Grupo salvo')};
ACT.loadG=i=>{const g=S.groups[+i];modal(`<h3>${esc(g.name)}</h3><p>${g.players.map(p=>esc(p.name)).join(', ')}</p><button class="btn" type="button" data-a="useG" data-v="${i}">Usar este grupo</button><button class="btn sec" type="button" data-a="delG" data-v="${i}">${ico('trash')}Excluir grupo</button>`)};
ACT.useG=i=>{S.players=JSON.parse(JSON.stringify(S.groups[+i].players));save();closeModal();rerender()};
ACT.delG=i=>{S.groups.splice(+i,1);save();closeModal();rerender()};
ACT.toCfg=()=>go('config');

/* ========= configuração ========= */
const MODES=[
 {id:'classico',i:'search',n:'Clássico',d:'O impostor não recebe a palavra.'},
 {id:'parecida',i:'pair',n:'Palavra parecida',d:'O impostor recebe uma palavra próxima e acha que é civil.'},
 {id:'perguntas',i:'help',n:'Perguntas',d:'Todos respondem à mesma pergunta. O impostor recebeu uma quase igual.'},
 {id:'caos',i:'shuffle',n:'Caos',d:'Sorteia tudo: quantos impostores, as palavras e uma regra maluca.'},
 {id:'lider',i:'crown',n:'Líder',d:'Um jogador escolhe a palavra e modera. Mínimo de 4.'}];
const DIFFS=[['easy','Fácil'],['normal','Normal'],['hard','Difícil']];
const DIFFD={easy:'O impostor vê uma dica forte e tem 6 opções na chance final.',normal:'O impostor só vê a categoria e tem 9 opções, várias parecidas.',hard:'Sem dica nenhuma. A chance final tem 12 opções, quase todas muito próximas.'};
const maxImp=()=>Math.max(1,Math.min(3,Math.floor((S.players.length-1)/2)));
const fmtT=t=>t?(t%60===0?(t/60)+' min':Math.floor(t/60)+':'+String(t%60).padStart(2,'0')):'sem tempo';
function summary(){const c=S.cfg;const imp=c.mode==='caos'?'impostores sorteados':c.imp==='rand'?'impostores aleatórios':c.imp+(c.imp>1?' impostores':' impostor');
 return `${S.players.length} jogadores, ${imp}, discussão ${c.timer?'de '+fmtT(c.timer):'sem tempo'}`}
const seg=(act,cur,items)=>`<div class="seg" role="group">${items.map(([k,l,dis])=>`<button type="button" class="${String(cur)===String(k)?'on':''}" data-a="${act}" data-v="${k}" aria-pressed="${String(cur)===String(k)}" ${dis?'disabled':''}>${l}</button>`).join('')}</div>`;
const tog=(k,t,s,src=S.cfg,act='tg')=>`<div class="tog"><div class="tx"><b>${t}</b><small>${s}</small></div><button class="sw ${src[k]?'on':''}" type="button" role="switch" aria-checked="${!!src[k]}" aria-label="${t}" data-a="${act}" data-v="${k}"></button></div>`;
SCREENS.config=()=>{const c=S.cfg,packs=allPacks(),words=c.mode!=='perguntas';
 return `${topbar('Rodada')}
<div class="body">
 <div class="label"><span>Pacote pronto</span></div>
 <div class="seg" role="group">${[['rapido','Rápido'],['festa','Festa'],['hard','Hardcore']].map(([k,l])=>`<button type="button" data-a="preset" data-v="${k}">${l}</button>`).join('')}</div>
 <div class="label"><span>Modo de jogo</span></div>
 <div class="modes">${MODES.map(m=>`<button class="mode ${c.mode===m.id?'on':''}" type="button" data-a="mode" data-v="${m.id}" aria-pressed="${c.mode===m.id}"><span class="mi">${ico(m.i)}</span><span><b>${m.n}</b><span class="d">${m.d}</span></span><span class="ck">${ico('check')}</span></button>`).join('')}</div>
 ${words?`<div class="label"><span>Categorias</span><button class="link" type="button" data-a="allCats">${c.cats.length===packs.length?'Limpar':'Marcar todas'}</button></div>
 <div class="chips">${packs.map(p=>`<button class="chip ${c.cats.includes(p.id)?'on':''}" type="button" data-a="cat" data-v="${p.id}" aria-pressed="${c.cats.includes(p.id)}">${esc(p.name)}<small>${p.words.length}</small></button>`).join('')}</div>
 <div class="label"><span>Dificuldade para o impostor</span></div>${seg('diff',c.diff,DIFFS)}<p class="hint">${DIFFD[c.diff]}</p>`:''}
 <details class="adv" ${advOpen?'open':''} id="adv"><summary>Mais ajustes ${ico('down')}</summary>
  ${c.mode!=='caos'?`<div class="label"><span>Impostores</span></div>${seg('imp',c.imp,[[1,'1',1>maxImp()],[2,'2',2>maxImp()],[3,'3',3>maxImp()],['rand','Sorteio']])}`:`<p class="hint">No Caos, ninguém sabe quantos impostores existem.</p>`}
  <div class="label"><span>Tempo de discussão</span></div><div class="chips">${[0,60,120,180,300,480,600,900].map(t=>`<button class="chip ${c.timer===t?'on':''}" type="button" data-a="timer" data-v="${t}" aria-pressed="${c.timer===t}">${t?t/60+' min':'Sem tempo'}</button>`).join('')}</div>
  <div class="label"><span>Votação</span></div>${seg('vote',c.vote,[['unico','Em grupo'],['secreto','Secreta'],['off','Sem voto']])}
  <div class="label"><span>Voltas de ${c.mode==='perguntas'?'respostas':'dicas'}</span></div>${seg('voltas',c.voltas,[[1,'1'],[2,'2'],[3,'3']])}
  <div class="label"><span>Regras extras</span></div>
  ${tog('firstCiv','O primeiro a falar nunca é impostor','Evita que o impostor abra a rodada no escuro.')}
  ${c.mode!=='caos'?tog('partners','Impostores se conhecem','Com 2 ou mais, eles veem os parceiros.'):''}
  ${tog('survival','Sobrevivência','Votou num inocente? Ele sai e a rodada continua.')}
 </details>
</div>
<div class="foot"><div class="summary">${summary()}</div><button class="btn big" type="button" data-a="start">Começar</button></div>`};
AFTER.config=()=>{const d=$('#adv');if(d)d.addEventListener('toggle',()=>{advOpen=d.open})};
ACT.tg=k=>{S.cfg[k]=!S.cfg[k];save();rerender()};
ACT.mode=m=>{S.cfg.mode=m;save();rerender()};
ACT.cat=id=>{const c=S.cfg.cats;const i=c.indexOf(id);i>=0?c.splice(i,1):c.push(id);save();rerender()};
ACT.allCats=()=>{const all=allPacks().map(p=>p.id);S.cfg.cats=S.cfg.cats.length===all.length?[]:all;save();rerender()};
ACT.diff=v=>{S.cfg.diff=v;save();rerender()};
ACT.imp=v=>{S.cfg.imp=v==='rand'?'rand':+v;save();rerender()};
ACT.timer=v=>{S.cfg.timer=+v;save();rerender()};
ACT.vote=v=>{S.cfg.vote=v;save();rerender()};
ACT.voltas=v=>{S.cfg.voltas=+v;save();rerender()};
ACT.preset=v=>{const c=S.cfg;
 if(v==='rapido')Object.assign(c,{timer:120,voltas:1,vote:'unico',diff:'normal',imp:1,survival:false,firstCiv:true});
 if(v==='festa')Object.assign(c,{timer:180,voltas:2,vote:'secreto',diff:'normal',imp:'rand',survival:true,firstCiv:true});
 if(v==='hard')Object.assign(c,{timer:300,voltas:2,vote:'secreto',diff:'hard',imp:Math.min(2,maxImp()),firstCiv:false,survival:true});
 if(c.imp>maxImp()&&c.imp!=='rand')c.imp=maxImp();
 save();rerender();toast('Pacote aplicado')};
ACT.start=()=>startGame();

/* ========= motor do jogo ========= */
const TWISTS=[
 {id:'rev',t:'Ordem invertida',d:'As dicas saem na ordem contrária.'},
 {id:'rnd',t:'Ordem sorteada',d:'A cada volta, a ordem das dicas é sorteada de novo.'},
 {id:'whisper',t:'Sussurro',d:'Todas as dicas em sussurro.'},
 {id:'mime',t:'Sem palavras',d:'A dica é só gesto e som. Nada de palavras.'},
 {id:'ask',t:'Só pergunta',d:'A dica tem de ser uma pergunta curta.'},
 {id:'letter',t:'Letra do dia',d:'A dica começa com a letra {L}.'},
 {id:'short',t:'Dica curta',d:'A dica tem no máximo 5 letras.'},
 {id:'two',t:'Dupla',d:'Cada dica tem duas palavras.'},
 {id:'rhyme',t:'Rima',d:'A dica rima com a de quem falou antes.'},
 {id:'blitz',t:'Relâmpago',d:'Só 3 segundos por dica, e a discussão cai para 1 minuto.'},
 {id:'extra',t:'Volta extra',d:'Uma volta de dicas a mais.'}];
const ROLE_TXT={normal:'Impostores sorteados',none:'Não havia impostor',all:'Todos eram impostores, cada um com uma palavra',mimic:'Impostor disfarçado: recebeu outra palavra e achava que era civil',split:'Dois grupos de civis com palavras diferentes'};
function startGame(){
 const c=S.cfg,n=S.players.length;
 if(n<3){go('players');return}
 if(c.mode==='lider'&&n<4){toast('O modo Líder precisa de 4 ou mais jogadores');return}
 if(c.mode!=='perguntas'&&!c.cats.length){toast('Escolha ao menos uma categoria');return}
 G={mode:c.mode,ids:S.players.map(p=>p.id),roles:{},alive:[],caught:[],correct:new Set(),volta:1,turn:0,special:null,leader:null,eliminated:[]};
 if(c.mode==='lider'){G.leader=pick(G.ids);go('leader');return}
 dealRound()}
function poolOf(cats){const pool=[];cats.forEach(id=>{const p=packById(id);if(p)p.words.forEach(w=>pool.push({...w,cat:p.name,pack:p.id}))});return pool}
function chooseWord(){
 const pool=poolOf(S.cfg.cats);
 let fresh=pool.filter(w=>!S.recent.includes(w.w));if(!fresh.length){S.recent=[];fresh=pool}
 const w=pick(fresh);S.recent.push(w.w);S.recent=S.recent.slice(-Math.min(S.settings.anti,Math.max(1,pool.length-1)));save();return w}
function nextQuestion(){
 const N=QUESTIONS.length;
 S.qbag=(S.qbag||[]).filter(i=>i<N);
 if(!S.qbag.length)S.qbag=shuffle(QUESTIONS.map((_,i)=>i));
 let pos=S.qbag.length-1;
 if(QUESTIONS[S.qbag[pos]][2]===S.lastQT){for(let k=S.qbag.length-2;k>=0;k--){if(QUESTIONS[S.qbag[k]][2]!==S.lastQT){pos=k;break}}}
 const i=S.qbag.splice(pos,1)[0];S.lastQT=QUESTIONS[i][2];save();return QUESTIONS[i]}
function dealRound(customWord){
 const c=S.cfg,players=G.ids.filter(id=>id!==G.leader),n=players.length;
 Object.assign(G,{wordFor:null,wordB:null,mimic:false,special:null,twistRole:'normal',twist:null,letter:null,opts:null,roles:{},caught:[],eliminated:[],correct:new Set(),volta:1,turn:0,accused:null,votes:null});
 if(G.mode==='perguntas'){const q=nextQuestion();const sw=rnd(2)===0;G.word=sw?q[1]:q[0];G.similar=sw?q[0]:q[1];G.qt=q[2];G.cat='Perguntas';G.hint=''}
 else if(customWord){Object.assign(G,customWord)}
 else{const w=chooseWord();G.word=w.w;G.hint=w.h;G.similar=w.s||'';G.cat=w.cat;G.pack=w.pack}
 const maxK=Math.max(1,Math.floor((n-1)/2));
 let k=c.imp==='rand'?1+rnd(maxK):Math.min(c.imp,maxK);
 if(G.mode==='perguntas')G.mimic=true;
 if(G.mode==='parecida'){G.mimic=true;if(!G.similar)G.similar=G.hint||G.word}
 if(G.mode==='caos'){
  let r=pickW([['normal',34],['mimic',18],['split',14],['none',12],['all',10]]);
  if((r==='mimic'||r==='split')&&!G.similar)r='normal';
  G.twistRole=r;k=Math.min(pickW([[1,50],[2,30],[3,20]]),maxK);
  if(r==='none')G.special='none';
  if(r==='all'){G.special='all';const same=(packById(G.pack)||{words:[]}).words.map(w=>w.w);let ws=shuffle(same.filter(w=>w!==G.word));if(ws.length<n)ws=ws.concat(shuffle(poolOf(allPacks().map(p=>p.id)).map(w=>w.w).filter(w=>w!==G.word&&!ws.includes(w))));ws=[G.word].concat(ws).slice(0,n);G.wordFor={};shuffle(players).forEach((id,i)=>G.wordFor[id]=ws[i])}
  if(r==='mimic')G.mimic=true;
  if(rnd(100)<62){const t=pick(TWISTS);G.twist=t.id;if(t.id==='letter')G.letter=pick('ABCDEFGHILMNOPRSTUV'.split(''))}
 }
 const sh=shuffle(players);
 const imps=G.special==='none'?[]:G.special==='all'?players.slice():sh.slice(0,k);
 players.forEach(id=>G.roles[id]=imps.includes(id)?'imp':'civ');
 if(G.twistRole==='split'){G.wordB=G.similar;G.wordFor={};shuffle(players.filter(id=>G.roles[id]==='civ')).forEach((id,i)=>{if(i%2===1)G.wordFor[id]=G.wordB})}
 G.alive=players.slice();G.revealIdx=0;G.order=players.slice();
 go('reveal')}
const impsAlive=()=>G.alive.filter(id=>G.roles[id]==='imp');
const civsAlive=()=>G.alive.filter(id=>G.roles[id]==='civ');
const laps=()=>S.cfg.voltas+(G.twist==='extra'?1:0);
function clueOrder(){let a=shuffle(G.alive);if(G.twist==='rev')a=a.reverse();if(S.cfg.firstCiv&&G.special!=='all'){const civ=a.findIndex(id=>G.roles[id]==='civ');if(civ>0){a=a.slice(civ).concat(a.slice(0,civ))}}return a}

/* ========= líder ========= */
SCREENS.leader=()=>`${topbar('Modo Líder')}<div class="center">${av(P(G.leader),'lg')}<div><div class="passto">Passe o celular para</div><div class="h1" style="font-size:48px">${esc(P(G.leader).name)}</div></div><p class="muted" style="max-width:30ch">Você é o Líder: escolha a palavra em segredo e modere a rodada. Você não joga.</p>
<input id="lw" class="inp" maxlength="30" placeholder="Palavra secreta" type="password" autocomplete="off" aria-label="Palavra secreta"><input id="lh" class="inp" maxlength="30" placeholder="Dica para o impostor (opcional)" autocomplete="off" aria-label="Dica para o impostor"></div>
<div class="foot"><button class="btn" type="button" data-a="leaderOk">Confirmar palavra</button><button class="btn ghost" type="button" data-a="leaderRand">Sortear uma palavra</button></div>`;
ACT.leaderOk=()=>{const w=$('#lw').value.trim();if(!w){toast('Digite a palavra');return}dealRound({word:w,hint:$('#lh').value.trim(),similar:$('#lh').value.trim(),cat:'Escolha do Líder',pack:null})};
ACT.leaderRand=()=>dealRound();

/* ========= revelação ========= */
function cardHTML(id){
 const r=G.roles[id];let k,w,s='',q=false;
 const mine=(G.wordFor&&G.wordFor[id])||G.word;
 if(G.mode==='perguntas'){k='Sua pergunta';w=r==='imp'?G.similar:G.word;q=true;s=({n:'Responda com um número.',p:'Responda com o nome de alguém do grupo.',e:'Responda com uma palavra ou frase curta.'})[G.qt]||''}
 else if(G.mimic&&r==='imp'&&G.special!=='all'){k='A palavra é';w=G.similar;s='Categoria: '+esc(G.cat)}
 else if(r==='imp'&&G.special!=='all'){k='Você é o';w='Impostor';const d=S.cfg.diff;
  const part=(S.cfg.partners&&G.mode!=='caos')?impsAlive().filter(x=>x!==id):[];
  const hint=d==='easy'?(G.hint?'Dica: '+esc(G.hint):'Categoria: '+esc(G.cat)):d==='normal'?'Categoria: '+esc(G.cat):'Sem dica nenhuma. Boa sorte.';
  s=hint+(part.length?'<br>Parceiro'+(part.length>1?'s':'')+': '+part.map(x=>esc(P(x).name)).join(', '):'')}
 else{k='A palavra é';w=mine;s='Categoria: '+esc(G.cat)}
 const len=[...w].length,cls=q?'q':len<=7?'':len<=11?'m':'l';
 return `<div class="k">${k}</div><div class="w ${cls}">${esc(w)}</div><div class="s">${s}</div>`}
SCREENS.reveal=()=>{const id=G.order[G.revealIdx],p=P(id),last=G.revealIdx===G.order.length-1;
 return `${topbar(`Cartão ${G.revealIdx+1} de ${G.order.length}`,{left:'close'})}
<div class="center spread" style="justify-content:space-between;padding-bottom:var(--s2);overflow:visible">
 <div class="who"><div class="passto">Passe o celular para</div><div style="display:flex;align-items:center;gap:var(--s3)">${av(p,'md')}<div class="h1">${esc(p.name)}</div></div></div>
 <div class="card" id="flip" role="button" tabindex="0" aria-label="Segure para ler seu cartão. Solte para esconder."><div class="meta"><span>Cartão secreto</span><span>${G.revealIdx+1}/${G.order.length}</span></div><div class="secret" id="secret" aria-live="polite"></div><div class="bar" aria-hidden="true">${ico('eye')}Segure para ler</div></div>
 <div class="holdtip">Solte para esconder. Só você deve ver.</div>
</div>
<div class="foot"><button class="btn" type="button" id="nextR" data-a="nextReveal" disabled>${last?'Todos viram, começar':'Já vi, passar adiante'}</button></div>`};
AFTER.reveal=()=>{const f=$('#flip'),sec=$('#secret'),id=G.order[G.revealIdx];let seen=false,t=null;
 const open=e=>{if(e&&e.preventDefault)e.preventDefault();if(f.classList.contains('open'))return;clearTimeout(t);sec.innerHTML=cardHTML(id);f.classList.add('open');SFX.flip();vib(35);if(!seen){seen=true;setTimeout(()=>{const b=$('#nextR');if(b)b.disabled=false},250)}};
 const close=()=>{if(!f.classList.contains('open'))return;f.classList.remove('open');clearTimeout(t);t=setTimeout(()=>{sec.innerHTML=''},240)};
 f.addEventListener('pointerdown',e=>{try{f.setPointerCapture(e.pointerId)}catch(_){}open(e)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>f.addEventListener(ev,close));
 f.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')open(e)});
 f.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')close()});
 f.addEventListener('blur',close);
 f.addEventListener('contextmenu',e=>e.preventDefault())};
ACT.nextReveal=()=>{G.revealIdx++;if(G.revealIdx<G.order.length)go('reveal');else startClues()};
document.addEventListener('visibilitychange',()=>{const f=$('#flip');if(f&&f.classList.contains('open')){f.classList.remove('open');const s=$('#secret');if(s)s.innerHTML=''}});

/* ========= dicas ========= */
function startClues(){G.clue=clueOrder();G.turn=0;go('clues')}
function twistObj(){const t=TWISTS.find(x=>x.id===G.twist);return t?{t:t.t,d:t.d.replace('{L}',G.letter||'')}:null}
SCREENS.clues=()=>{const id=G.clue[G.turn],p=P(id),total=G.clue.length,L=laps(),tw=twistObj(),q=G.mode==='perguntas';
 return `${topbar(`${q?'Respostas':'Dicas'}, volta ${G.volta} de ${L}`,{left:'close'})}
<div class="prog" aria-hidden="true">${G.clue.map((x,i)=>`<i class="${i<G.turn?'done':i===G.turn?'cur':''}"></i>`).join('')}</div>
<div class="center">
 ${tw?`<div class="twist"><b>Regra do caos: ${esc(tw.t)}</b><span>${esc(tw.d)}</span></div>`:''}
 ${G.turn===0&&G.volta===1?'<span class="pill hot">Começa a rodada</span>':''}
 ${av(p,'lg')}
 <div><div class="passto">Vez de</div><div class="h1" style="font-size:64px">${esc(p.name)}</div></div>
 <p class="muted" style="max-width:28ch">${q?'Responda em voz alta, sem dizer qual é a sua pergunta.':'Diga UMA palavra ligada ao segredo. Óbvia demais ajuda o impostor, vaga demais te entrega.'}</p>
 ${G.leader?`<span class="pill">${ico('crown')}Líder: ${esc(P(G.leader).name)}</span>`:''}
</div>
<div class="foot"><button class="btn big" type="button" data-a="nextClue">${G.turn<total-1?'Próximo':G.volta<L?'Próxima volta':'Discutir'}</button><button class="btn ghost" type="button" data-a="skipClues">Pular para a discussão</button></div>`};
ACT.nextClue=()=>{vib(15);G.turn++;if(G.turn>=G.clue.length){if(G.volta<laps()){G.volta++;G.turn=0;if(G.twist==='rnd')G.clue=shuffle(G.alive);go('clues')}else toDiscuss()}else go('clues')};
ACT.skipClues=()=>toDiscuss();
function toDiscuss(){G.left=G.twist==='blitz'&&S.cfg.timer?Math.min(60,S.cfg.timer):S.cfg.timer;G.maxT=G.left;G.paused=false;go('discuss')}

/* ========= discussão ========= */
SCREENS.discuss=()=>{const T=G.maxT;
 return `${topbar('Discussão',{left:'close'})}
<div class="center">
 ${G.mode==='perguntas'?`<div class="twist" style="box-shadow:inset 0 0 0 2px var(--line)"><b style="color:var(--muted)">A pergunta dos civis era</b><span>${esc(G.word)}</span></div>`:''}
 ${T?`<div class="timer" id="tt" role="timer" aria-live="off">--</div><div class="tbar" aria-hidden="true"><i id="arc"></i></div>
 <div class="row" style="width:100%;max-width:340px"><button class="btn ghost" type="button" data-a="pause" id="pz">${ico('pause')}Pausar</button><button class="btn ghost" type="button" data-a="add30">+30 s</button></div>`
 :`<div class="h1" style="font-size:72px">Quem é o impostor?</div><p class="muted" style="max-width:28ch">Debatam, acusem e defendam suas dicas.</p>`}
</div><div class="foot"><button class="btn big signal" type="button" data-a="toVote">${S.cfg.vote==='off'?'Revelar':'Votar agora'}</button></div>`};
AFTER.discuss=()=>{if(!G.maxT)return;let last=Date.now();
 const draw=()=>{const t=Math.max(0,Math.ceil(G.left)),tt=$('#tt');if(!tt)return;tt.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('#arc').style.transform='scaleX('+Math.min(1,G.left/Math.max(1,G.maxT))+')';tt.classList.toggle('warn',t<=10&&t>0)};
 draw();let lastSec=Math.ceil(G.left);
 timerInt=setInterval(()=>{const now=Date.now(),dt=(now-last)/1000;last=now;if(G.paused)return;G.left-=dt;const s=Math.ceil(G.left);if(s!==lastSec){lastSec=s;if(s<=10&&s>0){SFX.tick();vib(20)}}
  if(G.left<=0){G.left=0;draw();clearInterval(timerInt);SFX.alarm();vibPattern([300,150,300]);toast('Tempo esgotado. Hora de votar.');return}draw()},200)};
ACT.pause=()=>{G.paused=!G.paused;$('#pz').innerHTML=G.paused?ico('play','fill')+'Continuar':ico('pause')+'Pausar'};
ACT.add30=()=>{clearInterval(timerInt);G.left+=30;G.maxT=Math.max(G.maxT,G.left);AFTER.discuss()};
ACT.toVote=()=>{clearInterval(timerInt);if(S.cfg.vote==='off'){G.offMode=true;go('suspense')}else{G.votes={};G.vIdx=0;G.sel=null;G.handed=false;G.voters=S.cfg.vote==='secreto'?shuffle(G.alive):null;go('vote')}};

/* ========= votação ========= */
SCREENS.vote=()=>{const secret=!!G.voters,voter=secret?G.voters[G.vIdx]:null;
 if(secret&&!G.handed){const p=P(voter);return `${topbar(`Voto ${G.vIdx+1} de ${G.voters.length}`,{left:'close'})}<div class="center">${av(p,'lg')}<div><div class="passto">Passe o celular para</div><div class="h1" style="font-size:56px">${esc(p.name)}</div></div><p class="muted">Vote sem ninguém ver.</p></div><div class="foot"><button class="btn big" type="button" data-a="handed">Sou ${esc(p.name)}</button></div>`}
 const opts=G.alive.filter(id=>id!==voter),canNone=G.mode==='caos';
 return `${topbar(secret?`${esc(P(voter).name)}, vote`:'Em quem votam?',{left:'close'})}
<div class="body"><p class="muted" style="margin-bottom:var(--s3)">${secret?'Toque em quem você acha que é o impostor.':'Debatam e toquem no nome mais votado.'}</p>
<div class="vgrid">${opts.map(id=>{const p=P(id);return `<button class="vp ${G.sel===id?'on':''}" type="button" data-a="sel" data-v="${id}" aria-pressed="${G.sel===id}">${av(p,'md')}<span>${esc(p.name)}</span></button>`}).join('')}
${canNone?`<button class="vp none ${G.sel==='none'?'on':''}" type="button" data-a="sel" data-v="none" aria-pressed="${G.sel==='none'}"><span>Não há impostor</span></button>`:''}</div></div>
<div class="foot"><button class="btn big signal" type="button" data-a="confirmVote" ${G.sel?'':'disabled'}>Confirmar voto</button></div>`};
ACT.handed=()=>{G.handed=true;G.sel=null;go('vote')};
ACT.sel=id=>{G.sel=id;vib(15);rerender()};
ACT.confirmVote=()=>{if(!G.sel)return;
 if(G.voters){G.votes[G.voters[G.vIdx]]=G.sel;G.vIdx++;G.handed=false;G.sel=null;
  if(G.vIdx<G.voters.length){go('vote');return}
  const tally={};Object.values(G.votes).forEach(v=>tally[v]=(tally[v]||0)+1);const mx=Math.max(...Object.values(tally));const tops=Object.keys(tally).filter(k=>tally[k]===mx);
  if(tops.length>1){G.voters=null;G.sel=null;modal(`<h3>Empate</h3><p>${tops.map(t=>t==='none'?'Ninguém':esc(P(t).name)).join(' e ')} com ${mx} voto${mx>1?'s':''} cada. O grupo desempata na próxima tela.</p><button class="btn" type="button" data-a="tieOk">Desempatar</button>`);return}
  accuse(tops[0]);return}
 accuse(G.sel)};
ACT.tieOk=()=>{closeModal();G.sel=null;go('vote')};
function accuse(id){G.accused=id;go('suspense')}

/* ========= suspense ========= */
SCREENS.suspense=()=>`<div class="center susp">${G.offMode?`<p class="lead">O impostor era</p>`:G.accused==='none'?`<p class="lead">Vocês disseram que</p><div class="h1">Não há impostor</div>`:`${av(P(G.accused),'lg')}<div class="h1">${esc(P(G.accused).name)}</div><p class="lead">era</p>`}<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
AFTER.suspense=()=>{SFX.drum();vibPattern([30,90,30,90,30,90,30]);setTimeout(()=>{if(cur&&cur.name==='suspense')resolve()},2300)};
function resolve(){
 if(G.offMode){G.offMode=false;askOff();return}
 const a=G.accused;
 if(G.special==='none'){return a==='none'?finish('civ','Não havia impostor e vocês sacaram.'):finish('nobody','Não havia impostor nenhum.')}
 if(G.special==='all'){return finish('draw','Todos eram impostores.')}
 if(a==='none'){return finish('imp','Havia impostor, sim.')}
 if(G.votes){Object.entries(G.votes).forEach(([v,t])=>{if(t===a&&G.roles[a]==='imp'&&G.roles[v]==='civ')G.correct.add(v)})}
 if(G.roles[a]==='imp'){SFX.sting();G.caught.push(a);G.alive=G.alive.filter(x=>x!==a);
  if(impsAlive().length){go('interim',{type:'caught'});return}
  if(G.mode==='perguntas'){finish('civ','Impostor desmascarado.');return}
  go('last');return}
 SFX.buzz();G.alive=G.alive.filter(x=>x!==a);G.eliminated.push(a);
 if(S.cfg.survival&&G.alive.length>2&&impsAlive().length<civsAlive().length){go('interim',{type:'innocent'});return}
 finish('imp',`${P(a).name} era inocente.`)}
function askOff(){const imps=G.ids.filter(id=>G.roles[id]==='imp');
 const names=G.special==='none'?'Ninguém. Não havia impostor.':imps.map(id=>esc(P(id).name)).join(', ');
 modal(`<h3>Revelação</h3><div class="wordbox" style="background:var(--ink-3);margin:0"><b>${names}</b></div><p>O grupo tinha apontado certo?</p><div class="row"><button class="btn signal" type="button" data-a="offNo">Não</button><button class="btn civ" type="button" data-a="offYes">Sim</button></div>`)}
ACT.offYes=()=>{closeModal();if(G.special==='none'||G.mode==='perguntas'||G.special==='all')finish(G.special==='all'?'draw':'civ','O grupo acertou.');else{G.caught=G.ids.filter(id=>G.roles[id]==='imp');go('last')}};
ACT.offNo=()=>{closeModal();finish(G.special==='none'?'nobody':G.special==='all'?'draw':'imp','O impostor enganou geral.')};

/* ========= interlúdio ========= */
SCREENS.interim=({type})=>type==='caught'?`<div class="center">${av(P(G.accused),'lg')}<div class="h1" style="font-size:52px;color:var(--civ)">${esc(P(G.accused).name)} era impostor</div><p class="muted">Mas ainda há ${impsAlive().length} impostor${impsAlive().length>1?'es':''} entre vocês.</p></div><div class="foot"><button class="btn big" type="button" data-a="contVote">Continuar a caçada</button></div>`
:`<div class="center">${av(P(G.accused),'lg')}<div class="h1" style="font-size:52px;color:var(--signal)">${esc(P(G.accused).name)} era inocente</div><p class="muted">${esc(P(G.accused).name)} está fora. Mesma palavra, nova volta de dicas.</p><span class="pill">Restam ${G.alive.length} jogadores</span></div><div class="foot"><button class="btn big" type="button" data-a="contRound">Nova volta</button></div>`;
ACT.contVote=()=>toDiscuss();
ACT.contRound=()=>{G.volta=1;startClues()};

/* ========= chance final ========= */
function buildOpts(){
 const total={easy:6,normal:9,hard:12}[S.cfg.diff]||9;
 const answers=[G.word].concat(G.wordB?[G.wordB]:[]);
 const low=s=>String(s).toLowerCase(),taken=new Set(answers.map(low)),out=[];
 const add=w=>{if(w&&out.length<total-answers.length&&!taken.has(low(w))){taken.add(low(w));out.push(w)}};
 const pk=packById(G.pack),same=pk?pk.words:[];
 if(S.cfg.diff!=='easy'&&G.similar&&G.mode!=='perguntas')add(G.similar);
 if(S.cfg.diff!=='easy'){
  shuffle(same.filter(w=>w.h&&w.h===G.hint).map(w=>w.w)).forEach(add);
  shuffle(same.map(w=>w.s)).forEach(add);
 }
 shuffle(same.map(w=>w.w)).forEach(add);
 shuffle(poolOf(allPacks().map(p=>p.id)).map(w=>w.w)).forEach(add);
 return shuffle(out.concat(answers))}
SCREENS.last=()=>{if(!G.opts)G.opts=buildOpts();
 const who=G.caught.map(id=>esc(P(id).name)).join(' e ');
 return `${topbar('Chance final',{left:null})}<div class="body" style="display:flex;flex-direction:column;align-items:center;gap:var(--s4);text-align:center"><div class="h1" style="font-size:44px;margin-top:var(--s3)">${who}, qual é a palavra?</div><p class="muted">Acertou, o impostor vence mesmo pego.</p><div class="opts">${G.opts.map(o=>`<button class="opt" type="button" data-a="guess" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div><div class="foot"><button class="btn ghost" type="button" data-a="giveup">Não sei</button></div>`};
const isRight=v=>v===G.word||(G.wordB&&v===G.wordB);
ACT.guess=(v,el)=>{const ok=isRight(v);el.classList.add(ok?'ok':'bad');document.querySelectorAll('.opt').forEach(b=>{if(isRight(b.dataset.v))b.classList.add('ok');b.disabled=true});ok?SFX.sting():SFX.buzz();vib(ok?200:60);
 setTimeout(()=>{G.opts=null;ok?finish('imp','O impostor adivinhou a palavra.',true):finish('civ','Impostor desmascarado.')},1100)};
ACT.giveup=()=>{G.opts=null;finish('civ','Impostor desmascarado.')};

/* ========= fim e resultado ========= */
function finish(winner,title,guessed){
 const imps=G.ids.filter(id=>G.roles[id]==='imp'),civs=G.ids.filter(id=>G.roles[id]==='civ'),gain={};
 const add=(id,n)=>{gain[id]=(gain[id]||0)+n;S.scores[id]=(S.scores[id]||0)+n};
 if(winner==='civ'){const secret=S.cfg.vote==='secreto'&&G.correct.size;civs.forEach(id=>{if(!secret||G.correct.has(id))add(id,1)})}
 if(winner==='imp'){imps.forEach(id=>add(id,guessed?2:3))}
 if(winner==='draw'){G.ids.forEach(id=>id!==G.leader&&add(id,1))}
 S.stats.rounds++;if(winner==='civ')S.stats.civ++;if(winner==='imp')S.stats.imp++;
 S.history.unshift({d:Date.now(),w:G.word,mode:G.mode,imps:imps.map(id=>P(id).name),win:winner});S.history=S.history.slice(0,50);save();
 G.result={winner,title,gain};go('result')}
SCLS.result=()=>{const w=G.result.winner;return w==='civ'?'t-civ':w==='imp'?'t-imp':'t-draw'};
const STAMP={civ:'Impostor pego',imp:'Impostor venceu',draw:'Caos total',nobody:'Ninguém venceu'};
SCREENS.result=()=>{const r=G.result,q=G.mode==='perguntas';
 const ranking=S.players.slice().sort((a,b)=>(S.scores[b.id]||0)-(S.scores[a.id]||0)),mvp=ranking[0];
 const tw=G.mode==='caos'?[ROLE_TXT[G.twistRole],twistObj()?'Regra: '+twistObj().t:''].filter(Boolean).join('. '):'';
 const extra=(G.wordB?`<span class="muted">Outro grupo recebeu: ${esc(G.wordB)}</span>`:'')+((G.mimic&&G.special!=='all'&&G.mode!=='caos'||G.mode==='caos'&&G.twistRole==='mimic')&&G.similar?`<span class="muted">${q?'O impostor recebeu':'O impostor recebeu a palavra'}: ${esc(G.similar)}</span>`:'');
 return `<div class="body" style="padding-top:var(--s5)">
 <div class="stamp" id="stamp">${STAMP[r.winner]}</div>
 <div class="restitle">${esc(r.title)}</div>
 <div class="wordbox"><span class="muted">${q?'A pergunta era':G.special==='all'?'A palavra do sorteio era':'A palavra era'}</span><b>${esc(G.word)}</b>${extra}</div>
 ${tw?`<p class="hint" style="margin-top:var(--s3)">${esc(tw)}</p>`:''}
 <div class="label"><span>Papéis</span></div>
 ${G.ids.filter(id=>id!==G.leader).map(id=>{const p=P(id);return `<div class="rl">${av(p)}<div class="nm">${esc(p.name)}${G.wordFor&&G.wordFor[id]?`<span class="small muted" style="display:block;font-weight:400">${esc(G.wordFor[id])}</span>`:''}</div>${r.gain[id]?`<span class="pts">+${r.gain[id]}</span>`:''}${G.roles[id]==='imp'?'<span class="tagimp">Impostor</span>':'<span class="tagciv">Civil</span>'}</div>`}).join('')}
 <div class="label"><span>Placar da sessão</span></div>
 ${ranking.map((p,i)=>`<div class="rl"><span class="rk">${i+1}</span>${av(p)}<div class="nm">${esc(p.name)}</div><span class="pts">${S.scores[p.id]||0}</span></div>`).join('')}
 ${mvp&&S.scores[mvp.id]?`<p class="hint">MVP da sessão: ${esc(mvp.name)}</p>`:''}
</div><div class="foot" style="border-top-color:var(--edge)"><button class="btn big" type="button" data-a="again">Próxima rodada</button><div class="row"><button class="btn ghost" type="button" data-a="copyRes">${ico('copy')}Copiar</button><button class="btn ghost" type="button" data-a="home">${ico('home')}Início</button></div></div>`};
AFTER.result=()=>{const w=G.result.winner;SFX.stamp();setTimeout(()=>{w==='civ'?SFX.win():w==='imp'?SFX.lose():SFX.sting()},380);vibPattern([80,60,160])};
ACT.home=()=>home();
ACT.copyRes=()=>{const r=G.result,imps=G.ids.filter(id=>G.roles[id]==='imp').map(id=>P(id).name).join(', ')||'ninguém';
 copy(`IMPOSTOR: ${STAMP[r.winner]}\n${G.mode==='perguntas'?'Pergunta':'Palavra'}: ${G.word}\nImpostor: ${imps}\nQuem é o mentiroso do seu grupo?`);toast('Resultado copiado')};
function copy(t){try{navigator.clipboard.writeText(t)}catch(e){}const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}

/* ========= como jogar ========= */
SCREENS.howto=({first})=>`${topbar('Como jogar')}<div class="body">
<ol class="steps">${[['Distribuam','Passem o celular. Cada um segura o cartão para ler o seu papel e solta para esconder. Todos recebem a mesma palavra, menos o impostor.'],['Deem uma dica','Na sua vez, diga UMA palavra ligada ao segredo. Óbvia demais ajuda o impostor. Vaga demais faz você parecer suspeito.'],['Discutam','Questionem as dicas, acusem e se defendam antes do tempo acabar.'],['Votem','Pegaram o impostor? Civis vencem. Mas, se pego, ele ainda pode acertar a palavra e roubar a vitória.']].map(([t,d],i)=>`<li><span class="n">${i+1}</span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol>
<div class="label"><span>Pontos</span></div><ul class="rules"><li>Civil que acerta o voto: +1.</li><li>Impostor que escapa: +3.</li><li>Impostor pego que adivinha a palavra: +2.</li></ul>
<div class="label"><span>Modos</span></div>${MODES.map(m=>`<div class="mrow"><b>${m.n}</b><span class="muted">${m.d}</span></div>`).join('')}
</div>${first?`<div class="foot"><button class="btn big" type="button" data-a="toPlayers">Bora jogar</button></div>`:''}`;
ACT.toPlayers=()=>{stack.pop();go('players')};

/* ========= categorias ========= */
SCREENS.packs=()=>{const pk=allPacks();return `${topbar('Categorias',{right:`<button class="iconbtn solid" type="button" data-a="newPack" aria-label="Nova categoria">${ico('plus')}</button>`})}<div class="body">
<p class="muted">${pk.reduce((a,p)=>a+p.words.length,0)} palavras em ${pk.length} categorias, mais ${QUESTIONS.length} pares de perguntas. Toque para ver. Crie as suas no botão de mais.</p>
<div class="plist cats">${pk.map(p=>`<button class="pl" type="button" data-a="viewPack" data-v="${p.id}"><span class="nm">${esc(p.name)}</span><span class="ct">${p.words.length} palavras${p.custom?', minha':''}</span></button>`).join('')}</div>
<div style="height:var(--s5)"></div><button class="btn ghost" type="button" data-a="importPack">${ico('import')}Colar categoria (JSON)</button></div>`};
ACT.viewPack=id=>{const p=packById(id);modal(`<h3>${esc(p.name)}</h3><p style="max-height:40vh;overflow:auto">${p.words.map(w=>esc(w.w)).join(', ')}</p>${p.custom?`<div class="row"><button class="btn sec" type="button" data-a="editPack" data-v="${id}">${ico('edit')}Editar</button><button class="btn sec" type="button" data-a="exportPack" data-v="${id}">${ico('copy')}Copiar</button></div><button class="btn sec" type="button" data-a="delPack" data-v="${id}">${ico('trash')}Excluir</button>`:`<button class="btn" type="button" data-a="closeModal">Fechar</button>`}`)};
ACT.newPack=()=>go('editor',{});
ACT.editPack=id=>{closeModal();go('editor',{id})};
ACT.delPack=id=>{S.custom=S.custom.filter(c=>c.id!==id);S.cfg.cats=S.cfg.cats.filter(c=>c!==id);save();closeModal();rerender()};
ACT.exportPack=id=>{const c=S.custom.find(x=>x.id===id);copy(JSON.stringify({name:c.name,w:c.w}));toast('Categoria copiada. Cole no app de um amigo.')};
ACT.importPack=()=>modal(`<h3>Importar</h3><textarea id="ij" class="inp" rows="5" placeholder='{"name":"...","w":"Palavra|dica|parecida"}' aria-label="JSON da categoria"></textarea><button class="btn" type="button" data-a="importOk">Importar</button>`);
ACT.importOk=()=>{try{const o=JSON.parse($('#ij').value);if(!o.name||!o.w)throw 0;S.custom.push({id:'c'+uid(),name:String(o.name).slice(0,24),w:String(o.w)});save();closeModal();rerender();toast('Categoria importada')}catch(e){toast('Formato inválido')}};
SCREENS.editor=({id})=>{const c=id?S.custom.find(x=>x.id===id):{name:'',w:''};
 return `${topbar(id?'Editar categoria':'Nova categoria')}<div class="body">
<input id="en" class="inp" maxlength="24" placeholder="Nome (ex.: Piadas internas)" value="${esc(c.name)}" aria-label="Nome da categoria">
<div class="label"><span>Palavras, uma por linha</span></div>
<textarea id="ew" class="inp" style="min-height:46vh" aria-label="Palavras" placeholder="Palavra | dica do impostor | palavra parecida&#10;Pizza | Culinária | Lasanha&#10;Tia Cleide | Família | Tio Zé">${esc(c.w)}</textarea>
<p class="hint">Dica e palavra parecida são opcionais. Mínimo de 3 palavras.</p></div>
<div class="foot"><button class="btn" type="button" data-a="savePack" data-v="${id||''}">Salvar categoria</button></div>`};
ACT.savePack=id=>{const n=$('#en').value.trim(),w=$('#ew').value;if(!n){toast('Dê um nome');return}if(parse(w).length<3){toast('Adicione ao menos 3 palavras');return}
 if(id){Object.assign(S.custom.find(x=>x.id===id),{name:n,w})}else{const nid='c'+uid();S.custom.push({id:nid,name:n,w});S.cfg.cats.push(nid)}
 save();toast('Categoria salva');back()};

/* ========= placar ========= */
SCREENS.scores=()=>{const r=S.players.slice().sort((a,b)=>(S.scores[b.id]||0)-(S.scores[a.id]||0)),st=S.stats;
 return `${topbar('Placar')}<div class="body"><div class="stats"><div><b>${st.rounds}</b><small>rodadas</small></div><div><b style="color:var(--civ)">${st.civ}</b><small>civis venceram</small></div><div><b style="color:var(--signal)">${st.imp}</b><small>impostor venceu</small></div></div>
<div class="label"><span>Ranking da sessão</span></div>${r.length?r.map((p,i)=>`<div class="rl" style="border-color:var(--line)"><span class="rk">${i+1}</span>${av(p)}<div class="nm">${esc(p.name)}</div><span class="pts">${S.scores[p.id]||0}</span></div>`).join(''):'<p class="empty">Sem jogadores ainda.</p>'}
<div style="height:var(--s4)"></div><button class="btn ghost" type="button" data-a="resetScores">Zerar placar</button>
<div class="label"><span>Últimas rodadas</span></div>${S.history.length?S.history.slice(0,20).map(h=>`<div class="hist"><span>${esc(h.w)}</span><span class="muted">${h.win==='civ'?'Civis':h.win==='imp'?'Impostor':'Empate'}: ${esc(h.imps.join(', ')||'ninguém')}</span></div>`).join(''):'<p class="empty">Nenhuma rodada jogada.</p>'}</div>`};
ACT.resetScores=()=>{const old=S.scores;S.scores={};save();rerender();toast('Placar zerado',()=>{S.scores=old;save();rerender()})};

/* ========= ajustes ========= */
SCREENS.settings=()=>`${topbar('Ajustes')}<div class="body">
${tog('sound','Efeitos sonoros','Revelação, cronômetro, suspense e resultado.',S.settings,'stg')}
${tog('vib','Vibração','Feedback tátil ao revelar e votar.',S.settings,'stg')}
${tog('rm','Reduzir animações','Para quem prefere menos movimento.',S.settings,'stg')}
<div class="label"><span>Não repetir palavras das últimas</span></div>${seg('anti',S.settings.anti,[[20,'20'],[60,'60'],[150,'150']])}
<div class="label"><span>Dados</span></div><button class="btn ghost" type="button" data-a="wipe">Apagar todos os dados</button>
<div class="label"><span>Sobre</span></div><p class="muted">Impostor ${VERSION}. Funciona 100% offline, sem conta, sem anúncios e sem coleta de dados. Tudo fica salvo só neste aparelho. As capturas de tela ficam bloqueadas para proteger as palavras secretas.</p></div>`;
ACT.stg=k=>{S.settings[k]=!S.settings[k];save();document.body.classList.toggle('rm',!!S.settings.rm);rerender()};
ACT.anti=n=>{S.settings.anti=+n;save();rerender()};
ACT.wipe=()=>modal(`<h3>Apagar tudo?</h3><p>Jogadores, grupos, placar, histórico e categorias criadas serão apagados.</p><button class="btn" type="button" data-a="closeModal">Cancelar</button><button class="btn sec" type="button" data-a="wipeOk">Apagar</button>`);
ACT.wipeOk=()=>{localStorage.removeItem('impostor');location.reload()};

/* ========= abertura ========= */
SCREENS.splash=()=>`<div class="center"><div class="wordmark" style="font-size:min(26vw,110px)">Impostor</div></div>`;
go('splash');stack=[];setTimeout(()=>{stack=[];go('home')},700);

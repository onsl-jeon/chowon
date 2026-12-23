import { open } from './store.js';
import CFG from './config.js';
import { plan, DAYS as NDAYS } from './plan.js';

const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const FEEL=['와닿았어요','감사해요','행복해요','위로돼요','찔렸어요','다짐해요'],WD='일월화수목금토',JOS=[1,2,3,4,5,6,7,8,9],PA='강도사님',LIKE=['좋아요','부러워요','다음엔 같이요'],PER=15,CAP=10;
// 날짜별 기본 배경. 처음 일주일은 그날 본문에서 고른 구절과 짝을 지었고, 그 뒤로는 사진을 돌려 쓴다. 강도사님이 날마다 바꿀 수 있다.
const BG={rainbow:[24,10,30],camels:[24,100,120],stars:[60,10,0],tree:[50,15,0],hills:[62,20,0],well:[44,90,150],light:[30,20,0]},BGK=Object.keys(BG);
const DAYBG={3:['rainbow','내가 내 무지개를 구름 속에 두었나니','창 9:13'],4:['camels','내가 네게 지시할 땅으로 가라','창 12:1'],5:['stars','하늘을 우러러 뭇별을 셀 수 있나 보라','창 15:5'],6:['tree','여호와께서 마므레 상수리 수풀 근처에서 아브라함에게 나타나시니라','창 18:1'],8:['hills','여호와의 산에서 준비되리라','창 22:14'],9:['well','저녁때라 여인들이 물을 길러 나올 때이었더라','창 24:11'],11:['light','사닥다리가 땅 위에 섰는데 그 꼭대기가 하늘에 닿았고','창 28:12']};
const SHEEP=['오늘 분량 끝!!','세 장만 더 읽을게','레위기 읽는 중','저 부르셨어요?','거기, 같이 읽자!','안 밀렸어, 진짜','말씀도 간식도','안 졸았는데요','은혜받는 중'];
const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5H9L7.5 7.5H4.5A1.5 1.5 0 0 0 3 9v9.5A1.5 1.5 0 0 0 4.5 20h14a1.5 1.5 0 0 0 1.5-1.5V12"/><circle cx="11.5" cy="13.5" r="3.4"/><path d="M18.5 2.5v6M15.5 5.5h6"/></svg>',cam='<button class="cam" data-cam aria-label="사진 올리기" title="사진 올리기">'+CAM+'</button>';

// 이 기기에만 남기는 화면 설정: 고른 날짜, 글자 크기, 읽던 쪽, 쓰던 글, 메타버스 꾸미기와 자리
const KEY='chowon-1';let S={day:0,big:false,pos:{},kind:'',draft:{},av:null,wp:null,code:''};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{return false}};
let tt;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3600)};
const oops=e=>{console.warn(e);toast(/PERMISSION|permission/.test(String(e?.code||e?.message||e))?'권한이 없어 저장하지 못했어요. 새로고침한 뒤 다시 해 주세요.':'저장하지 못했어요. 인터넷 연결을 확인해 주세요.')};

// 서버에서 받아 두는 것들
const D={cfg:{},admin:{},lead:{},user:undefined,mine:{},dy:{},done:{},feel:{},day:{},jpub:{},jsc:{},all:{},ph:{},pl:{},cover:{},meet:{},go:{}};
let db,uid=null,me={in:false,name:'',jo:0,role:'',admin:false};
const isP=()=>me.in&&me.admin,myJo=()=>!me.in||me.admin?0:me.jo,can=j=>isP()||myJo()===j;

// 날짜: 한국 시간 기준. 통독 첫날(cfg.start)을 1일째로 센다.
const ymd=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul'}).format(t),dn=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
const START=()=>D.cfg.start||'2027-01-01',raw=()=>dn(ymd(new Date()))-dn(START())+1;
let TODAY=1;const calcToday=()=>{TODAY=Math.max(1,Math.min(NDAYS,raw()))};
const dateOf=d=>new Date((dn(START())+d-1)*864e5),md=d=>{const t=dateOf(d);return `${t.getUTCMonth()+1}월 ${t.getUTCDate()}일`},wdOf=d=>WD[dateOf(d).getUTCDay()];
const dk=d=>'d'+String(d).padStart(3,'0');
let stripAt=0;const strip=()=>{const a=Math.max(1,Math.min(NDAYS-6,(stripAt||TODAY)-4));return Array.from({length:Math.min(7,NDAYS)},(_,i)=>a+i)};
const dstr=s=>{const[y,m,d]=s.split('-').map(Number);return `${m}월 ${d}일 ${WD[new Date(y,m-1,d).getDay()]}요일`};
const KT=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
const when=p=>p.at?KT.format(new Date(p.at)):'방금';
const who=p=>`<span class="who">${esc(p.n||'익명')}</span>${p.r&&p.r!==p.n?`<span class="tag p">${esc(p.r)}</span>`:''}${p.n&&+p.jo&&p.r!==PA?`<span class="sm">${+p.jo}조</span>`:''}`;
const role=()=>me.admin?PA:D.lead[uid]?'섬김이':'';
let after=null;const need=f=>{if(me.in)return f();after=f;login('함께하려면 이름과 조를 알려 주세요')};

// 꽃: 날마다 사람별로 누른 꽃 목록을 저장하고, 화면에서는 모두 더해 보여 준다.
const feelOf=d=>D.feel[dk(d)]||{},mineF=d=>feelOf(d)[uid]?.f||[];
const counts=d=>{const c=[0,0,0,0,0,0];for(const v of Object.values(feelOf(d)))for(const i of v?.f||[])if(c[i]!=null)c[i]++;return c};
const base=d=>{const c=counts(d);for(const i of mineF(d))c[i]--;return c};
const doneOf=d=>D.done[dk(d)]||{},nRead=d=>Object.keys(doneOf(d)).length,myDone=d=>!!(uid&&doneOf(d)[uid]);

// 초원과 꽃은 3D로 렌더링한 그림이다. SLOT은 같은 3D 장면에서 계산한 꽃자리(가로, 세로, 원근 배율)로, 냇물은 비켜 간다.
const HD=[[[169,137,237],[163,137,229],[164,137,235]],[[148,137,244],[128,137,241],[166,137,249]],[[144,137,231],[137,137,238],[121,137,236]],[[173,137,238],[174,137,235],[177,137,235]],[[122,137,228],[160,137,226],[172,137,223]],[[170,108,169],[178,108,170],[123,108,169]]],SLOT=[499,920,79,915,540,33,35,523,32,224,641,45,699,560,35,915,866,70,394,566,36,58,936,81,581,636,43,811,647,46,176,534,32,360,725,54,686,780,61,517,526,32,27,696,52,305,546,32,974,615,41,304,925,80,624,560,35,733,963,80,130,621,41,499,737,55,164,776,63,950,739,57,715,656,48,848,564,35,907,648,45,272,796,63,320,629,44,768,591,39,445,651,45,117,537,33,539,584,38,241,546,33,826,731,55,409,836,68,960,542,33,560,813,66,747,543,32,569,706,52,437,540,32,196,940,82,661,875,72,760,838,66,68,796,67,906,595,38,203,571,35,56,569,38,373,610,42,65,633,44,670,594,39,311,585,36,115,710,56,281,700,53,580,555,35,954,580,37,649,642,46,816,596,39,786,537,32,109,578,38,596,974,84,867,680,49,406,929,81,190,700,54,439,726,53,265,599,37,159,580,37,912,954,81,474,815,66,772,688,51,824,537,32,226,863,71,141,852,71,346,792,62,384,660,47,732,584,38,980,805,65,78,529,32,172,638,43,859,615,41,876,534,32,602,594,39,408,772,59,951,673,48,556,531,33,510,560,36,92,663,47,237,577,35,342,548,32,659,553,34,611,766,60,271,563,34,858,769,58,28,873,75,26,613,42,605,532,32,203,543,33,207,608,39,130,921,79,243,745,58,405,608,41,333,674,49,660,945,80,282,651,47,939,625,42,782,620,43,899,716,53,888,561,34,970,884,74,317,841,68,587,874,73,344,584,37,321,740,56,201,811,66,494,682,48,150,670,50,800,558,35,146,546,34,979,529,32,35,756,63,710,617,43,105,751,61,618,631,44,573,605,40,541,552,35,895,802,62,80,602,40,371,547,32,607,715,53,722,542,32,712,820,65,93,545,34,353,886,75,60,720,58,652,738,57,744,632,45,244,616,40,413,694,50,531,707,52,779,656,47,48,660,47,29,556,36,811,696,51,421,630,43,733,891,73,918,571,35,236,682,52,532,863,72,900,678,49,701,592,40,819,569,36,251,962,85,834,630,43,878,643,44,920,765,59,412,542,32,120,655,46,972,955,83,463,866,72,349,638,45,650,806,64,166,729,58,312,703,52,978,644,45,638,607,41,295,608,40,136,570,36,873,586,37,769,563,35,845,593,38,521,784,62,643,578,37,973,563,35,181,590,37,786,576,37,48,547,35,616,917,77,102,620,42,787,723,54,468,766,59,559,758,59,600,570,36,550,918,78,349,613,42,353,964,86,562,578,37,156,607,39,682,645,46,439,792,62,96,880,75,852,538,32,290,877,73,638,543,32,78,576,38,373,687,50,375,566,35,124,806,67,171,552,34,291,581,35,466,699,50,678,544,32,935,530,32,939,833,68,194,660,48,959,631,43,300,671,49,269,624,42,20,651,46,421,662,47,606,817,66,972,703,53,26,817,70,408,736,55,940,556,34,180,616,40,311,786,61,229,600,38,683,575,37,211,771,61,939,600,39,866,715,53,278,732,56,328,600,40,251,645,46,621,541,33,60,523,32,895,541,33,32,581,40,113,975,86,264,831,67,446,680,48,550,618,41,627,657,46,546,970,85,696,911,75,837,665,47,902,622,41,589,532,32,399,879,74,515,592,39,702,861,70,399,640,45,672,619,43,248,914,78,487,713,52,50,603,41,264,542,32,824,552,34,734,557,34,471,970,86,491,784,61,745,604,41,453,906,78,366,841,68,321,557,33,744,656,48,99,529,32,199,739,58,267,674,50,71,755,62];
const mix=c=>{const a=c.slice(),o=[];let left=a.reduce((x,y)=>x+y,0);while(left)for(let i=0;i<6;i++)if(a[i]){a[i]--;left--;o.push(i)}return o};
const IMG={};for(const k of['flowers','tufts']){const i=IMG[k]=new Image;i.onload=()=>field();i.src=`img/${k}.webp`}
const calm=matchMedia('(prefers-reduced-motion:reduce)'),G={W0:-9,H0:0,w:0,h:0,x:0,y:0,f:[],t:0,born:new Map,wind:0};
function field(nw){const el=$('field'),W=el.clientWidth,H=el.clientHeight;if(!W)return;
 const k=Math.max(W/1600,H/900)*1.05,w=1600*k,h=900*k,x=(W-w)*(W<500?.40:.5),y=H-h*.99;Object.assign(G,{w,h,x,y});const st=$('stage').style;st.width=w+'px';st.height=h+'px';st.left=x+'px';st.top=y+'px';$('frontG').style.width=w*1.06+'px';$('frontG').style.left=x-w*.03+'px';$('frontG').style.bottom=-h*.045+'px';
 const r=Math.min(2,devicePixelRatio||1),c=$('cv'),cw=Math.round(w*r),ch=Math.round(h*r);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
 // 보이는 자리만 순서대로 쓴다. 이미 핀 꽃은 자리를 옮기지 않고, 내가 누른 꽃은 눈에 잘 띄는 앞쪽부터 채운다.
 const s=[];for(let i=0;i<SLOT.length;i+=3){const u=SLOT[i]/1000,v=SLOT[i+1]/1000,q=SLOT[i+2]/100,X=u*w+x;if(X>W*.04+14*q&&X<W*.96-14*q)s.push({u,v,q,i:i/3})}
 const b=mix(base(S.day)),m=mineF(S.day),f=[];for(const t of b){const a=s.shift();if(a)f.push({...a,t})}
 for(const t of m){let j=0,c=0,q=0;for(let i=0;i<s.length&&c<10;i++)if(s[i].q>.4&&s[i].q<.9){c++;if(s[i].q>q){q=s[i].q;j=i}}const a=s.splice(j,1)[0];if(a)f.push({...a,t,me:1})}
 if(nw&&f.length){const a=f.at(-1);G.born.set(a.i,performance.now());G.wind=performance.now()}
 G.f=f.sort((a,b)=>a.v-b.v);const n=counts(S.day).reduce((a,b)=>a+b,0);el.setAttribute('aria-label',`냇물이 흐르는 초원에 꽃 ${n}송이가 피어 있는 그림`);paint();if(nw)run()}
const back=t=>1+2.2*(t-1)**3+1.2*(t-1)**2,cl=t=>Math.max(0,Math.min(1,t));
function paint(){const c=$('cv'),g=c.getContext('2d'),r=c.width/G.w,F=IMG.flowers,T=IMG.tufts,now=performance.now();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);if(!F.complete||!F.width)return;g.imageSmoothingQuality='high';
 const wd=cl(1-(now-G.wind)/2600)*(G.wind?1:0);
 for(const f of G.f){const z=.1625*G.w*f.q*(1+.14*((f.i*.618)%1))*r*(.0024),X=f.u*c.width,Y=f.v*c.height,vr=f.i%3,[hx,hy,sp]=HD[f.t][vr],fl=f.i%2?-1:1,b=G.born.get(f.i),a=b==null||calm.matches?1:cl((now-b)/1250);if(a===1&&b!=null)G.born.delete(f.i);
  g.save();g.translate(X,Y);const sh=back(cl(a/.5));g.save();g.scale(1,.24);const R=105*z*Math.max(.01,a),gr=g.createRadialGradient(R*.35,0,0,R*.35,0,R);gr.addColorStop(0,'rgba(10,48,18,.42)');gr.addColorStop(1,'rgba(10,48,18,0)');g.fillStyle=gr;g.fillRect(-R,-R,R*2.4,R*2);g.restore();
  g.rotate(wd*.05*Math.sin(now/230+f.u*9)+(a<1?.10*Math.sin(a*14)*(1-a):0));g.scale(z*fl,z);g.translate(-150,-410);const ox=f.t*300,oy=vr*420;
  // 줄기가 먼저 올라오고, 이어서 꽃송이가 벌어진다
  if(a>=1)g.drawImage(F,ox,oy,300,420,0,0,300,420);else{g.save();g.translate(0,410*(1-sh));g.scale(1,Math.max(.001,sh));g.drawImage(F,ox,oy+sp,300,420-sp,0,sp,300,420-sp);g.restore();const o=cl((a-.3)/.7),q=o?.12+.88*back(o):0;if(q){g.save();g.translate(hx,hy+(410-hy)*(1-sh));g.rotate((1-o)*-.9);g.scale(q,q*(.6+.4*o));g.drawImage(F,ox,oy,300,sp,-hx,-hy,300,sp);g.restore()}}
  g.restore();
  if(T.width){g.save();g.translate(X,Y);const tz=z*1.02*(.55+.45*a);g.scale(tz*fl,tz);g.drawImage(T,vr*300,0,300,160,-150*1.4,-137*1.4,420,224);g.restore()}
  if(a<1&&a>.3){const o=(a-.3)/.7;g.save();g.translate(X,Y-(410-hy)*z);for(let i=0;i<9;i++){const an=i*.7+f.i,d=(60+i%3*34)*z*2*o;g.globalAlpha=(1-o)*.95;g.fillStyle=i%2?'#fff6c9':'#ffffff';g.beginPath();g.arc(Math.cos(an)*d,Math.sin(an)*d*.8-60*z*o,(7-i%3*1.6)*z*1.6*(1-o*.5),0,7);g.fill()}g.restore()}}}
function run(){cancelAnimationFrame(G.t);const go=()=>{paint();if(!calm.matches&&(G.born.size||performance.now()-G.wind<2600))G.t=requestAnimationFrame(go)};go()}
const tilt=(x,y)=>{if(calm.matches||!G.w)return;$('stage').style.transform=`translate(${(x*G.w*.008).toFixed(1)}px,${(y*G.h*.008).toFixed(1)}px)`;$('frontG').style.transform=`translate(${(x*G.w*.026).toFixed(1)}px,${(y*G.h*.03).toFixed(1)}px)`};
$('field').onpointermove=e=>{if(e.pointerType==='mouse'){const b=$('field').getBoundingClientRect();tilt(1-2*(e.clientX-b.left)/b.width,.4-(e.clientY-b.top)/b.height)}};$('field').onpointerleave=()=>tilt(0,0);
let sk=0;addEventListener('scroll',()=>{if(sk)return;sk=requestAnimationFrame(()=>{sk=0;const b=$('field').getBoundingClientRect();if(b.height&&b.bottom>0&&b.top<innerHeight)tilt(0,((b.top+b.height/2)/innerHeight-.5)*1.6)})},{passive:true});
new IntersectionObserver(e=>{if(e[0].isIntersecting){G.wind=performance.now();run()}},{threshold:.4}).observe($('field'));
function feelUI(){const c=counts(S.day),m=mineF(S.day);$('feel').innerHTML=FEEL.map((f,i)=>`<button data-i="${i}" class="${m.includes(i)?'on':''}" aria-label="${f} 꽃 피우기, 지금 ${c[i]}송이"><i style="background-position:${i*20}% 0"></i>${f}<span>${c[i]}송이</span></button>`).join('');mineUI()}
function mineUI(){const n=mineF(S.day).length,a=counts(S.day).reduce((x,y)=>x+y,0);$('mineF').textContent=a?`모두 ${a}송이${n?`, 내가 피운 꽃 ${n}송이`:''}`:'첫 꽃을 피워 보세요';$('undoF').hidden=!n}

function today(){if(!S.day||!strip().includes(S.day))S.day=TODAY;const p=plan(S.day);
 $('days').innerHTML=strip().map(d=>`<button data-d="${d}" aria-pressed="${d===S.day}" aria-label="${md(d)}">${wdOf(d)}<b>${dateOf(d).getUTCDate()}</b></button>`).join('');
 $('ref').innerHTML=p.length?p.map(g=>`${g[0]} ${g[2]}${g[3]>g[2]?'–'+g[3]:''}장`).join('<br>'):'개별통독의 날';
 const pre=raw()<1&&S.day===1;$('pre').hidden=!pre;if(pre)$('pre').textContent=`${md(1)}에 시작해요. 미리 읽어 두어도 좋아요.`;
 const v=verseOf(S.day);$('verse').innerHTML=v?`${esc(v[0])} <span>${esc(v[1])}</span>`:'';paintBg();$('bgBtn').hidden=!isP();
 if(RD!==S.day)reader();else doneUI();
 field();feelUI();board($('b-today'))}
const dayInfo=d=>D.dy[dk(d)]||{},verseOf=d=>{const x=dayInfo(d);return x.v?[x.v,x.r||'']:DAYBG[d]?[DAYBG[d][1],DAYBG[d][2]]:null};
const bgKey=d=>dayInfo(d).b||DAYBG[d]?.[0]||BGK[(d-1)%BGK.length];

// 배경
const bgSrc=d=>{const b=bgKey(d);return b.startsWith('data:')?b:`img/bg-${b}.jpg`};
function paintBg(){const b=bgKey(S.day),s=bgSrc(S.day);if($('bg').getAttribute('src')!==s)$('bg').src=s;const[x,y,u]=BG[b]||[50,50,0];$('bg').style.objectPosition=`${x}% ${y}%`;$('bg').style.setProperty('--up',u)}
let bgPend=null;
function bgPick(){const c=bgKey(S.day),x=dayInfo(S.day),v=verseOf(S.day);bgPend=null;$('bgT').textContent=`${md(S.day)} 배경과 구절`;
 $('bgs').innerHTML=BGK.map(k=>`<button data-b="${k}" aria-pressed="${k===c}" aria-label="배경 사진"><img src="img/bg-${k}.jpg" alt=""></button>`).join('')+(c.startsWith('data:')?`<button data-b="${'up'}" aria-pressed="true" aria-label="올린 사진"><img src="${c}" alt=""></button>`:'');
 $('bg-v').value=v?v[0]:'';$('bg-r').value=v?v[1]:'';$('bgDef').hidden=!x.b&&!x.v;if(!$('bgdlg').open)$('bgdlg').showModal()}
async function setBg(o){const d=S.day;try{if(o===null)await db.remove('dy/'+dk(d));else{const x={...dayInfo(d),...o};for(const k in x)if(!x[k])delete x[k];await db.set('dy/'+dk(d),x)}$('bgdlg').close();toast(`${md(d)} 배경을 바꿨어요.`)}catch(e){oops(e)}}

// 본문 읽기: 장마다 새 쪽에서 시작하고, 절은 쪽 사이에서 잘리지 않게 높이를 재서 나눈다.
const BIB={};let RD=0,UN=[],PG=[[]],pi=0,tgt=0,pw='';const P=$('pager');
async function reader(){const d=RD=S.day,gs=plan(d);UN=[];if(!gs.length){UN=[{k:'쉼',rest:1,h:restH()}];$('chs').innerHTML='';cntUI();pages();return}P.innerHTML='<div class="pp"><p style="padding-left:0">본문을 펴는 중이에요.</p></div>';$('chs').innerHTML='';$('pno').textContent='';$('pv').disabled=$('nx').disabled=true;cntUI();
 try{for(const[,c]of gs)BIB[c]||=await fetch(`bible/${c}.json`).then(r=>{if(!r.ok)throw 0;return r.json()})}catch{if(RD===d)P.innerHTML='<div class="pp"><p style="padding-left:0">본문을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.</p><button class="line" data-retry>다시 열기</button></div>';return}
 if(RD!==d)return;for(const[n,c,a,b]of gs)for(let k=a;k<=b;k++){UN.push({k,c,n,h:`<h3>${n} ${k}장</h3>`});for(const[x,v,t]of BIB[c])if(x===k){const m=/^\[([^\]]+)\] (.*)$/.exec(t);UN.push({k,c,h:`<p><i>${v}</i>${m?`<small class="ttl">${esc(m[1])}</small> ${esc(m[2])}`:esc(t)}</p>`})}}
 UN.push({k:'완료',fin:1});pages()}
// 개별통독의 날: 지난 열나흘 가운데 아직 완료하지 않은 날을 보여 준다
const restH=()=>{const l=[];for(let d=Math.min(TODAY,RD)-1;d>=1&&d>=RD-14;d--)if(plan(d).length&&!myDone(d))l.push(d);return `<div class="rest"><h3>개별통독의 날이에요</h3><p>통독반이 쉬어 가는 날이에요. 밀린 본문을 따라잡거나, 지난 본문을 다시 천천히 읽어 보세요.</p>${me.in&&l.length?`<p class="sm">아직 완료하지 않은 날</p><div class="row">${l.slice(0,8).map(d=>`<button class="line" data-day="${d}">${md(d)} ${plan(d).map(p=>p[0].slice(0,2)+' '+p[2]+(p[3]>p[2]?'–'+p[3]:'')).join(', ')}</button>`).join('')}</div>`:me.in?'<p class="sm">지난 본문을 모두 읽으셨어요.</p>':''}</div>`};
const finH=()=>`<div class="fin"><label><input type="checkbox" data-done ${myDone(RD)?'checked':''}>${RD===TODAY?'오늘의':md(RD)} 통독 완료</label><div>${cntT()}</div></div>`;
const cntT=()=>{if(!me.in)return '이름을 알려 주시면 함께 읽은 사람이 보여요';const n=nRead(RD),w=RD===TODAY?'오늘':`${md(RD)} 본문을`;return n?`${w} ${n}명이 ${RD===TODAY?'다 ':''}읽었어요`:RD>TODAY?'아직 아무도 읽지 않은 날이에요':'첫 번째로 완료해 보세요'};
const cntUI=()=>{$('cnt').textContent=cntT()};
function doneUI(){cntUI();const f=P.querySelector('.fin');if(f)f.outerHTML=finH()}
function pages(){const W=P.clientWidth,H=P.clientHeight-32;if(!W||!UN.length)return;P.classList.toggle('big',S.big);
 const m=document.createElement('div');m.className='msr'+(S.big?' big':'');m.innerHTML=UN.map(u=>`<div>${u.fin?finH():u.h}</div>`).join('');$('panel').append(m);const hs=[...m.children].map(e=>e.getBoundingClientRect().height);m.remove();
 PG=[];let cur=[],h=0;UN.forEach((u,i)=>{const nw=u.n&&cur.length,next=u.n?hs[i+1]:0;if(cur.length&&(nw||h+hs[i]+next>H)){PG.push(cur);cur=[];h=0}cur.push(i);h+=hs[i]});PG.push(cur);
 P.innerHTML=PG.map(p=>`<div class="pp">${p.map(i=>UN[i].fin?finH():UN[i].h).join('')}</div>`).join('');
 const ks=[];UN.forEach((u,i)=>{if(u.n||u.fin)ks.push([u.fin?'완료':u.k+'장',i])});$('chs').innerHTML=ks.map(([t,i])=>`<button data-u="${i}">${t}</button>`).join('');$('big').setAttribute('aria-pressed',S.big);
 pi=tgt=Math.max(0,PG.findIndex(p=>p.includes(S.pos[RD]||0)));P.scrollLeft=pi*W;sync()}
function sync(){$('pno').textContent=`${pi+1} / ${PG.length}`;$('pv').disabled=!pi;$('nx').disabled=pi===PG.length-1;const f=UN[PG[pi][0]],fin=PG[pi].length===1&&f.fin;let c=null;for(const b of $('chs').querySelectorAll('[data-u]')){b.removeAttribute('aria-current');if(+b.dataset.u<=PG[pi][0])c=b}c&&c.setAttribute('aria-current','true');
 const v=fin?UN[PG[pi][0]-1]:f;if(v.c)$('read').href=`https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=${v.c}&chap=${v.k}`}
const go=i=>{tgt=Math.max(0,Math.min(PG.length-1,i));P.scrollTo({left:tgt*P.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||Math.abs(tgt-pi)>2?'auto':'smooth'})};
let st;P.onscroll=()=>{const W=P.clientWidth;if(!W||!UN.length)return;const i=Math.min(PG.length-1,Math.round(P.scrollLeft/W));if(i!==pi){pi=i;sync()}clearTimeout(st);st=setTimeout(()=>{if(!P.clientWidth)return;tgt=pi;if(S.pos[RD]!==PG[pi][0]){S.pos[RD]=PG[pi][0];save()}},160)};
$('pv').onclick=()=>go(tgt-1);$('nx').onclick=()=>go(tgt+1);
P.onkeydown=e=>{const k={ArrowLeft:-1,PageUp:-1,ArrowRight:1,PageDown:1}[e.key];if(k){e.preventDefault();go(tgt+k)}};
$('chs').onclick=e=>{const b=e.target.closest('button');if(!b)return;go(PG.findIndex(p=>p.includes(+b.dataset.u)))};
$('big').onclick=()=>{if(!UN.length)return;S.pos[RD]=PG[pi][0];S.big=!S.big;save();pages()};
new ResizeObserver(()=>{const k=P.clientWidth+'x'+P.clientHeight;if(P.clientWidth&&k!==pw){pw=k;pages()}else if(!P.clientWidth)pw=''}).observe(P);if(document.fonts){document.fonts.ready.then(()=>pages());document.fonts.addEventListener('loadingdone',()=>{if(RD&&UN.length&&PG[pi]&&PG[pi].length)S.pos[RD]=PG[pi][0];pages()})}
P.onclick=e=>{if(e.target.closest('[data-retry]'))reader();const dd=e.target.closest('[data-day]');if(dd){S.day=+dd.dataset.day;if(!strip().includes(S.day))stripAt=S.day;save();if(me.in)winSubs();subView();today();return}const c=e.target.closest('[data-done]');if(!c)return;const d=RD,on=c.checked;if(!me.in)c.checked=!on;
 need(async()=>{await setDone(d,on);P.querySelector('[data-done]')?.focus({preventScroll:true})})};
async function setDone(d,on){const k=`done/${dk(d)}/${uid}`;(D.done[dk(d)]||={})[uid]=on?String(me.jo):undefined;if(!on)delete D.done[dk(d)][uid];doneUI();
 try{on?await db.set(k,String(me.jo)):await db.remove(k);if(on)toast(`${me.name}님, ${d===TODAY?'오늘':md(d)} 통독을 마쳤어요.`)}catch(e){oops(e)}}
// 날짜의 본문을 장과 절로 돌려준다 (메타버스의 생수의 말씀에서 쓴다)
async function passage(d){const gs=plan(d);if(!gs.length)return{title:'개별통독의 날',rest:1,parts:[]};for(const[,c]of gs)BIB[c]||=await fetch(`bible/${c}.json`).then(r=>{if(!r.ok)throw 0;return r.json()});
 const parts=[];for(const[n,c,a,b]of gs)for(let k=a;k<=b;k++)parts.push({h:`${n} ${k}장`,vs:BIB[c].filter(x=>x[0]===k).map(([,v,t])=>[v,t])});return{title:gs.map(p=>`${p[0]} ${p[2]}${p[3]>p[2]?'–'+p[3]:''}장`).join(', '),parts}}

// 나눔과 질문: 강도사님 답글이 달리기 전의 질문만 맨 위에 두고, 나머지는 쓴 시간 순서(최신 먼저)
const waits=p=>p.k==='ask'&&!p.re.some(r=>r.r===PA);
const list=(o,s)=>Object.entries(o||{}).filter(([,p])=>p&&p.t).map(([id,p])=>({...p,id,s,only:s!=='pub',up:Object.keys(p.up||{}).length,myUp:!!p.up?.[uid],mine:!!D.mine[id],
 re:Object.entries(p.re||{}).map(([rid,r])=>({...r,rid,mine:!!D.mine[rid]})).sort((a,b)=>(a.at||0)-(b.at||0))}));
const POSTS=()=>J?[...list(D.jpub,'pub'),...list(D.jsc,String(J))]:list(D.day,'pub').filter(p=>p.d===S.day);
const find=id=>[...list(D.day,'pub'),...list(D.jpub,'pub'),...list(D.jsc,String(J))].find(p=>p.id===id);
function board(el){const w=J&&(!me.in||can(J));el.innerHTML=(J?w?`<div class="pick"><button data-k="share">나눔 쓰기</button><button data-k="ask">질문하기</button></div><form class="form" id="write" hidden><input id="w-name" maxlength="12" autocomplete="off" placeholder="이름" aria-label="이름"><textarea id="w-text" maxlength="500"></textarea><div class="only"><label class="chk"><input type="checkbox" id="w-only" aria-describedby="w-onlyT">조끼리만 공유하기</label><p class="sm" id="w-onlyT"></p></div><div class="row" style="justify-content:space-between"><label class="chk"><input type="checkbox" id="w-anon">익명으로 올리기</label><button class="go" id="w-go"></button></div></form>`:`<p class="sm" style="margin-top:16px">${J}조 글은 ${J}조만 쓸 수 있어요. <a href="#jo-${me.jo}">우리 조에서 글쓰기</a></p>`:`<p class="sm">통독반마다 나눈 이야기가 여기에 모여요. 글은 우리 조에서 쓸 수 있어요.</p><button class="go" data-mine style="margin-top:12px">${isP()?'통독반에서 글쓰기':me.in?me.jo+'조에서 글쓰기':'우리 조에서 글쓰기'}</button>`)+'<div id="feed"></div>';if(w)pick();feed()}
const onlyT=()=>{$('w-onlyT').textContent=$('w-only').checked?`${J}조와 강도사님만 볼 수 있어요.`:`메인 화면의 "함께 나누어요"에도 같이 올라가요.`};
function pick(){if(!$('write'))return;onlyT();const k=S.kind,a=k==='ask',d=S.draft[k]||{};for(const b of document.querySelectorAll('.pick button'))b.setAttribute('aria-pressed',b.dataset.k===k);$('write').hidden=!k;if(!k)return;
 $('w-name').value=me.name;$('w-name').disabled=isP();$('w-text').value=d.t||'';$('w-text').placeholder=a?'읽다가 막힌 곳을 편하게 물어보세요':'왜 이 말씀이 남았나요? 한 줄이면 충분해요';$('w-text').setAttribute('aria-label',a?'질문':'나눔');$('w-go').textContent=a?'질문 올리기':'나눔 올리기';$('w-anon').closest('label').hidden=isP()}
const post=p=>`<article class="post ${waits(p)?'wait':''}" data-id="${esc(p.id)}"><div>${p.k==='ask'?'<span class="tag">질문</span> ':''}${p.only?'<span class="tag o">조끼리만</span> ':''}${who(p)}<span class="sm">${when(p)}</span></div><p>${esc(p.t)}</p>${p.re.map(r=>`<div class="reply">${who(r)}<div>${esc(r.t)}</div>${r.mine||isP()?`<button class="act" data-a="delre" data-r="${esc(r.rid)}">답글 지우기</button>`:''}</div>`).join('')}<div class="row" style="gap:0"><button class="act" data-a="up" aria-pressed="${p.myUp}">${p.k==='ask'?'저도 궁금해요':'저도요'} ${p.up}</button><button class="act" data-a="re">답글 달기</button>${p.mine||isP()?'<button class="act" data-a="del">지우기</button>':''}</div><form class="form" hidden><textarea id="r-${esc(p.id)}" maxlength="400" aria-label="답글"></textarea><div class="row" style="justify-content:space-between"><label class="chk" ${isP()?'hidden':''}><input type="checkbox" id="ra-${esc(p.id)}">익명으로 올리기</label><button class="go">답글 올리기</button></div></form></article>`;
function feed(){const f=$('feed');if(!f)return;if(!me.in){f.innerHTML=`<div class="join"><p>이름과 통독반을 알려 주시면 청년들이 남긴 나눔과 질문이 보여요.</p><button class="go" data-join>함께하기</button></div>`;return}
 // 답글을 쓰는 중이면 그 글의 입력은 남겨 둔다
 const open=[...f.querySelectorAll('article form:not([hidden])')].map(x=>[x.closest('article').dataset.id,x.querySelector('textarea').value,document.activeElement===x.querySelector('textarea')]);
 const l=POSTS().sort((a,b)=>(b.at||9e15)-(a.at||9e15)),w=l.filter(waits),r=l.filter(p=>!waits(p));
 f.innerHTML=(w.length?`<h3 class="grp">답을 기다리는 질문 ${w.length}</h3>${w.map(post).join('')}`:'')+(r.length?`${w.length?'<h3 class="grp">최근에 쓴 순서</h3>':''}${r.map(post).join('')}`:'')||`<p class="sm" style="padding:22px 0">${J?'아직 글이 없어요. 첫 나눔을 남겨 보세요.':'이날 올라온 글이 아직 없어요.'}</p>`;
 for(const[id,t,foc]of open){const a=f.querySelector(`article[data-id="${id}"] form`);if(a){a.hidden=false;const x=a.querySelector('textarea');x.value=t;if(foc)x.focus({preventScroll:true})}}}
const show=id=>{const a=document.querySelector(`article[data-id="${id}"]`);if(a){a.classList.add('lit');a.scrollIntoView({block:'center'})}};

// 통독반
const album=j=>Object.entries(D.ph[j]||{}).map(([id,p])=>({...p,id,mine:!!D.mine[id]})).sort((a,b)=>(b.at||0)-(a.at||0));
const likes=(j,id)=>{const o=D.pl[j]?.[id]||{};return[0,1,2].map(k=>{const u=o[k]||{};return{n:Object.keys(u).length,my:!!u[uid]}})};
const weekFl=n=>{let t=0;for(let d=Math.max(1,TODAY-6);d<=TODAY;d++)for(const v of Object.values(feelOf(d)))if(v&&+v.j===n)t+=(v.f||[]).length;return t};
const nowN=n=>Object.values(doneOf(TODAY)).filter(j=>+j===n).length;
const waitN=n=>[...list(D.all.pub,'pub'),...list(D.all[n],String(n))].filter(p=>+p.jo===n&&waits(p)).length;
const FULL={};const full=async(j,id)=>FULL[id]||=await db.get(`pf/${j}/${id}`);
let pg=0,J=0,DAYSV=false,PRAYV=false,upJo=0,pics=[];
// 중보기도 요청함: 조원과 강도사님만 읽고 쓴다
const prList=(j,v)=>Object.entries(v||{}).filter(([,p])=>p&&p.t).map(([id,p])=>({...p,id,j,am:Object.keys(p.am||{}).length,myAm:!!p.am?.[uid],mine:!!D.mine[id]})).sort((a,b)=>(!!a.ok-!!b.ok)||(b.at||9e15)-(a.at||9e15));
const PRAY={on:(j,cb)=>db.on('pray/'+j,{last:100},v=>cb(prList(j,v))),
 add:async(j,t,an)=>{const id=db.key(),path=`pray/${j}/${id}`;await db.update({[path]:{t,n:an?'':me.name,at:db.TS},[`mine/${uid}/${id}`]:path})},
 amen:(j,id,on)=>on?db.set(`pray/${j}/${id}/am/${uid}`,true):db.remove(`pray/${j}/${id}/am/${uid}`),
 ok:(j,id,on)=>on?db.set(`pray/${j}/${id}/ok`,true):db.remove(`pray/${j}/${id}/ok`),
 del:async(j,id)=>{await db.remove(`pray/${j}/${id}`);db.remove(`mine/${uid}/${id}`).catch(()=>{})}};
const prItem=p=>`<article class="post pr${p.ok?' ok':''}" data-pid="${esc(p.id)}"><div>${p.ok?'<span class="tag o">응답</span> ':''}<span class="who">${esc(p.n||'익명')}</span><span class="sm">${when(p)}</span></div><p>${esc(p.t)}</p><div class="row" style="gap:0"><button class="act" data-pa="amen" aria-pressed="${p.myAm}">함께 기도해요 ${p.am}</button>${p.mine||isP()?`<button class="act" data-pa="ok" aria-pressed="${!!p.ok}">${p.ok?'응답 표시 빼기':'응답받았어요'}</button><button class="act" data-pa="del">지우기</button>`:''}</div></article>`;
function prayPane(){const el=$('pane');if(!el)return;D.pray=prList(J,D.prayV);if(!me.in){el.innerHTML=`<div class="join"><p>이름과 통독반을 알려 주시면 우리 조 기도 제목을 함께 볼 수 있어요.</p><button class="go" data-join>함께하기</button></div>`;return}
 if(!can(J)){el.innerHTML=`<p class="sm" style="margin-top:16px">${J}조 기도 제목은 ${J}조 조원만 볼 수 있어요.${me.jo?` <a href="#jo-${me.jo}-pray">우리 조 기도함 가기</a>`:''}</p>`;return}
 if(!$('pform')){el.innerHTML=`<p class="sm" style="margin-top:14px">${J}조와 강도사님만 볼 수 있어요. 서로의 기도 제목을 품고 "함께 기도해요"를 눌러 주세요.</p><form class="form" id="pform"><textarea id="p-text" maxlength="300" placeholder="함께 기도할 제목을 적어 주세요" aria-label="기도 제목"></textarea><div class="row" style="justify-content:space-between"><label class="chk"><input type="checkbox" id="p-anon">이름 없이 올리기</label><button class="go" id="p-go">기도 제목 올리기</button></div></form><div id="plist"></div>`;
  $('pform').onsubmit=async e=>{e.preventDefault();const t=$('p-text').value.trim();if(!t)return;const b=$('p-go');b.disabled=true;try{await PRAY.add(J,t,$('p-anon').checked);$('p-text').value='';toast('기도 제목을 올렸어요. 조원들이 함께 기도해요.')}catch(e){oops(e)}finally{b.disabled=false}}}
 const l=D.pray||[],a=l.filter(p=>!p.ok),o=l.filter(p=>p.ok);$('plist').innerHTML=(a.length?a.map(prItem).join(''):'<p class="sm" style="padding:18px 0">아직 올라온 기도 제목이 없어요.</p>')+(o.length?`<h3 class="grp">응답받은 기도 ${o.length}</h3>${o.map(prItem).join('')}`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pa]');if(!b)return;const id=b.closest('[data-pid]').dataset.pid,p=(D.pray||[]).find(x=>x.id===id);if(!p)return;const k=b.dataset.pa;
 (async()=>{try{if(k==='amen')await PRAY.amen(p.j,id,!p.myAm);if(k==='ok')await PRAY.ok(p.j,id,!p.ok);if(k==='del'){if(!confirm('이 기도 제목을 지울까요?'))return;await PRAY.del(p.j,id);toast('기도 제목을 지웠어요.')}}catch(e){oops(e)}})()});
function groups(){const j=J;$('sub').innerHTML=`<a href="#groups" ${j?'':'aria-current="page"'}>전체 현황</a>`+JOS.map(n=>`<a href="#jo-${n}" ${n===j?'aria-current="page"':''}>${n}조${n===myJo()?' (우리 조)':''}</a>`).join('');$('g-all').hidden=!!j;$('g-one').hidden=!j;
 const c=$('sub').querySelector('[aria-current]');$('sub').scrollLeft=j?c.offsetLeft-120:0;
 if(!j){plots();$('g-one').innerHTML='';return}
 $('g-one').innerHTML=`<div class="ban"><img id="banI" src="img/field-${(j-1)%3+1}.jpg" alt=""><div class="wrap" style="right:0;left:0"><h1>${j}조</h1><p>함께 읽고, 천천히 닮아 가는 우리</p></div></div><div class="wrap"><div class="meetbox" id="meetbox"></div>
 <div class="two three"><a href="#jo-${j}" ${DAYSV||PRAYV?'':'aria-current="page"'}>나눔과 질문</a><a href="#jo-${j}-days" ${DAYSV?'aria-current="page"':''}>행복한 날들</a><a href="#jo-${j}-pray" ${PRAYV?'aria-current="page"':''}>중보기도</a></div><div id="pane" style="padding-bottom:30px"></div></div>`;
 meetUI();banUI();if(DAYSV)days();else if(PRAYV)prayPane();else board($('pane'))}
function plots(){if(J||$('v-groups').hidden)return;$('plots').innerHTML=JOS.map(n=>{const i=(n+TODAY)%9;return `<a href="#jo-${n}" class="${n===myJo()?'mine':''}"><div class="shp"><span class="tagn">${n}조</span><div class="pic1"><img src="img/sheep-${i+1}.jpg" alt=""></div><p>${SHEEP[i]}</p></div>${me.in?`오늘 ${nowN(n)}명 읽었어요<br>이번 주 꽃 ${weekFl(n)}송이${isP()&&waitN(n)?`<br><b class="ask">기다리는 질문 ${waitN(n)}</b>`:''}`:'함께하면 현황이 보여요'}</a>`}).join('')}
async function banUI(){const j=J,id=D.cover[j];if(!id){if($('banI'))$('banI').src=`img/field-${(j-1)%3+1}.jpg`;return}try{const s=await full(j,id);if(J===j&&$('banI')&&s)$('banI').src=s}catch{}}
function meetUI(){const j=J,el=$('meetbox');if(!el)return;if(!me.in){el.innerHTML='<p><b>모임데이</b> 함께하면 우리 조 모임 날짜가 보여요</p>';return}
 const m=D.meet[j],gs=D.go[j]||{},n=Object.keys(gs).length,mine=!!gs[uid],my=j===myJo(),opened=el.querySelector('details')?.open;
 el.innerHTML=`<p><b>${m?+m.d.slice(5,7)+'월 ':''}모임데이</b> ${m?`${dstr(m.d)}, ${esc(m.p)}`:'날짜를 정하는 중이에요'}</p>${m?`<div class="row">${my?`<button class="go" id="goBtn" aria-pressed="${mine}">${mine?'가기로 했어요':'저도 갈게요'}</button>`:''}<span class="sm">${n}명이 가기로 했어요</span></div>`:''}${can(j)?`<details ${opened?'open':''}><summary>날짜와 장소 ${m?'바꾸기':'정하기'}</summary><form class="form" id="mf" style="margin:0 0 12px"><input type="date" id="mf-d" value="${m?m.d:ymd(new Date(Date.now()+7*864e5))}" aria-label="날짜"><input id="mf-p" maxlength="30" value="${esc(m?m.p:'')}" placeholder="장소" aria-label="장소"><button class="go">저장</button></form></details>`:''}`}
function days(){const el=$('pane');if(!el)return;if(!me.in){el.innerHTML='<div class="join" style="margin-top:18px"><p>함께하면 우리 조가 올린 사진이 보여요.</p><button class="go" data-join>함께하기</button></div>';return}
 const l=album(J),n=Math.max(1,Math.ceil(l.length/PER));pg=Math.min(pg,n-1);const s=l.slice(pg*PER,pg*PER+PER),up=can(J);
 el.innerHTML=`<div class="row" style="justify-content:space-between;margin-top:18px;min-height:56px"><div><h2>행복한 날들</h2><p class="sm">${l.length?`사진 ${l.length}장`:'아직 사진이 없어요. 모임에서 찍은 사진을 올려 주세요.'}</p></div>${up?cam:''}</div><div class="grid">${s.map(p=>`<button data-ph="${esc(p.id)}" aria-label="${esc(md0(p.at))}, ${esc(p.c||'사진')}"><img src="${esc(p.s)}" alt=""></button>`).join('')}${'<div></div>'.repeat(PER-s.length)}</div>${n>1?`<div class="row" style="justify-content:center;margin-top:14px"><button class="line" data-pg="-1" ${pg?'':'disabled'}>이전</button><span class="sm">${pg+1} / ${n}</span><button class="line" data-pg="1" ${pg<n-1?'':'disabled'}>다음</button></div>`:''}${up?`<div class="row" style="justify-content:center;margin-top:20px">${cam}</div>`:'<p class="sm" style="margin-top:14px">사진은 이 조와 강도사님이 올릴 수 있어요.</p>'}`}
const md0=t=>t?new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'}).format(new Date(t)):'';
let cur='';
async function light(id){const j=J,l=album(j),i=l.findIndex(p=>p.id===id),p=l[i];if(!p){if($('light').open)$('light').close();return}cur=id;const lk=likes(j,id);
 $('light').innerHTML=`<div class="pic"><img id="lgI" src="${esc(FULL[id]||p.s)}" alt="${esc(p.c||'모임 사진')}"></div><p style="margin-top:10px">${esc(p.c)} <span class="sm">${esc(md0(p.at))}</span></p><div class="row">${LIKE.map((t,k)=>`<button class="pill" data-l="${k}" aria-pressed="${lk[k].my}">${t} ${lk[k].n}</button>`).join('')}</div><div class="row"><button class="line" data-s="-1" ${i?'':'disabled'}>이전</button><button class="line" data-s="1" ${i<l.length-1?'':'disabled'}>다음</button>${can(j)?`<button class="line" data-cv>${D.cover[j]===id?'표지에서 내리기':'우리 조 표지로'}</button>`:''}${p.mine||isP()?'<button class="line" data-x>지우기</button>':''}<button class="go" data-c style="margin-left:auto">닫기</button></div>`;if(!$('light').open)$('light').showModal();
 if(!FULL[id])try{const s=await full(j,id);if(cur===id&&$('lgI')&&s)$('lgI').src=s}catch{}}
const step=d=>{const l=album(J),p=l[l.findIndex(p=>p.id===cur)+d];if(p)light(p.id)};

const meUI=()=>{$('meBtn').textContent=me.in?`${me.name} ${isP()?PA:me.jo+'조'}`:'함께하기';$('admBtn').hidden=!isP()};
function route(){const h=location.hash.slice(1);if(h==='meta'){if(me.in){if($('world').hidden){meUI();enter()}return}location.hash='today';setTimeout(()=>need(()=>location.hash='meta'));return}if(!$('world').hidden)leave();const m=/^jo-([1-9])(-days|-pray)?$/.exec(h),j=m?+m[1]:0,g=j||h==='groups';if(j!==J)pg=0;J=j;DAYSV=m?.[2]==='-days';PRAYV=m?.[2]==='-pray';$('v-today').hidden=g;$('v-groups').hidden=!g;
 document.querySelectorAll('nav.tabs a').forEach(a=>a.hash===(g?'#groups':'#today')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));meUI();subView();
 if(g){$('b-today').innerHTML='';groups()}else{$('g-one').innerHTML='';today()}}
// 초원 메타버스: 들어갈 때만 world.js를 불러온다. 이름과 조는 함께하기에서 적은 그대로 쓴다.
let WM=null,WG=0;async function enter(){const g=++WG;document.body.classList.add('inw');$('world').hidden=false;$('wload').className='';$('wlT').textContent=`${me.name}님, 초원으로 가는 중이에요`;$('wlP').textContent='풀을 심고 냇물을 흘려보내고 있어요.';
 try{const w=await import('./world.js');if(g!==WG)return;await new Promise(r=>setTimeout(r,60));const v=verseOf(TODAY);
  const x=await w.start($('world'),{me:{name:me.name,jo:me.jo,role:role(),uid,admin:me.admin},day:TODAY,prefs:S.av,pos:S.wp,lines:SHEEP,flowers:(()=>{const n=Math.min(600,nRead(TODAY)*2),f=[0,0,0,0,0,0];for(let i=0;i<n;i++)f[(i*7+TODAY)%6]++;return f})(),passage:{title:plan(TODAY).map(p=>`${p[0]} ${p[2]}${p[3]>p[2]?'–'+p[3]:''}장`).join(', ')||'개별통독의 날',verse:v?v[0]:'오늘 읽은 말씀 가운데 한 구절을 마음에 담아 보세요.',ref:v?v[1]:''},
  posts:()=>list(D.day,'pub').filter(p=>p.d===TODAY).sort((a,b)=>(b.at||0)-(a.at||0)).map(p=>({n:`${p.n||'익명'}${p.n&&+p.jo?' '+(+p.jo)+'조':''}${p.k==='ask'?', 질문':''}`,t:p.t})),text:()=>passage(TODAY),done:{get:()=>myDone(TODAY),set:on=>setDone(TODAY,on)},pray:PRAY,can:n=>isP()||me.jo===n,
  joFeed:(j,cb)=>{let a={},b={};const f=()=>cb([...list(a,'pub').filter(p=>+p.jo===j),...list(b,String(j))].sort((x,y)=>(y.at||9e15)-(x.at||9e15)).slice(0,12).map(p=>({n:p.n||'익명',t:p.t,k:p.k,at:p.at})));const o1=db.on('b/pub/posts',{child:'jo',eq:String(j),last:30},v=>{a=v||{};f()}),o2=isP()||me.jo===j?db.on(`b/${j}/posts`,{last:30},v=>{b=v||{};f()}):()=>{};return()=>{o1();o2()}},
  heart:to=>db.set(`heart/${dk(TODAY)}/${to}/${uid}`,true).catch(()=>{}),hearts:cb=>db.on(`heart/${dk(TODAY)}/${uid}`,{},v=>cb(Object.keys(v||{}).length)),
  room:Promise.resolve(room()),rate:db.kind==='firebase'?180:90,toast,save:a=>{S.av=a;save()},go:h=>{location.hash=h}});
  if(g!==WG){x.stop();return}WM=x;window.__world=x;$('wload').className='off';$('wcv').focus({preventScroll:true})}catch(e){console.warn(e);if(g!==WG)return;$('wlT').textContent='초원을 열지 못했어요';$('wlP').textContent='인터넷 연결을 확인하고 다시 들어와 주세요. 오래된 기기나 브라우저에서는 3D 화면이 열리지 않을 수 있어요.'}}
function leave(){WG++;if(WM){S.wp=WM.stop();WM=null;save()}document.body.classList.remove('inw');$('world').hidden=true}
// 메타버스에서 함께 있는 사람: w/{uid}에 내 자리를 올리고, 창을 닫으면 서버가 지운다.
function room(){const P=`w/${uid}`;let last=null,hb=0;
 return{presence:async({w})=>{clearInterval(hb);if(!w){last=null;await db.gone(P);return}last={...w,j:String(me.jo),n:me.name,r:role(),ts:db.TS};for(const k of['s','e','t','h','v'])if(last[k]==null||last[k]===0&&k==='h')delete last[k];await db.live(P,last);hb=setInterval(()=>last&&db.live(P,last).catch(()=>{}),25000)},
  onPeers(cb,closed){const off=db.on('w',{},v=>{const now=Date.now();cb({peers:Object.entries(v||{}).filter(([k,w])=>k!==uid&&w&&w.n&&(!w.ts||Math.abs(now-w.ts)<6e5)).map(([k,w])=>({peer:k,kind:'viewer',presence:{w:{...w,j:+w.j}}}))})},()=>closed?.());return()=>{off();clearInterval(hb)}}}}
$('wlX').onclick=()=>location.hash='today';
addEventListener('hashchange',()=>{const was=J;route();if($('world').hidden&&!J||J!==was)scrollTo(0,0)});
$('days').onclick=e=>{const b=e.target.closest('button');if(b){S.day=+b.dataset.d;save();subView();today()}};
$('feel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;need(()=>{const d=S.day,l=[...mineF(d)];if(l.filter(x=>x===i).length>=CAP){toast(`${FEEL[i]} 꽃은 하루에 ${CAP}송이까지 피울 수 있어요.`);return}l.push(i);putFeel(d,l);const q=$('feel').children[i],n=counts(d)[i];q.classList.add('on');q.querySelector('span').textContent=n+'송이';q.setAttribute('aria-label',`${FEEL[i]} 꽃 피우기, 지금 ${n}송이`);mineUI();field(1);const r=$('field').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-62)$('field').scrollIntoView({block:r.top<0?'start':'end',behavior:calm.matches?'auto':'smooth'})})};
$('undoF').onclick=()=>{const l=mineF(S.day).slice(0,-1);putFeel(S.day,l);feelUI();field()};
function putFeel(d,l){const k=dk(d),o=D.feel[k]||={};if(l.length)o[uid]={j:String(me.jo),f:l};else delete o[uid];(l.length?db.set(`feel/${k}/${uid}`,{j:String(me.jo),f:l}):db.remove(`feel/${k}/${uid}`)).catch(oops)}
const main=document.querySelector('main');
main.addEventListener('input',e=>{if(e.target.id==='w-text'){S.draft[S.kind]={t:e.target.value};save()}if(e.target.id==='w-only')onlyT();if(e.target.id==='w-anon'){$('w-name').disabled=e.target.checked;$('w-name').placeholder=e.target.checked?'익명으로 올려요':'이름'}});
main.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('join'in d)need(()=>{});
 else if('mine'in d)need(()=>{if(!isP())S.kind=S.kind||'share';save();location.hash=isP()?'groups':'jo-'+me.jo});
 else if(d.k)need(()=>{if(!can(J)){toast(`글은 ${me.jo}조에서 쓸 수 있어요.`);return}S.kind=S.kind===d.k?'':d.k;save();pick();if(S.kind)$($('w-name').value||isP()?'w-text':'w-name').focus()});
 else if('cam'in d){upJo=J;$('u-file').value='';$('u-file').click()}
 else if(d.ph)light(d.ph);else if(d.pg){pg+=+d.pg;days()}
 else if(b.id==='goBtn'){const k=`go/${J}/${uid}`;try{D.go[J]?.[uid]?await db.remove(k):await db.set(k,true)}catch(e){oops(e)}}
 else if(d.a){const a=b.closest('article'),id=a.dataset.id,p=find(id);if(!p)return;need(async()=>{const base=`b/${p.s}/posts/${id}`;
  if(d.a==='re'){const f=a.querySelector('form');f.hidden=!f.hidden;if(!f.hidden)f.querySelector('textarea').focus();return}
  try{if(d.a==='up'){p.myUp?await db.remove(`${base}/up/${uid}`):await db.set(`${base}/up/${uid}`,true)}
  else if(d.a==='delre'){if(!confirm('이 답글을 지울까요?'))return;await db.remove(`${base}/re/${d.r}`);db.remove(`mine/${uid}/${d.r}`).catch(()=>{})}
  else if(d.a==='del'){if(!confirm('이 글을 지울까요? 달린 답글도 함께 지워져요.'))return;await db.remove(base);db.remove(`mine/${uid}/${id}`).catch(()=>{});toast('글을 지웠어요.')}}catch(e){oops(e)}})}});
main.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,a=f.closest('article');
 if(f.id==='write'){const t=$('w-text').value.trim();if(!t){$('w-text').focus();return}const an=!isP()&&$('w-anon').checked,nm=isP()?me.name:$('w-name').value.trim();if(!an&&!nm){$('w-name').focus();toast('이름을 쓰거나 익명을 골라 주세요.');return}
  const k=S.kind,only=$('w-only').checked,s=only?String(J):'pub',id=db.key(),path=`b/${s}/posts/${id}`,btn=$('w-go');btn.disabled=true;
  try{await db.update({[path]:{d:S.day===TODAY||J?TODAY:S.day,k,t,jo:String(J),n:an?'':nm,r:an?'':role(),at:db.TS},[`mine/${uid}/${id}`]:path});
   delete S.draft[k];S.kind='';$('w-only').checked=$('w-anon').checked=$('w-name').disabled=false;$('w-name').placeholder='이름';save();pick();toast(only?`${J}조에만 올렸어요.`:`메인과 ${J}조에 함께 올렸어요.`);setTimeout(()=>show(id),300)}catch(e){oops(e)}finally{btn.disabled=false}}
 else if(a){const id=a.dataset.id,t=$('r-'+id).value.trim();if(!t)return;const p=find(id);if(!p)return;need(async()=>{const w=waits(p),an=!isP()&&$('ra-'+id).checked,rid=db.key(),path=`b/${p.s}/posts/${id}/re/${rid}`;
  try{await db.update({[path]:{t,n:an?'':me.name,jo:String(me.jo),r:an?'':role(),at:db.TS},[`mine/${uid}/${rid}`]:path});$('r-'+id)&&($('r-'+id).value='');a.querySelector('form').hidden=true;toast(w&&isP()?'답글을 올렸어요. 질문은 처음 쓴 시간 자리로 돌아갔어요.':'답글을 올렸어요.')}catch(e){oops(e)}})}
 else if(f.id==='mf'){const d=$('mf-d').value,p=$('mf-p').value.trim();if(!d||!p)return;try{await db.set(`meet/${J}`,{d,p});toast('모임데이를 정했어요.')}catch(e){oops(e)}}});
$('light').onclick=async e=>{const b=e.target.closest('button');if(!b){if(e.target===$('light'))$('light').close();return}const d=b.dataset,j=J,id=cur;
 if('c'in d)$('light').close();else if(d.s)step(+d.s);
 else if('cv'in d){const was=D.cover[j]===id;try{was?await db.remove(`cover/${j}`):await db.set(`cover/${j}`,id);$('light').close();toast(was?'초원 사진으로 돌렸어요.':'조 표지를 바꿨어요.')}catch(e){oops(e)}}
 else if(d.l){const k=`pl/${j}/${id}/${d.l}/${uid}`;try{likes(j,id)[d.l].my?await db.remove(k):await db.set(k,true)}catch(e){oops(e)}}
 else if('x'in d){if(!confirm('이 사진을 지울까요?'))return;try{await db.update({[`ph/${j}/${id}`]:null,[`pf/${j}/${id}`]:null});db.remove(`mine/${uid}/${id}`).catch(()=>{});$('light').close();toast('사진을 지웠어요.')}catch(e){oops(e)}}};
$('light').onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
// 사진은 크게 한 장(최대 1280px)과 사진첩용 작은 한 장을 만들어 올린다.
const shrink=async(b,max,q,lim)=>{const k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);let s;for(;q>.3;q-=.1){s=c.toDataURL('image/jpeg',q);if(s.length<=lim)return s}return s.length<=lim?s:null};
$('u-file').onchange=async e=>{pics=[];let bad=0;for(const f of[...e.target.files].slice(0,PER)){try{const b=await createImageBitmap(f),full=await shrink(b,1280,.82,560000),th=await shrink(b,360,.72,78000);if(full&&th)pics.push([full,th]);else bad++}catch{bad++}}
 if(!pics.length){if(bad)toast('이 파일은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.');return}$('upT').textContent=`${upJo}조에 사진 ${pics.length}장 올리기`;$('prev').innerHTML=pics.map(s=>`<img src="${s[1]}" alt="">`).join('');$('u-cap').value='';$('u-ok').checked=false;$('u-msg').textContent=bad?`${bad}장은 열 수 없어 뺐어요.`:'';$('updlg').showModal()};
$('up').onsubmit=async e=>{e.preventDefault();if(!$('u-ok').checked){$('u-msg').textContent='함께 찍힌 사람에게 먼저 물어봐 주세요.';return}const c=$('u-cap').value.trim(),j=upJo,btn=e.target.querySelector('.go');btn.disabled=true;$('u-msg').textContent='올리는 중이에요.';
 try{for(const[f,th]of pics){const id=db.key();FULL[id]=f;await db.update({[`pf/${j}/${id}`]:f,[`ph/${j}/${id}`]:{s:th,c,at:db.TS},[`mine/${uid}/${id}`]:`ph/${j}/${id}`})}$('updlg').close();pg=0;toast('사진을 올렸어요.')}catch(e){$('u-msg').textContent='';oops(e)}finally{btn.disabled=false}};
$('u-no').onclick=()=>$('updlg').close();

// 함께하기(로그인): 이름과 조만 받는다. 이 기기에서는 계속 유지된다.
$('m-jo').innerHTML=JOS.map(j=>`<option value="${j}">${j}조</option>`).join('');
// 함께하기: Google로 들어온 뒤 이름과 조를 정한다. Google이 막힌 곳에서는 이 기기에서만 쓰는 방법도 둔다.
const inApp=/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|DaumApps|everytimeApp/i.test(navigator.userAgent);
let anonPick=false;
function login(t){const A=!!D.admin[uid],form=!!uid||anonPick;$('m-start').hidden=form;$('meForm').hidden=!form;$('m-kakao').hidden=!inApp;$('m-gmsg').textContent='';
 $('dlgT').textContent=t||(me.in?'내 정보':uid?'이름과 조를 알려 주세요':'함께하기');$('m-ok').textContent=me.in?'저장':'시작하기';$('m-name').value=me.name||(db?.name||'').slice(0,12);$('m-jo').value=me.jo||1;$('m-jo').closest('label').hidden=A;$('m-codeL').hidden=A||me.in||!D.cfg.code;$('m-code').value=S.code||'';$('m-msg').textContent='';
 $('m-hint').hidden=me.in;$('m-hint').textContent=A?'강도사님으로 들어오셨어요. 청년들에게 보일 이름을 적어 주세요.':'이름과 통독반을 알려 주세요. 조원들에게 이 이름으로 보여요.';$('m-acct').textContent=db?.google?(db.email?`${db.email} 계정으로 들어와 있어요.`:'Google 계정으로 들어와 있어요.'):uid?'이 기기에서만 쓰는 방식이에요. Google 계정을 이어 두면 다른 기기에서도 이어져요.':'';
 $('out').hidden=!(db?.google);$('m-link').hidden=!uid||!!db?.google;$('m-adm').hidden=!A||!me.in;if(!$('dlg').open)$('dlg').showModal()}
$('meBtn').onclick=()=>{after=null;anonPick=false;login()};$('m-no').onclick=$('m-no0').onclick=()=>{after=null;$('dlg').close()};
$('m-anon').onclick=()=>{anonPick=true;login('이름과 조를 알려 주세요')};
async function google(){const b=$('m-g'),l=$('m-link');b.disabled=l.disabled=true;$('m-gmsg').textContent='Google 창을 여는 중이에요.';
 try{const u=await db.googleIn();if(!u)return;
  // 관리자 계정이면 보안 규칙이 이 쓰기를 받아 준다. 아니면 조용히 거절된다.
  if(db.kind==='firebase'||!(await db.get('admin')))await db.set('admin/'+u,true).catch(()=>{});
  await signedIn(u);const rec=await db.get('users/'+u).catch(()=>null);if(rec?.n){$('dlg').close();toast(`${rec.n}님, 반가워요!`);const f=after;after=null;if(f)setTimeout(f,300)}else login('이름과 조를 알려 주세요')}
 catch(e){console.warn(e);$('m-gmsg').textContent=/popup-closed|cancelled/.test(e?.code||'')?'Google 창이 닫혔어요. 다시 눌러 주세요.':inApp?'이 앱 안에서는 Google 로그인이 막혀요. 다른 브라우저로 열어 주세요.':'Google 로그인을 하지 못했어요. 잠시 뒤 다시 해 주세요.'}
 finally{b.disabled=l.disabled=false;if($('m-gmsg').textContent==='Google 창을 여는 중이에요.')$('m-gmsg').textContent=''}}
$('m-g').onclick=google;$('m-link').onclick=google;
$('meForm').onsubmit=async e=>{e.preventDefault();const A=!!D.admin[uid],n=$('m-name').value.trim();if(!n){$('m-name').reportValidity();return}if(!A&&/강도사|목사/.test(n)){$('m-msg').textContent='이 이름은 쓸 수 없어요.';return}
 const jo=A?'0':$('m-jo').value,code=$('m-code').value.trim(),btn=$('m-ok');btn.disabled=true;$('m-msg').textContent='';
 try{if(!uid)await db.anon();const u={n,j:jo,at:db.TS};const c=code||D.user?.c;if(c)u.c=c;if(D.cfg.code&&!A&&!c){$('m-msg').textContent='입장 코드를 넣어 주세요.';return}
  await db.set('users/'+uid,u);S.code=c||'';save();const was=me.in;await signedIn(uid,{n,j:jo,c});$('dlg').close();anonPick=false;if(!was)toast('반가워요! 이제 함께할 수 있어요.');const f=after;after=null;if(f)f()}
 catch(e){console.warn(e);$('m-msg').textContent=/PERMISSION|permission/i.test(String(e?.code||e?.message))?(D.cfg.code?'입장 코드가 맞지 않아요. 강도사님께 여쭤 보세요.':'등록하지 못했어요. 잠시 뒤 다시 해 주세요.'):'인터넷 연결을 확인하고 다시 해 주세요.'}finally{btn.disabled=false}};
$('out').onclick=async()=>{if(!confirm('로그아웃할까요? 다시 Google로 들어오면 그대로 이어져요.'))return;await db.out();$('dlg').close();toast('로그아웃했어요.')};
$('m-adm').onclick=()=>{$('dlg').close();adm()};$('admBtn').onclick=()=>adm();

// 관리(강도사님): 통독 시작일, 입장 코드, 섬김이 지정
async function adm(){$('a-start').value=START();$('a-code').value='';$('a-codeS').textContent=D.cfg.code?'지금 입장 코드를 쓰고 있어요.':'지금은 입장 코드 없이 누구나 이름과 조만 적으면 들어올 수 있어요.';$('a-codeX').hidden=!D.cfg.code;$('a-url').value=location.origin+location.pathname;$('a-users').innerHTML='<p class="sm">불러오는 중이에요.</p>';$('adm').showModal();
 try{const us=await db.get('users')||{},by={};for(const[k,u]of Object.entries(us))if(u&&+u.j)(by[u.j]||=[]).push([k,u]);
  $('a-users').innerHTML=JOS.map(j=>`<h3>${j}조 <span class="sm">${(by[j]||[]).length}명</span></h3>${(by[j]||[]).sort((a,b)=>a[1].n.localeCompare(b[1].n)).map(([k,u])=>`<label class="chk"><input type="checkbox" data-lead="${esc(k)}" ${D.lead[k]?'checked':''}>${esc(u.n)} 섬김이</label>`).join('')||'<p class="sm">아직 없어요</p>'}`).join('')}catch(e){$('a-users').innerHTML='<p class="sm">명단을 불러오지 못했어요.</p>'}}
$('a-users').onchange=async e=>{const c=e.target.closest('[data-lead]');if(!c)return;try{c.checked?await db.set('lead/'+c.dataset.lead,true):await db.remove('lead/'+c.dataset.lead);toast(c.checked?'섬김이로 정했어요.':'섬김이에서 뺐어요.')}catch(e){c.checked=!c.checked;oops(e)}};
$('a-startB').onclick=async()=>{const v=$('a-start').value;if(!v)return;try{await db.set('cfg/start',v);toast(`통독 첫날을 ${dstr(v)}로 정했어요.`)}catch(e){oops(e)}};
$('a-codeB').onclick=async()=>{const v=$('a-code').value.trim();if(v.length<2){toast('입장 코드는 두 글자 이상으로 정해 주세요.');return}try{await db.set('code',v);await db.set('cfg/code',true);$('a-code').value='';$('a-codeS').textContent='입장 코드를 정했어요. 이미 들어온 사람은 다시 넣지 않아도 돼요.';$('a-codeX').hidden=false}catch(e){oops(e)}};
$('a-codeX').onclick=async()=>{try{await db.remove('code');await db.set('cfg/code',false);$('a-codeS').textContent='입장 코드를 껐어요.';$('a-codeX').hidden=true}catch(e){oops(e)}};
$('a-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('a-url').value);toast('주소를 복사했어요.')}catch{$('a-url').select()}};
$('a-no').onclick=()=>$('adm').close();

$('bgBtn').onclick=bgPick;$('bgNo').onclick=()=>$('bgdlg').close();$('bgDef').onclick=()=>{if(confirm('이날 배경과 구절을 처음 것으로 되돌릴까요?'))setBg(null)};
$('bgs').onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const x of $('bgs').children)x.setAttribute('aria-pressed',x===b);bgPend=b.dataset.b==='up'?null:b.dataset.b};
$('bgSave').onclick=()=>setBg({...(bgPend?{b:bgPend}:{}),v:$('bg-v').value.trim(),r:$('bg-r').value.trim()});
$('bgUp').onclick=()=>{$('bg-file').value='';$('bg-file').click()};
$('bg-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await createImageBitmap(f),s=await shrink(b,1400,.78,480000);if(!s)throw 0;setBg({b:s,v:$('bg-v').value.trim(),r:$('bg-r').value.trim()})}catch{$('bgdlg').close();toast('이 파일은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}};
new ResizeObserver(()=>{const f=$('field');if(f.clientWidth&&(Math.abs(G.W0-f.clientWidth)>1||G.H0!==f.clientHeight)){G.W0=f.clientWidth;G.H0=f.clientHeight;field()}}).observe($('field'));

// ── 서버와 잇기 ──
const SUB=new Map;function sub(k,path,o,cb){const sig=path+JSON.stringify(o||{});const x=SUB.get(k);if(x&&x.sig===sig)return;x?.off?.();SUB.set(k,{sig,off:db.on(path,o||{},cb)})}
function unsub(k){const x=SUB.get(k);if(x){x.off?.();SUB.delete(k)}}
let RT=0;const redraw=(...w)=>{for(const x of w)RT|=x;if(!redraw.q)redraw.q=requestAnimationFrame(()=>{redraw.q=0;const r=RT;RT=0;draw(r)})};
// 1: 오늘 화면 숫자, 2: 꽃, 4: 글, 8: 통독반 머리, 16: 사진, 32: 배경, 64: 로그인 상태
function draw(r){if(r&64){meUI();route();return}const g=!$('v-groups').hidden;
 if(!g){if(r&1)doneUI();if(r&2){feelUI();field()}if(r&4)feed();if(r&32){const v=verseOf(S.day);$('verse').innerHTML=v?`${esc(v[0])} <span>${esc(v[1])}</span>`:'';paintBg()}}
 else{if(r&(1|2|4))plots();if(J){if(r&8){meetUI();banUI()}if(r&4&&!DAYSV&&!PRAYV)feed();if(r&(128|4)&&PRAYV)prayPane();if(r&16){if(DAYSV)days();if($('light').open)light(cur)}}}}
function winSubs(){calcToday();const w=strip(),from=dk(Math.max(1,Math.min(w[0],TODAY-6))),to=dk(w.at(-1));
 sub('done','done',{from,to},v=>{D.done=v||{};redraw(1)});sub('feel','feel',{from,to},v=>{D.feel=v||{};redraw(2)});sub('dy','dy',{from,to},v=>{D.dy=v||{};redraw(32)})}
// 지금 보는 화면에 필요한 글과 사진만 받는다
function subView(){if(!me.in)return;const d=S.day||TODAY;sub('day','b/pub/posts',{child:'d',eq:d},v=>{D.day=v||{};redraw(4)});
 if(J){sub('jpub','b/pub/posts',{child:'jo',eq:String(J),last:150},v=>{D.jpub=v||{};redraw(4)});if(can(J))sub('jsc',`b/${J}/posts`,{last:150},v=>{D.jsc=v||{};redraw(4)});else{unsub('jsc');D.jsc={}}
  if(DAYSV){sub('ph','ph/'+J,{last:150},v=>{D.ph={[J]:v||{}};redraw(16)});sub('pl','pl/'+J,{},v=>{D.pl={[J]:v||{}};redraw(16)})}else{unsub('ph');unsub('pl')}
  if(PRAYV&&can(J))sub('pray','pray/'+J,{last:100},v=>{D.prayV=v||{};redraw(128)});else{unsub('pray');D.prayV={}}}
 else{unsub('jpub');unsub('jsc');unsub('pray');D.jpub=D.jsc={};D.prayV={}}
 if(isP()&&!$('v-groups').hidden&&!J){sub('allpub','b/pub/posts',{last:300},v=>{D.all.pub=v||{};redraw(4)});for(const j of JOS)sub('all'+j,`b/${j}/posts`,{last:100},v=>{D.all[j]=v||{};redraw(4)})}}
function dataOn(){winSubs();sub('cover','cover',{},v=>{D.cover=v||{};redraw(8)});sub('meet','meet',{},v=>{D.meet=v||{};redraw(8)});sub('go','go',{},v=>{D.go=v||{};redraw(8)});sub('lead','lead',{},v=>{D.lead=v||{};redraw(4)});sub('mine','mine/'+uid,{},v=>{D.mine=v||{};redraw(4|16)});subView()}
function dataOff(){for(const k of[...SUB.keys()])if(!['cfg','user','admin'].includes(k))unsub(k);Object.assign(D,{dy:{},done:{},feel:{},day:{},jpub:{},jsc:{},all:{},ph:{},pl:{},cover:{},meet:{},go:{},mine:{},lead:{}})}
async function signedIn(u,known){uid=u;if(!u){D.user=null;D.admin={};apply();return}
 if(known)D.user={...(D.user||{}),...known};
 sub('user','users/'+u,{},v=>{D.user=v;apply()});sub('admin','admin/'+u,{},v=>{D.admin={[u]:v===true};apply()});apply()}
function apply(){const was=me.in,wasA=me.admin;const u=D.user;me={in:!!(uid&&u&&u.n),name:u?.n||'',jo:+(u?.j||0),admin:!!D.admin[uid]};me.role=role();
 if(me.in&&!was)dataOn();if(!me.in&&was)dataOff();if(me.in&&me.admin!==wasA)subView();redraw(64)}
async function boot(){db=await open(CFG);$('demo').hidden=db.kind!=='local';sub('cfg','cfg',{},v=>{D.cfg=v||{};const t=TODAY;calcToday();if(me.in)winSubs();if(t!==TODAY||!S.day)S.day=TODAY;redraw(64)});calcToday();
 db.onAuth(u=>{if(u!==uid)signedIn(u)});
 // 자정이 지나면 날짜를 다시 계산한다
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){const t=TODAY;calcToday();if(t!==TODAY){if(S.day===t)S.day=TODAY;if(me.in)winSubs();redraw(64)}}});
 route()}
boot().catch(e=>{console.error(e);toast('사이트를 여는 중에 문제가 생겼어요. 새로고침해 주세요.')});

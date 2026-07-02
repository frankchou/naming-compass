const DATA = {
  9: {
    wood:"拒軍看柯科咳客芝哐柃柳咯芒怩拈柈芃枰祈芑契恰芊俏俅酋畎芍柿柁柝芄玩俠狎柙相枵彥奕弈疫羿胤柚禺竽芋柵柘枳柱斫柞柲柄柴柢芏俄枹尜肝柑竿疳肛缸紇革虼哏狗枸牯故冠咣皈軌癸哄訇虹芨咭級急紀既枷叚架建牮姜姣皆界疥蚧矜勁扃韭拘狙",
    fire:"紈炸祉抶拓炱怨拉咧俊怒玦厘致炯柬姞咴烀曷拐赴炭歪拎招畋哪映殄昭娜律柰突虐昱貞亮俐耐南盅拖俚炳者冑秭眈待殃炫段亭重訂酊炮炷耔紃紂殆肟怛咬怠哚哆籽盾帝徉抽盹抵祋奏",
    earth:"胃匽怕垧怡垛姨紆姻音威屋盆垤要禹耶韋垚舁哀垣畏拗怏垡咦姚約垠哇娃疣玥奎咿砭峋趴垞衩窀幽昶俑勇垢押咽砍爰砒垓宥垌肚砘侮砉型羑砑峒埯囿",
    metal:"臿姝耍帥閂思娀叟俗剃祆秈庠削信星性咻庥胥敘宣頁釔俞俁哉昝蚤則眨怔咫峙肘拄拙姿俎昨怍查奼差拆怊伡疢宬怵穿舡春殂促毒度耏釓剞剄俓枯前怯侵秋紉肜柔砂衫舢厙哂矧甚牲省施食室是首",
    water:"勉叛泡皰厚妍卸沿保洩衍抱罘泱玢狐疤眉泰沼美油風沾毖拔法泖昴冒治沲玫泗哈泠泉泵狒染沸扁昧很畈注孩河沱飛虻泊怖哞沔屏泣咪拍沭哺拇泅眇窆披秒姘盼勃便昪眅拚怦毗抨抿抹柒沫某哌品泥波泮咩玟狍弭泌泯匍炬拂侯怫巷香計沽背竑甭沮氟盈紅拜祊姥封徊泳俘泓虺泫負泔訃拌奐宦怙皇拊"
  },
  5: {
    wood:"可叩卯巧丘囚去外未五仡玉札本尕甘功古瓜宄卉加甲叫句巨卡",
    fire:"它仗田令丙只代冬旦叻他奴冉仝尼立氐另叨叮左尥召奶",
    earth:"以瓦永由矽戊用幼凹右孕仔央",
    metal:"史矢世仕市示甩司仙乍佔正主冊出刊仟仞申生失石",
    water:"北弗穴疋布半矛夯皿弁禾卟叵必匝叭民氕平匆弘末付兄目包仫乎丕白母皮玄仨"
  }
};
const ELEM_ORDER=["wood","fire","earth","metal","water"];
const CN_SFX=["有限公司","股份有限公司","科技有限公司","智能有限公司","科技股份有限公司","資訊有限公司","國際有限公司","企業有限公司","實業有限公司","企業社","行","工作室"];
const EN_SFX=["Co., Ltd.","Inc.","Ltd.","Corp.","LLC",".ai","Technology Co., Ltd.","Technologies Inc.","International Co., Ltd.","Group"];
const LIST9=ELEM_ORDER.map(e=>DATA[9][e]).join("");
const LIST5=ELEM_ORDER.map(e=>DATA[5][e]).join("");

const state={s9:null,s5:null,cnSfx:null};
const cnHist=[], enHist=[];

/* ---------- 語音 ---------- */
let voices=[]; const chosen={zh:null,en:null};
const EN_PREF=["google us english","microsoft aria","microsoft jenny","microsoft guy","microsoft ava","samantha","alex","daniel","karen","microsoft zira","microsoft david","google uk english female","google uk english male"];
const ZH_PREF=["google 國語（臺灣）","microsoft hsiaochen","microsoft yating","mei-jia","meijia","sin-ji","google 粤語","microsoft hanhan","ya-ling","tingting","google 普通話"];
function populateVoiceSelectors(){
  const fill=(sel,pool,lang)=>{ if(!sel)return;
    sel.innerHTML="";
    const a=document.createElement("option"); a.value=""; a.textContent=pool.length?"自動選擇":"(無可用語音)"; sel.appendChild(a);
    pool.forEach(v=>{const o=document.createElement("option"); o.value=v.voiceURI; o.textContent=v.name+" · "+v.lang; sel.appendChild(o);});
    sel.value=chosen[lang]||""; };
  fill(document.getElementById("cnVoice"),voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith("zh")),"zh");
  fill(document.getElementById("enVoice"),voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith("en")),"en");
}
function loadVoices(){ if('speechSynthesis' in window){ voices=speechSynthesis.getVoices(); populateVoiceSelectors(); } }
if('speechSynthesis' in window){ loadVoices(); speechSynthesis.onvoiceschanged=loadVoices; }
function bestVoice(isEn){
  const key=isEn?"en":"zh";
  if(chosen[key]){ const c=voices.find(v=>v.voiceURI===chosen[key]); if(c)return c; }
  const pool=voices.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(isEn?"en":"zh"));
  const pref=isEn?EN_PREF:ZH_PREF;
  for(const n of pref){ const v=pool.find(v=>v.name&&v.name.toLowerCase().includes(n)); if(v)return v; }
  const region=isEn?"en-us":"zh-tw";
  return pool.find(v=>v.lang.toLowerCase()===region) || pool.find(v=>/(us|tw|hant|hk)/.test(v.lang.toLowerCase())) || pool[0] || null;
}
function speak(text,lang){
  if(!('speechSynthesis' in window)){toast("此環境不支援語音播放"); return;}
  if(!text||!text.trim()){toast("沒有內容可朗讀"); return;}
  const isEn=String(lang).toLowerCase().startsWith("en");
  const go=()=>{ try{ speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(text); const v=bestVoice(isEn);
      if(v){u.voice=v; u.lang=v.lang;} else {u.lang=isEn?"en-US":"zh-TW";}
      u.rate=isEn?0.92:0.95; u.pitch=1; speechSynthesis.speak(u);
    }catch(e){toast("語音播放失敗");} };
  if(voices.length===0){ voices=speechSynthesis.getVoices();
    if(voices.length===0){ const once=()=>{ speechSynthesis.removeEventListener("voiceschanged",once); loadVoices(); go(); };
      speechSynthesis.addEventListener("voiceschanged",once); setTimeout(go,300); return; } }
  go();
}
document.getElementById("cnVoice")&&document.getElementById("cnVoice").addEventListener("change",e=>{chosen.zh=e.target.value||null;});
document.getElementById("enVoice")&&document.getElementById("enVoice").addEventListener("change",e=>{chosen.en=e.target.value||null;});
let speakChar=true;
function updateSpkToggles(){["spk9","spk5"].forEach(id=>{const b=document.getElementById(id); b.classList.toggle("on",speakChar);});}
["spk9","spk5"].forEach(id=>document.getElementById(id).addEventListener("click",()=>{speakChar=!speakChar; updateSpkToggles();}));

/* ---------- 字庫 ---------- */
function buildGrid(stroke,gridEl,cntEl){
  let total=0;
  ELEM_ORDER.forEach(el=>{[...DATA[stroke][el]].forEach(c=>{
    total++; const b=document.createElement("button"); b.className="ch "+el; b.textContent=c; b.dataset.char=c;
    b.addEventListener("click",()=>pick(stroke,c,b,gridEl)); b.addEventListener("dblclick",()=>toggleFav(stroke,c)); gridEl.appendChild(b);
  });});
  cntEl.textContent="· 共 "+total+" 字";
}
function pick(stroke,c,btn,gridEl){
  const key=stroke===9?"s9":"s5"; const already=state[key]===c;
  gridEl.querySelectorAll(".ch.sel").forEach(e=>e.classList.remove("sel"));
  if(already){state[key]=null;} else {state[key]=c; btn.classList.add("sel"); if(speakChar)speak(c,"zh-TW");}
  renderTop();
}
function selectChar(stroke,ch){
  const grid=document.getElementById("grid"+stroke); grid.querySelectorAll(".ch.sel").forEach(e=>e.classList.remove("sel"));
  const btn=[...grid.querySelectorAll(".ch")].find(b=>b.dataset.char===ch); state[stroke===9?"s9":"s5"]=ch||null;
  if(btn){btn.classList.add("sel"); btn.scrollIntoView({block:"center",behavior:"smooth"}); btn.classList.add("hit"); setTimeout(()=>btn.classList.remove("hit"),900);}
}

/* ---------- 搜尋 ---------- */
function wireSearch(stroke){
  const input=document.getElementById("search"+stroke), grid=document.getElementById("grid"+stroke), hit=document.getElementById("hit"+stroke);
  input.addEventListener("input",()=>{const q=input.value.trim(); const btns=grid.querySelectorAll(".ch"); btns.forEach(b=>b.classList.remove("hit"));
    if(!q){hit.textContent=""; return;} let first=null,n=0;
    btns.forEach(b=>{if(q.includes(b.dataset.char)){b.classList.add("hit"); if(!first)first=b; n++;}});
    if(first){first.scrollIntoView({block:"center",behavior:"smooth"}); hit.textContent="找到 "+n+" 個"; hit.style.color="var(--wood)";}
    else {hit.textContent="找不到"; hit.style.color="var(--fire)";}});
}

/* ---------- 公司類別 / 中文組合 ---------- */
const cnPills=document.getElementById("cnPills");
CN_SFX.forEach(s=>{const b=document.createElement("button"); b.className="pill"; b.textContent=s;
  b.addEventListener("click",()=>{state.cnSfx=(state.cnSfx===s)?null:s;
    [...cnPills.children].forEach(p=>p.classList.toggle("sel",p.textContent===state.cnSfx)); renderTop();}); cnPills.appendChild(b);});
function cnText(){let t=(state.s9||"")+(state.s5||""); if(state.cnSfx)t+=state.cnSfx; return t;}
function renderTop(){
  const e9=document.getElementById("show9"),e5=document.getElementById("show5"),fn=document.getElementById("fullname");
  e9.textContent=state.s9||"？"; e9.classList.toggle("empty",!state.s9);
  e5.textContent=state.s5||"？"; e5.classList.toggle("empty",!state.s5);
  if(state.s9&&state.s5&&state.cnSfx){const full=cnText(); fn.textContent=full; addHistory("cn",full);}
  else{const t=cnText(); fn.innerHTML=t?t:'<span class="ph">選好 9劃 + 5劃 + 公司類別…</span>';}
}
document.getElementById("resetTop").addEventListener("click",()=>{state.s9=state.s5=state.cnSfx=null;
  document.querySelectorAll(".ch.sel").forEach(e=>e.classList.remove("sel")); [...cnPills.children].forEach(p=>p.classList.remove("sel")); renderTop();});
document.getElementById("speakCn").addEventListener("click",()=>speak(cnText(),"zh-TW"));

/* ---------- 英文(輸入框) ---------- */
let isUpper=false, enSfx=null;
const enInput=document.getElementById("enInput"), caseBtn=document.getElementById("caseBtn"),
      lettersEl=document.getElementById("letters"), enPills=document.getElementById("enPills"),
      enSfxChip=document.getElementById("enSfxChip");
const CJK=/[\u3000-\u303f\u3040-\u30ff\u3100-\u312f\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;

function enText(){ const n=enInput.value; if(!enSfx) return n; return n+(enSfx.startsWith(".")?enSfx:" "+enSfx); }
function renderSfxChip(){ enSfxChip.textContent = enSfx ? (enSfx.startsWith(".")?"":" ")+enSfx : ""; }
function setCase(up){ isUpper=up; caseBtn.innerHTML=(isUpper?"大寫 ABC":"小寫 abc")+'<span class="hint">切換</span>';
  lettersEl.querySelectorAll(".lt.alpha").forEach(b=>b.textContent=isUpper?b.dataset.base.toUpperCase():b.dataset.base); }

/* 中文輸入法提醒 */
let imeTimer=null, imeShownAt=0;
function showIMEReminder(){ const w=document.getElementById("imeWarn"); const now=Date.now();
  if(now-imeShownAt<400) return; imeShownAt=now;
  w.classList.add("show"); clearTimeout(imeTimer); imeTimer=setTimeout(()=>w.classList.remove("show"),4500); }
document.getElementById("imeWarnClose").addEventListener("click",()=>document.getElementById("imeWarn").classList.remove("show"));

/* 只允許英文字母與空白;偵測到中文(含注音/全形)即提醒並濾除 */
function sanitizeEn(){ const before=enInput.value; const cleaned=before.replace(/[^A-Za-z ]/g,"");
  if(cleaned!==before){ const hadCJK=CJK.test(before); const pos=enInput.selectionStart;
    enInput.value=cleaned; try{ enInput.setSelectionRange(Math.min(pos,cleaned.length),Math.min(pos,cleaned.length)); }catch(e){}
    if(hadCJK) showIMEReminder(); }
  renderSfxChip(); }
enInput.addEventListener("compositionstart",()=>showIMEReminder());
enInput.addEventListener("compositionupdate",e=>{ if(e.data&&CJK.test(e.data)) showIMEReminder(); });
enInput.addEventListener("compositionend",()=>sanitizeEn());
enInput.addEventListener("beforeinput",e=>{
  if(e.inputType==="insertText" && e.data){
    if(/^[A-Za-z]$/.test(e.data)){ setCase(/[A-Z]/.test(e.data)); }      /* 依實際大小寫同步切換 */
    else if(e.data!==" "){ if(CJK.test(e.data)) showIMEReminder(); e.preventDefault(); }
  }
});
enInput.addEventListener("input",sanitizeEn);
enInput.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); commitEnglish(); } });

/* 螢幕按鈕:插入到輸入框游標處(行動裝置仍可點) */
function insertEn(ch){ const s=enInput.selectionStart!=null?enInput.selectionStart:enInput.value.length;
  const en=enInput.selectionEnd!=null?enInput.selectionEnd:enInput.value.length;
  enInput.value=enInput.value.slice(0,s)+ch+enInput.value.slice(en);
  const p=s+ch.length; enInput.focus(); try{enInput.setSelectionRange(p,p);}catch(e){} renderSfxChip(); }
for(let i2=0;i2<26;i2++){const base=String.fromCharCode(97+i2); const b=document.createElement("button"); b.className="lt alpha"; b.dataset.base=base; b.textContent=base;
  b.addEventListener("click",()=>insertEn(isUpper?base.toUpperCase():base)); lettersEl.appendChild(b);}
const spc=document.createElement("button"); spc.className="lt space"; spc.textContent="空格"; spc.title="空白";
spc.addEventListener("click",()=>insertEn(" ")); lettersEl.appendChild(spc);

caseBtn.addEventListener("click",()=>{ setCase(!isUpper); enInput.focus(); });
document.getElementById("backBtn").addEventListener("click",()=>{
  const s=enInput.selectionStart, en=enInput.selectionEnd;
  if(s===en && s>0){ enInput.value=enInput.value.slice(0,s-1)+enInput.value.slice(en); enInput.focus(); try{enInput.setSelectionRange(s-1,s-1);}catch(e){} }
  else if(s!==en){ enInput.value=enInput.value.slice(0,s)+enInput.value.slice(en); enInput.focus(); try{enInput.setSelectionRange(s,s);}catch(e){} }
  renderSfxChip(); });
document.getElementById("clearBtn").addEventListener("click",()=>{ enInput.value=""; enSfx=null;
  [...enPills.children].forEach(p=>p.classList.remove("sel")); renderSfxChip(); enInput.focus(); });

/* 後綴(可選):有名稱時選後綴即存一筆 */
EN_SFX.forEach(sx=>{const b=document.createElement("button"); b.className="pill"; b.textContent=sx;
  b.addEventListener("click",()=>{ enSfx=(enSfx===sx)?null:sx;
    [...enPills.children].forEach(p=>p.classList.toggle("sel",p.textContent===enSfx)); renderSfxChip();
    if(enSfx && enInput.value.trim()){ addHistory("en",enText().trim()); toast("已加入英文紀錄"); } }); enPills.appendChild(b);});

/* Enter / 加入鈕:有無後綴皆可存 */
function commitEnglish(){ if(!enInput.value.trim()){ toast("請先輸入英文名稱"); return; } addHistory("en",enText().trim()); toast("已加入英文紀錄"); }
document.getElementById("commitBtn").addEventListener("click",commitEnglish);

function setEnglish(name,suffix){ enInput.value=(name||"").replace(/[^A-Za-z ]/g,""); enSfx=suffix||null;
  [...enPills.children].forEach(p=>p.classList.toggle("sel",p.textContent===enSfx)); renderSfxChip(); if(enInput.value)addHistory("en",enText().trim()); }
document.getElementById("speakEn").addEventListener("click",()=>speak(enText(),"en-US"));

/* ---------- 歷史 ---------- */
function addHistory(kind,text){const arr=kind==="cn"?cnHist:enHist; if(arr.includes(text))return; arr.unshift(text); renderHist(kind); saveState();}
function renderHist(kind){
  const arr=kind==="cn"?cnHist:enHist, list=document.getElementById(kind+"List"), cnt=document.getElementById(kind+"Count");
  cnt.textContent=arr.length; list.innerHTML="";
  if(arr.length===0){const e=document.createElement("div"); e.className="hist-empty"; e.textContent="尚無紀錄\n選好/AI推薦會自動加入"; list.appendChild(e); return;}
  arr.forEach((t,idx)=>{
    const row=document.createElement("div"); row.className="hist-item "+kind;
    const nm=document.createElement("span"); nm.className="nm"; nm.textContent=t; nm.contentEditable="true"; nm.title="可直接編輯";
    nm.addEventListener("blur",()=>{arr[idx]=nm.textContent.trim()||arr[idx]; nm.textContent=arr[idx]; saveStateSoon();});
    nm.addEventListener("keydown",ev=>{if(ev.key==="Enter"){ev.preventDefault(); nm.blur();}});
    const sp=document.createElement("button"); sp.className="sp"; sp.textContent="🔊"; sp.title="朗讀";
    sp.addEventListener("click",()=>speak(arr[idx],kind==="cn"?"zh-TW":"en-US"));
    const cp=document.createElement("button"); cp.className="cp"; cp.textContent="⧉"; cp.title="複製";
    cp.addEventListener("click",()=>copy(arr[idx]));
    const del=document.createElement("button"); del.className="del"; del.textContent="×"; del.title="刪除";
    del.addEventListener("click",()=>{arr.splice(idx,1); renderHist(kind); saveState();});
    row.appendChild(nm); row.appendChild(sp); row.appendChild(cp); row.appendChild(del); list.appendChild(row);
  });
}
document.getElementById("cnClear").addEventListener("click",()=>{cnHist.length=0; renderHist("cn"); saveState();});
document.getElementById("enClear").addEventListener("click",()=>{enHist.length=0; renderHist("en"); saveState();});

/* ---------- 命理引擎(接地排盤) ---------- */
const GAN_WX={"甲":"木","乙":"木","丙":"火","丁":"火","戊":"土","己":"土","庚":"金","辛":"金","壬":"水","癸":"水"};
const ZSIGNS=["牡羊","金牛","雙子","巨蟹","獅子","處女","天秤","天蠍","射手","摩羯","水瓶","雙魚"];
const TRI={1:"乾",2:"兌",3:"離",4:"震",5:"巽",6:"坎",7:"艮",8:"坤"};
const ZHI_NUM={"子":1,"丑":2,"寅":3,"卯":4,"辰":5,"巳":6,"午":7,"未":8,"申":9,"酉":10,"戌":11,"亥":12};
const SX_T={"鼠":"鼠","牛":"牛","虎":"虎","兔":"兔","龙":"龍","蛇":"蛇","马":"馬","羊":"羊","猴":"猴","鸡":"雞","狗":"狗","猪":"豬"};
const HEXTABLE={
乾:{乾:"乾為天",兌:"天澤履",離:"天火同人",震:"天雷無妄",巽:"天風姤",坎:"天水訟",艮:"天山遯",坤:"天地否"},
兌:{乾:"澤天夬",兌:"兌為澤",離:"澤火革",震:"澤雷隨",巽:"澤風大過",坎:"澤水困",艮:"澤山咸",坤:"澤地萃"},
離:{乾:"火天大有",兌:"火澤睽",離:"離為火",震:"火雷噬嗑",巽:"火風鼎",坎:"火水未濟",艮:"火山旅",坤:"火地晉"},
震:{乾:"雷天大壯",兌:"雷澤歸妹",離:"雷火豐",震:"震為雷",巽:"雷風恒",坎:"雷水解",艮:"雷山小過",坤:"雷地豫"},
巽:{乾:"風天小畜",兌:"風澤中孚",離:"風火家人",震:"風雷益",巽:"巽為風",坎:"風水渙",艮:"風山漸",坤:"風地觀"},
坎:{乾:"水天需",兌:"水澤節",離:"水火既濟",震:"水雷屯",巽:"水風井",坎:"坎為水",艮:"水山蹇",坤:"水地比"},
艮:{乾:"山天大畜",兌:"山澤損",離:"山火賁",震:"山雷頤",巽:"山風蠱",坎:"山水蒙",艮:"艮為山",坤:"山地剝"},
坤:{乾:"地天泰",兌:"地澤臨",離:"地火明夷",震:"地雷復",巽:"地風升",坎:"地水師",艮:"地山謙",坤:"坤為地"}};
function libsReady(){ return (typeof Solar!=="undefined")&&(typeof iztro!=="undefined")&&(typeof Astronomy!=="undefined"); }
function timeIndex(h){ if(h===23) return 12; return Math.floor((h+1)/2); }
function bazi(y,mo,d,h,mi){
  const solar=Solar.fromYmdHms(y,mo,d,h,mi,0); const lunar=solar.getLunar(); const ec=lunar.getEightChar();
  const tally={木:0,火:0,土:0,金:0,水:0};
  [ec.getYearGan(),ec.getMonthGan(),ec.getDayGan(),ec.getTimeGan()].forEach(g=>{if(GAN_WX[g])tally[GAN_WX[g]]++;});
  [ec.getYearHideGan(),ec.getMonthHideGan(),ec.getDayHideGan(),ec.getTimeHideGan()].forEach(a=>a.forEach(g=>{if(GAN_WX[g])tally[GAN_WX[g]]++;}));
  const dg=ec.getDayGan(); const sx=lunar.getYearShengXiao();
  return {pillars:{年:ec.getYear(),月:ec.getMonth(),日:ec.getDay(),時:ec.getTime()},dayMaster:dg+"("+GAN_WX[dg]+")",wuxing:tally,zodiac:SX_T[sx]||sx};
}
function ziwei(y,mo,d,h,gender){
  const a=iztro.astro.bySolar(y+"-"+mo+"-"+d, timeIndex(h), gender==="女"?"女":"男", true, "zh-TW");
  const ming=a.palace("命宮"); const shen=a.palaces.find(p=>p.isBodyPalace);
  return {五行局:a.fiveElementsClass,命主:a.soul,身主:a.body,星座:a.sign,
    命宮:{支:ming.earthlyBranch,主星:ming.majorStars.map(st=>st.name+(st.mutagen?"("+st.mutagen+")":"")).join("、")||"無主星"},
    身宮:shen?{宮:shen.name,支:shen.earthlyBranch}:null};
}
function obliquity(date){ const JD=Astronomy.MakeTime(date).tt+2451545.0; const T=(JD-2451545.0)/36525.0;
  return (23.439291-0.0130042*T-1.64e-7*T*T+5.04e-7*T*T*T)*Math.PI/180; }
function signOf(lon){ return ZSIGNS[Math.floor(lon/30)]+" "+(lon%30).toFixed(1)+"°"; }
function astrology(date,lat,lon){
  const bodies=["Sun","Moon","Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"]; const out={};
  for(const b of bodies){ const ev=Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[b],date,true)); const lp=(ev.elon+360)%360; out[b]={lon:lp,sign:signOf(lp)}; }
  const gast=Astronomy.SiderealTime(date); const lst=((gast+lon/15)%24+24)%24; const ramc=lst*15*Math.PI/180;
  const e=obliquity(date); const phi=lat*Math.PI/180;
  let asc=Math.atan2(Math.cos(ramc), -(Math.sin(ramc)*Math.cos(e)+Math.tan(phi)*Math.sin(e))); let ascd=((asc*180/Math.PI)%360+360)%360;
  let mc=Math.atan2(Math.sin(ramc), Math.cos(ramc)*Math.cos(e)); let mcd=((mc*180/Math.PI)%360+360)%360;
  out.Asc={lon:ascd,sign:signOf(ascd)}; out.MC={lon:mcd,sign:signOf(mcd)}; return out;
}
function iching(y,mo,d,h){
  const solar=Solar.fromYmdHms(y,mo,d,h,0,0); const lunar=solar.getLunar();
  const ynum=ZHI_NUM[lunar.getYearZhi()]; const lm=Math.abs(lunar.getMonth()); const ld=lunar.getDay();
  const hz=h===23?"子":["子","丑","丑","寅","寅","卯","卯","辰","辰","巳","巳","午","午","未","未","申","申","酉","酉","戌","戌","亥","亥","子"][h]; const hnum=ZHI_NUM[hz];
  let up=(ynum+lm+ld)%8||8, low=(ynum+lm+ld+hnum)%8||8, move=(ynum+lm+ld+hnum)%6||6;
  return {上卦:TRI[up],下卦:TRI[low],動爻:move,本卦:HEXTABLE[TRI[up]][TRI[low]]};
}
function normalizeSolar(f){
  if(!f.date) return null; const p=f.date.split("-").map(Number); let y=p[0],mo=p[1],d=p[2];
  let h=0,mi=0; if(f.time && !f.timeUnknown){ const t=f.time.split(":").map(Number); h=t[0]; mi=t[1]||0; }
  if(f.calendar==="lunar"){ const lm=f.leap?-mo:mo; const s=Lunar.fromYmdHms(y,lm,d,h,mi,0).getSolar(); return {y:s.getYear(),mo:s.getMonth(),d:s.getDay(),h,mi}; }
  return {y,mo,d,h,mi};
}
function chartOf(f){
  if(!libsReady()) return null; const s=normalizeSolar(f); if(!s) return null; const o={solar:s};
  try{ o.bazi=bazi(s.y,s.mo,s.d,s.h,s.mi); }catch(e){}
  if(f.gender){ try{ o.ziwei=ziwei(s.y,s.mo,s.d,s.h,f.gender); }catch(e){} }
  if(!f.timeUnknown && f.lat!=null && f.lon!=null){ try{ const tz=(f.tz==null?8:+f.tz); const utc=new Date(Date.UTC(s.y,s.mo-1,s.d,s.h-tz,s.mi)); o.astro=astrology(utc,+f.lat,+f.lon); }catch(e){} }
  try{ o.iching=iching(s.y,s.mo,s.d,s.h); }catch(e){}
  return o;
}
function chartText(f,c){
  const L=[];
  if(c.bazi){const b=c.bazi,w=b.wuxing; L.push("八字:"+b.pillars.年+" "+b.pillars.月+" "+b.pillars.日+" "+b.pillars.時+"｜日主"+b.dayMaster+"｜五行(含藏干) 木"+w.木+"火"+w.火+"土"+w.土+"金"+w.金+"水"+w.水+"｜生肖"+b.zodiac);}
  if(c.ziwei){const z=c.ziwei; L.push("紫微:"+z.五行局+"｜命宮"+z.命宮.支+"·"+z.命宮.主星+"｜身宮"+(z.身宮?z.身宮.宮+z.身宮.支:"—")+"｜命主"+z.命主+"/身主"+z.身主+"｜太陽星座"+z.星座);}
  if(c.astro){const a=c.astro; L.push("占星:☉"+a.Sun.sign+" ☽"+a.Moon.sign+" ↑"+a.Asc.sign+" MC"+a.MC.sign+"｜水"+a.Mercury.sign+" 金"+a.Venus.sign+" 火"+a.Mars.sign+" 木"+a.Jupiter.sign+" 土"+a.Saturn.sign);}
  else if(f.timeUnknown){ L.push("占星:時辰不確定,略過上升/宮位"); }
  if(c.iching){const ic=c.iching; L.push("易經(時間卦):本卦 "+ic.本卦+"(上"+ic.上卦+"下"+ic.下卦+") 動爻"+ic.動爻);}
  if(f.xiyong) L.push("手填喜用:"+f.xiyong);
  return L.join("\n");
}

/* ---------- 創辦人 ---------- */
let founders=[], structure="co", fidSeq=0, registrantId=null, primaryId=null;
const founderList=document.getElementById("founderList");
function addFounder(d){ const id=++fidSeq;
  founders.push(Object.assign({id,name:"",gender:"男",calendar:"solar",leap:false,date:"",time:"",timeUnknown:false,tz:8,birthplace:"台北",lat:25.03,lon:121.56,xiyong:"",details:""}, d||{}));
  if(founders.length===1) registrantId=id; renderFounders(); saveState(); }
function removeFounder(id){ founders=founders.filter(f=>f.id!==id);
  if(registrantId===id) registrantId=founders[0]?founders[0].id:null; if(primaryId===id) primaryId=null; renderFounders(); saveState(); }
function seg(opts,val,onpick){ const w=document.createElement("div"); w.className="seg";
  opts.forEach(o=>{ const b=document.createElement("button"); b.type="button"; b.textContent=o.label; b.className="segb"+(val===o.value?" on":"");
    b.addEventListener("click",()=>{ [...w.children].forEach(c=>c.classList.remove("on")); b.classList.add("on"); onpick(o.value); }); w.appendChild(b); }); return w; }
function fRow(label,el){ const r=document.createElement("div"); r.className="f-field"; const l=document.createElement("span"); l.className="f-fl"; l.textContent=label; r.append(l,el); return r; }
function renderFounders(){
  founderList.innerHTML="";
  founders.forEach((f,i)=>{
    f.gender=f.gender||"男"; f.calendar=f.calendar||"solar"; if(f.tz==null)f.tz=8;
    const item=document.createElement("div"); item.className="founder-item";
    const top=document.createElement("div"); top.className="fi-top";
    const idx=document.createElement("span"); idx.className="fi-idx"; idx.textContent=(i+1)+".";
    const name=document.createElement("input"); name.type="text"; name.placeholder="姓名"; name.value=f.name||""; name.addEventListener("input",()=>{f.name=name.value; saveStateSoon();});
    const del=document.createElement("button"); del.className="fi-del"; del.textContent="×"; del.title="刪除"; del.addEventListener("click",()=>removeFounder(f.id));
    top.append(idx,name,del); item.appendChild(top);
    item.appendChild(fRow("性別", seg([{label:"男",value:"男"},{label:"女",value:"女"}], f.gender, v=>{f.gender=v; saveState();})));
    item.appendChild(fRow("曆別", seg([{label:"國曆",value:"solar"},{label:"農曆",value:"lunar"}], f.calendar, v=>{f.calendar=v; renderFounders(); saveState();})));
    if(f.calendar==="lunar"){ const lp=document.createElement("label"); lp.className="f-chk"; const cb=document.createElement("input"); cb.type="checkbox"; cb.checked=!!f.leap; cb.addEventListener("change",()=>{f.leap=cb.checked; saveState();}); lp.append(cb,document.createTextNode("閏月")); item.appendChild(lp); }
    const dt=document.createElement("input"); dt.type="date"; dt.value=f.date||""; dt.addEventListener("input",()=>{f.date=dt.value; saveStateSoon();}); item.appendChild(fRow("出生日期", dt));
    const tm=document.createElement("input"); tm.type="time"; tm.value=f.time||""; tm.disabled=!!f.timeUnknown; tm.addEventListener("input",()=>{f.time=tm.value; saveStateSoon();}); item.appendChild(fRow("出生時間", tm));
    const tu=document.createElement("label"); tu.className="f-chk"; const tcb=document.createElement("input"); tcb.type="checkbox"; tcb.checked=!!f.timeUnknown; tcb.addEventListener("change",()=>{f.timeUnknown=tcb.checked; tm.disabled=tcb.checked; saveState();}); tu.append(tcb,document.createTextNode("時辰不確定")); item.appendChild(tu);
    const bp=document.createElement("input"); bp.type="text"; bp.placeholder="城市"; bp.value=f.birthplace||""; bp.addEventListener("input",()=>{f.birthplace=bp.value; saveStateSoon();}); item.appendChild(fRow("出生地", bp));
    const geo=document.createElement("div"); geo.className="geo";
    const la=document.createElement("input"); la.type="number"; la.step="0.01"; la.placeholder="緯度"; la.value=(f.lat!=null?f.lat:""); la.addEventListener("input",()=>{f.lat=la.value===""?null:+la.value; saveStateSoon();});
    const lo=document.createElement("input"); lo.type="number"; lo.step="0.01"; lo.placeholder="經度"; lo.value=(f.lon!=null?f.lon:""); lo.addEventListener("input",()=>{f.lon=lo.value===""?null:+lo.value; saveStateSoon();});
    const tz=document.createElement("input"); tz.type="number"; tz.step="1"; tz.placeholder="時區"; tz.title="時區,台灣=8"; tz.value=(f.tz!=null?f.tz:8); tz.addEventListener("input",()=>{f.tz=tz.value===""?8:+tz.value; saveStateSoon();});
    geo.append(la,lo,tz); item.appendChild(fRow("緯/經/時區", geo));
    const xy=document.createElement("input"); xy.type="text"; xy.placeholder="如 喜木火(可留空)"; xy.value=f.xiyong||""; xy.addEventListener("input",()=>{f.xiyong=xy.value; saveStateSoon();}); item.appendChild(fRow("喜用覆寫", xy));
    const ta=document.createElement("textarea"); ta.placeholder="備註…"; ta.value=f.details||""; ta.addEventListener("input",()=>{f.details=ta.value; saveStateSoon();}); item.appendChild(ta);
    const roles=document.createElement("div"); roles.className="fi-roles";
    const regL=document.createElement("label"); regL.className="reg"; const reg=document.createElement("input"); reg.type="radio"; reg.name="registrant"; reg.checked=(registrantId===f.id); reg.addEventListener("change",()=>{registrantId=f.id; saveState();}); regL.append(reg,document.createTextNode("登記者"));
    const priL=document.createElement("label"); priL.className="pri"+(structure==="primary"?"":" hide"); const pri=document.createElement("input"); pri.type="radio"; pri.name="primary"; pri.checked=(primaryId===f.id); pri.addEventListener("change",()=>{primaryId=f.id; saveState();}); priL.append(pri,document.createTextNode("主要創辦人"));
    roles.append(regL,priL); item.appendChild(roles);
    const cbtn=document.createElement("button"); cbtn.className="chart-btn"; cbtn.textContent="🔮 計算命盤"; const cbox=document.createElement("div"); cbox.className="chart-box"; cbox.style.display="none";
    cbtn.addEventListener("click",()=>{ if(!libsReady()){ cbox.textContent="排盤函式庫尚未載入(此預覽環境可能受限,部署後可用)"; cbox.style.display="block"; return; } const c=chartOf(f); cbox.innerHTML = c? chartText(f,c).replace(/</g,"&lt;").replace(/\n/g,"<br>") : "請先填出生日期"; cbox.style.display="block"; });
    item.append(cbtn,cbox);
    founderList.appendChild(item);
  });
  saveStateSoon();
}
document.querySelectorAll(".f-structure .pill").forEach(p=>p.addEventListener("click",()=>{
  structure=p.dataset.st; document.querySelectorAll(".f-structure .pill").forEach(x=>x.classList.toggle("sel",x===p));
  if(structure==="co") primaryId=null; renderFounders(); saveState();}));
document.getElementById("addFounder").addEventListener("click",()=>addFounder());
function compileFounders(){
  if(founders.length===0) return "";
  const head=structure==="primary"?"創辦結構:有主要創辦人":"創辦結構:共同創辦";
  const lines=founders.map((f,i)=>{ const tags=[];
    if(structure==="primary"&&f.id===primaryId)tags.push("主要創辦人"); else if(structure==="co")tags.push("共同創辦人");
    if(f.id===registrantId)tags.push("公司登記者/負責人");
    const c=chartOf(f); const ct=c?chartText(f,c):"(生辰未填或函式庫未載入,無命盤)";
    return "創辦人"+(i+1)+":"+(f.name||"(未填名)")+"｜性別"+(f.gender||"?")+(tags.length?"｜["+tags.join("、")+"]":"")+"\n"+ct+(f.details?"\n備註:"+f.details:""); });
  return head+"\n\n"+lines.join("\n\n");
}

/* ---------- AI 多派 ---------- */
const aiBtn=document.getElementById("aiBtn"), aiReason=document.getElementById("aiReason");
let lastResult=null;
function showReason(txt,isErr){ aiReason.style.display="block"; aiReason.className="f-reason"+(isErr?" err":""); aiReason.textContent=txt; }
function applyRec(rec){ if(!rec) return;
  if(rec.char9) selectChar(9,rec.char9); if(rec.char5) selectChar(5,rec.char5);
  state.cnSfx=rec.cn_suffix||null; [...cnPills.children].forEach(p=>p.classList.toggle("sel",p.textContent===state.cnSfx)); renderTop();
  setEnglish(rec.en_name||"", rec.en_suffix||""); }
function renderSchoolPills(res){ const box=document.getElementById("schoolPills"); box.innerHTML=""; if(!res) return;
  if(res.divergence){ const b=document.createElement("span"); b.className="diverge "+res.divergence; b.textContent="分歧:"+({low:"低",med:"中",high:"高"}[res.divergence]||res.divergence); box.appendChild(b); }
  const keys=[...Object.keys(res.schools||{})]; if(res["綜合"]) keys.push("綜合");
  keys.forEach(k=>{ const p=document.createElement("button"); p.className="spill"; p.textContent=k; p.dataset.k=k; p.addEventListener("click",()=>applySchool(k)); box.appendChild(p); }); }
function applySchool(k){ const res=lastResult; if(!res) return;
  const rec = k==="綜合"? res["綜合"] : (res.schools&&res.schools[k]); if(!rec) return;
  document.querySelectorAll("#schoolPills .spill").forEach(p=>p.classList.toggle("sel",p.dataset.k===k));
  applyRec(rec); const dn=res.divergence_note?"\n\n各派分歧:"+res.divergence_note:""; showReason("【"+k+"】"+(rec.reason||"")+dn,false); }
async function aiRecommend(){
  const selected=[...document.querySelectorAll("#schoolBox input:checked")].map(x=>x.value);
  if(selected.length===0){ toast("請至少選一個派系"); return; }
  const data=compileFounders();
  if(!data || founders.every(f=>!f.name&&!f.date&&!f.details)){ toast("請先填入創辦人資料"); return; }
  aiBtn.disabled=true; const old=aiBtn.textContent; aiBtn.textContent="多派分析中…"; showReason("AI 多派分析中…(命盤已附上)",false);
  const fav9=[...fav[9]].join("")||"(無)", fav5=[...fav[5]].join("")||"(無)";
  const sys="你是台灣資深公司命名顧問,精通姓名學(康熙筆畫五行)、紫微斗數、八字、西洋占星、易經。以下命盤為程式精算結果,請據實解讀,不要自行重排命盤。只輸出單一 JSON 物件,不要 markdown、不要多餘文字。";
  const prompt="公司命名以「登記者(負責人)」為主軸,兼顧其他創辦人。\n\n"+data+
"\n\n偏好字(軟性,優先採用,除非與登記者命理明顯不合,並於 reason 說明):\n- 9劃:"+fav9+"\n- 5劃:"+fav5+
"\n\n請針對下列指定派系「各推薦一組」,另給一組「綜合」(把這些派系一起權衡):\n指定派系:"+selected.join("、")+
"\n\n每組需:char9(限這份9劃字庫)、char5(限這份5劃字庫)、cn_suffix(從清單擇一)、en_name(英文品牌,簡短好唸)、en_suffix(從清單擇一)、reason(繁中2-4句,需點明該派依據:紫微以命宮主星、八字以喜用五行、占星以日月升、易經以卦象、姓名學以五行筆畫)。"+
"\n9劃字庫:"+LIST9+"\n5劃字庫:"+LIST5+"\n公司類別:"+CN_SFX.join("、")+"\n英文後綴:"+EN_SFX.join(" / ")+
"\n\n並評估各派分歧度 divergence(low/med/high)與 divergence_note(一句話)。"+
"\n\n只回傳此 JSON(schools 內只放指定派系):\n{\"schools\":{\"派系名\":{\"char9\":\"\",\"char5\":\"\",\"cn_suffix\":\"\",\"en_name\":\"\",\"en_suffix\":\"\",\"reason\":\"\"}},\"綜合\":{\"char9\":\"\",\"char5\":\"\",\"cn_suffix\":\"\",\"en_name\":\"\",\"en_suffix\":\"\",\"reason\":\"\"},\"divergence\":\"\",\"divergence_note\":\"\"}";
  try{
    const res=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:3000,system:sys,messages:[{role:"user",content:prompt}]})});
    if(!res.ok) throw new Error("HTTP "+res.status+" "+(await res.text()).slice(0,120));
    const json=await res.json(); let text=(json.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("").trim();
    text=text.replace(/```json/gi,"").replace(/```/g,"").trim(); const m=text.match(/\{[\s\S]*\}/); if(m)text=m[0];
    const parsed=JSON.parse(text); lastResult=parsed; renderSchoolPills(parsed);
    applySchool(parsed["綜合"]?"綜合":Object.keys(parsed.schools||{})[0]);
  }catch(e){ showReason("AI 失敗："+e.message,true); }
  finally{ aiBtn.disabled=false; aiBtn.textContent=old; }
}
aiBtn.addEventListener("click",aiRecommend);

/* ---------- 喜好庫 + 持久化 ---------- */
const fav={9:new Set(),5:new Set()}; let favOnly={9:false,5:false};
const LSKEY="kangxi_company_tool_v1"; let ready=false; let saveTimer=null;
function saveStateSoon(){ clearTimeout(saveTimer); saveTimer=setTimeout(saveState,400); }
function snapshot(){ return {version:1, fav:{9:[...fav[9]],5:[...fav[5]]}, cnHist:[...cnHist], enHist:[...enHist], founders, structure, registrantId, primaryId}; }
function saveState(){
  if(!ready) return;
  const data=snapshot();
  try{ localStorage.setItem(LSKEY,JSON.stringify(data)); }catch(e){}
  if(typeof saveToFirestore==="function") saveToFirestore(data);
}
function applySnapshot(d){ if(!d) return;
  if(d.fav){ fav[9]=new Set(d.fav[9]||[]); fav[5]=new Set(d.fav[5]||[]); }
  if(Array.isArray(d.cnHist)){ cnHist.length=0; cnHist.push(...d.cnHist); }
  if(Array.isArray(d.enHist)){ enHist.length=0; enHist.push(...d.enHist); }
  if(Array.isArray(d.founders)){ founders=d.founders; fidSeq=founders.reduce((m,f)=>Math.max(m,f.id||0),0); }
  if(d.structure){ structure=d.structure; document.querySelectorAll(".f-structure .pill").forEach(x=>x.classList.toggle("sel",x.dataset.st===structure)); }
  if(d.registrantId!=null) registrantId=d.registrantId; if(d.primaryId!=null) primaryId=d.primaryId;
}
function loadState(){ try{ const raw=localStorage.getItem(LSKEY); if(raw) applySnapshot(JSON.parse(raw)); }catch(e){} }
function markFavs(){ [9,5].forEach(st=>{ const g=document.getElementById("grid"+st);
  g.querySelectorAll(".ch").forEach(b=>b.classList.toggle("fav",fav[st].has(b.dataset.char))); }); }
function toggleFav(st,ch){ const set=fav[st]; if(set.has(ch))set.delete(ch); else set.add(ch);
  const g=document.getElementById("grid"+st); const b=[...g.querySelectorAll(".ch")].find(x=>x.dataset.char===ch);
  if(b) b.classList.toggle("fav",set.has(ch)); renderFavStrip(st); applyFavFilter(st); saveState(); }
function renderFavStrip(st){ const strip=document.getElementById("favStrip"+st); const set=fav[st]; strip.innerHTML="";
  if(set.size===0){ strip.innerHTML='<span class="fav-empty">尚無喜好字(雙擊字、或選取後按 ★ 收藏)</span>'; return; }
  [...set].forEach(ch=>{ const c=document.createElement("button"); c.className="favchip"; c.textContent=ch;
    c.addEventListener("click",()=>{ selectChar(st,ch); renderTop(); });
    const x=document.createElement("span"); x.className="favx"; x.textContent="\u00d7";
    x.addEventListener("click",ev=>{ ev.stopPropagation(); toggleFav(st,ch); });
    c.appendChild(x); strip.appendChild(c); }); }
function applyFavFilter(st){ const g=document.getElementById("grid"+st); const on=favOnly[st];
  g.querySelectorAll(".ch").forEach(b=>{ b.style.display=(!on||fav[st].has(b.dataset.char))?"":"none"; }); }
function wireFavorites(){
  [9,5].forEach(st=>{ const t=document.getElementById("favToggle"+st);
    t.addEventListener("click",()=>{ favOnly[st]=!favOnly[st]; t.classList.toggle("on",favOnly[st]); applyFavFilter(st); }); });
  document.getElementById("fav9").addEventListener("click",()=>{ state.s9?toggleFav(9,state.s9):toast("先選一個 9劃字"); });
  document.getElementById("fav5").addEventListener("click",()=>{ state.s5?toggleFav(5,state.s5):toast("先選一個 5劃字"); });
  document.getElementById("exportBtn").addEventListener("click",exportJSON);
  document.getElementById("importBtn").addEventListener("click",()=>document.getElementById("importFile").click());
  document.getElementById("importFile").addEventListener("change",importJSON);
}
function exportJSON(){ try{ const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="company-name-tool.json"; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),500); toast("已匯出 JSON"); }catch(e){ toast("匯出失敗"); } }
function importJSON(e){ const f=e.target.files[0]; if(!f) return; const r=new FileReader();
  r.onload=()=>{ try{ applySnapshot(JSON.parse(r.result));
    markFavs(); renderFavStrip(9); renderFavStrip(5); applyFavFilter(9); applyFavFilter(5);
    renderFounders(); renderHist("cn"); renderHist("en"); saveState(); toast("已匯入 JSON"); }
    catch(err){ toast("匯入失敗:JSON 格式錯誤"); } };
  r.readAsText(f); e.target.value=""; }

/* ---------- 工具 ---------- */
let toastTimer;
function toast(msg){const t=document.getElementById("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),1300);}
function copy(text){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(()=>toast("已複製："+text)).catch(()=>toast(text));}else toast(text);}

/* ---------- Auth UI ---------- */
function renderAuthUI(user){
  const nameEl=document.getElementById("authName");
  const logoutBtn=document.getElementById("authLogout");
  if(nameEl) nameEl.textContent=user?(user.displayName||user.email||"已登入"):"";
  if(logoutBtn) logoutBtn.style.display=user?"":"none";
}
function refreshAll(){
  markFavs(); renderFavStrip(9); renderFavStrip(5); applyFavFilter(9); applyFavFilter(5);
  renderFounders(); renderHist("cn"); renderHist("en");
}

/* ---------- init ---------- */
buildGrid(9,document.getElementById("grid9"),document.getElementById("cnt9"));
buildGrid(5,document.getElementById("grid5"),document.getElementById("cnt5"));
wireSearch(9); wireSearch(5);
wireFavorites();
document.getElementById("overlayLoginBtn")?.addEventListener("click",()=>
  signInWithGoogle().catch(e=>toast("登入失敗："+e.message))
);
document.getElementById("authLogout")?.addEventListener("click",()=>
  fbSignOut().catch(e=>toast("登出失敗："+e.message))
);
loadState();
if(founders.length===0) addFounder();
renderFounders();
markFavs(); renderFavStrip(9); renderFavStrip(5); applyFavFilter(9); applyFavFilter(5);
renderTop(); renderSfxChip(); renderHist("cn"); renderHist("en"); updateSpkToggles();
ready=true; saveState();

/* ---------- Firebase Auth 初始化（firebase.js 有載入才執行）---------- */
if(typeof initAuth==="function"){
  renderAuthUI(null);
  initAuth(
    async (user)=>{
      renderAuthUI(user);
      const data=await loadFromFirestore();
      if(data){ applySnapshot(data); refreshAll(); }
    },
    ()=>renderAuthUI(null)
  );
}

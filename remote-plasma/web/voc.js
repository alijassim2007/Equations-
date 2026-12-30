'use strict';
/* ================= صوتك يطلع من البلازما، من أي مكان ================= */
var VC={hold:'',on:false,st:'',buf:[],n:0,last:null,rate:0,mic:false,t0:0,tm:0,tok:0};
var VST=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],VIX=[-1,-1,-1,-1,2,4,6,8];
/* ضغط بسيط: كل 2048 عينة تصير 1027 بايت، وكل قطعة تنفتح وحدها حتى لو ضاعت اللي قبلها */
function vEnc(){var p=0,x=0;return function(s){var r=new Uint8Array(1027),i,c,d,q,f;r[0]=p&255;r[1]=p>>8&255;r[2]=x;for(i=0;i<2048;i++){d=(s[i]||0)-p;c=0;if(d<0){c=8;d=-d}q=VST[x];f=q>>3;if(d>=q){c|=4;d-=q;f+=q}q>>=1;if(d>=q){c|=2;d-=q;f+=q}q>>=1;if(d>=q){c|=1;f+=q}p=Math.max(-32768,Math.min(32767,c&8?p-f:p+f));x=Math.max(0,Math.min(88,x+VIX[c&7]));r[3+(i>>1)]|=c<<(i&1)*4}return r}}
/* من سرعة المايكروفون لسرعتنا */
function vRes(from,to){var k=from/to,pos=0,old=new Float32Array(0);return function(a){var b=new Float32Array(old.length+a.length);b.set(old);b.set(a,old.length);var o=[];while(pos+Math.max(k,1)+1<=b.length){var v=0,i;if(k>1){var e=pos+k,w=0;for(i=Math.floor(pos);i<e;i++){var g=Math.min(e,i+1)-Math.max(pos,i);v+=b[i]*g;w+=g}v/=w}else{i=Math.floor(pos);v=b[i]+(b[i+1]-b[i])*(pos-i)}o.push(v);pos+=k}var z=Math.floor(pos);old=b.slice(z);pos-=z;return o}}
function v64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function vS16(f){return Math.max(-32768,Math.min(32767,Math.round(f*32767)))}
function vId(){return uid().toString(36).replace(/[^a-z0-9]/gi,'')+Math.random().toString(36).slice(2,10)}
/* الموبايل يعطينا 16 بت، والمتصفح يعطينا كسور */
window.onMic=function(b){var s=atob(b),n=s.length>>1,f=new Float32Array(n);for(var i=0;i<n;i++){var v=s.charCodeAt(i*2)|s.charCodeAt(i*2+1)<<8;f[i]=(v>32767?v-65536:v)/32768}window.onMicF(f,16000)};
window.onMicF=function(f,rate){if(!VC.on)return;var m=0;for(var i=0;i<f.length;i+=4)m=Math.max(m,Math.abs(f[i]));vLev(m);var R=VC.hold==='live'?12000:16000;if(!VC.res||VC.rate!==rate){VC.rate=rate;VC.res=vRes(rate,R)}
 if(VC.hold==='live'){if(!VC.open)return;var o=VC.res(f);for(i=0;i<o.length;i++)VC.buf.push(vS16(o[i]));while(VC.buf.length>=2048)vPart(VC.buf.splice(0,2048))}
 else{o=VC.res(f);for(i=0;i<o.length;i++)VC.buf.push(o[i]);if(VC.buf.length>=16000*60){toast('وصلت لدقيقة، جاي أرسلها');vUp(false)}}};
window.onMicBad=function(){if(VC.on){vUp(true);toast(eMsg('nomic'))}};
function vPart(s){N.cast(JSON.stringify({op:'voc',a:'p',id:VC.id,s:VC.n++,d:v64(VC.enc(s))}),VC.code)}
function vLev(m){var b=$('vcl');if(b)b.style.width=Math.min(100,Math.round(m*140))+'%'}
function vSay(t){VC.st=t;var e=$('vcs');if(e)e.textContent=t}
function vWho(){return(cfg.me||'').slice(0,24)}
function vErr(r){return r==='op'||r==='denied'?'حدّث التطبيق على البلازما أول':eMsg(r)}
/* ---------- الضغط ---------- */
function vDown(k){if(VC.on||VC.busy)return;var c=vcode(),tok=++VC.tok;if(!c)return;VC.hold=k;VC.on=true;VC.open=false;VC.buf=[];VC.n=0;VC.res=null;VC.enc=vEnc();VC.id=vId();VC.code=c;VC.t0=0;VC.held=true;vBtn();vSay(k==='live'?'جاي أربط بالبلازما…':'جاي أفتح المايكروفون…');
 var i=++cid;cbs[i]=function(st,d){if(d==='mic1'){if(tok===VC.tok&&VC.on)vUp(true);vSay('');toast(ERR.mic1,4500);return}if(tok!==VC.tok||!VC.on){if(st==='ok'&&!VC.on)N.micOff();return}if(st!=='ok'){vStop();vSay('');toast(eMsg(d||'nomic'),4000);return}VC.t0=Date.now();if(k==='msg'){N.vibrate();vSay('احچي هسه، واترك من تخلص');vClock()}else if(VC.open)vGo()};N.mic(i);
 if(k==='live')vOpen(tok)}
function vOpen(tok,wake){raw({op:'voc',a:'on',id:VC.id,who:vWho(),r:12000,up:!!cfg.vup,wake:!!wake},VC.code,wake?20000:12000,function(ok,r){if(tok!==VC.tok||!VC.on){if(ok)raw({op:'voc',a:'stop'},VC.code,8000,function(){});return}if(!ok){vStop();vSay('');if(r==='vocsleep')vSleep('live');else toast(vErr(r),4500);return}VC.open=true;VC.low=!cfg.vup&&r.vol<8;if(VC.t0)vGo()})}
function vGo(){N.vibrate();vSay(VC.low?'احچي هسه. بس صوت البلازما ناصي حيل':'احچي هسه، صوتك يطلع');vClock()}
function vClock(){clearInterval(VC.tm);VC.t0=Date.now();VC.tm=setInterval(function(){var e=$('vct');if(e)e.textContent=mmss((Date.now()-VC.t0)/1000)},250)}
function mmss(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function vStop(){VC.on=false;VC.held=false;clearInterval(VC.tm);N.micOff();vBtn();vLev(0);var e=$('vct');if(e)e.textContent=''}
function vUp(cancel){if(!VC.on)return;var k=VC.hold,b=VC.buf,ms=VC.t0?Date.now()-VC.t0:0;vStop();
 if(k==='live'){VC.tok++;if(!VC.open){vSay('');toast('اضغط مطول لحد ما يكلك «احچي هسه»',3000);return}if(b.length&&!cancel){while(b.length<2048)b.push(0);vPart(b)}raw({op:'voc',a:cancel?'stop':'end',id:VC.id,n:VC.n},VC.code,8000,function(){});vSay('');return}
 VC.tok++;if(cancel){vSay('التغت، ما انرسل شي');return}if(ms<500||b.length<6000){vSay('');toast('اضغط مطول واحچي، واترك من تخلص',3000);return}
 /* نساوي الصوت حتى ما يطلع ناصي */
 var m=0,i;for(i=0;i<b.length;i++)m=Math.max(m,Math.abs(b[i]));if(m<.004){vSay('');toast('ما سمعت شي. تأكد المايكروفون مو مغطى',4000);return}var g=Math.min(6,.9/m),e=vEnc(),n=Math.ceil(b.length/2048),u=new Uint8Array(n*1027),s=new Int16Array(2048);for(i=0;i<n;i++){for(var j=0;j<2048;j++)s[j]=vS16((b[i*2048+j]||0)*g);u.set(e(s),i*1027)}VC.last={u:u,k:'',c:VC.code};vSend()}
/* ---------- إرسال الرسالة ---------- */
function vSend(wake){var L=VC.last,c=L.c;VC.busy=true;vBtn();var end=function(t){VC.busy=false;vSay(t||'');vBtn()},play=function(w){vSay('وصلت، جاي تشتغل…');raw({op:'voc',a:'play',id:vId(),k:L.k,who:vWho(),up:!!cfg.vup,wake:!!w},c,w?20000:12000,function(ok,r){if(ok){end(!cfg.vup&&r.vol<8?'طلعت، بس صوت البلازما ناصي حيل':'صوتك طلع على البلازما');N.vibrate();return}if(r==='gone'||r==='nofile'&&L.k){L.k='';end('');toast('أعد الإرسال',3000);return}end('');if(r==='vocsleep')vSleep('msg');else toast(vErr(r),4500)})};
 if(L.k){play(wake);return}var k=vId(),S=24000;(function nx(o,t){if(o>=L.u.length){L.k=k;play(wake);return}vSay('جاي أرسلها… '+Math.round(o*100/L.u.length)+'%');raw({op:'put',k:k,o:o,t:L.u.length,d:v64(L.u.subarray(o,o+S))},c,12000,function(ok,r){if(ok)nx(o+S,0);else if(t<2)nx(o,t+1);else{end('ما انرسلت. صوتك محفوظ، اضغط «أعد الإرسال»');toast(eMsg(r),4000)}})})(0,0)}
function vSleep(k){sheet('<h2>البلازما نايمة</h2><p>شاشتها طافية. تريد أشغلها حتى يطلع صوتك؟</p><button class="big" data-a="vcwake" data-v="'+k+'">'+(k==='msg'?'شغلها وطلّع الرسالة':'شغلها')+'</button><button class="big bad" style="color:var(--dim)" data-a="close">لا</button>')}
/* ---------- الصفحة ---------- */
function vBtn(){document.querySelectorAll('[data-vc]').forEach(function(b){var on=VC.on&&VC.hold===b.dataset.vc;b.style.background=on?'var(--red)':'';b.style.color=on?'#fff':'';b.style.opacity=(VC.on&&!on||VC.busy)?.45:1});var a=$('vcag');if(a)a.style.display=VC.last&&!VC.on&&!VC.busy?'':'none'}
function vPage(){var web=N.web,able=!web||N.micOk&&N.micOk(),st=' class="big" style="min-height:104px;font-size:21px;flex-direction:column;gap:4px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;',b=function(k,t,s,x){return'<button data-vc="'+k+'"'+st+x+'">'+t+'<small style="display:block;font-size:14px;font-weight:500;opacity:.8;margin-top:4px;pointer-events:none">'+s+'</small></button>'},h='';
 if(!N.mic||web&&!able)h='<div class="note warn">'+(N.lanweb?'المايكروفون ما يشتغل من صفحة البيت، لأن الآيفون يمنعه. افتح الريموت من رابط الإنترنت.':'المتصفح ما يسمح بالمايكروفون.')+'</div>';
 else if(web&&!VC.mic)h='<div class="note">أول مرة لازم تسمح للمايكروفون.</div><button class="big" data-a="vcmic">شغّل المايكروفون</button>';
 else h=b('msg','رسالة صوتية','اضغط مطول واحچي، ومن تترك تطلع على البلازما','')+b('live','حچي مباشر','اضغط مطول وانتظر كلمة «احچي هسه»','margin-top:12px;')+'<div class="note" style="margin-top:12px;min-height:52px"><span id="vcs">'+esc(VC.st)+'</span> <b id="vct"></b><div style="height:5px;border-radius:3px;background:var(--key);margin-top:8px;overflow:hidden"><div id="vcl" style="height:5px;width:0;background:var(--amber);transition:width .1s"></div></div></div><button class="big sec" id="vcag" data-a="vcagain" style="display:none">أعد إرسال آخر رسالة</button><div class="note">غيّرت رأيك؟ اسحب إصبعك برة الزر قبل ما تتركه، وما ينرسل شي. إذا النت ضعيف، الرسالة أحسن من المباشر.</div>';
 h+='<div class="lab">اسمك، يطلع على الشاشة</div><input class="inp" id="vcn" maxlength="24" value="'+esc(cfg.me||'')+'" placeholder="مثال: علي"><div class="lab">صوت البلازما وقت الحچي</div>'+seg('vcup',cfg.vup?1:0,[[0,'مثل ما هو'],[1,'علّيه ورجّعه']]);
 page('احچي على '+esc(V.d?V.d.name:'البلازما'),h);var n=$('vcn');if(n)n.onchange=function(){cfg.me=n.value.trim();save()};vBtn()}
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('[data-vc]');if(!b||e.button>0)return;e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();try{b.releasePointerCapture(e.pointerId)}catch(x){}VC.pid=e.pointerId;vDown(b.dataset.vc)});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(e){if(!VC.on||e.pointerId!==VC.pid)return;var a=document.elementFromPoint(e.clientX,e.clientY),b=a&&a.closest&&a.closest('[data-vc]');vUp(n==='pointercancel'||VC.hold==='msg'&&!(b&&b.dataset.vc===VC.hold))})});
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('[data-vc]'))e.preventDefault()});
var onHide14=window.onHide;window.onHide=function(){if(onHide14)onHide14();if(VC.on)vUp(true)};document.addEventListener('visibilitychange',function(){if(document.hidden&&VC.on)vUp(true)});
Object.assign(ERR,{mic1:'تمام، انفتح المايكروفون. اضغط مطول من جديد واحچي',vocoff:'هاي البلازما مطفية استلام الصوت. يتشغل من التطبيق على البلازما نفسها',vocsleep:'البلازما نايمة',vocbusy:'أكو واحد ثاني يحچي هسه. انتظر شوية'});
Object.assign(ACT,{vocp:function(){withTv(function(){VC.st='';vPage()})},vcup:function(e){cfg.vup=+e.v;save();vPage()},vcagain:function(){if(VC.last&&!VC.busy&&!VC.on){VC.last.c===vcode()||(VC.last.k='',VC.last.c=vcode());vSend()}},
 vcmic:function(){var i=++cid;cbs[i]=function(st,d){N.micOff();if(st==='ok'){VC.mic=true;vPage()}else toast(eMsg('nomic'),4000)};N.mic(i)},
 vcwake:function(e){closeSheet();if(e.v==='msg'){vSend(true);return}toast('جاي أشغلها…',6000);raw({op:'tvon'},vcode(),20000,function(ok,r){toast(ok?'اشتغلت، اضغط واحچي':eMsg(r),4000)})}});
var home14=home;home=function(){home14();if(!scrs().length)return;var t=document.querySelector('#home .tiles');if(t)t.insertAdjacentHTML('beforeend',tile('vocp',ICO.mic,'احچي بالبلازما'))};
var castPage14=castPage;castPage=function(){castPage14();var t=document.querySelector('#page .tiles');if(t)t.insertAdjacentHTML('afterbegin',tile('vocp',ICO.mic,'احچي بالبلازما'))};

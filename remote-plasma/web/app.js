'use strict';
if(!Object.assign)Object.assign=function(t){for(var i=1;i<arguments.length;i++){var s=arguments[i];if(s)for(var k in s)t[k]=s[k]}return t};
if(!Element.prototype.closest)Element.prototype.closest=function(s){var e=this,m=e.matches||e.webkitMatchesSelector;while(e&&e.nodeType===1){if(m.call(e,s))return e;e=e.parentNode}return null};
var STUB={cast:function(){},path:function(){return'lan'},info:function(){return'{}'},bag:function(){return'ABCDEFGH2345'},unbag:function(){},remind:function(){},hasIr:function(){return true},isTv:function(){return false},lan:function(){return true},vibrate:function(){},run:function(i){setTimeout(function(){nativeCb(i,'ok','{}')},30)},warm:function(){},drop:function(){},hasCam:function(){return true},scan:function(i){setTimeout(function(){nativeCb(i,'err','')},30)},qr:function(){return''},home:function(){return'{"on":false,"code":""}'},setHome:function(){},newCode:function(){},start:function(){return''},pick:function(){},thumb:function(){},pages:function(){},put:function(){},url:function(){return''},stopFiles:function(){},canSay:function(){return false},say:function(){},wide:function(){},nfc:function(){return'no'},nfcOpen:function(){},nfcWrite:function(){},nfcEnd:function(){},openUrl:function(){return false},openSet:function(){return false},share:function(){},copy:function(){}};
var N=window.Native||STUB,$=function(i){return document.getElementById(i)},cbs={},cid=0,q;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
window.nativeCb=function(i,st,d){var f=cbs[i];if(!f)return;if(st!=='wait')delete cbs[i];f(st,d)};
var hasIr=!!N.hasIr(),isTv=!!N.isTv(),devs=[],hubs=[];
function load(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
devs=load('devs');hubs=load('hubs');
/* البلازما نسميها بالاسم اللي كتبه الشخص، مو اسمها الأول */
function hubSync(){devs.forEach(function(d){if(d.drv==='self'&&d.name){var h=hubOf(d.br);if(h)h.name=d.name}})}
function save(){hubSync();try{localStorage.setItem('devs',JSON.stringify(devs));localStorage.setItem('hubs',JSON.stringify(hubs))}catch(e){toast('ما كدرت أحفظ')}}
var tT;function toast(t,ms){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tT);tT=setTimeout(function(){$('toast').classList.remove('on')},ms||2200)}
var LT;function led(){document.querySelectorAll('.led').forEach(function(l){l.classList.add('on')});clearTimeout(LT);LT=setTimeout(function(){document.querySelectorAll('.led').forEach(function(l){l.classList.remove('on')})},140)}
/* ---------- الطرق: مباشر على الشبكة، أو من بعيد عن طريق جهاز البيت ---------- */
var SAY={accept:'وافق على الاتصال من على الشاشة',press:'وجّه الريموت الأصلي على القطعة واضغط الزر'};
var ERR={timeout:'الجهاز ما جاوب. تأكد هو شغال ومربوط بالشبكة',refused:'الجهاز طافي أو مو على الشبكة',closed:'الاتصال انقطع، جرّب مرة ثانية',denied:'لازم توافق على الاتصال من على الشاشة',tls:'هالشاشة تحتاج نوع اتصال ثاني ما ندعمه هسه',nowifi:'الموبايل مو مربوط بشبكة. اربط الواي فاي أو شغّل نقطة البث',home:'جهاز البيت ما جاوب. تأكد هو شغال وبيه إنترنت',nonet:'ماكو إنترنت بالموبايل',nokey:'هذا الزر ما مدعوم بهذا الجهاز',needacc:'لازم تفعّل إذن التحكم على جهاز البيت',noir:'موبايلك ما بيه شعاع. لازم قطعة شعاع أو موبايل ثاني بيه شعاع',badcode:'الرمز مو صحيح',pair:'لازم تعيد ربط الشاشة برمز',full:'الستلايت مربوط بي أجهزة هواية. سد باقي التطبيقات',proto:'الجهاز ما فهم الاتصال',nolearn:'ما وصل شعاع من الريموت. قرّبه من القطعة وجرّب',auth:'الجهاز يطلب كلمة سر',notir:'هذا مو شعاع',keyno:'هذا الزر ما تسمح بيه البلازما',usemouse:'التطبيق المفتوح ما يقبل الأسهم. استعمل الماوس'};
function eMsg(d){return ERR[d]||(/^blk/.test(d)?'القطعة رفضت الأمر. تأكد إن القفل مطفي من تطبيقها':'ما كدرت أتصل بالجهاز')}
var NETE={timeout:1,refused:1,closed:1,home:1,nonet:1,nowifi:1,proto:1};
function raw(req,code,ms,cb,say){var i=++cid;cbs[i]=function(s,d){if(s==='wait'){if(say)say(d);else toast(SAY[d]||d,6000);return}cb(s==='ok',s==='ok'?JSON.parse(d):d)};N.run(i,JSON.stringify(req),code||'',ms||9000)}
function brs(first){var a=hubs.filter(function(h){return h.type==='br'});a.sort(function(x,y){return(y.id===first?1:0)-(x.id===first?1:0)});return a}
var good={},found={};
/* t: جهاز أو قطعة إلها عنوان */
var woke=0;
/* إذا تطبيق الشاشة نايم، نصحّيه من الشبكة أو عن طريق جهاز بيت ثاني */
function wakeUp(t,cb){var P=[];if(N.lan(''))P.push('');brs().forEach(function(b){if(b.id!==t.br)P.push(b.code)});if(!P.length||woke>Date.now()-60000){cb(false);return}woke=Date.now();toast('الشاشة ما جاوبت، جاي أصحّيها…',15000);
 (function nx(){if(!P.length){cb(false);return}raw({op:'wake',ip:(hubOf(t.br)||{}).ip||''},P.shift(),25000,function(ok,d){if(ok&&d.n)setTimeout(function(){cb(true)},2500);else nx()})})()}
/* التطبيق على البلازما واقف بعد الطفي: الأزرار تروح مباشر لبرنامج العرض اللي بالبلازما بنفس الواي فاي */
var DK={},dkAsk=0;
function direct(t,req,cb,no){var b=hubOf(t.br);if(t.drv!=='self'||req.op!=='key'||N.web||!b||!b.ip||!N.lan(b.ip)){no();return}raw({op:'key',drv:'es',ip:b.ip,k:req.k,tmo:1500},'',5000,function(ok,d){if(!ok){delete DK[b.id];no();return}DK[b.id]=Date.now();cb(true,d);if(Date.now()-dkAsk>600000){dkAsk=Date.now();DT=t;sheet('<h2>التطبيق على البلازما واقف</h2><p>جاي أتحكم بيها مباشر، بس الماوس والعرض وباقي الشغلات تحتاجه شغال. إذا شغّلته، ينفتح على البلازما كم ثانية ويرجع.</p><button class="big" data-a="dkgo">شغّله هسه</button><button class="big bad" style="color:var(--dim)" data-a="close">لا، خليه</button>')}})}
var DT=null;
function route(t,req,cb0,ms,say){var z=DK[t.br];if(z&&Date.now()-z<90000)direct(t,req,cb0,function(){route1(t,req,cb0,ms,say)});else route1(t,req,function(ok,d){if(!ok&&d==='home')direct(t,req,cb0,function(){wakeUp(t,function(w){if(w)route1(t,req,cb0,ms,say);else cb0(ok,d)})});else cb0(ok,d)},ms,say)}
/* أكثر من ستلايت: ما ندور ولا نجرب غير اللي اختاره الشخص */
function sats(){return devs.filter(function(d){return d.t==='sat'})}
function many(t){return t.t==='sat'&&t.drv!=='self'&&sats().length>1}
function satHub(t){return t.tv!=null?t.tv:t.br||null}
function route1(t,req,cb,ms,say){var key=t.id,P=[],one=many(t),hb=one?satHub(t):null;
 if(t.drv!=='self'&&N.lan(t.ip))P.push('');brs(t.br).forEach(function(b){if(hb!=null?b.id===hb:t.drv!=='self'||b.id===t.br)P.push(b.code)});
 var g=good[key];if(g!=null&&P.indexOf(g)>0){P.splice(P.indexOf(g),1);P.unshift(g)}
 var i=0,last='nowifi';
 (function nx(){if(i>=P.length){delete good[key];if(!one&&t.drv!=='self'&&N.lan('')&&NETE[last]&&!(found[key]>Date.now()-60000)){found[key]=Date.now();refind(t,function(ok){if(ok)go('');else cb(false,last)});return}cb(false,last);return}go(P[i++])})();
 function go(c){req.ip=t.ip;if(req.em)req.em.ip=t.ip;if(P.length>1&&c==='')req.tmo=1800;else delete req.tmo;raw(req,c,ms||9000,function(ok,d){if(ok){good[key]=c;cb(true,d);return}last=d;if(NETE[d])nx2();else cb(false,d)},say)}
 function nx2(){if(i<P.length)go(P[i++]);else{delete good[key];if(!one&&t.drv!=='self'&&N.lan('')&&!(found[key]>Date.now()-60000)){found[key]=Date.now();refind(t,function(ok){if(ok)go('');else cb(false,last)})}else cb(false,last)}}}
/* العنوان يتغير بين الراوتر ونقطة البث، فندور عليه من جديد */
function refind(t,cb){toast('جاي أدوّر على «'+t.name+'» بالشبكة…',9000);raw({op:'scan'},'',30000,function(ok,d){if(!ok){cb(false);return}var a=d.found.filter(function(x){return x.drv===t.drv}),m=a.filter(function(x){return t.ident&&x.ident===t.ident})[0];if(!m&&a.length===1&&(!t.ident||!a[0].ident))m=a[0];if(!m||m.ip===t.ip||devs.some(function(x){return x!==t&&x.drv===t.drv&&x.ip===m.ip})){cb(false);return}t.ip=m.ip;if(m.ctl)t.ctl=m.ctl;save();cb(true)})}
/* ---------- الشعاع ---------- */
var busy=0;
function emit(em,code,done){var e=IR.encode(code),req={op:'tx',f:e.f,p:e.p.join(',')},h=hubs.filter(function(x){return x.id===em})[0];if(!h&&!hasIr){var z=emits()[0];if(z)h=hubOf(z[0])}busy++;led();
 function fin(ok,d){busy=Math.max(0,busy-1);if(!ok)toast(eMsg(d));if(ok&&h&&d.bk&&d.bk!==h.bk){h.bk=d.bk;h.bi=d.bi;save()}done&&done(ok)}
 if(!h){if(!hasIr){fin(false,'noir');return}raw(req,'',9000,fin)}
 else if(h.type==='br')raw(req,h.code,9000,fin);
 else{req.em={ip:h.ip,mac:h.mac,dt:h.dt,bk:h.bk,bi:h.bi};route(h,req,fin)}}
function emits(){var a=[];if(hasIr)a.push(['phone','هذا الموبايل']);hubs.forEach(function(h){if(h.type==='blk')a.push([h.id,h.name]);else if(h.ir)a.push([h.id,h.name])});return a}
function hubOf(id){return hubs.filter(function(h){return h.id===id})[0]}
var FB={sat:{up:'cu',dn:'cd',lf:'vd',rt:'vu',cu:'up',cd:'dn',vd:'lf',vu:'rt',bk:'ex',ex:'bk',li:'ok'},tv:{bk:'ex',ex:'bk',pw:'poff'}};
function codeOf(d,k){if(d.mk&&d.mk[k])return{n:d.mk[k]};if(d.x&&d.x[k])return d.x[k];if(d.mode==='net'){var K=d.ks||[],f=FB[d.t][k];return K.indexOf(k)>=0?{n:k}:f&&K.indexOf(f)>=0&&d.drv!=='gm'?{n:f}:null}var g=FB[d.t][k];return d.k[k]||(g&&d.k[g])||null}
function has(d,k){return!!((d.m&&d.m[k])||codeOf(d,k))}
var EK='';
function sendKey(d,k,done){var c=codeOf(d,k);if(!c){done&&done(false);return}
 if(c.n){busy++;led();var r={op:'key',drv:d.drv,k:c.n};['cred','ctl','port','ident'].forEach(function(x){if(d[x])r[x]=d[x]});
  route(d,r,function(ok,m){busy=Math.max(0,busy-1);if(!ok){EK=k;toast(eMsg(m),3500);EK='';if(m==='usemouse'&&cur==='rem'&&D===d&&window.openMouse)openMouse()}else if(m.cred&&m.cred!==d.cred){d.cred=m.cred;save()}done&&done(ok)})}
 else emit(d.em,c,done)}
var macT=null;
function runMacro(d,m){if(macT)return;var q=['so'];for(var i=0;i<m.n;i++)q.push(m.d);if(m.ok)q.push('ok');var i=0;
 (function nx(){if(i>=q.length){macT=null;return}var k=q[i++];macT=1;sendKey(d,k,function(ok){if(!ok){macT=null;return}macT=setTimeout(nx,i===1?m.w*2:m.w)})})()}
function press(d,k){if(d.m&&d.m[k]&&!(d.x&&d.x[k]))runMacro(d,d.m[k]);else sendKey(d,k)}
/* ---------- التنقل ---------- */
var cur='home';
function show(s){stopAuto();document.querySelectorAll('.scr').forEach(function(x){x.classList.toggle('on',x.id==='s-'+s)});cur=s;if(isTv){var b=document.querySelector('#s-'+s+' .body button,#s-'+s+' .pad button');if(b)b.focus()}}
window.goBack=function(){if($('shade').classList.contains('on')){closeSheet();return true}
 if(cur==='rem'&&editing){editing=false;drawRem();return true}
 if(cur==='home')return false;
 if(cur==='ask'&&DT){ACT.detstop();return true}
 if(cur==='ask'){Q=null;if(D&&devs.indexOf(D)>=0&&!(T&&!T.learn))openRem(D);else show('test');return true}
 if(cur==='test'){if(T&&T.learn){openRem(T.dev);return true}show('add');return true}
 home();return true};
window.onHide=function(){if(stopAuto()&&T)drawTest();stopHold()};
window.onShow=function(){brs().forEach(function(b){N.warm(b.code)});if(cur==='far')drawFar()};
function sheet(h){$('sheet').innerHTML=h;$('shade').classList.add('on');$('sheet').scrollTop=0}
function closeSheet(){$('shade').classList.remove('on')}
$('shade').addEventListener('click',function(e){if(e.target===this)closeSheet()});
var TV='<svg viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="12.5" rx="2"/><path d="M8 20.5h8"/></svg>',SAT='<svg viewBox="0 0 24 24"><path d="M4 10a10 10 0 0 0 10 10zM9 15l5-5M14 4a6 6 0 0 1 6 6M14 8a2 2 0 0 1 2 2M8 20h5"/></svg>';
function drvName(d){return{gm:'ستلايت',mc:'ستلايت ميكاست (لايون)',e2:'ستلايت',at:'شاشة أندرويد',lg:'شاشة إل جي',ss:'شاشة سامسونج',es:'شاشة ذكية',br:'جهاز بيه تطبيقنا',adb:'أندرويد بخيارات المطور',dl:'الصوت بس',blk:'قطعة شعاع بالواي فاي',self:'شاشة جهاز البيت'}[d]||d}
function home(){var h='';
 if(!devs.length)h+='<div class="empty">'+TV+'<b>ضيف أول جهاز</b>بلازما أو ستلايت، وتتحكم بيه من موبايلك</div>';
 devs.forEach(function(d,i){h+='<button class="dev" data-a="open" data-i="'+i+'">'+(d.t==='tv'?TV:SAT)+'<div><b>'+esc(d.name)+'</b><span>'+(d.mode==='net'?'شبكة · '+drvName(d.drv):'شعاع')+'</span></div></button>'});
 h+='<button class="big" data-a="add">أضف جهاز</button><button class="big sec" data-a="far">التحكم من بعيد</button>';$('home').innerHTML=h;show('home')}
/* ---------- التحكم من بعيد ---------- */
function fmt(c){return String(c||'').replace(/(.{4})(?=.)/g,'$1-')}
/* ---------- الباركود ورقم الشعاع ---------- */
function qrSvg(t){var m=(N.qr?N.qr(t):'').split('|');if(m.length<10)return'';var n=m.length,p='';m.forEach(function(r,y){for(var x=0;x<n;x++)if(r.charAt(x)==='1')p+='M'+(x+3)+' '+(y+3)+'h1v1h-1z'});return'<svg class="qr" viewBox="0 0 '+(n+6)+' '+(n+6)+'" shape-rendering="crispEdges"><path d="M0 0h'+(n+6)+'v'+(n+6)+'H0z" fill="#fff" stroke="none"/><path d="'+p+'" fill="#000" stroke="none"/></svg>'}
/* كل ريموت بالمكتبة إله رقم ثابت، ينكتب بأي موبايل بيه شعاع ويشتغل بدون إنترنت */
var N0=1001;
function irNum(d){if(d.t==='ac')return 5001+d.ai;if(d.mode!=='ir'||!Object.keys(d.k).length)return 0;if(d.n)return d.n;var b=-1,bs=-1;DB.forEach(function(s,i){if(s.t!==d.t)return;var e=0,no=0;Object.keys(d.k).forEach(function(k){if(s.k[k]){if(same(s.k[k],d.k[k]))e++;else no++}});var v=e-no*2;if(v>bs&&e>3){bs=v;b=i}});return b<0?0:N0+b}
function addNum(num,name){if(num>=5001&&AC[num-5001]){acAdd(num-5001,name||'مكيف '+AC[num-5001].n,cur==='add'&&A.em?A.em:(emits()[0]||['phone'])[0]);return true}var i=num-N0,s=DB[i];if(!s||String(num).length!==4){toast('هذا الرقم مو موجود');return false}
 var e=emits(),em=cur==='add'&&A.em?A.em:e.length?e[0][0]:'phone',d={id:Date.now(),name:(name||(s.t==='tv'?'بلازما ':'ستلايت ')+num).slice(0,30),t:s.t,mode:'ir',em:em,v:[i],vi:0,n:num,k:whole(family([i]),0,0,i)};devs.push(d);save();openRem(d);toast(e.length?'انضاف الريموت، جرّبه مباشر':'انضاف، بس هذا الموبايل ما بيه شعاع',3500);return true}
function linkHome(c){if(c.length!==12){toast('الرمز 12 خانة');return}toast('جاي أدوّر على جهاز البيت…',12000);raw({op:'caps'},c,12000,function(ok,d){if(!ok){N.drop(c);toast(d==='home'?'ما لكيت جهاز البيت. تأكد من الرمز ومن إنترنته':eMsg(d),4500);return}
  var b=hubs.filter(function(x){return x.code===c})[0];if(!b){b={id:Date.now(),type:'br',code:c};hubs.push(b)}b.name=(d.name||'جهاز البيت').slice(0,24);b.ir=!!d.ir;save();ACT.selfdev({i:hubs.indexOf(b)});toast('انربط، وهذا ريموت شاشته')})}
function gotQr(t){var c=/^RP1:([A-Z0-9]{12})$/.exec(t),m=/^RP2:(\d{4});?(.*)$/.exec(t),b=/^RP3:([A-Z0-9]{12})$/.exec(t);if(b){bagGet(b[1]);return}if(c)linkHome(c[1]);else if(m)addNum(+m[1],m[2]);else toast('هذا الباركود مو من التطبيق')}
function scanQr(){var i=++cid;cbs[i]=function(st,d){if(st==='ok')gotQr(d)};N.scan(i)}
function drawFar(){var H={};try{H=JSON.parse(N.home())}catch(e){}var h='<div class="note">خلي جهاز أندرويد يبقى بالبيت: البلازما الذكية، ستك، أو موبايل قديم. ينصب عليه نفس هذا التطبيق، وبعدها تتحكم من أي مكان ببيانات موبايلك.</div>';
 var top=h;h='';
 h+='<div class="lab" style="margin-top:28px">إذا هذا الجهاز هو اللي يبقى بالبيت</div>';
 if(!H.on)h+='<button class="big sec" data-a="hon">خليه جهاز البيت</button>';
 else{h+='<div class="code"><small>رمز الربط</small><b dir="ltr">'+fmt(H.code)+'</b>'+qrSvg('RP1:'+H.code)+'<small>'+(H.net?'مربوط بالإنترنت وينتظر الأوامر':'يشتغل على الشبكة بس. جاي يحاول يتصل بالإنترنت')+'</small></div>';
  if(H.page)h+='<button class="big sec" data-a="hios">باركود الآيفون بدون إنترنت</button>';
  if(!H.bat)h+='<button class="big sec" data-a="bat">خليه ما يتوقف بالخلفية</button>';
  if(!H.acc)h+='<button class="big sec" data-a="acc">فعّل إذن الرجوع والأسهم</button>';
  h+='<button class="big sec" data-a="hnew">غيّر الرمز</button><button class="big bad" data-a="hoff">وقّف استلام الأوامر</button>'}
 var mine=h;h='';
 if(hubs.length)h+='<div class="lab">أجهزة البيت المربوطة بهذا الموبايل</div>';
 hubs.forEach(function(b,i){h+='<div class="row"><b>'+esc(b.name)+'</b><span class="stp">'+(b.type==='br'?'<button class="sm" data-a="selfdev" data-i="'+i+'">ضيف شاشته</button>':'<small>قطعة شعاع</small>')+'<button class="sm bad" data-a="hubdel" data-i="'+i+'">حذف</button></span></div>'});
 h+=(N.hasCam&&N.hasCam()?'<button class="big" style="margin-top:14px" data-a="scanqr">اقرا الباركود من الشاشة</button>':'')+'<div class="lab">أو اكتب الرمز اللي يطلع على جهاز البيت</div><input class="inp" id="hc" dir="ltr" maxlength="16" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX"><button class="big sec" style="margin-top:10px" data-a="hubgo">اربط</button>';
 $('far').innerHTML=top+(isTv?mine+h:h+mine)}
var AR={'Samsung':'سامسونج','LG':'إل جي','Sony':'سوني','TCL':'تي سي إل','Hisense':'هايسنس','Haier':'هاير','Panasonic':'باناسونيك','Philips':'فيليبس','Toshiba':'توشيبا','Sharp':'شارب','JVC':'جي في سي','Hitachi':'هيتاشي','Sanyo':'سانيو','Daewoo':'دايو','Xiaomi':'شاومي','Akai':'أكاي','Akira':'أكيرا','General Electric':'جنرال إلكتريك','Grundig':'كرونديك','Telefunken':'تليفونكن','Beko':'بيكو','Crown':'كراون','Thomson':'تومسون','Starsat':'ستارسات','Tiger':'تايكر','Geant':'جيانت','Strong':'سترونك','Humax':'هيومكس','Echostar':'ايكوستار','Dreambox':'دريم بوكس','Topfield':'توبفيلد','Technosat':'تكنوسات','Echolite':'ايكولايت','Gospell':'كوسبل','Samsat':'سامسات','Android':'أندرويد بوكس','NEC':'نك','Mitsubishi':'ميتسوبيشي','Pioneer':'بايونير','Sky':'سكاي'};
var GEN={tv:[['جنرال','General',['General Electric']],['توب كوسونيك','Top Gosonic',[]],['براون','BRAÖN',[]]],
 sat:[['لايون O1920','LION',['Starsat','Tiger','Geant','Freesky','Echolite','Gospell','Superbox','Duosat','Megasat','Globo','Starmax','Technosat','Strong']],['أجهزة ميني إتش دي مثل لايون','Mini HD',['Superbox','Duosat','Freesky','Geant','Tiger','Starsat','Echolite','Gospell']]]};
function brands(){var m={};DB.forEach(function(s,i){if(s.t!==A.t)return;s.b.forEach(function(b){(m[b]=m[b]||[]).push(i)})});return m}
var A={t:'tv',mode:'net',em:null,br:''},R=null;
function openAdd(){var e=emits();A={t:'tv',mode:e.length?'ir':'net',em:e.length?e[0][0]:null,br:''};if(!hasIr)A.mode='net';R=null;drawAdd();show('add')}
function seg(a,k,o){return'<div class="seg">'+o.map(function(x){return'<button data-a="'+a+'" data-v="'+x[0]+'" class="'+(k==x[0]?'on':'')+'">'+esc(x[1])+'</button>'}).join('')+'</div>'}
function drawAdd(){var h='<div class="lab">شلون تتحكم؟</div>'+seg('mo',A.mode,[['net','الشبكة'],['ir','الشعاع']]);
 if(A.mode==='net'){var b=brs();h+='<div class="note" style="margin-top:14px">اربط البلازما أو الستلايت بنفس الواي فاي، أو بنقطة البث من هذا الموبايل، واضغط «دوّر».</div>';
  if(N.web&&b.length&&!hubOf(+A.br))A.br=b[0].id;if(N.web)h=h.replace(/<div class="note"[^]*$/,'<div class="note" style="margin-top:14px">للستلايت: لازم يكون على نفس الواي فاي مال البلازما. البلازما تدوّر عليه، وهي توصّل أوامرك إله.</div>');
  if(b.length>(N.web?1:0))h+='<div class="lab">منين يدوّر؟</div>'+seg('sbr',A.br,(N.web?[]:[['','هذا الموبايل']]).concat(b.map(function(x){return[x.id,x.name]})));
  h+='<button class="big" style="margin-top:12px" data-a="scan">دوّر على الأجهزة</button><div id="found"></div><button class="big sec" style="margin-top:14px" data-a="mo" data-v="ir">اختار من أسماء الأجهزة</button>'}
 else{var e=emits();h+='<div class="lab">منو يرسل الشعاع؟</div>';
  if(!e.length){h+='<div class="note warn">هذا الموبايل ما بيه مرسل شعاع. يشتغل بوحدة من هاي:<br>• قطعة برودلنك بالواي فاي، ضيفها من «الشبكة»<br>• موبايل قديم بيه شعاع يبقى بالبيت، من «التحكم من بعيد»</div>'}
  else h+=seg('sem',A.em,e);
  h+='<div class="lab">شنو الجهاز؟</div>'+tyGrid();
   var hb=hubOf(A.em);if(hb&&hb.type==='blk')h+='<button class="big sec" style="margin-top:14px" data-a="blank">اقرا الأزرار من الريموت الأصلي</button>';
   h+='<div class="lab">عندك رقم الشعاع؟ اكتبه ويشتغل مباشر</div><div class="numrow"><input class="inp" id="irn" inputmode="numeric" maxlength="4" dir="ltr" placeholder="1001" autocomplete="off"><button class="big" data-a="irgo">ضيف</button></div>'+(N.hasCam&&N.hasCam()?'<button class="big sec" style="margin-top:10px" data-a="scanqr">اقرا باركود الريموت</button>':'');
   h+='<div class="lab">أو اختار النوع</div><input class="inp" id="q" placeholder="دوّر على النوع" autocomplete="off"><div id="bl"></div>'}
 $('add').innerHTML=h;if($('q')){$('q').addEventListener('input',drawBrands);drawBrands()}}
function drawFound(){var f=$('found');if(!f)return;if(!R){f.innerHTML='';return}var h='';
 if(R.found.length)h+='<div class="lab">اختار الجهاز</div>';
 R.found.forEach(function(x,i){h+='<button class="row" data-a="pick" data-i="'+i+'"><b>'+esc(x.name||drvName(x.drv))+'</b><small>'+drvName(x.drv)+' · <span dir="ltr">'+esc(x.ip)+'</span></small></button>'});
 if(!R.found.length)h+='<div class="note" style="margin-top:14px">ما لكيت جهاز أعرفه. تأكد هو شغال ومربوط بنفس الشبكة.</div>';
 if(R.other.length){h+='<div class="lab">أجهزة ثانية على الشبكة. إذا جهازك منها، افحصه ودزلي التقرير حتى أضيفه</div>';R.other.slice(0,30).forEach(function(ip){h+='<button class="row" data-a="probe" data-b="'+esc(ip)+'"><b dir="ltr">'+esc(ip)+'</b><small>افحص</small></button>'})}
 h+='<button class="big sec" style="margin-top:14px" data-a="mcip">ستلايتي لايون وما طلع</button>';f.innerHTML=h}
function brCode(){var b=hubOf(+A.br);return b?b.code:''}
function pick(x){if(x.drv==='br'){drawFar();show('far');$('hc').focus();toast('اكتب الرمز اللي طالع على شاشة الجهاز',4000);return}var c=brCode(),base={drv:x.drv,ip:x.ip};['port','ctl','ident'].forEach(function(k){if(x[k])base[k]=x[k]});
 if(x.drv==='blk'){toast('جاي أربط القطعة…',8000);raw(Object.assign({op:'blk'},x),c,9000,function(ok,d){if(!ok){toast(x.lock?'سد القفل من تطبيق برودلنك وجرّب':eMsg(d),4000);return}var h=hubs.filter(function(v){return v.mac===x.mac})[0]||{id:Date.now(),type:'blk',mac:x.mac,ident:x.mac,drv:'blk',name:'قطعة الشعاع'};Object.assign(h,{ip:x.ip,dt:x.dt,bk:d.bk,bi:d.bi,br:+A.br||0});if(hubs.indexOf(h)<0)hubs.push(h);save();A.mode='ir';A.em=h.id;drawAdd();toast('انربطت القطعة، هسه اختار جهازك')});return}
 function fin(cred){toast('جاي أتصل…',9000);if(cred)base.cred=cred;raw(Object.assign({op:'open'},base),c,75000,function(ok,d){if(!ok){toast(eMsg(d),4000);return}
  var v=devs.filter(function(y){return y.mode==='net'&&y.drv===x.drv&&(x.ident?y.ident===x.ident:y.ip===x.ip)})[0]||{id:Date.now(),mode:'net',drv:x.drv,k:{},t:x.drv==='gm'||x.drv==='e2'||x.drv==='mc'?'sat':'tv',name:(d.name||x.name||drvName(x.drv)).slice(0,30)};
  Object.assign(v,{ip:x.ip,ident:d.ident||x.ident||'',ks:d.keys,br:+A.br||0});if(d.port)v.port=d.port;if(x.ctl)v.ctl=x.ctl;if(d.cred||cred)v.cred=d.cred||cred;if(devs.indexOf(v)<0)devs.push(v);save();openRem(v);toast('انربط الجهاز')})}
 if(x.drv==='at'){toast('جاي أطلب رمز من الشاشة…',8000);raw({op:'at1',ip:x.ip},c,15000,function(ok,d){if(!ok){toast(eMsg(d),4000);return}PC={x:x,c:c,fin:fin};sheet('<h2>رمز الشاشة</h2><p>طلع على الشاشة رمز من 6 خانات. اكتبه هنا.</p><input class="inp" id="pc" dir="ltr" maxlength="6" autocapitalize="characters" autocomplete="off"><button class="big" style="margin-top:12px" data-a="pcgo">اربط</button><button class="big bad" data-a="close">إلغاء</button>')});return}
 fin()}
var PC=null;
function drawBrands(){var m=brands(),q=$('q').value.trim().toLowerCase(),h='';
 function hit(){for(var i=0;i<arguments.length;i++)if((arguments[i]||'').toLowerCase().indexOf(q)>=0)return true;return false}
 if(!q)h+='<button class="row top" data-a="all"><b>ما أعرف النوع، جرّب الكل</b></button>';
 GEN[A.t].forEach(function(g,i){if(!q||hit(g[0],g[1]))h+='<button class="row" data-a="gen" data-i="'+i+'"><b>'+g[0]+'</b><small dir="ltr">'+g[1]+'</small></button>'});
 var ks=Object.keys(m).filter(function(b){return!q||hit(b,AR[b])}).sort(function(a,b){return(AR[b]?1:0)-(AR[a]?1:0)||(AR[a]?m[b].length-m[a].length:a.localeCompare(b))});
 ks.forEach(function(b){h+='<button class="row" data-a="br" data-b="'+esc(b)+'"><b>'+(AR[b]||'<span dir="ltr">'+esc(b)+'</span>')+'</b><small dir="ltr">'+(AR[b]?esc(b):'')+'</small></button>'});
 if(!ks.length&&q)h+='<button class="row top" data-a="all"><b>النوع مو موجود، جرّب كل الرموز</b></button>';
 $('bl').innerHTML=h}
/* ---------- التجربة ---------- */
var T=null,autoT=null,pairT=null,STEP=4000;
function tk(s){if(s.t==='fan')return['pw'];if(s.t==='prj'&&!(s.k.vu&&s.k.vd))return[s.k.me?'me':'pw'];if(!s.k.me&&!s.k.cu&&!s.k.vu)return['pw'];return s.k.vu&&s.k.vd?['vu','vd']:s.k.vu?['vu']:s.k.me?['me']:['cu']}
function same(a,b){return JSON.stringify(a||null)===JSON.stringify(b||null)}
function startTest(name,idx){var seen={},L=[];idx.forEach(function(i){var s=DB[i],k=tk(s),c=k.map(function(x){return s.k[x]}),g=JSON.stringify(c);if(seen[g]!=null){L[seen[g]].v.push(i);return}seen[g]=L.length;L.push({c:c[0],c2:c[1],k:k[0],v:[i]})});
 T={name:name,L:L,i:0,em:A.em};drawTest();show('test')}
/* كل الريموتات اللي تشترك بنفس رموز الصوت */
function family(v){var a=DB[v[0]],k=tk(a),r=v.slice();DB.forEach(function(s,i){if(s.t===a.t&&r.indexOf(i)<0&&k.every(function(x){return same(s.k[x],a.k[x])}))r.push(i)});return r}
function allIdx(first){var a=[],b=[];DB.forEach(function(s,i){if(s.t!==A.t)return;var p=-1;(first||[]).forEach(function(f,j){if(s.b.indexOf(f)>=0&&p<0)p=j});p>=0?a.push([p,i]):b.push(i)});a.sort(function(x,y){return x[0]-y[0]||x[1]-y[1]});return a.map(function(x){return x[1]}).concat(b)}
function drawTest(){var L=T.L,c=L[T.i],h='';$('testT').textContent=T.learn?'تعليم زر '+T.kn:T.name;
 h+='<div class="note">'+(T.learn?'من تشوف الجهاز سوّى <b>'+T.kn+'</b> اضغط «وقّف». إذا طلعت قائمة غريبة اطلع منها ولا تغيّر بيها شي.':(T.ac?'خلي المكيف طافي. كل رقم يشغّله على 24 تبريد. من يشتغل أو يصفر اضغط «وقّف».':c.k==='pw'?'كل رقم يضغط زر التشغيل. من يشتغل الجهاز أو يطفي اضغط «وقّف».':c.k==='vu'?'خلي الجهاز شغال. كل رقم يعلّي الصوت وبعدها ينصّيه. من تشوف الصوت تحرك اضغط «وقّف».':'خلي الجهاز شغال. من تطلع القائمة أو تتغير القناة اضغط «وقّف».'))+'</div>';
 h+='<div class="count"><span>رقم</span><b>'+(T.i+1)+'</b><span>من '+L.length+''+'</span></div><div class="prog"><i id="pg" style="width:'+(autoT?0:100)+'%"></i></div>';
 if(autoT)h+='<button class="big good" data-a="stop" style="min-height:120px;font-size:28px">وقّف</button>';
 else{h+='<div class="nav"><button class="big sec" data-a="prev" aria-label="الرقم السابق">السابق</button><button class="big sec" data-a="try">جرّب '+(T.i+1)+'</button><button class="big sec" data-a="next" aria-label="الرقم التالي">التالي</button></div>';
  h+='<button class="big good" data-a="yes">هذا هو</button><button class="big'+(T.ran?' sec':'')+'" data-a="auto">'+(T.ran?'كمّل التجربة':'ابدا التجربة')+'</button>'}
 $('test').innerHTML=h;if(autoT){var p=$('pg');p.style.transition='width '+STEP+'ms linear';p.offsetWidth;p.style.width='100%'}}
function fire(){var c=T.L[T.i],em=T.learn?T.dev.em:T.em;clearTimeout(pairT);emit(em,c.c,function(ok){if(!ok){clearTimeout(pairT);if(stopAuto())drawTest()}});if(c.c2)pairT=setTimeout(function(){emit(em,c.c2)},1300)}
function stopAuto(){clearTimeout(pairT);if(autoT){clearTimeout(autoT);autoT=null;return true}return false}
function auto(){if(T.ran&&T.i<T.L.length-1)T.i++;T.ran=true;
 (function go(){autoT=setTimeout(function(){if(T.i>=T.L.length-1){stopAuto();drawTest();toast('خلصت كل الأرقام');return}T.i++;go()},STEP);T.at=Date.now();drawTest();fire()})()}
function hit(){if(Date.now()-T.at<600&&T.i>0)T.i--;stopAuto();drawTest()}
function count(i){return Object.keys(DB[i].k).length}
function best(v){return v.slice().sort(function(a,b){return count(b)-count(a)})[0]}
/* يبني الريموت من نسخة وحدة، ويكمل الناقص بس من نسخة ما تتعارض وياها أبد */
function whole(v,fix,bad,base){var b=base==null?best(v):base,k=Object.assign({},DB[b].k),u={};Object.keys(k).forEach(function(x){u[JSON.stringify(k[x])]=1});
 v.slice().sort(function(x,y){return count(y)-count(x)}).forEach(function(i){var o=DB[i].k,eq=0,no=0;Object.keys(o).forEach(function(x){if(k[x]){if(same(k[x],o[x]))eq++;else no++}});if(no===0&&eq>=8)Object.keys(o).forEach(function(x){var j=JSON.stringify(o[x]);if(!k[x]&&!u[j]){k[x]=o[x];u[j]=1}})});
 Object.keys(bad||{}).forEach(function(x){if(k[x]&&bad[x].indexOf(JSON.stringify(k[x]))>=0)delete k[x]});Object.assign(k,fix||{});return k}
function yes(){var c=T.L[T.i];stopAuto();if(T.learn){var d=T.dev;d.x=d.x||{};d.x[T.k]=c.c;save();openRem(d);toast('انحفظ الزر');return}
 if(T.ac){acAdd(c.v[0],T.name,T.em);return}
 if(DB[c.v[0]].t!=='tv'&&DB[c.v[0]].t!=='sat'){var z=family(c.v),y={id:Date.now(),name:T.name,t:DB[c.v[0]].t,mode:'ir',em:T.em,v:z,vi:0,k:whole(z)};devs.push(y);save();openRem(y);toast('انضاف الجهاز');return}
 arrange(family(c.v),T.em,DB[c.v[0]].t,function(k,v){var d={id:Date.now(),name:T.name,t:DB[c.v[0]].t,mode:'ir',em:T.em,v:v,vi:0,k:k};devs.push(d);save();openRem(d);toast('انضاف الجهاز')})}
/* ---------- ترتيب الأزرار: نسأل عن كم زر حتى نعرف النسخة الصحيحة ---------- */
var Q=null,ASK={me:'طلعت القائمة؟',dn:'تحرك الاختيار لتحت؟',ex:'طلعت القائمة من الشاشة؟',so:'طلعت المداخل (HD1 وHD2)؟',mu:'انكتم الصوت؟',cu:'تغيّرت القناة؟','in':'طلعت معلومات على الشاشة؟',n1:'انكتب رقم 1 على الشاشة؟',ho:'طلعت الصفحة الرئيسية؟'};
function arrange(v,em,t,done){Q={v:v,em:em,done:done,fix:{},bad:{},keys:t==='tv'?['me','dn','ex','so','mu','n1','ho']:['me','dn','ex','in','cu','n1'],i:-1,n:0};askNext()}
function askNext(){while(++Q.i<Q.keys.length){if(opt().length){askDraw();show('ask');return}}var q=Q;Q=null;q.done(whole(q.v,q.fix,q.bad),q.v)}
function opt(){var k=Q.keys[Q.i],m={},b=Q.bad[k]||[];Q.v.forEach(function(i){var c=DB[i].k[k];if(!c)return;var j=JSON.stringify(c);if(b.indexOf(j)<0)m[j]=(m[j]||0)+1});return Object.keys(m).sort(function(a,b){return m[b]-m[a]}).slice(0,6)}
function askDraw(){$('askT').textContent='ترتيب الأزرار';var k=Q.keys[Q.i],o=opt();Q.c=o[0];$('ask').innerHTML='<div class="note">حتى تطلع الأزرار مرتبة، نجرب كم زر. اضغط الزر وشوف الجهاز، وجاوب.</div><div class="count"><span>زر '+(Q.i+1)+' من '+Q.keys.length+'</span><b style="font-size:34px">'+NM[k]+'</b></div><button class="big" style="margin:14px 0 20px" data-a="askt">اضغط زر '+NM[k]+'</button><div class="lab" style="text-align:center;font-size:17px;color:var(--ink)">'+ASK[k]+'</div><div class="two"><button class="big good" data-a="asky">إي</button><button class="big sec" data-a="askn">لا</button></div><button class="big bad" style="color:var(--dim)" data-a="askx">كافي، طلّع الريموت</button>'}
function askFire(){if(!Q)return;emit(Q.em,JSON.parse(Q.c))}
function askYes(){var k=Q.keys[Q.i],c=Q.c,w=Q.v.filter(function(i){return JSON.stringify(DB[i].k[k]||null)===c});Q.fix[k]=JSON.parse(c);if(w.length)Q.v=w;askNext()}
function askNo(){var k=Q.keys[Q.i],c=Q.c;(Q.bad[k]=Q.bad[k]||[]).push(c);var w=Q.v.filter(function(i){return JSON.stringify(DB[i].k[k]||null)!==c});if(w.length)Q.v=w;if(opt().length){askDraw();toast('نجرب رمز ثاني لنفس الزر');askFire()}else askNext()}
/* ---------- الريموت ---------- */
var D=null,editing=false;
function I(p){return'<svg viewBox="0 0 24 24">'+p+'</svg>'}
var IC={pw:I('<path d="M12 3v8M6.5 6.8a8 8 0 1 0 11 0"/>'),mu:I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),so:I('<path d="M13 4h6v16h-6M4 12h10M10.5 8.5L14 12l-3.5 3.5"/>'),vu:I('<path d="M12 5v14M5 12h14"/>'),vd:I('<path d="M5 12h14"/>'),cu:I('<path d="M6 15l6-6 6 6"/>'),cd:I('<path d="M6 9l6 6 6-6"/>'),up:I('<path d="M6 15l6-6 6 6"/>'),dn:I('<path d="M6 9l6 6 6-6"/>'),lf:I('<path d="M15 6l-6 6 6 6"/>'),rt:I('<path d="M9 6l6 6-6 6"/>'),ho:I('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),pl:I('<path d="M8 5l11 7-11 7z"/>'),pa:I('<path d="M8 5v14M16 5v14"/>'),pp:I('<path d="M4 6l8 6-8 6zM16 6v12M20 6v12"/>'),st:I('<rect x="6" y="6" width="12" height="12" rx="1"/>'),ff:I('<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/>'),rw:I('<path d="M20 6l-8 6 8 6zM12 6l-8 6 8 6z"/>')};
var NM={pw:'التشغيل',mu:'كتم',so:'المصدر',vu:'رفع الصوت',vd:'خفض الصوت',cu:'القناة التالية',cd:'القناة السابقة',up:'فوق',dn:'تحت',lf:'يسار',rt:'يمين',ok:'موافق',me:'قائمة',ho:'الرئيسية',bk:'رجوع',ex:'خروج','in':'معلومات',h1:'HD1',h2:'HD2',h3:'HD3',av:'AV',tv:'قنوات',li:'القنوات',fa:'المفضلة',ep:'الدليل',au:'اللغة',tx:'نص',su:'ترجمة',rd:'أحمر',gr:'أخضر',yl:'أصفر',bl:'أزرق',pl:'تشغيل',pa:'توقف مؤقت',pp:'تشغيل / توقف',st:'إيقاف',ff:'تقديم',rw:'ترجيع',rc:'تسجيل',us:'USB',sl:'مؤقت النوم',az:'حجم الصورة'};
for(q=0;q<10;q++)NM['n'+q]=''+q;

function K(k,c){var ic=IC[k],sh=c&&c.indexOf('t')>=0;c=(c||'').replace(/\bt\b/,'');return'<button class="key '+c+(has(D,k)?'':' no')+'" data-k="'+k+'" aria-label="'+NM[k]+'">'+(ic||'')+(ic&&!sh?'':'<span>'+NM[k]+'</span>')+'</button>'}
function grid(n,a){return'<div class="g" style="grid-template-columns:repeat('+n+',1fr)">'+a.join('')+'</div>'}
function openRem(d){D=d;editing=false;closeSheet();show('rem');drawRem();$('pad').scrollTop=0}
function drawRem(){$('remT').textContent=D.name;$('pad').classList.toggle('edit',editing);
 $('chips').style.display=devs.length>1?'flex':'none';
 $('chips').innerHTML=devs.map(function(d,i){return'<button data-a="open" data-i="'+i+'" class="'+(d===D?'on':'')+'">'+esc(d.name)+'</button>'}).join('');var on=document.querySelector('#chips .on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});
 var h=editing?'<div class="hint">اضغط على الزر اللي تريد تعدله</div>':'',s=D.t==='sat',n=function(x){return K('n'+x,'num')};
 h+=grid(3,[K('mu','t'),K(s?'in':'so','t'),K('pw','pw t')]);
 h+=s?grid(4,[K('li'),K('fa'),K('ep'),K('tv')]):grid(5,[K('h1','hd'),K('h2','hd'),K('h3','hd'),K('av'),K('tv')]);
 h+='<div class="mid"><div class="rock">'+K('vu')+'<i>صوت</i>'+K('vd')+'</div><div class="dp">'+K('up','u')+K('lf','l')+K('ok','o')+K('rt','r')+K('dn','d')+'</div><div class="rock">'+K('cu')+'<i>قناة</i>'+K('cd')+'</div></div>';
 h+=grid(4,[K('bk'),K('me'),K('ho'),K('ex')]);
 h+=grid(4,[K('rd','c1'),K('gr','c2'),K('yl','c3'),K('bl','c4')]);
 h+=grid(3,[n(1),n(2),n(3),n(4),n(5),n(6),n(7),n(8),n(9),K(s?'au':'li'),n(0),K(s?'su':'in')]);
 h+=grid(5,[K('rw'),K('pl'),K('pa'),K('st'),K('ff')]);
 h+=s?grid(4,[K('tx'),K('us'),K('rc'),K('az')])+grid(3,[K('pp'),K('sl'),K('so')]):grid(4,[K('ep'),K('au'),K('su'),K('tx')])+grid(4,[K('us'),K('rc'),K('az'),K('sl')]);
 $('pad').innerHTML=h}
var hold=null,REP={vu:1,vd:1,cu:1,cd:1,up:1,dn:1,lf:1,rt:1};
function stopHold(){if(hold){clearTimeout(hold);clearInterval(hold);hold=null}document.querySelectorAll('.dn.key').forEach(function(x){x.classList.remove('dn')})}
/* الأزرار ما تمنع نزول الصفحة: إذا تحرك الإصبع نعتبرها سحب، وإذا ثبت أو ارتفع نعتبرها ضغطة */
var PT=null;
function fireKey(){var p=PT;if(!p)return;PT=null;clearTimeout(p.w);var k=p.k,b=p.b;b.classList.add('dn');N.vibrate();press(D,k);
 if(!p.up&&REP[k]&&!(D.m&&D.m[k]))hold=setTimeout(function(){hold=setInterval(function(){if(busy<1)press(D,k)},D.mode==='net'?150:230)},380);if(p.up)setTimeout(function(){b.classList.remove('dn')},90)}
function dropKey(){if(PT){clearTimeout(PT.w);PT=null}stopHold()}
$('pad').addEventListener('pointerdown',function(e){var b=e.target.closest('.key');if(!b||!b.dataset.k)return;var k=b.dataset.k;if(editing||!has(D,k))return;dropKey();PT={k:k,b:b,id:e.pointerId,x:e.clientX,y:e.clientY};if(e.pointerType==='mouse'){fireKey();return}PT.w=setTimeout(fireKey,120)});
$('pad').addEventListener('pointermove',function(e){if(PT&&e.pointerId===PT.id&&Math.hypot(e.clientX-PT.x,e.clientY-PT.y)>10)dropKey()});
$('pad').addEventListener('pointerup',function(){if(PT){PT.up=true;fireKey();return}stopHold()});
['pointercancel','pointerleave'].forEach(function(x){$('pad').addEventListener(x,dropKey)});
$('pad').addEventListener('click',function(e){var b=e.target.closest('.key');if(!b||!b.dataset.k)return;if(editing||!has(D,b.dataset.k))keySheet(b.dataset.k);else if(e.detail===0)press(D,b.dataset.k)});
document.addEventListener('contextmenu',function(e){e.preventDefault()});
/* ---------- تعديل زر ---------- */
var EK=null,M=null;
function emHub(){var h=D.mode==='ir'?hubOf(D.em):null;return h&&h.type==='blk'?h:null}
function keySheet(k){EK=k;var hs=has(D,k),h='<h2>زر '+NM[k]+'</h2><p>'+(hs?'تكدر تغيّر شغل هذا الزر.':'هذا الزر مو موجود برموز جهازك.')+'</p>';
 if(emHub())h+='<button class="big" data-a="read">اقراه من الريموت الأصلي</button>';
 if(/^(h1|h2|h3|av|tv|us)$/.test(k)&&has(D,'so'))h+='<button class="big'+(emHub()?' sec':'')+'" data-a="mac">خطوات: المصدر ثم الأسهم</button>';
 if(D.mode==='ir'&&Object.keys(D.k).length)h+='<button class="big sec" data-a="learn">تعليم بالتجربة</button>';
 if(D.drv==='mc')h+='<button class="big'+(hs?' sec':'')+'" data-a="mcl">علّم الزر بالتجربة</button>';
 if((D.x&&D.x[k])||(D.m&&D.m[k])||(D.mk&&D.mk[k]))h+='<button class="big bad" data-a="reset">رجّع الزر مثل أول</button>';
 h+='<button class="big bad" style="color:var(--dim)" data-a="close">إلغاء</button>';sheet(h)}
function readKey(){var hb=emHub(),k=EK,d=D;sheet('<h2>زر '+NM[k]+'</h2><p>وجّه الريموت الأصلي على القطعة واضغط زر '+NM[k]+' ضغطة وحدة قصيرة.</p><div class="note">جاي أنتظر الشعاع…</div><button class="big bad" data-a="close">إلغاء</button>');
 var req={op:'learn',em:{ip:hb.ip,mac:hb.mac,dt:hb.dt}};route(hb,req,function(ok,r){if(!ok){closeSheet();toast(eMsg(r),4000);return}d.x=d.x||{};d.x[k]=[99,38000,r.p.split(',').map(Number)];save();if(D===d){closeSheet();drawRem()}toast('انقرا زر '+NM[k])},34000,function(){})}
function macSheet(){var h='<h2>خطوات زر '+NM[EK]+'</h2><p>التطبيق يضغط «المصدر»، وبعدها ينزل بالأسهم لحد '+NM[EK]+'. جرّب وعدّل العدد لحد ما يوصل صح.</p>';
 h+='<div class="step"><span>الاتجاه</span><div class="seg" style="width:62%">'+[['dn','تحت'],['up','فوق'],['rt','يمين'],['lf','يسار'],['so','مصدر']].map(function(x){return'<button data-a="md" data-v="'+x[0]+'" class="'+(M.d===x[0]?'on':'')+'" style="font-size:14px;padding:0">'+x[1]+'</button>'}).join('')+'</div></div>';
 h+='<div class="step"><span>عدد المرات</span><div class="stp"><button data-a="mn" data-v="1">+</button><b>'+M.n+'</b><button data-a="mn" data-v="-1">−</button></div></div>';
 h+='<div class="step"><span>السرعة</span><div class="stp"><button data-a="mw" data-v="-100">+</button><b>'+(M.w/1000).toFixed(1)+' ثا</b><button data-a="mw" data-v="100">−</button></div></div>';
 h+='<div class="step"><span>يضغط «موافق» بالأخير</span><div class="seg" style="width:40%"><button data-a="mo2" data-v="1" class="'+(M.ok?'on':'')+'">إي</button><button data-a="mo2" data-v="0" class="'+(M.ok?'':'on')+'">لا</button></div></div>';
 h+='<div style="height:16px"></div><button class="big sec" data-a="mt">جرّب</button><button class="big" data-a="ms">احفظ</button>';sheet(h)}
function learn(){var base=null;['vu','ok','me','mu','cu','n1','pw'].forEach(function(k){var c=D.k[k];if(!base&&c&&c[0]!==99)base=c});
 closeSheet();if(!base){toast('رموز هذا الجهاز ما تقبل التعليم بالتجربة');return}
 var P=base[0],used={},L=[],n=(P>=7&&P<=9)||P===4||P===5?128:P===10?1024:256;
 Object.keys(D.k).forEach(function(k){used[JSON.stringify(D.k[k])]=1});if(D.x)Object.keys(D.x).forEach(function(k){used[JSON.stringify(D.x[k])]=1});
 for(var i=0;i<n;i++){var c=P===1?[1,base[1],i|((~i&255)<<8)]:P===4||P===5?[i>63?5:4,base[1],i]:[P,base[1],i];if(!used[JSON.stringify(c)])L.push({c:c})}
 T={learn:true,dev:D,k:EK,kn:NM[EK],L:L,i:0};drawTest();show('test')}
/* ---------- خيارات الجهاز ---------- */
function opts(){var h='<h2>'+esc(D.name)+'</h2><p>'+(D.mode==='net'?drvName(D.drv)+(D.ip?' · <span dir="ltr">'+esc(D.ip)+'</span>':''):'شعاع')+'</p><div class="lab">اسم الجهاز</div><input class="inp" id="nm" maxlength="30" value="'+esc(D.name)+'"><button class="big" style="margin-top:10px" data-a="ren">احفظ الاسم</button>'+roomBox();
 var e=emits();if(D.mode==='ir'&&e.length&&(e.length>1||D.em!==e[0][0]))h+='<div class="lab">منو يرسل الشعاع؟</div>'+seg('dem',D.em||'phone',e)+'<div style="height:12px"></div>';
 var num=irNum(D);if(window.ixOpt&&D.mode==='ir'&&(D.t==='tv'||D.t==='sat'))h+=ixOpt(num);else if(num)h+='<div class="code" style="background:var(--bg);margin-top:14px"><small>رقم الشعاع لهذا الجهاز</small><b dir="ltr">'+num+'</b>'+qrSvg('RP2:'+num+';')+'<small>اكتبه أو اقراه بأي موبايل بيه شعاع وبيه التطبيق</small></div>';
 if(D.mode==='ir'&&D.t!=='ac')h+='';if(D.mode==='ir'&&(D.t==='tv'||D.t==='sat')&&Object.keys(D.k).length)h+='<button class="big" data-a="arr">الأزرار ملخبطة؟ رتّبها</button>';
 if(D.mode==='ir'&&D.v&&D.v.length>1)h+='<button class="big sec" data-a="alt">بدّل النسخة ('+(D.vi+1)+' من '+D.v.length+')</button>';
 if(D.drv==='self')h+='<button class="big" style="margin-top:14px" data-a="detect">اعرف رقم الشعاع لهذه البلازما</button>';
 if(D.drv==='self')h+='<button class="big" data-a="strong">خليها تشتغل لحالها بعد الطفي</button><button class="big sec" data-a="tvme">افتح شاشة التطبيق على البلازما</button><button class="big sec" data-a="tvhm">وقّف التشغيل من الشاشة الرئيسية</button>';
 if(many(D)&&D.mode==='net'&&brs().length){var hb=hubOf(satHub(D));h+='<button class="big sec" style="margin-top:14px" data-a="sttvq">يم يا بلازما؟ · '+esc(hb?hb.name:satHub(D)===0?'ولا وحدة':'ما محددة')+'</button>'}
 h+='<button class="big bad" data-a="del">احذف الجهاز</button>';sheet(h)}
function help(){sheet('<h2>شلون يشتغل؟</h2><p style="color:var(--ink)"><b>الشبكة:</b> موبايلك والجهاز على نفس الواي فاي أو على نقطة البث مالتك.<br><b>من بعيد:</b> جهاز أندرويد يبقى بالبيت وبيه هذا التطبيق، وتتحكم ببيانات الموبايل.<br><b>الشعاع:</b> من موبايل بيه مرسل شعاع، أو من قطعة برودلنك.<br><b>زر باهت:</b> يعني ما إله رمز. اضغطه وعلّمه.</p><p>مرسل الشعاع بهذا الموبايل: <b style="color:'+(hasIr?'var(--ok)':'#ff8d8f')+'">'+(hasIr?'موجود':'مو موجود')+'</b></p><p>أوامر التحكم من بعيد تنتقل مشفرة عن طريق خدمات عامة مجانية، ورمز الربط هو المفتاح. لا تعطيه لأحد.</p><p>يستعمل مشاريع مفتوحة: <span dir="ltr">Flipper-IRDB, python-broadlink, androidtvremote2, aiowebostv, Harrix-STB-Mote, ha-viark</span></p><button class="big" data-a="close">تمام</button>')}
/* ---------- البلازما المربوطة تكول يا رمز وصلها، فينعرف رقمها بدون ما نراقبها ---------- */
var DT=null,RK={19:'up',20:'dn',21:'lf',22:'rt',23:'ok',66:'ok',160:'ok',82:'me',24:'vu',25:'vd',164:'mu',91:'mu',166:'cu',167:'cd',92:'cu',93:'cd',183:'rd',184:'gr',185:'yl',186:'bl',165:'in',3:'ho',178:'so',172:'ep'};
for(q=0;q<10;q++){RK[7+q]='n'+q;RK[144+q]='n'+q}
function wt(ms){return new Promise(function(r){setTimeout(r,ms)})}
function hear(open){var x=DT;return new Promise(function(ok,no){route(x.d,{op:'ev',n:x.n,open:!!open},function(y,r){if(!y){no(r);return}x.n=r.n;x.front=r.front;ok(r.e||[])},9000)})}
function beam(c){var x=DT;return new Promise(function(ok,no){if(x.stop){no('stop');return}emit(x.em,c,function(y){y?ok():no('ir')})})}
function drawDet(t,p){if(!DT)return;$('askT').textContent='البلازما تعرف رقمها';$('ask').innerHTML='<div class="note">خلي التطبيق مفتوح على البلازما، ووجّه مرسل الشعاع عليها. لا تضغط شي، هي تكول من يوصلها الرمز.</div><div class="count"><b style="font-size:26px">'+t+'</b></div><div class="prog"><i style="width:'+p+'%"></i></div><button class="big sec" data-a="detstop">وقّف</button>'}
function detect(d,em){DT={d:d,em:em,n:0,stop:false};var x=DT,G=[],seen={};A.t='tv';allIdx(['Hisense','Haier','TCL']).forEach(function(i){var k=DB[i].k,c=[k.vu,k.dn||k.ok||k.me].filter(Boolean),g=JSON.stringify(c);if(!seen[g]){seen[g]=1;G.push({c:c,i:i})}});
 T=null;show('ask');drawDet('جاي أتصل بالبلازما…',2);
 function send(g){return beam(g.c[0]).then(function(){return wt(200)}).then(function(){return g.c[1]?beam(g.c[1]).then(function(){return wt(200)}):0})}
 function batch(a){if(x.stop)throw'stop';if(a>=G.length)throw'none';var L=G.slice(a,a+4),p=Promise.resolve();drawDet('جاي أجرّب '+(a+1)+' من '+G.length,a/G.length*80);L.forEach(function(g){p=p.then(function(){return send(g)})});
  return p.then(function(){return wt(200)}).then(function(){return hear(!x.front)}).then(function(e){return e.length?single(L,0):null}).then(function(f){return f||batch(a+4)})}
 function single(L,i){if(i>=L.length)return null;return send(L[i]).then(function(){return wt(450)}).then(function(){return hear()}).then(function(e){return e.length?L[i]:single(L,i+1)})}
 function keys(f){var b=DB[f.i].k,V=[],K=['me','up','dn','lf','rt','ok','n1','n2','n3','n4','n5','n6','n7','n8','n9','n0','rd','gr','yl','bl','ex','bk','in','cu','cd','mu','vd'],fix={},bad={},n=0;DB.forEach(function(s,i){if(s.t==='tv'&&(same(s.k.vu,b.vu)||b.dn&&same(s.k.dn,b.dn)))V.push(i)});var Q2=[],u={};
  K.forEach(function(k){var m={};V.forEach(function(i){var c=DB[i].k[k];if(c){var j=JSON.stringify(c);m[j]=(m[j]||0)+1}});Object.keys(m).sort(function(a,c){return m[c]-m[a]}).slice(0,4).forEach(function(j){if(!u[j]){u[j]=1;Q2.push([k,j])}})});
  var p=Promise.resolve();Q2.forEach(function(z,ix){p=p.then(function(){if(x.stop)throw'stop';if(fix[z[0]])return;drawDet('لكيتها! جاي أرتب الأزرار',80+ix/Q2.length*20);return beam(JSON.parse(z[1])).then(function(){return wt(420)}).then(function(){return hear(!x.front)}).then(function(e){var c=e.filter(function(v){return v[0]===1})[0]||e[0];if(!c)return;var nm=c[1]===4||c[1]===111?(z[0]==='ex'||z[0]==='bk'?z[0]:'bk'):RK[c[1]];if(!nm)return;if(!fix[nm]){fix[nm]=JSON.parse(z[1]);n++}if(nm!==z[0])(bad[z[0]]=bad[z[0]]||[]).push(z[1])})})});
  return p.then(function(){var bs=-1e9,bi=f.i;V.forEach(function(i){var e=0;Object.keys(fix).forEach(function(k){var c=DB[i].k[k];if(c)e+=same(c,fix[k])?3:-6});e+=count(i)/100;if(e>bs){bs=e;bi=i}});return{k:whole([bi],fix,bad),i:bi,n:n}})}
 return hear(true).then(function(){if(!x.front)throw'front';return batch(0)}).then(keys).then(function(r){var num=N0+r.i,o={id:Date.now(),name:(d.name+' شعاع').slice(0,30),t:'tv',mode:'ir',em:em,v:[r.i],vi:0,n:num,k:r.k};DT=null;devs.push(o);save();route(d,{op:'irn',n:''+num},function(){});openRem(o);sheet('<h2>انعرف رقم الشعاع</h2><div class="code" style="background:var(--bg)"><b dir="ltr">'+num+'</b>'+qrSvg('RP2:'+num+';')+'</div><p>البلازما أكدت '+r.n+' زر. اكتب هذا الرقم بأي موبايل بيه شعاع ويشتغل بدون إنترنت.</p><button class="big" data-a="close">افتح الريموت</button>')})
 .catch(function(e){if(DT===x)DT=null;if(e==='stop')return;if(cur==='ask')openRem(d);toast(e==='none'?'البلازما ما استلمت ولا رمز. قرّب مرسل الشعاع ووجهه على عدستها':e==='front'?'افتح التطبيق على البلازما وخليه مفتوح، وجرّب':e==='ir'?'مرسل الشعاع ما اشتغل':eMsg(e),6000)})}
var ACT={detect:function(){var e=emits();if(!e.length){toast('لازم موبايل بيه شعاع. افتح التطبيق من الموبايل الثاني، أو اربطه كجهاز بيت',5500);return}closeSheet();detect(D,e[0][0])},detstop:function(){if(DT)DT.stop=true;DT=null;openRem(D)},
 irgo:function(){addNum(+$('irn').value.replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}))},
 dkgo:function(){closeSheet();woke=0;wakeUp(DT,function(w){if(w)delete DK[DT.br];toast(w?'اشتغل':'ما كدرت أشغله. افتحه من البلازما',4000)})},
 strong:function(){closeSheet();toast('جاي أفعّله. إذا طلعت رسالة على الشاشة وافق عليها',12000);route(D,{op:'strong'},function(ok,d){toast(!ok?eMsg(d):d.r==='ok'?'تمام، صارت تشتغل لحالها بعد الطفي':'هذه الشاشة ما تسمح من بعيد. افتح التطبيق عليها واضغط «خليه يشتغل لحاله»، واختار «عن طريق الشاشة الرئيسية»',8000)},75000)},
 back:function(){goBack()},add:openAdd,help:help,close:closeSheet,opts:opts,
 far:function(){drawFar();show('far')},
 hon:function(){N.setHome(true);setTimeout(drawFar,600);setTimeout(function(){if(cur==='far')drawFar()},5000)},hoff:function(){N.setHome(false);setTimeout(drawFar,400)},
 hios:function(){var u='';try{u=JSON.parse(N.home()).page}catch(e){}if(!u){toast('هذا الجهاز مو مربوط بشبكة');return}sheet('<h2>الآيفون بدون إنترنت</h2><p>خلي الآيفون على نفس الواي فاي، وافتح الكاميرا العادية ووجهها هنا. ينفتح الريموت.</p><div class="code">'+qrSvg(u)+'</div>')},
 hnew:function(){N.newCode();setTimeout(drawFar,400);toast('تغيّر الرمز. اربط موبايلك من جديد')},
 bat:function(){if(!N.openSet('bat'))toast('هذا الجهاز ما بيه هالخيار')},acc:function(){if(!N.openSet('acc'))toast('هذه الشاشة ما بيها إعدادات. باقي الأزرار تشتغل')},
 scanqr:scanQr,hubgo:function(){linkHome($('hc').value.toUpperCase().replace(/[^A-Z0-9]/g,''))},
 selfdev:function(e){var b=hubs[+e.i],d=devs.filter(function(x){return x.drv==='self'&&x.br===b.id})[0];if(!d){d={id:Date.now(),mode:'net',drv:'self',t:'tv',ip:'',name:b.name,br:b.id,k:{},ks:['pw','vu','vd','mu','cu','cd','up','dn','lf','rt','ok','me','ho','bk','ex','in','so','h1','h2','h3','av','tv','rd','gr','yl','bl','pl','pa','pp','st','ff','rw','ep','su','n0','n1','n2','n3','n4','n5','n6','n7','n8','n9']};devs.push(d);save()}openRem(d)},
 hubdel:function(e){var b=hubs[+e.i];sheet('<h2>تحذف «'+esc(b.name)+'»؟</h2><p>الأجهزة المربوطة عن طريقه ما تشتغل من بعيد.</p><button class="big" style="background:var(--red);color:#fff" data-a="hubdel2" data-i="'+e.i+'">احذف</button><button class="big sec" data-a="close">لا</button>')},
 hubdel2:function(e){var b=hubs.splice(+e.i,1)[0];if(b.code)N.drop(b.code);devs=devs.filter(function(d){return!(d.drv==='self'&&d.br===b.id)});save();closeSheet();drawFar()},
 open:function(e){openRem(devs[+e.i])},edit:function(){editing=!editing;drawRem()},
 ty:function(e){A.t=e.v;drawAdd()},mo:function(e){A.mode=e.v;drawAdd()},sbr:function(e){A.br=e.v;R=null;drawAdd()},sem:function(e){A.em=e.v==='phone'?'phone':+e.v;drawAdd()},
 blank:function(){var d={id:Date.now(),name:A.t==='tv'?'بلازما':'ستلايت',t:A.t,mode:'ir',em:A.em,k:{}};devs.push(d);save();openRem(d);toast('اضغط على أي زر واقراه من الريموت الأصلي',4500)},
 all:function(){startTest(TYN[A.t],allIdx())},gen:function(e){var g=GEN[A.t][+e.i];startTest(g[0],allIdx(g[2]))},br:function(e){startTest(AR[e.b]||e.b,brands()[e.b])},
 scan:function(){R=null;$('found').innerHTML='<div class="lab">جاي أدوّر، ياخذ حوالي ربع دقيقة…</div>';raw({op:'scan'},brCode(),45000,function(ok,d){if(cur!=='add'||!$('found'))return;if(!ok){$('found').innerHTML='';toast(eMsg(d),4000);return}R=d;drawFound()})},
 pick:function(e){pick(R.found[+e.i])},pcgo:function(){var c=$('pc').value.trim();raw({op:'at2',ip:PC.x.ip,code:c},PC.c,15000,function(ok,d){closeSheet();if(!ok){toast(eMsg(d)+'. اختار الشاشة من جديد',4000);return}PC.fin(d.cred)})},
 probe:function(e){sheet('<h2>فحص الجهاز</h2><p>ياخذ دقيقتين تقريبًا. خلي الجهاز شغال ولا تطلع من التطبيق.</p><div class="note" id="prw">جاي أدوّر على المنافذ…</div>');raw({op:'probe',ip:e.b},brCode(),280000,function(ok,d){if(!ok){closeSheet();toast(eMsg(d));return}PT=d.text;sheet('<h2>خلص الفحص</h2><p>التقرير بيه معلومات الجهاز بس. انسخه ودزه بالمحادثة.</p><button class="big" data-a="cp">انسخ التقرير</button><button class="big sec" data-a="sh">شاركه</button><button class="big bad" style="color:var(--dim)" data-a="close">سد</button>')},function(t){if($('prw'))$('prw').textContent='جاي أسأل المنفذ '+t})},
 cp:function(){N.copy(PT);toast('انتسخ')},sh:function(){N.share(PT)},
 askt:askFire,asky:askYes,askn:askNo,askx:function(){Q.i=99;askNext()},
 arr:function(){T=null;var d=D,k=d.k,v=[];closeSheet();DB.forEach(function(x,i){if(x.t===d.t&&k.vu&&same(x.k.vu,k.vu)&&(!x.k.vd||!k.vd||same(x.k.vd,k.vd)))v.push(i)});if(!v.length){toast('ما لكيت نسخ ثانية لهذا الريموت');return}arrange(v,d.em,d.t,function(nk,nv){d.k=nk;d.v=nv;d.vi=0;save();openRem(d);toast('ترتبت الأزرار')})},
 auto:auto,stop:hit,yes:yes,'try':fire,prev:function(){T.i=Math.max(0,T.i-1);drawTest();fire()},next:function(){T.i=Math.min(T.L.length-1,T.i+1);drawTest();fire()},
 learn:learn,read:readKey,reset:function(){if(D.x)delete D.x[EK];if(D.m)delete D.m[EK];save();closeSheet();drawRem()},
 mac:function(){M=Object.assign({d:'dn',n:EK==='h2'?2:EK==='h3'?3:1,ok:true,w:600},(D.m||{})[EK]);macSheet()},
 md:function(e){M.d=e.v;macSheet()},mn:function(e){M.n=Math.max(0,Math.min(15,M.n+ +e.v));macSheet()},mw:function(e){M.w=Math.max(200,Math.min(2000,M.w+ +e.v));macSheet()},mo2:function(e){M.ok=e.v==='1';macSheet()},
 mt:function(){runMacro(D,M)},ms:function(){D.m=D.m||{};D.m[EK]=M;if(D.x)delete D.x[EK];save();closeSheet();editing=false;drawRem();toast('انحفظ الزر')},
 ren:function(){var v=$('nm').value.trim();if(v){D.name=v;save();closeSheet();drawRem()}},dem:function(e){D.em=e.v==='phone'?'phone':+e.v;save();opts()},
 alt:function(){D.vi=(D.vi+1)%D.v.length;D.k=D.vi?Object.assign({},DB[D.v[D.vi]].k):whole(D.v);save();opts();drawRem()},
 del:function(){sheet('<h2>تحذف «'+esc(D.name)+'»؟</h2><p>تروح وياه الأزرار اللي علّمتها.</p><button class="big" style="background:var(--red);color:#fff" data-a="del2">احذف</button><button class="big sec" data-a="close">لا</button>')},
 del2:function(){devs.splice(devs.indexOf(D),1);save();closeSheet();home()}};
var PT='';
document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a])ACT[b.dataset.a](b.dataset)});
/* أجهزة النسخة الأولى */
devs.forEach(function(d){if(d.mode==='net'&&!d.drv){d.drv='adb';d.ident=''}if(d.mode==='net'&&d.drv==='adb'&&!d.ks)d.ks=['pw','vu','vd','mu','cu','cd','up','dn','lf','rt','ok','me','ho','bk','ex','in','so','h1','h2','h3','av','tv','rd','gr','yl','bl','pl','pa','pp','st','ff','rw','ep','su','n0','n1','n2','n3','n4','n5','n6','n7','n8','n9'];if(d.mode==='ir'&&!d.em)d.em='phone'});

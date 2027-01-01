'use strict';
/* ================= البلازما شغالة لو لا؟ نتأكد قبل ما نحچي ================= */
var HB={},CN={},CNT={2:'نايمة',3:'ما تجاوب: طافية أو ما بيها نت',4:'شغالة بس بطيئة هسه',5:'شغالة، والتطبيق واقف عليها',6:'ماكو نت بموبايلك',7:'جاي أتأكد…'};
var CNE={home:1,timeout:1,closed:1,lanoff:1,refused:1,nonet:1,nowifi:1,lankey:1,slow:1};
/* أي جواب من البلازما يعني هي شغالة، حتى لو كان خطأ */
var raw19=raw;raw=function(q,code,ms,cb,say){raw19(q,code,ms,function(ok,d){if(code&&(ok||!CNE[d]&&d!=='op')){HB[code]=Date.now();cnUp(code,ok&&q.op==='st'&&d.on===false)}cb(ok,d)},say)};
function cnUp(code,nap){devs.forEach(function(d){if(d.drv!=='self')return;var b=hubOf(d.br);if(b&&b.code===code&&alive[d.id]!==(nap?2:1)&&!(alive[d.id]===2&&!nap&&false))setAlive(d,nap?2:1)})}
function cnHeard(code){var a=HB[code]?Date.now()-HB[code]:1e9,n=N.heard?N.heard(code):-1;return n>=0?Math.min(a,n):a}
function cnNudge(code){if(N.nudge)N.nudge(code)}
/* ثلاث محاولات، وبعدها نشوف الجهاز نفسه بالشبكة قبل ما نكول طافي */
function cnAsk(d,n){var b=hubOf(d.br);if(!b||CN[d.id]>Date.now()-25000&&!n)return;if(!n)CN[d.id]=Date.now();raw({op:'st',now:Date.now()},b.code,n?6500:5000,function(ok,r){
 if(ok){CN[d.id]=0;if(r.ip&&b.ip!==r.ip){b.ip=r.ip;save()}delete DK[b.id];setAlive(d,r.on===false?2:1);return}
 if(r==='op'){CN[d.id]=0;setAlive(d,1);return}if(r==='slow'||n>1&&cnHeard(b.code)<12000){CN[d.id]=0;setAlive(d,4);return}
 if(n<2){if(!alive[d.id])setAlive(d,7);cnNudge(b.code);setTimeout(function(){cnAsk(d,n+1)},1200*(n+1));return}
 CN[d.id]=0;if(r==='nonet'||r==='nowifi'){setAlive(d,6);return}
 if(N.near&&b.ip&&N.lan(b.ip)){var i=++cid;cbs[i]=function(s,v){setAlive(d,v==='1'?5:v==='2'?4:3)};N.near(i,b.ip)}else setAlive(d,3)})}
/* تشغيل التطبيق على البلازما يطلع على شاشتها ويقطع المشاهدة، فما يصير أبد إلا إذا الشخص ضغط الزر بنفسه */
var CNK=false,wakeUp19=wakeUp;wakeUp=function(t,cb){if(CNK){CNK=false;wakeUp19(t,cb);return}cb(false);if(Date.now()-dkAsk<600000||!(hubOf(t.br)||{}).ip)return;dkAsk=Date.now();DT=t;sheet('<h2>البلازما ما جاوبت</h2><p>يمكن تطبيقنا واقف عليها. إذا شغّلته من هنا، ينفتح على شاشتها كم ثانية ويقطع اللي جاي ينشاف.</p><button class="big" data-a="dkgo">شغّله هسه</button><button class="big bad" style="color:var(--dim)" data-a="close">لا، خليه</button>')};
ACT.dkgo=function(){closeSheet();woke=0;CNK=true;wakeUp(DT,function(w){if(w)delete DK[DT.br];toast(w?'اشتغل':'ما كدرت أشغله. افتحه من البلازما',4000)})};
pulse=function(){devs.forEach(function(d){if(d.mode!=='net')return;if(d.drv==='self')cnAsk(d,0);else if(N.lan(d.ip))raw({op:'ping',ip:d.ip,drv:d.drv,port:d.port||0},'',4000,function(ok){if(ok){CN['p'+d.id]=0;setAlive(d,1);return}var k='p'+d.id;CN[k]=(CN[k]||0)+1;if(CN[k]>1)setAlive(d,3);else setTimeout(function(){if(CN[k]===1)raw({op:'ping',ip:d.ip,drv:d.drv,port:d.port||0},'',5000,function(y){if(y){CN[k]=0;setAlive(d,1)}else{CN[k]=2;setAlive(d,3)}})},1500)});
 else{var c=brs(d.br)[0];if(c)raw({op:'ping',ip:d.ip,drv:d.drv,port:d.port||0},c.code,7000,function(ok,r){setAlive(d,ok?1:CNE[r]&&r!=='timeout'&&r!=='refused'||r==='op'?0:3)})}})};
/* إذا وحدة ما تجاوب نرجع نسألها أسرع، بدل ما ننتظر */
setInterval(function(){if(document.hidden)return;devs.forEach(function(d){if(d.mode==='net'&&d.drv==='self'&&alive[d.id]>2)cnAsk(d,0)})},8000);
/* الأزرار: محاولة سريعة، وإذا ضاعت نعيدها بنفس الرقم حتى ما تنضغط مرتين */
var route19=route;route=function(t,req,cb,ms,say){var b=t.drv==='self'&&hubOf(t.br),z=DK[t.br];if(!b||req.op!=='key'||z&&Date.now()-z<90000){route19(t,req,cb,ms,say);return}req.u=uid().toString(36)+Math.random().toString(36).slice(2,9);raw(req,b.code,4000,function(ok,d){if(ok||!/^(home|timeout|closed|lanoff)$/.test(d)){cb(ok,d);return}cnNudge(b.code);route19(t,req,cb,ms,say)},say)};
Object.assign(ERR,{slow:'البلازما شغالة ووصلها الأمر، بس التطبيق المفتوح مثقلها. انتظر شوية',home:'جهاز البيت ما جاوب بعد كم محاولة. يمكن طافي أو انقطع عنه النت'});
FIX.slow=['انتظر شوية وجرّب مرة ثانية','سد التطبيقات الثقيلة على البلازما','من الإعدادات «إذن التحكم على البلازما»، حتى النظام ما يوكف تطبيقنا'];
/* ---------- إذا البلازما قافلة الصوت: زر الصوت بس يروح بالشعاع ---------- */
function volIrs(){var t=window.V&&V.d?V.d.id:0;return devs.filter(function(d){return d.mode==='ir'&&d.id!==t&&/^(tv|aud|sat)$/.test(d.t)&&codeOf(d,'vu')})}
function volIr(){var l=volIrs(),d=V.d;return'<div class="lab">أو خلي زر الصوت بالشعاع</div>'+(l.length?'<div class="chip wrap"><button data-a="vir" data-v="0" class="'+(d.vir?'':'on')+'">لا</button>'+l.map(function(x){return'<button data-a="vir" data-v="'+x.id+'" class="'+(d.vir===x.id?'on':'')+'">'+esc(x.name)+'</button>'}).join('')+'</div>':'<div class="note">ضيف ريموت شعاع للبلازما أول، من موبايل بالبيت بيه شعاع أو قطعة برودلنك، ويطلع هنا.</div>')}
var sendKey21=sendKey;sendKey=function(d,k,done){if(d.vir&&d.drv==='self'&&/^(vu|vd|mu)$/.test(k)){var r=dev(d.vir)||devs.filter(function(x){return x.id===d.vir})[0];if(r&&codeOf(r,k)){sendKey21(r,k,done);return}}sendKey21(d,k,done)};
ACT.vir=function(e){V.d.vir=+e.v||0;save();toast(V.d.vir?'زر الصوت صار يروح بالشعاع':'رجع زر الصوت مثل قبل',2500);volPage()};

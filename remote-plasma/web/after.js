'use strict';
/* فروقات نسخة المتصفح */
(function(){
var A=/Android/i.test(navigator.userAgent),I=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),SA=navigator.standalone||matchMedia('(display-mode: standalone)').matches,H0=location.hash;
var h9=home;home=function(){h9();var h='';
 if(A)h='<div class="note"><b>موبايلك أندرويد، التطبيق أحسن إلك.</b><br>بيه الشعاع والشبكة وكلشي.<button class="big" style="margin-top:10px" data-a="wapk">نزّل التطبيق</button></div>';
 else if(I&&!SA&&!cfg.noadd)h='<div class="note"><b>ضيفه لشاشة الآيفون:</b> اضغط زر المشاركة بالمتصفح، وبعدها «إضافة إلى الشاشة الرئيسية». '+(N.lanweb?'وبعدها يفتح لحاله.':'افتحه من هناك واربط البلازما.')+'</div>';
 if(h)$('home').insertAdjacentHTML('afterbegin',h);if(I&&!SA===false)return};
var f9=drawFar;drawFar=function(){f9();document.querySelectorAll('#far [data-a="hon"]').forEach(function(e){var l=e.previousElementSibling;if(l&&l.className==='lab')l.remove();e.remove()})};
var a9=drawAdd;drawAdd=function(){if(!brs().length){$('add').innerHTML='<div class="note"><b>اربط البلازما أول.</b><br>1. ثبّت التطبيق على البلازما وافتحه.<br>2. اقرا الباركود اللي يطلع عليها.<br>وإذا الربط على موبايل بيه شعاع يبقى بالبيت، تتحكم من هنا بالستلايت والمكيف هم.</div><button class="big" data-a="scanqr">اقرا الباركود</button><button class="big sec" data-a="far">اكتب الرمز</button><button class="big sec" data-a="plink">عندي رابط ريموت</button>';return}a9()};
ACT.wapk=function(){location.href=APK};
/* الرابط المفتوح من أندرويد: نعطي خيار التطبيق أول */
if(A&&/#r=/.test(H0)){N.start();sheet('<h2>ريموت وصلك</h2><p>افتحه بتطبيق «ريموت البلازما».</p><button class="big" data-a="wopen">افتحه بالتطبيق</button><button class="big sec" data-a="wapk">ما عندي التطبيق، نزّله</button><button class="big bad" style="color:var(--dim)" data-a="whash">ضيفه هنا بالمتصفح</button>');ACT.wopen=function(){location.href='intent://r?d='+H0.slice(3)+'#Intent;scheme=rplasma;package=com.alijassim.remote;end'};ACT.whash=function(){closeSheet();fromLink(H0)}}
/* ---- الصفحة المفتوحة من البلازما نفسها ---- */
if(N.lanweb){Object.assign(ERR,{lankey:'الباركود تغيّر. اقرا الجديد من شاشة البلازما',lanoff:'ما وصلت للبلازما. تأكد إنها شغالة والآيفون على نفس الواي فاي',closed:'انقطع الاتصال، جرّب مرة ثانية'});
 var k=(/#k=([A-Z0-9]{12})$/.exec(location.hash)||[])[1]||'';try{if(k)localStorage.setItem('rpk',k);else k=localStorage.getItem('rpk')||''}catch(e){}window.RP_KEY=k;
 /* بهاي الصفحة البلازما وحدة بس، فإذا تغيّر المفتاح نحدّثه بمكانه */
 if(k&&hubs.length){hubs=[hubs[0]];hubs[0].code=k;devs=devs.filter(function(d){return d.drv!=='self'||d.br===hubs[0].id});save()}
 var h8=home;home=function(){h8();$('home').insertAdjacentHTML('afterbegin',RP_KEY?'<div class="note">هاي الصفحة تتحكم بالبلازما مباشر، بدون إنترنت.</div>':'<div class="note warn">افتح الصفحة من الباركود اللي على شاشة البلازما.</div>')};
 drawFar=function(){$('far').innerHTML='<div class="note">هاي الصفحة تشتغل بنفس الواي فاي بس. حتى تتحكم من برة البيت افتح نسخة الآيفون العادية.</div><button class="big" data-a="wfar">افتحها</button>'};ACT.wfar=function(){location.href=WEBAPP};
 var pk9=pack;pack=function(d){return d.drv==='self'||d.mode==='net'?null:pk9(d)};
 setTimeout(function(){if(!k)return;var d=devs.filter(function(x){return x.drv==='self'})[0];if(d)openRem(d);else linkHome(k)},0)}
})();

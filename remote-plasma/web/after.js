'use strict';
/* فروقات نسخة المتصفح */
(function(){
var A=/Android/i.test(navigator.userAgent),I=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),SA=navigator.standalone||matchMedia('(display-mode: standalone)').matches,H0=location.hash;
var h9=home;home=function(){h9();var h='';
 if(A)h='<div class="note"><b>موبايلك أندرويد، التطبيق أحسن إلك.</b><br>بيه الشعاع والشبكة وكلشي.<button class="big" style="margin-top:10px" data-a="wapk">نزّل التطبيق</button></div>';
 else if(I&&!SA&&!cfg.noadd)h='<div class="note"><b>ضيفه لشاشة الآيفون:</b> اضغط زر المشاركة بالمتصفح، وبعدها «إضافة إلى الشاشة الرئيسية». افتحه من هناك واربط البلازما.</div>';
 if(h)$('home').insertAdjacentHTML('afterbegin',h);if(I&&!SA===false)return};
var f9=drawFar;drawFar=function(){f9();document.querySelectorAll('#far [data-a="hon"]').forEach(function(e){var l=e.previousElementSibling;if(l&&l.className==='lab')l.remove();e.remove()})};
var a9=drawAdd;drawAdd=function(){if(!brs().length){$('add').innerHTML='<div class="note"><b>اربط البلازما أول.</b><br>1. ثبّت التطبيق على البلازما وافتحه.<br>2. اقرا الباركود اللي يطلع عليها.<br>وإذا الربط على موبايل بيه شعاع يبقى بالبيت، تتحكم من هنا بالستلايت والمكيف هم.</div><button class="big" data-a="scanqr">اقرا الباركود</button><button class="big sec" data-a="far">اكتب الرمز</button><button class="big sec" data-a="plink">عندي رابط ريموت</button>';return}a9()};
ACT.wapk=function(){location.href=APK};
/* الرابط المفتوح من أندرويد: نعطي خيار التطبيق أول */
if(A&&/#r=/.test(H0)){N.start();sheet('<h2>ريموت وصلك</h2><p>افتحه بتطبيق «ريموت البلازما».</p><button class="big" data-a="wopen">افتحه بالتطبيق</button><button class="big sec" data-a="wapk">ما عندي التطبيق، نزّله</button><button class="big bad" style="color:var(--dim)" data-a="whash">ضيفه هنا بالمتصفح</button>');ACT.wopen=function(){location.href='intent://r?d='+H0.slice(3)+'#Intent;scheme=rplasma;package=com.alijassim.remote;end'};ACT.whash=function(){closeSheet();fromLink(H0)}}
})();

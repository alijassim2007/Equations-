'use strict';
/* باركودات الكاميرات لنسخة الآيفون. نفس قواعد CamQr.java، فإذا تغيّر واحد يتغيّر الثاني. بدون lookbehind لأن الآيفونات القديمة ما تفهمه */
(function(){
function g(t,re){var m=re.exec(t);return m?m[1].trim():''}
function raw(s){var b=atob(s.replace(/\s/g,'')),r=new Uint8Array(b.length);for(var i=0;i<r.length;i++)r[i]=b.charCodeAt(i);return r}
function txt(b){return new TextDecoder().decode(b)}
function unhex(s){if(!/^([0-9a-f]{2})+$/i.test(s))throw 0;return new Uint8Array(s.match(/../g).map(function(x){return parseInt(x,16)}))}
/* المتصفح ما بيه ECB، فنفك بالموجود ونرجع الفرق */
function ecb(key,d){if(!d.length||d.length%16)return Promise.reject();return crypto.subtle.importKey('raw',key,'AES-CBC',false,['encrypt','decrypt']).then(function(k){var last=d.slice(-16);return crypto.subtle.encrypt({name:'AES-CBC',iv:last},k,new Uint8Array(0)).then(function(p){var a=new Uint8Array(d.length+16);a.set(d);a.set(new Uint8Array(p).slice(0,16),d.length);return crypto.subtle.decrypt({name:'AES-CBC',iv:new Uint8Array(16)},k,a)})}).then(function(o){o=new Uint8Array(o);for(var i=16;i<o.length;i++)o[i]^=d[i-16];return o})}
function v380(t){
 if(t.indexOf('HSS^')===0){var j,id;try{j=JSON.parse(txt(raw(t.slice(4))));id=String(j.did==null?'':j.did)}catch(e){return null}if(!/^\d{5,10}$/.test(id))return null;var r={k:'v380',vid:id},x=+j.exp||0;if(x>0&&x<1e11)x*=1000;if(x>0&&x<Date.now()){r.old=true;return r}
  return Promise.resolve().then(function(){return ecb(raw(j.akey),unhex(j.msg))}).then(function(m){var p=m[m.length-1];if(p>0&&p<=16)m=m.slice(0,m.length-p);var f=txt(m).split('#');if(f[0])r.user=txt(raw(f[0]));if(f[1])r.pass=txt(raw(f[1]));return r}).catch(function(){return r})}
 var f=t.split('^');if(f.length>1&&/^\d{5,10}$/.test(f[1].trim()))return{k:'v380',vid:f[1].trim()};if(/^\d{7,10}$/.test(t))return{k:'v380',vid:t};var m=/MV(\d{6,10})/i.exec(t);return m?{k:'v380',vid:m[1]}:null}
var W=[['ezviz','EZVIZ'],['hik-connect|hikvision|hilook','Hikvision'],['imou|lechange|easy4ip','Imou'],['dahua','Dahua'],['tplink|tp-link|tapo','TP-Link Tapo'],['yoosee|gwell','Yoosee'],['tuya|smartlife|smart life','Tuya'],['eye4|vstarcam','VStarcam'],['camhi','CamHi'],['xmeye|icsee|jftech','iCSee'],['v380|macrovideo|av380','V380'],['uniview|unv|ezcloud','Uniview (UNV)'],['eufy','eufy'],['aqara','Aqara'],['mi\\.com|xiaomi|mijia','Xiaomi Mi Home'],['imilab','Imilab'],['wyze','Wyze'],['ewelink|sonoff','Sonoff'],['tenda','Tenda'],['foscam','Foscam'],['ycc365|cloudedge|ucloudlink','YCC365 Plus'],['mipc|vimtag','MIPC']];
function read(t){
 if(t==null)return null;t=String(t).replace(/\u0000/g,'').trim();if(!t)return null;var low=t.toLowerCase(),cut=t.slice(0,300),i;
 if(/^HC_[A-Z0-9_]*SHARE:/.test(t)||low.indexOf('"qrid"')>=0)return{k:'share',b:'Hikvision'};
 var sn=g(t,/[{,\s"]"?SN"?\s*[:=]\s*"?([A-Za-z0-9]{8,40})/i);
 if(sn&&t[0]==='{'){var dt=g(t,/[{,\s"]"?(?:DT|PID)"?\s*[:=]\s*"?([^,}"]*)/i),sc=g(t,/[{,\s"]"?SC"?\s*[:=]\s*"?([A-Za-z0-9]{4,32})/i);if(/^[0-9a-f]{16}$/i.test(sn))return{k:'xm',sn:sn.toLowerCase()};return{k:'sn',b:low.indexOf('imou')>=0||sc?'Imou':'Dahua',d:'dah',sn:sn.toUpperCase(),m:dt,pass:sc}}
 if(low.indexOf('rtsp://')===0)return{k:'url',url:t};
 var f=t.split(/[\r\n]+/);if(f.length>1)for(i=0;i<f.length;i++){var s=f[i].trim();if(!/^[A-Z]{0,2}\d{8,9}$/.test(s))continue;var c=i+1<f.length&&/^[A-Za-z0-9]{6,12}$/.test(f[i+1].trim())?f[i+1].trim():'',m='';for(var j=i+1;j<f.length;j++){var z=f[j].trim();if(/^(i?DS|CS|HWI|HWN|IPC|NVR|DVR|THC|AE|C\d)[-A-Za-z0-9\/()_.]*-?.*$/i.test(z)&&z!==c){m=z;break}}
  var ez=low.indexOf('ezviz')>=0||low.indexOf('ys7')>=0||m.toUpperCase().indexOf('CS-')===0;return{k:'sn',b:ez?'EZVIZ':'Hikvision',d:'hik',sn:s,pass:c,m:m.slice(0,60)}}
 var v=v380(t);if(v)return v;
 sn=g(t,/(?:^|[^0-9a-z])([0-9a-f]{16})(?![0-9a-z])/i);if(sn&&(t.length<24||/xmeye|icsee|jftech|xmsecu|secu100|bcloud/.test(low)||low.indexOf('"sn"')>=0))return{k:'xm',sn:sn.toLowerCase()};
 if(/^[0-9][A-Z0-9]{14}$/.test(t)&&/[A-Z].*[A-Z]/.test(t))return{k:'sn',b:'Dahua',d:'dah',sn:t,pass:''};
 var uid=g(t,/(?:^|[^0-9A-Z])(9527[0-9A-Z]{12})(?![0-9A-Z])/);if(uid||low.indexOf('reolink')>=0)return{k:'brand',b:'Reolink',sn:uid};
 if(/^(VST|VSC|VSTA|VSTB|VSTC|VSTD|VSTF|VSTG|VE)[A-Z]?-?\d{6}-?[A-Z]{5}$/i.test(t))return{k:'brand',b:'VStarcam',sn:t};
 if(/^[A-Z]{3,6}-\d{6}-[A-Z]{5}$/.test(t))return{k:'brand',b:'CamHi',sn:t};
 for(i=0;i<W.length;i++)if(new RegExp('(?:^|[^a-z])(?:'+W[i][0]+')').test(low))return{k:'brand',b:W[i][1],t:cut};
 if(/^https?:\/\/(\d{1,3}\.){3}\d{1,3}[:\/].*$/.test(low))return{k:'url',url:t};
 return{k:'raw',t:cut}}
window.camQrRead=function(t){return Promise.resolve(read(t)).then(function(j){if(!j)throw'noqr';return j})};
/* الصورة: كاملة بأكثر من حجم، وبعدها قطع مقربة إذا الباركود صغير بيها */
window.camQrFile=function(file){return new Promise(function(ok,no){var u=URL.createObjectURL(file),i=new Image();i.onload=function(){URL.revokeObjectURL(u);var W0=i.naturalWidth,H0=i.naturalHeight,L=[[0,0,1,1000],[0,0,1,1700],[0,0,1,600]],c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});[[.25,.25],[0,0],[.5,0],[0,.5],[.5,.5],[.25,0],[.25,.5],[0,.25],[.5,.25]].forEach(function(p){L.push([p[0],p[1],.5,1100])});for(var a=0;a<5;a++)for(var b=0;b<5;b++)L.push([b*.165,a*.165,.34,1000]);
 (function nx(n){if(n>=L.length){no('noqr');return}var p=L[n],sw=W0*p[2],sh=H0*p[2],k=Math.min(p[2]<1?2:1,p[3]/Math.max(sw,sh));c.width=Math.max(1,Math.round(sw*k));c.height=Math.max(1,Math.round(sh*k));x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,W0*p[0],H0*p[1],sw,sh,0,0,c.width,c.height);var r=null;try{r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height)}catch(e){}if(r&&r.data){ok(r.data);return}setTimeout(function(){nx(n+1)},0)})(0)};i.onerror=function(){URL.revokeObjectURL(u);no('badimg')};i.src=u})};
})();

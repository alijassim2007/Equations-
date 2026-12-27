'use strict';
/* نسخة المتصفح والآيفون: نفس الواجهة، والتحكم عن طريق جهاز البيت بالإنترنت */
(function(){
var HOSTS=window.RP_HOSTS||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'],TE=new TextEncoder(),TD=new TextDecoder();
function cat(){var n=0,i,a=arguments;for(i=0;i<a.length;i++)n+=a[i].length;var r=new Uint8Array(n);n=0;for(i=0;i<a.length;i++){r.set(a[i],n);n+=a[i].length}return r}
function hex(b){return Array.from(b).map(function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
function rnd(n){return crypto.getRandomValues(new Uint8Array(n))}
function str(s){var b=TE.encode(s);return cat([b.length>>8,b.length&255],b)}
function pkt(t,body){var l=[],n=body.length;do{var d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);return cat([t],l,body)}
function Mq(host,sub,pub,got,up){var w=null,buf=new Uint8Array(0),me={ok:false,stop:false},back=1500,ping=0,last=0,again=0;
 function open(){if(me.stop)return;try{w=new WebSocket(host,'mqtt')}catch(e){retry();return}var z=w;z.binaryType='arraybuffer';buf=new Uint8Array(0);last=Date.now();z.onopen=function(){z.send(pkt(0x10,cat(str('MQTT'),[4,2,0,50],str('rp'+hex(rnd(8))))))};
  z.onmessage=function(e){last=Date.now();buf=cat(buf,new Uint8Array(e.data));for(;;){if(buf.length<2)return;var n=0,m=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128);if(buf.length<i+n)return;var t=buf[0],p=buf.slice(i,i+n);buf=buf.slice(i+n);var k=t&0xf0;
   if(k===0x20){if(p[1]!==0){z.close();return}z.send(pkt(0x82,cat([0,1],str(sub),[0])))}else if(k===0x90){if(p[2]===0x80){z.close();return}me.ok=true;back=1500;up(me)}else if(k===0x30){var l=p[0]<<8|p[1];got(p.slice(2+l+((t&6)?2:0)))}}};
  z.onclose=z.onerror=function(){if(w!==z)return;w=null;me.ok=false;retry()}}
 function retry(){clearTimeout(again);if(me.stop)return;again=setTimeout(open,back);back=Math.min(back*2,30000)}
 ping=setInterval(function(){if(!w)return;if(Date.now()-last>45000){var z=w;w=null;me.ok=false;try{z.close()}catch(e){}back=1000;retry();return}if(me.ok)try{w.send(pkt(0xC0,new Uint8Array(0)))}catch(e){}},18000);
 me.send=function(d){if(!me.ok||!w||w.readyState!==1)return false;w.send(pkt(0x30,cat(str(pub),d)));return true};me.poke=function(){if(!w||w.readyState>1){back=1500;clearTimeout(again);open()}};me.close=function(){me.stop=true;clearInterval(ping);clearTimeout(again);if(w)w.close()};open();return me}
var cs={};
function Client(code){var c={mq:[],wait:{},s:null,cid:hex(rnd(8)),n:Date.now()*1000,q:0,key:null,hear:[]};
 c.init=crypto.subtle.importKey('raw',TE.encode(code),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-1',salt:TE.encode('remote-plasma-v1'),iterations:20000},k,384)}).then(function(b){b=new Uint8Array(b);var t='rp1/'+hex(b.slice(32,48));return crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']).then(function(k){c.key=k;if(c.dead)return;HOSTS.forEach(function(h){c.mq.push(Mq(h,t+'/s',t+'/c',c.got,c.hi))})})});
 c.seal=function(o){var iv=rnd(12);return crypto.subtle.encrypt({name:'AES-GCM',iv:iv,additionalData:TE.encode('c')},c.key,TE.encode(JSON.stringify(o))).then(function(d){return cat(iv,new Uint8Array(d))})};
 c.hi=function(){c.seal({op:'hi',c:c.cid,i:'hi'}).then(function(d){c.mq.forEach(function(m){m.send(d)})})};
 c.got=function(d){if(d.length<28)return;crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12),additionalData:TE.encode('s')},c.key,d.slice(12)).then(function(t){var m=JSON.parse(TD.decode(t));if(m.s){c.s=m.s;c.hear.splice(0).forEach(function(f){f()})}if(m.st==='hi')return;var f=c.wait[m.i];if(f)f(m.st,m.d)},function(){})};
 c.up=function(){return c.mq.some(function(m){return m.ok})};
 c.ask=function(q,ms,cb){c.init.then(function(){var t0=Date.now(),end=t0+Math.min(ms,12000),i=c.cid+'-'+(++c.q),tries=0,tm=0,fin=function(st,d){clearInterval(tm);delete c.wait[i];cb(st,d)};
   function ready(){if(c.s){go();return}if(Date.now()>end){fin('err',c.up()?'home':'nonet');return}c.hi();var f=0,g=function(){if(f)return;f=1;clearTimeout(z);ready()},z=setTimeout(g,1000);c.hear.push(g)}
   function go(){if(++tries>3){fin('err','home');return}var n=++c.n,till=Date.now()+ms,sent=false;c.wait[i]=function(st,d){if(st==='wait'){cb('wait',d);return}if(st==='stale'){clearInterval(tm);go();return}fin(st==='ok'?'ok':'err',d)};
    c.seal({c:c.cid,i:i,s:c.s,n:n,q:q}).then(function(d){var shoot=function(){c.mq.forEach(function(m){if(m.send(d))sent=true})};shoot();tm=setInterval(function(){if(Date.now()>till){c.s=null;fin('err',sent?'home':'nonet');return}shoot()},2500)})}
   ready()})};
 var ch=Promise.resolve();c.cast=function(q){if(!c.s||!c.key)return;var n=++c.n;ch=ch.then(function(){return c.seal({c:c.cid,i:'f',s:c.s,n:n,f:1,q:q})}).then(function(d){c.mq.forEach(function(m){m.send(d)})})};
 c.close=function(){c.dead=true;c.mq.forEach(function(m){m.close()})};return c}
function link(code){return cs[code]||(cs[code]=Client(code))}
document.addEventListener('visibilitychange',function(){if(!document.hidden)Object.keys(cs).forEach(function(k){cs[k].mq.forEach(function(m){m.poke()})})});
window.addEventListener('online',function(){Object.keys(cs).forEach(function(k){cs[k].mq.forEach(function(m){m.poke()})})});
/* ---- الملفات ---- */
var F=[];
function b64(u){var s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function img(f,max,rot,q){return new Promise(function(ok,no){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){URL.revokeObjectURL(u);var k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.round(i.naturalWidth*k),h=Math.round(i.naturalHeight*k),c=document.createElement('canvas'),s=rot%180;c.width=s?h:w;c.height=s?w:h;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(rot*Math.PI/180);g.drawImage(i,-w/2,-h/2,w,h);(function t(q){var d=c.toDataURL('image/jpeg',q),n=d.length*3/4;if(n>260000&&q>.45)t(q-.1);else ok(d.slice(d.indexOf(',')+1))})(q)};i.onerror=function(){URL.revokeObjectURL(u);no('badimg')};i.src=u})}
function unb(s){var b=atob(s),r=new Uint8Array(b.length);for(var i=0;i<r.length;i++)r[i]=b.charCodeAt(i);return r}
function send(d,code,say){var ab='ABCDEFGHJKMNPQRSTUVWXYZ23456789',k=Array.from(rnd(12)).map(function(x){return ab[x%ab.length]}).join(''),c=link(code),S=45000;return new Promise(function(ok,no){(function nx(o,t){if(o>=d.length){ok(k);return}c.ask({op:'put',k:k,o:o,t:d.length,d:b64(d.subarray(o,o+S))},12000,function(st,r){if(st==='wait')return;if(st!=='ok'){if(t<2)nx(o,t+1);else no(r);return}say(Math.min(100,Math.round((o+S)*100/d.length)));nx(o+S,0)})})(0,0)})}
/* ---- قراءة الباركود بالكاميرا ---- */
function scan(id){var v=document.createElement('video'),b=document.createElement('div'),x=document.createElement('button'),c=document.createElement('canvas'),st=null,end=false;b.style.cssText='position:fixed;inset:0;background:#000;z-index:50;display:grid;place-items:center';v.style.cssText='width:100%;height:100%;object-fit:cover';v.setAttribute('playsinline','');v.muted=true;x.textContent='إلغاء';x.className='big sec';x.style.cssText='position:absolute;bottom:30px;left:16px;right:16px;width:auto';b.appendChild(v);b.appendChild(x);
 function fin(ok,t){if(end)return;end=true;if(st)st.getTracks().forEach(function(s){s.stop()});b.remove();nativeCb(id,ok?'ok':'err',t||'')}x.onclick=function(){fin(false)};document.body.appendChild(b);
 if(!navigator.mediaDevices){fin(false);toast('الكاميرا ما متوفرة بهذا المتصفح');return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(function(s){st=s;v.srcObject=s;v.play();(function f(){if(end)return;if(v.videoWidth&&window.jsQR){var k=Math.min(1,640/v.videoWidth);c.width=v.videoWidth*k;c.height=v.videoHeight*k;var g=c.getContext('2d');g.drawImage(v,0,0,c.width,c.height);var r=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r&&r.data){fin(true,r.data);return}}setTimeout(f,140)})()},function(){fin(false);toast('اسمح للكاميرا من إعدادات المتصفح')})}
function get(f){return fetch('../'+f+'?t='+Math.floor(Date.now()/60000)).then(function(r){if(!r.ok)throw 0;return r.json()})}
var no=function(){};
window.Native={web:true,hasIr:function(){return false},isTv:function(){return false},lan:function(){return false},path:function(){return'net'},vibrate:function(){if(navigator.vibrate)navigator.vibrate(12)},
 cast:function(q,code){if(code)link(code).cast(JSON.parse(q))},warm:function(code){if(code)link(code)},drop:function(code){if(cs[code]){cs[code].close();delete cs[code]}},
 run:function(id,req,code,ms){var q=JSON.parse(req);if(code){link(code).ask(q,ms,function(st,d){nativeCb(id,st,st==='ok'?JSON.stringify(d||{}):String(d))});return}
  if(q.op==='upck'||q.op==='lib'){get(q.op==='lib'?'lib.json':'update.json').then(function(j){nativeCb(id,'ok',JSON.stringify(q.op==='lib'?{l:j}:Object.assign(j,{has:false})))},function(){nativeCb(id,'err','noupd')});return}setTimeout(function(){nativeCb(id,'err',q.op==='tx'?'noir':'nowifi')},10)},
 info:function(){return JSON.stringify({ver:'ويب',os:navigator.userAgent.slice(0,60),model:'متصفح',ir:false,lan:0,home:false})},home:function(){return'{"on":false,"code":"","web":true}'},
 bag:function(){return''},unbag:no,remind:no,setHome:no,newCode:no,openSet:function(){return false},ready:no,qr:function(){return''},hasCam:function(){return!!(navigator.mediaDevices&&window.isSecureContext)},scan:scan,
 share:function(t){if(navigator.share)navigator.share({text:t}).catch(no);else{Native.copy(t);toast('انتسخ')}},copy:function(t){if(navigator.clipboard)navigator.clipboard.writeText(t).catch(no)},openUrl:function(u){return!!window.open(u,'_blank')},
 start:function(){var h=location.hash;if(!/#r=/.test(h))return'';history.replaceState(null,'',location.pathname);return JSON.stringify({url:h})},
 pick:function(id,kind){var i=document.createElement('input');i.type='file';i.accept=kind+'/*';i.multiple=true;i.style.display='none';document.body.appendChild(i);i.onchange=function(){var a=Array.from(i.files).slice(0,60).map(function(f){F.push(f);return{n:F.length-1,name:f.name,size:f.size,mime:f.type}});i.remove();nativeCb(id,'ok',JSON.stringify(a))};i.click()},
 thumb:function(id,n){img(F[n],220,0,.7).then(function(d){nativeCb(id,'ok',d)},function(e){nativeCb(id,'err',e)})},pages:no,
 put:function(id,n,kind,pg,rot,code){var p=kind==='raw'?F[n].arrayBuffer().then(function(b){return new Uint8Array(b)}):img(F[n],1400,rot,.8).then(unb);p.then(function(d){return send(d,code,function(x){nativeCb(id,'wait',''+x)})}).then(function(k){nativeCb(id,'ok',k)},function(e){nativeCb(id,'err',String(e))})},
 url:function(){return''},stopFiles:no,canSay:function(){return false},say:no,wide:no,nfc:function(){return'no'},nfcOpen:no,nfcWrite:no,nfcEnd:no};
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
})();

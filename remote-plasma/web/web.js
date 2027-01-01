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
 c.got=function(d){if(d.length<28)return;crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12),additionalData:TE.encode('s')},c.key,d.slice(12)).then(function(t){var m=JSON.parse(TD.decode(t));c.heard=Date.now();if(m.s){c.s=m.s;c.hear.splice(0).forEach(function(f){f()})}if(m.st==='hi')return;var f=c.wait[m.i];if(f)f(m.st,m.d)},function(){})};
 c.up=function(){return c.mq.some(function(m){return m.ok})};
 c.ask=function(q,ms,cb){c.init.then(function(){var t0=Date.now(),end=t0+Math.min(ms,12000),i=c.cid+'-'+(++c.q),tries=0,tm=0,fin=function(st,d){clearInterval(tm);delete c.wait[i];cb(st,d)};
   function ready(){if(c.s){go();return}if(Date.now()>end){fin('err',c.up()?'home':'nonet');return}c.hi();var f=0,g=function(){if(f)return;f=1;clearTimeout(z);ready()},z=setTimeout(g,1000);c.hear.push(g)}
   function go(){if(++tries>3){fin('err','home');return}var n=++c.n,till=Date.now()+ms,sent=false;var ack=false;c.wait[i]=function(st,d){if(st==='ack'){ack=true;return}if(st==='wait'){ack=true;cb('wait',d);return}if(st==='stale'){clearInterval(tm);go();return}fin(st==='ok'?'ok':'err',d)};
    c.seal({c:c.cid,i:i,s:c.s,n:n,k:1,q:q}).then(function(d){var shoot=function(){c.mq.forEach(function(m){if(m.send(d))sent=true})};shoot();var z=0;tm=setInterval(function(){z++;if(Date.now()>till){if(ack||Date.now()-c.heard<8000){fin('err','slow');return}c.s=null;c.nudge();fin('err',sent||c.up()?'home':'nonet');return}if(!ack&&(z===1||z===3||z%3===0)||ack&&z%6===0)shoot()},900)})}
   ready()})};
 var ch=Promise.resolve();c.cast=function(q){if(!c.s||!c.key)return;var n=++c.n;ch=ch.then(function(){return c.seal({c:c.cid,i:'f',s:c.s,n:n,f:1,q:q})}).then(function(d){c.mq.forEach(function(m){m.send(d)})})};
 c.heard=0;c.nudge=function(){c.mq.forEach(function(m){if(!m.ok)m.poke()});if(c.key)c.hi()};
 c.close=function(){c.dead=true;c.mq.forEach(function(m){m.close()})};return c}
/* ---- داخل البيت: اتصال مباشر بالبلازما بنفس الواي فاي ---- */
var LAN=!!window.RP_LAN;
function sha(m){var K=sha.K,i,j;if(!K){K=sha.K=[];sha.H=[];var P=[],n=2,f=function(x){return(x-Math.floor(x))*4294967296|0};while(P.length<64){if(P.every(function(p){return n%p})){if(P.length<8)sha.H.push(f(Math.sqrt(n)));K.push(f(Math.cbrt(n)));P.push(n)}n++}}
 var l=m.length,b=new Uint8Array(((l+8>>6)+1)*64),v=new DataView(b.buffer),h=sha.H.slice(),w=new Int32Array(64);b.set(m);b[l]=128;v.setUint32(b.length-4,l*8);
 for(i=0;i<b.length;i+=64){var a=h.slice();for(j=0;j<64;j++){if(j<16)w[j]=v.getInt32(i+j*4);else{var x=w[j-15],y=w[j-2];w[j]=w[j-16]+w[j-7]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)|0}var e=a[4],t=a[7]+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&a[5]^~e&a[6])+K[j]+w[j]|0,c=a[0],u=((c>>>2|c<<30)^(c>>>13|c<<19)^(c>>>22|c<<10))+(c&a[1]^c&a[2]^a[1]&a[2])|0;a=[t+u|0,c,a[1],a[2],a[3]+t|0,e,a[5],a[6]]}for(j=0;j<8;j++)h[j]=h[j]+a[j]|0}
 var r=new Uint8Array(32),d=new DataView(r.buffer);h.forEach(function(x,i){d.setInt32(i*4,x)});return r}
function hmac(k,t){var a=new Uint8Array(64),b=new Uint8Array(64);k=TE.encode(k);for(var i=0;i<64;i++){a[i]=(k[i]||0)^54;b[i]=(k[i]||0)^92}return hex(sha(cat(b,sha(cat(a,TE.encode(t))))))}
window.rpHmac=hmac;
function LanClient(code){var c={wait:{},q:0,ok:false,bad:false},w=null,back=400,tm=0,last=0,hear=[];
 function wake(){hear.splice(0).forEach(function(f){f()})}
 function lost(){w=null;c.ok=false;Object.keys(c.wait).forEach(function(i){var f=c.wait[i];delete c.wait[i];f('err','closed')})}
 function open(){clearTimeout(tm);if(c.dead||w)return;var z;try{z=w=new WebSocket('ws://'+location.host+'/ws')}catch(e){w=null;retry();return}last=Date.now();
  z.onmessage=function(e){if(w!==z)return;last=Date.now();var m=JSON.parse(e.data);if(m.nonce){z.send(JSON.stringify({a:hmac(code,m.nonce)}));return}if(m.bad){c.bad=true;wake();return}if(m.ok){c.ok=true;c.bad=false;c.heard=last;back=400;wake();return}c.heard=last;var f=c.wait[m.i];if(f)f(m.st,m.d)};
  z.onclose=z.onerror=function(){if(w!==z)return;lost();retry()}}
 function retry(){clearTimeout(tm);if(c.dead||c.bad)return;tm=setTimeout(open,back);back=Math.min(back*1.7,6000)}
 function kill(){var z=w;lost();if(z)try{z.close()}catch(e){}open()}
 var pg=setInterval(function(){if(!w)return;if(Date.now()-last>40000){kill();return}if(c.ok)try{w.send('{"p":1}')}catch(e){}},15000);
 c.heard=0;c.nudge=function(){c.poke()};c.poke=function(){back=400;if(!w||w.readyState>1){if(w)lost();open()}else if(c.ok){var t=last,z=w;try{z.send('{"p":1}')}catch(e){}setTimeout(function(){if(w===z&&last===t)kill()},1500)}};c.mq=[c];
 c.ask=function(q,ms,cb){var end=Date.now()+Math.min(ms,8000);(function r(){if(c.bad){cb('err','lankey');return}if(c.ok&&w&&w.readyState===1){var i=''+(++c.q),t=setTimeout(function(){delete c.wait[i];cb('err','timeout')},ms);c.wait[i]=function(st,d){if(st==='wait'){cb(st,d);return}clearTimeout(t);delete c.wait[i];cb(st,d)};w.send(JSON.stringify({i:i,q:q}));return}if(Date.now()>end){cb('err','lanoff');return}var f=0,z=0,g=function(){if(f)return;f=1;clearTimeout(z);r()};z=setTimeout(g,700);hear.push(g)})()};
 c.cast=function(q){if(c.ok&&w&&w.readyState===1&&w.bufferedAmount<20000)w.send(JSON.stringify({f:1,q:q}))};c.close=function(){c.dead=true;clearInterval(pg);clearTimeout(tm);if(w)w.close()};open();return c}
function link(code){return cs[code]||(cs[code]=LAN?LanClient(code):Client(code))}
document.addEventListener('visibilitychange',function(){if(!document.hidden)Object.keys(cs).forEach(function(k){cs[k].mq.forEach(function(m){m.poke()})})});
window.addEventListener('online',function(){Object.keys(cs).forEach(function(k){cs[k].mq.forEach(function(m){m.poke()})})});
/* ---- الملفات ---- */
var F=[];
function b64(u){var s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function img(f,max,rot,q){return new Promise(function(ok,no){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){URL.revokeObjectURL(u);var k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.round(i.naturalWidth*k),h=Math.round(i.naturalHeight*k),c=document.createElement('canvas'),s=rot%180;c.width=s?h:w;c.height=s?w:h;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(rot*Math.PI/180);g.drawImage(i,-w/2,-h/2,w,h);(function t(q){var d=c.toDataURL('image/jpeg',q),n=d.length*3/4;if(n>(LAN?900000:260000)&&q>.45)t(q-.1);else ok(d.slice(d.indexOf(',')+1))})(q)};i.onerror=function(){URL.revokeObjectURL(u);no('badimg')};i.src=u})}
function unb(s){var b=atob(s),r=new Uint8Array(b.length);for(var i=0;i<r.length;i++)r[i]=b.charCodeAt(i);return r}
function send(d,code,say){var ab='ABCDEFGHJKMNPQRSTUVWXYZ23456789',k=Array.from(rnd(12)).map(function(x){return ab[x%ab.length]}).join(''),c=link(code),S=LAN?150000:45000;return new Promise(function(ok,no){(function nx(o,t){if(o>=d.length){ok(k);return}c.ask({op:'put',k:k,o:o,t:d.length,d:b64(d.subarray(o,o+S))},12000,function(st,r){if(st==='wait')return;if(st!=='ok'){if(t<2)nx(o,t+1);else no(r);return}say(Math.min(100,Math.round((o+S)*100/d.length)));nx(o+S,0)})})(0,0)})}
/* ---- قراءة الباركود بالكاميرا ---- */
/* conv: يفهم المكتوب ويرجع وعد. الكاميرات باركودها مزحوم، فنقرا نص الصورة مقرب هم */
function scan(id,conv){var turn=0;var v=document.createElement('video'),b=document.createElement('div'),x=document.createElement('button'),c=document.createElement('canvas'),st=null,end=false;b.style.cssText='position:fixed;inset:0;background:#000;z-index:50;display:grid;place-items:center';v.style.cssText='width:100%;height:100%;object-fit:cover';v.setAttribute('playsinline','');v.muted=true;x.textContent='إلغاء';x.className='big sec';x.style.cssText='position:absolute;bottom:30px;left:16px;right:16px;width:auto';b.appendChild(v);b.appendChild(x);
 function fin(ok,t){if(end)return;end=true;if(st)st.getTracks().forEach(function(s){s.stop()});b.remove();if(ok&&conv)conv(t).then(function(j){nativeCb(id,'ok',JSON.stringify(j))},function(){nativeCb(id,'err','noqr')});else nativeCb(id,ok?'ok':'err',t||'')}x.onclick=function(){fin(false)};document.body.appendChild(b);
 if(!navigator.mediaDevices){fin(false);toast('الكاميرا ما متوفرة بهذا المتصفح');return}
 navigator.mediaDevices.getUserMedia({video:conv?{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}:{facingMode:'environment'}}).then(function(s){st=s;v.srcObject=s;v.play();(function f(){if(end)return;if(v.videoWidth&&window.jsQR){var w=v.videoWidth,q=v.videoHeight,z=conv&&turn++%2?Math.min(w,q)*.7:0,k=z?Math.min(1,760/z):Math.min(1,(conv?800:640)/w);c.width=(z||w)*k;c.height=(z||q)*k;var g=c.getContext('2d',{willReadFrequently:true});if(z)g.drawImage(v,(w-z)/2,(q-z)/2,z,z,0,0,c.width,c.height);else g.drawImage(v,0,0,c.width,c.height);var r=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r&&r.data){fin(true,r.data);return}}setTimeout(f,140)})()},function(){fin(false);toast('اسمح للكاميرا من إعدادات المتصفح')})}
function get(f){return fetch('../'+f+'?t='+Math.floor(Date.now()/60000)).then(function(r){if(!r.ok)throw 0;return r.json()})}
var no=function(){};
/* ---- المايكروفون ---- */
var MI={s:null,c:null,p:null,t:0,n:0};
function micEnd(){if(MI.p)MI.p.disconnect();if(MI.i)MI.i.disconnect();if(MI.s)MI.s.getTracks().forEach(function(t){t.stop()});if(MI.c)MI.c.close().catch(no);MI.s=MI.c=MI.p=MI.i=null}
function micOn(id){var n=++MI.n;clearTimeout(MI.t);MI.on=true;var C=window.AudioContext||window.webkitAudioContext,go=function(){if(n!==MI.n||!MI.on)return;nativeCb(id,'ok','{}')};
 if(MI.s&&MI.s.getTracks()[0].readyState==='live'&&MI.c&&MI.c.state!=='closed'){MI.c.resume().then(go,function(){micEnd();nativeCb(id,'err','nomic')});return}micEnd();var c;try{c=MI.c=new C();c.resume().catch(no)}catch(e){nativeCb(id,'err','nomic');return}
 navigator.mediaDevices.getUserMedia({audio:window.Native&&Native.rawMic?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){if(MI.c!==c){s.getTracks().forEach(function(t){t.stop()});return}MI.s=s;var i=MI.i=c.createMediaStreamSource(s),p=MI.p=c.createScriptProcessor(2048,1,1),z=c.createGain();z.gain.value=0;p.onaudioprocess=function(e){if(MI.on&&window.onMicF)onMicF(new Float32Array(e.inputBuffer.getChannelData(0)),c.sampleRate)};i.connect(p);p.connect(z);z.connect(c.destination);s.getTracks()[0].onended=function(){if(MI.on&&window.onMicBad)onMicBad()};return c.resume().then(function(){if(!MI.on)micOff();go()})}).catch(function(){if(MI.c===c)micEnd();nativeCb(id,'err','nomic')})}
/* نخليه جاهز نص دقيقة حتى الضغطة الثانية تكون سريعة */
function micOff(){MI.on=false;clearTimeout(MI.t);MI.t=setTimeout(micEnd,30000)}
document.addEventListener('visibilitychange',function(){if(document.hidden){MI.on=false;clearTimeout(MI.t);micEnd()}});
window.Native={web:true,hasIr:function(){return false},isTv:function(){return false},lan:function(){return false},lanweb:LAN,path:function(){return LAN?'lan':'net'},vibrate:function(){if(navigator.vibrate)navigator.vibrate(12)},
 cast:function(q,code){if(code)link(code).cast(JSON.parse(q))},warm:function(code){if(code)link(code)},heard:function(code){var c=cs[code];return c&&c.heard?Date.now()-c.heard:-1},nudge:function(code){if(cs[code])cs[code].nudge()},drop:function(code){if(cs[code]){cs[code].close();delete cs[code]}},
 run:function(id,req,code,ms){var q=JSON.parse(req);if(code){link(code).ask(q,ms,function(st,d){nativeCb(id,st,st==='ok'?JSON.stringify(d||{}):String(d))});return}
  if(LAN&&(q.op==='upck'||q.op==='lib'||q.op==='file')&&window.RP_KEY){link(RP_KEY).ask(q,ms,function(st,d){if(st==='ok'&&d)d.has=false;nativeCb(id,st,st==='ok'?JSON.stringify(d||{}):String(d))});return}
  if(q.op==='file'){(/^(matches|chan)\.json$/.test(q.f)?get(q.f):Promise.reject()).then(function(j){nativeCb(id,'ok',JSON.stringify({j:j}))},function(){nativeCb(id,'err','noupd')});return}
  if(q.op==='upck'||q.op==='lib'){get(q.op==='lib'?'lib.json':'update.json').then(function(j){nativeCb(id,'ok',JSON.stringify(q.op==='lib'?{l:j}:Object.assign(j,{has:false})))},function(){nativeCb(id,'err','noupd')});return}setTimeout(function(){nativeCb(id,'err',q.op==='tx'?'noir':'nowifi')},10)},
 info:function(){return JSON.stringify({ver:'ويب',os:navigator.userAgent.slice(0,60),model:'متصفح',ir:false,lan:0,home:false})},home:function(){return'{"on":false,"code":"","web":true}'},
 bag:function(){return''},unbag:no,remind:no,setHome:no,newCode:no,openSet:function(){return false},ready:no,qr:function(){return''},hasCam:function(){return!!(navigator.mediaDevices&&window.isSecureContext)},scan:scan,mic:micOn,micOff:micOff,micOk:function(){return!!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)},
 share:function(t){if(navigator.share)navigator.share({text:t}).catch(no);else{Native.copy(t);toast('انتسخ')}},copy:function(t){if(navigator.clipboard){navigator.clipboard.writeText(t).catch(no);return}var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()},openUrl:function(u){return!!window.open(u,'_blank')},
 start:function(){var h=location.hash;if(!/#r=/.test(h))return'';history.replaceState(null,'',location.pathname);return JSON.stringify({url:h})},
 pick:function(id,kind){var i=document.createElement('input');i.type='file';i.accept=kind+'/*';i.multiple=true;i.style.display='none';document.body.appendChild(i);i.onchange=function(){var a=Array.from(i.files).slice(0,60).map(function(f){F.push(f);return{n:F.length-1,name:f.name,size:f.size,mime:f.type}});i.remove();nativeCb(id,'ok',JSON.stringify(a))};i.click()},
 thumb:function(id,n){img(F[n],220,0,.7).then(function(d){nativeCb(id,'ok',d)},function(e){nativeCb(id,'err',e)})},pages:no,
 put:function(id,n,kind,pg,rot,code){var p=kind==='raw'?F[n].arrayBuffer().then(function(b){return new Uint8Array(b)}):img(F[n],LAN?1920:1400,rot,.82).then(unb);p.then(function(d){return send(d,code,function(x){nativeCb(id,'wait',''+x)})}).then(function(k){nativeCb(id,'ok',k)},function(e){nativeCb(id,'err',String(e))})},
 url:function(){return''},stopFiles:no,canSay:function(){return false},say:no,wide:no,nfc:function(){return'no'},nfcOpen:no,nfcWrite:no,nfcEnd:no};
if(window.camQrRead&&window.jsQR&&Native.hasCam()){Native.camScan=function(id){scan(id,camQrRead)};Native.camPic=function(id,n){camQrFile(F[n]).then(camQrRead).then(function(j){nativeCb(id,'ok',JSON.stringify(j))},function(e){nativeCb(id,'err',e==='badimg'?e:'noqr')})}}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
})();

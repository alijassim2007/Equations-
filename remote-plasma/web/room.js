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
/* غرفة مشفرة: كل اللي عندهم نفس الرابط يسمعون بعضهم. الرسايل تمر مشفرة بخدمات عامة */
function Room(code,got,up){var R={id:hex(rnd(6)),n:0,mq:[],key:null,seen:{}};
 function rx(d){if(d.length<28)return;crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},R.key,d.slice(12)).then(function(t){var m=JSON.parse(TD.decode(t)),k=m.a+':'+m.n;if(m.a===R.id||R.seen[k])return;R.seen[k]=1;if(m.to&&m.to!==R.id)return;got(m.d,m.a)}).catch(function(){})}
 R.init=crypto.subtle.importKey('raw',TE.encode(code),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:TE.encode('remote-plasma-room'),iterations:20000},k,384)}).then(function(b){b=new Uint8Array(b);var t='rp1r/'+hex(b.slice(32,48));return crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']).then(function(k){R.key=k;var first=true;HOSTS.forEach(function(h){R.mq.push(Mq(h,t,t,rx,function(){up&&up(first);first=false}))})})});
 R.send=function(d,to){if(!R.key)return;var iv=rnd(12);crypto.subtle.encrypt({name:'AES-GCM',iv:iv},R.key,TE.encode(JSON.stringify({a:R.id,n:++R.n,to:to,d:d}))).then(function(x){var p=cat(iv,new Uint8Array(x));R.mq.forEach(function(m){m.send(p)})})};
 R.ok=function(){return R.mq.some(function(m){return m.ok})};document.addEventListener('visibilitychange',function(){if(!document.hidden)R.mq.forEach(function(m){m.poke()})});return R}
function hashArgs(){var o={};location.hash.slice(1).split('&').forEach(function(x){var i=x.indexOf('=');if(i>0)o[x.slice(0,i)]=decodeURIComponent(x.slice(i+1))});return o}
function el(i){return document.getElementById(i)}

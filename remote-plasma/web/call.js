(function(){var A=hashArgs(),L=null,PC={},R,tv=!!A.v,face='user',home=A.h||'';if(tv)document.body.classList.add('tv');
var ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
function st(t){el('st').textContent=t}
function grid(){var v=Array.from(el('g').children),n=v.length,w=innerWidth>innerHeight,c=n<2?1:w?2:n>2?2:1;el('g').style.gridTemplateColumns='repeat('+c+',minmax(0,1fr))';el('g').style.gridAutoRows='minmax(0,1fr)';var k=Object.keys(PC).filter(function(i){return PC[i].on&&!PC[i].v}).length;st(!R.ok()?'جاي أتصل…':k?(k+1-(tv?1:0))+' بالمكالمة':'بانتظار الباقين');
 /* إذا بلازما نفس البيت تطلع الصوت، الموبايل يسكت حتى ما يصير صدى */
 var mineTv=!tv&&home&&Object.keys(PC).some(function(i){return PC[i].v&&PC[i].h===home&&PC[i].on});v.forEach(function(x){x.muted=mineTv||x.dataset.h===home&&!!home})}
function drop(i){var p=PC[i];if(!p)return;delete PC[i];try{p.c.close()}catch(e){}if(p.el)p.el.remove();grid()}
function peer(i,d){if(PC[i])return PC[i];var c=new RTCPeerConnection({iceServers:window.NOICE?[]:ICE}),p=PC[i]={c:c,v:d.v,h:d.h,on:false,q:[],t:Date.now()};
 if(L)L.getTracks().forEach(function(t){c.addTrack(t,L)});
 c.onicecandidate=function(e){if(e.candidate)R.send({k:'c',c:e.candidate.toJSON?e.candidate.toJSON():e.candidate},i)};
 c.ontrack=function(e){if(!p.el){p.el=document.createElement('video');p.el.autoplay=true;p.el.playsInline=true;p.el.dataset.h=p.h||'';el('g').appendChild(p.el)}var s=e.streams[0]||p.ms||(p.ms=new MediaStream());if(!e.streams[0])s.addTrack(e.track);if(p.el.srcObject!==s)p.el.srcObject=s;p.el.play().catch(function(){});grid()};
 c.onconnectionstatechange=function(){var s=c.connectionState;if(s==='connected'){p.on=true;grid()}if(s==='failed'){st('ما كدرنا نوصل مباشر. جرّبوا على واي فاي');drop(i)}if(s==='closed')drop(i);if(s==='disconnected')setTimeout(function(){if(c.connectionState==='disconnected')drop(i)},9000)};return p}
/* البلازمة تستلم بس. وما نربط بلازمة ببلازمة */
function offer(i,d){var p=peer(i,d);if(tv){p.c.addTransceiver('video',{direction:'recvonly'});p.c.addTransceiver('audio',{direction:'recvonly'})}p.c.createOffer().then(function(o){return p.c.setLocalDescription(o)}).then(function(){R.send({k:'o',s:p.c.localDescription.sdp,v:tv,h:home},i)}).catch(function(){})}
function meet(i,d){if(PC[i]||tv&&d.v)return;if(Object.keys(PC).length>=7)return;if(tv||(!d.v&&R.id>i))offer(i,d)}
function flush(p){p.q.splice(0).forEach(function(c){p.c.addIceCandidate(c).catch(function(){})})}
function got(m,i){if(m.k==='hi'){R.send({k:'hey',v:tv,h:home},i);meet(i,m)}else if(m.k==='hey')meet(i,m);else if(m.k==='bye')drop(i);
 else if(m.k==='o'){if(PC[i])drop(i);var p=peer(i,m);p.c.setRemoteDescription({type:'offer',sdp:m.s}).then(function(){p.r=1;flush(p);return p.c.createAnswer()}).then(function(a){return p.c.setLocalDescription(a)}).then(function(){R.send({k:'a',s:p.c.localDescription.sdp},i)}).catch(function(){drop(i)})}
 else if(m.k==='a'&&PC[i]){var z=PC[i];z.c.setRemoteDescription({type:'answer',sdp:m.s}).then(function(){z.r=1;flush(z)}).catch(function(){})}
 else if(m.k==='c'&&PC[i]){if(PC[i].r)PC[i].c.addIceCandidate(m.c).catch(function(){});else PC[i].q.push(m.c)}}
function start(){el('join').classList.add('hide');R=Room(A.r||'x',got,function(){R.send({k:'hi',v:tv,h:home});grid()});window._c={PC:PC,R:R};setInterval(function(){var n=Object.keys(PC);n.forEach(function(i){if(!PC[i].on&&Date.now()-PC[i].t>25000)drop(i)});if(n.length<7)R.send({k:'hi',v:tv,h:home})},9000)}
function media(){return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:{facingMode:face,width:{ideal:960},height:{ideal:540},frameRate:{ideal:24}}})}
el('go').onclick=function(){if(!navigator.mediaDevices){st('افتح الرابط بمتصفح ثاني مثل كروم أو سفاري');return}media().then(function(s){L=s;el('me').srcObject=s;el('me').classList.remove('hide');start()},function(){el('join').querySelector('p').textContent='ما انسمح للكاميرا أو المايكروفون. اسمح لهن من إعدادات المتصفح وجرّب مرة ثانية.'})};
el('mic').onclick=function(){var t=L&&L.getAudioTracks()[0];if(t){t.enabled=!t.enabled;this.textContent=t.enabled?'كتم':'افتح المايك';this.classList.toggle('off',!t.enabled)}};el('cam').onclick=function(){var t=L&&L.getVideoTracks()[0];if(t){t.enabled=!t.enabled;this.classList.toggle('off',!t.enabled)}};
el('flip').onclick=function(){if(!L)return;face=face==='user'?'environment':'user';L.getVideoTracks().forEach(function(t){t.stop()});navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:960},height:{ideal:540}}}).then(function(s){var n=s.getVideoTracks()[0],o=L.getVideoTracks()[0];if(o)L.removeTrack(o);L.addTrack(n);el('me').srcObject=L;el('me').classList.toggle('f',face==='user');Object.keys(PC).forEach(function(i){PC[i].c.getSenders().forEach(function(x){if(x.track&&x.track.kind==='video')x.replaceTrack(n)})})})};
el('end').onclick=function(){R&&R.send({k:'bye'});Object.keys(PC).forEach(drop);if(L)L.getTracks().forEach(function(t){t.stop()});setTimeout(function(){R&&R.mq.forEach(function(m){m.close()});el('join').classList.remove('hide');el('join').querySelector('h1').textContent='انتهت المكالمة';el('go').textContent='ارجع ادخل';el('go').onclick=function(){location.reload()}},300)};
window.addEventListener('pagehide',function(){R&&R.send({k:'bye'})});window.addEventListener('resize',function(){R&&grid()});if(tv)start()})();

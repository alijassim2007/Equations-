(function(){var A=hashArgs(),P=null,ready=false,mute=0,S={v:/^[\w-]{11}$/.test(A.v||'')?A.v:'',play:false,p:0,at:Date.now(),q:0,w:''},who={},R;
if(A.tv)document.body.classList.add('tv');
function vid(u){var m=/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/.exec(u)||/^([\w-]{11})$/.exec(u.trim());return m?m[1]:''}
function now(){return S.play?S.p+(Date.now()-S.at)/1000:S.p}
function cnt(){var t=Date.now(),n=1;Object.keys(who).forEach(function(k){if(t-who[k]<20000)n++});el('st').textContent=!R||!R.ok()?'جاي أتصل…':n===1?'بانتظار الباقين':n+' أجهزة سوا'}
/* نوافق المشغل ويا حالة الغرفة، ونتجاهل الأحداث اللي إحنا سببناها */
function sync(hard){if(!ready||!S.v)return;var d=P.getVideoData&&P.getVideoData(),t=now();mute=Date.now()+1500;if(!d||d.video_id!==S.v){P.loadVideoById({videoId:S.v,startSeconds:t});if(!S.play)setTimeout(function(){mute=Date.now()+1500;P.pauseVideo()},900);return}
 var c=P.getCurrentTime()||0;if(Math.abs(c-t)>(hard?.35:1.2))P.seekTo(t,true);var s=P.getPlayerState();if(S.play&&s!==1&&s!==3)P.playVideo();if(!S.play&&s!==2&&s!==5)P.pauseVideo();el('pp').textContent=S.play?'وقّف':'شغّل'}
function act(o){S={v:o.v||S.v,play:o.play==null?S.play:o.play,p:o.p==null?now():Math.max(0,o.p),at:Date.now(),q:S.q+1,w:R.id};sync(true);tell()}
function tell(to){R.send({k:'s',v:S.v,play:S.play,p:now(),q:S.q,w:S.w},to)}
function got(m,a){who[a]=Date.now();cnt();if(m.k==='hi'){if(S.w)tell(a);return}if(m.k!=='s'||!/^[\w-]{11}$/.test(m.v)||typeof m.p!=='number')return;if(m.q<S.q||m.q===S.q&&m.w<S.w)return;var same=m.q===S.q&&m.w===S.w;S={v:m.v,play:!!m.play,p:m.p+(m.play?.12:0),at:Date.now(),q:m.q,w:m.w};sync(!same)}
R=Room(A.r||'x',got,function(){R.send({k:'hi'});cnt()});
setInterval(function(){if(S.w===R.id)tell();else R.send({k:'p'});cnt();if(ready&&S.play)el('pp').textContent='وقّف'},4000);
window.onYouTubeIframeAPIReady=function(){P=new YT.Player('yt',{videoId:S.v||undefined,playerVars:{playsinline:1,rel:0,controls:A.tv?0:1,origin:location.origin},events:{onReady:function(){ready=true;if(S.w)sync(true)},onStateChange:function(e){if(Date.now()<mute)return;if(e.data===1&&(!S.play||Math.abs(P.getCurrentTime()-now())>2))act({play:true,p:P.getCurrentTime()});else if(e.data===2&&S.play)act({play:false,p:P.getCurrentTime()})},onError:function(){el('st').textContent='هذا الفيديو ما ينفتح برة يوتيوب، جرّب غيره'}}})};
function load(){var s=document.createElement('script');s.src=window.YTAPI||'https://www.youtube.com/iframe_api';s.onerror=function(){el('st').textContent='ما وصلت لليوتيوب'};document.head.appendChild(s)}
function enter(){el('join').classList.add('hide');load()}
el('go').onclick=enter;if(A.tv)enter();el('pp').onclick=function(){if(ready)act({play:!S.play,p:P.getCurrentTime()||0})};el('b10').onclick=function(){if(ready)act({p:P.getCurrentTime()-10})};el('f10').onclick=function(){if(ready)act({p:P.getCurrentTime()+10})};el('ch').onclick=function(){var v=vid(el('u').value);if(!v){el('st').textContent='الرابط مو من يوتيوب';return}el('u').value='';act({v:v,p:0,play:true})};
window._t={S:function(){return S},R:R}})();

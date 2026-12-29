'use strict';
/* ================= شركات الكاميرات ================= */
/* كل طريقة: k نوعها، p المسارات (بورت|مسار، {c} رقم القناة)، h روابط قديمة، u اسم المستخدم، n شنو لازم ينعمل بتطبيقها */
var CW={
hik:{p:['/Streaming/Channels/{c}02','/Streaming/Channels/{c}01','/h264/ch{c}/sub/av_stream','/ISAPI/Streaming/channels/{c}02'],d:1,n:'استعمل رمز الكاميرا نفسها، مو رمز حساب التطبيق.'},
ezv:{p:['/ch1/sub','/ch1/main','/Streaming/Channels/102','/Streaming/Channels/101','/h264_stream'],n:'اسم المستخدم admin، والرمز هو كود التحقق المكتوب على ملصق الكاميرا. وإذا بتطبيقها خيار «LAN Live View» أو RTSP فعّله.'},
dah:{p:['/cam/realmonitor?channel={c}&subtype=1','/cam/realmonitor?channel={c}&subtype=0'],d:1,n:'استعمل اسم ورمز الكاميرا أو جهاز التسجيل نفسه.'},
imou:{p:['/cam/realmonitor?channel=1&subtype=1','/cam/realmonitor?channel=1&subtype=0'],n:'اسم المستخدم admin، والرمز هو Safety Code المكتوب على ملصق الكاميرا، إلا إذا غيّرته.'},
tapo:{p:['/stream2','/stream1'],u:'',n:'من تطبيق Tapo: إعدادات الكاميرا، إعدادات متقدمة، «Camera Account». سوي اسم ورمز هناك واكتبهم هنا. الكاميرات اللي على بطارية ما تقبل.'},
vigi:{p:['/stream2','/stream1','/live/{c}/2','/live/{c}/1'],d:1},
reo:{p:['/h264Preview_{cc}_sub','/Preview_{cc}_sub','/h264Preview_{cc}_main','/Preview_{cc}_main','/h265Preview_{cc}_main'],d:1,n:'من تطبيق Reolink فعّل RTSP من إعدادات الشبكة. الكاميرات اللي على بطارية ما تقبل.'},
unv:{p:['/media/video2','/media/video1','/unicast/c{c}/s1/live','/unicast/c{c}/s0/live'],d:1},
yoo:{p:['/onvif2','/onvif1'],x:1,n:'من تطبيق Yoosee: إعدادات الكاميرا، «NVR Connection» أو RTSP، فعّلها وحط رمز. اسم المستخدم admin.'},
vsc:{p:['10554|/tcp/av0_1','10554|/tcp/av0_0','/tcp/av0_1','/tcp/av0_0','10554|/udp/av0_0'],h:[':81/videostream.cgi','/videostream.cgi'],n:'اسم المستخدم admin، والرمز اللي حطيته بتطبيقها.'},
hip:{p:['/12','/11','/1/h264major','/h264_stream'],h:['/mjpegstream.cgi?-chn=12'],n:'اسم المستخدم admin، والرمز اللي حطيته بتطبيقها.'},
xm:{k:'xm',n:'إذا الكاميرا تشتغل بتطبيق iCSee أو XMeye فهاي طريقتها. رمزها ممكن يكون فارغ.'},
v380:{k:'v380'},
fos:{p:['88|/videoSub','88|/videoMain','/videoSub','/videoMain'],h:[':88/cgi-bin/CGIStream.cgi?cmd=GetMJStream','/videostream.cgi',':8080/videostream.cgi']},
axi:{p:['/axis-media/media.amp?videocodec=h264','/axis-media/media.amp','/mpeg4/media.amp'],h:['/axis-cgi/mjpg/video.cgi'],u:'root'},
han:{p:['/profile2/media.smp','/profile3/media.smp','/profile1/media.smp','/{c}/profile2/media.smp','/onvif/profile2/media.smp'],d:1},
bos:{p:['/?inst=2','/?inst=1','/rtsp_tunnel','/video1'],u:'service'},
son:{p:['/media/video2','/media/video1','/video2','/video1'],h:['/mjpeg','/image']},
pan:{p:['/MediaInput/h264/stream_2','/MediaInput/h264/stream_1','/Src/MediaInput/stream_1','/MediaInput/h264'],h:['/cgi-bin/mjpeg','/nphMotionJpeg?Resolution=640x480']},
viv:{p:['/live1s2.sdp','/live1s1.sdp','/live.sdp','/live2.sdp'],h:['/video.mjpg'],u:'root'},
dli:{p:['/live2.sdp','/live1.sdp','/play2.sdp','/play1.sdp','/profile2'],h:['/video.cgi','/mjpeg.cgi','/video/mjpg.cgi']},
tvt:{p:['/profile2','/profile1','/chID={c}&streamType=sub','/chID={c}&streamType=main'],d:1},
tia:{p:['/{c}/2','/{c}/1','/video2','/video1'],d:1,u:'Admin'},
jov:{p:['/live1.264','/live0.264','8554|/live1.264','8554|/live0.264']},
mil:{p:['/sub','/main']},
gra:{p:['/4','/0','/8']},
geo:{p:['8554|/CH002.sdp','8554|/CH001.sdp','/CH002.sdp','/CH001.sdp']},
mob:{p:['/mobotix.h264','/stream0/mobotix.mjpeg'],h:['/control/faststream.jpg?stream=full','/cgi-bin/faststream.jpg']},
zos:{p:['/video2','/video1','/live/ch0{c}_1','/live/ch0{c}_0'],d:1},
swa:{p:['/ch0{c}/1','/ch0{c}/0','/live/h264/ch{c}','/Streaming/Channels/{c}02','/cam/realmonitor?channel={c}&subtype=1'],d:1},
wyz:{p:['/live','8554|/live'],n:'لازم تفعّل RTSP من إعدادات الكاميرا المتقدمة، ومو كل الأنواع بيها.'},
euf:{p:['/live0','/live1'],u:'',n:'من تطبيق eufy: إعدادات الكاميرا، التخزين، فعّل RTSP أو NAS وحط اسم ورمز.'},
aqa:{p:['8554|/360p','8554|/720p','8554|/1080p','8554|/ch2','8554|/ch1'],u:'',n:'من تطبيق Aqara فعّل RTSP للكاميرا وانسخ الاسم والرمز. مو كل الأنواع بيها.'},
ten:{p:['/tenda','/ch=1?subtype=1','/ch=1?subtype=0','/stream2','/stream1'],n:'فعّل RTSP أو ONVIF من تطبيقها إذا موجود.'},
sof:{p:['/av_stream/ch1','/av_stream/ch0'],u:'rtsp',n:'من تطبيق eWeLink: إعدادات الكاميرا، فعّل RTSP وانسخ الرمز.'},
uni:{p:['7447|/s1','/s1','/s0','/live/ch01_0'],n:'إذا الكاميرا مربوطة بنظام Protect، فعّل RTSP هناك وضيفها من نوع «رابط» بالرابط اللي ينطيك إياه.'},
net:{p:['/live/ch00_1','/live/ch00_0','8554|/live/ch00_1','8554|/live/ch00_0','8554|/stream2','8554|/stream1','8554|/unicast','10554|/tcp/av0_0'],h:['/videostream.cgi','/video.mjpg','/mjpg/video.mjpg','/video.cgi',':8080/video','/mjpeg.cgi',':81/stream'],n:'فعّل RTSP أو ONVIF من تطبيقها إذا موجود.'},
esp:{k:'url',e:'http://192.168.1.50:81/stream'},
ipw:{k:'url',e:'http://192.168.1.5:8080/video',n:'نصّب تطبيق IP Webcam على الموبايل القديم، شغّل السيرفر، واكتب الرابط اللي يطلع وبآخره /video'},
drc:{k:'url',e:'http://192.168.1.5:4747/video',n:'نصّب DroidCam على الموبايل القديم واكتب الرابط اللي يطلع وبآخره /video'},
lnk:{k:'url'},
tuy:{p:['/onvif1','8554|/stream2','8554|/stream1','8554|/Streaming/Channels/102'],w:1,n:'أغلب أنواعها ما تنفتح إلا من تطبيقها. جرّبها بس إذا بتطبيقها خيار ONVIF أو RTSP، وفعّله أول.'},
no:{w:2}};
var CBR=('Hikvision|هيكفيجن هايكفيجن|hik;HiLook|هايلوك|hik;HiWatch|هايووتش|hik;Annke|انكي|hik;LTS||hik;ABUS|ابوس|hik;Safire|سفاير|hik;Hyundai Security|هيونداي|hik;Epcom||hik;Nivian||hik;Trendnet|ترندنت|dli;'
+'Dahua|داهوا|dah;Imou|ايمو|imou;Amcrest|امكرست|dah;Lorex|لوركس|dah;CP Plus|سي بي بلس|dah;Intelbras|انتلبراس|dah;IC Realtime||dah;Q-See|كيو سي|dah;KBVision|كي بي فيجن|dah;Ezip|ايزي اي بي|dah;Dahua XVR/NVR|جهاز تسجيل داهوا|dah;Hikvision DVR/NVR|جهاز تسجيل هيكفيجن|hik;'
+'EZVIZ|ايزفز ايزي فيز|ezv;V380|في 380|v380;V380 Pro|في 380 برو|v380;Macro-Video||v380;iCSee|اي سي سي|xm;XMeye|اكس ام اي|xm;Besder|بسدر|xm;Xiongmai||xm;Escam (iCSee)|اسكام|xm;Jooan|جوان|xm;Hiseeu|هايسي|xm;Gadinan|جادينان|xm;Smar|سمار|xm;Techege|تيكيج|xm;Movols|موفولز|xm;Anran|انران|xm;DVR XMEye|جهاز تسجيل صيني|xm;NVMS (XM)||xm;'
+'TP-Link Tapo|تابو تي بي لنك|tapo;TP-Link VIGI|فيجي|vigi;Mercusys|ميركوسيس|tapo;TP-Link NC||net;Reolink|ريولنك|reo;Uniview (UNV)|يونيفيو|unv;Uniarch|يونيارك|unv;Yoosee|يوسي|yoo;Gwell||yoo;Sricam|سريكام|yoo;Digoo|ديجو|yoo;2CU||yoo;'
+'VStarcam|في ستار كام|vsc;Eye4|اي فور|vsc;Zmodo|زمودو|vsc;Tenvis|تنفيس|vsc;CamHi|كام هاي|hip;CamHi Pro|كام هاي برو|hip;SV3C||hip;Wanscam|وانسكام|hip;Escam|اسكام|hip;Ctronics|سترونكس|hip;Boavision|بوافيجن|hip;Sannce|سانس|zos;Zosi|زوسي|zos;Foscam|فوسكام|fos;Opticam||fos;'
+'Axis|اكسس|axi;Hanwha Wisenet|هانوا وايزنت|han;Samsung Techwin|سامسونج|han;Bosch|بوش|bos;Sony|سوني|son;Panasonic i-PRO|باناسونك|pan;Vivotek|فيفوتك|viv;D-Link|دي لنك|dli;TVT|تي في تي|tvt;Provision-ISR|بروفيجن|tvt;Tiandy|تياندي|tia;Jovision|جوفيجن|jov;CloudSEE|كلاود سي|jov;Milesight|مايل سايت|mil;Grandstream|جراندستريم|gra;GeoVision|جيوفيجن|geo;Mobotix|موبوتكس|mob;Swann|سوان|swa;Honeywell|هانيويل|dah;Pelco|بلكو|net;Avigilon|افيجيلون|net;Arecont Vision||net;ACTi|اكتي|net;LILIN|ليلين|net;Edimax|ايديماكس|net;Canon|كانون|net;JVC|جي في سي|net;Toshiba|توشيبا|net;Sanyo|سانيو|net;Philips|فيلبس|net;LG|ال جي|net;Siemens|سيمنس|net;Topsee|توبسي|net;Longse|لونجسي|net;Sunell|سونيل|net;Kedacom|كيداكوم|net;Infinova|انفينوفا|net;IDIS|ايديس|net;Verkada|فيركادا|net;'
+'Wyze|وايز|wyz;eufy|يوفي|euf;Aqara|اقارا|aqa;Tenda|تيندا|ten;Sonoff|سونوف|sof;Ubiquiti UniFi|يونيفاي|uni;SwitchBot|سويتش بوت|net;YCC365|واي سي سي 365|net;YCC365 Plus|واي سي سي بلس|net;CareCam|كير كام|net;CamHipro||hip;O-KAM|او كام|vsc;LookCam|لوك كام|net;iMiniCam|ميني كام|net;MIPC|ام اي بي سي|net;Kogan|كوجان|net;Logitech|لوجيتك|net;Linksys|لنكسس|net;Netgear|نتجير|net;Belkin|بلكن|net;ZTE|زد تي اي|net;Huawei|هواوي|net;QNAP||net;Raspberry Pi|راسبيري|net;'
+'ESP32-CAM|اي اس بي|esp;IP Webcam|موبايل قديم كاميرا اندرويد|ipw;DroidCam|درويد كام موبايل قديم|drc;رابط RTSP أو HTTP|link رابط|lnk;كاميرا صينية بدون اسم|ما اعرف نوعها|net;'
+'Tuya|تويا|tuy;Smart Life|سمارت لايف|tuy;LSC|ال اس سي|tuy;Nedis|نيديس|tuy;Xiaomi Mi Home|شاومي|tuy;Imilab|ايميلاب|tuy;CloudEdge|كلاود ايدج|tuy;Yi|يي كاميرا|tuy;Ring|رنك|no;Blink|بلنك|no;Arlo|ارلو|no;Google Nest|نست جوجل|no;Netatmo|نتاتمو|no;Eken|ايكن|no').split(';').map(function(x){var f=x.split('|');return{n:f[0],a:f[1],w:f[2]}});
function cbPath(l,c){var cc=(c<10?'0':'')+c;return l.map(function(p){p=p.replace(/\{cc\}/g,cc).replace(/\{c\}/g,c);return/^\d+\|/.test(p)?p:'554|'+p})}
function cbNorm(s){return s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[\s\-_.()\/]/g,'')}
function cbFind(q){q=cbNorm(q);return CBR.map(function(b,i){return{b:b,i:i}}).filter(function(x){return!q||cbNorm(x.b.n+' '+x.b.a).indexOf(q)>=0}).map(function(x){x.s=[x.b.n,x.b.a].concat((x.b.n+' '+x.b.a).split(' ')).some(function(w){return cbNorm(w).indexOf(q)===0})?0:1;return x}).sort(function(a,b){return a.s-b.s||a.i-b.i})}
function cbList(q){var L=cbFind(q||'');return L.map(function(x){var w=CW[x.b.w].w;return'<button class="row" data-a="cbpick" data-i="'+x.i+'"><b><bdi>'+esc(x.b.n)+'</bdi></b><small>'+(w===2?'بتطبيقها بس':w?'ممكن':'')+'</small></button>'}).join('')||'<div class="note">ما لكيتها بالقائمة. اختار «كاميرا صينية بدون اسم»، والتطبيق يجرب الطرق المعروفة.</div><button class="row" data-a="cbpick" data-i="'+CBR.findIndex(function(b){return b.w==='net'&&/بدون/.test(b.n)})+'"><b>كاميرا صينية بدون اسم</b></button>'}
function cbPage(){page('نوع الكاميرا','<input class="inp" id="cbq" placeholder="اكتب اسم الشركة أو تطبيقها" autocomplete="off" style="margin-bottom:10px"><div id="cbl">'+cbList('')+'</div>',camPage);$('cbq').addEventListener('input',function(){$('cbl').innerHTML=cbList(this.value)})}
function cbUse(i,x){var b=CBR[i],w=CW[b.w];
 if(w.w===2){sheet('<h2><bdi>'+esc(b.n)+'</bdi></h2><p>كاميرات هاي الشركة ما تنفتح إلا من تطبيقها، والشركة ما تسمح لتطبيق ثاني يوصلها.</p><button class="big" data-a="close">تمام</button>');return}
 camForm(Object.assign({user:w.u!=null?w.u:'admin'},x||{},{k:w.k||'net',bi:i}))}

/* ترميز الشعاع: يحول (بروتوكول، عنوان، أمر) إلى نبضات بالمايكروثانية */
var IR=(function(){
 var tog=0,AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
 function lsb(v,n){var a=[];for(var i=0;i<n;i++)a.push(Math.floor(v/Math.pow(2,i))%2);return a}
 function msb(v,n){return lsb(v,n).reverse()}
 function pd(h,m,z,o,bits){var p=h.slice();bits.forEach(function(b){p.push(m,b?o:z)});p.push(m);return p}
 function sum(p){return p.reduce(function(a,b){return a+b},0)}
 function frames(p,n,period){var o=[];for(var i=0;i<n;i++){o=o.concat(p);o.push(Math.max(period-sum(p),10000))}return o}
 function bi(levels){ /* [[مستوى،مدة]] دمج المتجاور */
  var o=[];levels.forEach(function(l){if(!l[1])return;if(o.length&&o[o.length-1][0]===l[0])o[o.length-1][1]+=l[1];else o.push([l[0],l[1]])});
  while(o.length&&!o[0][0])o.shift();while(o.length&&!o[o.length-1][0])o.pop();return o.map(function(x){return x[1]})}
 function encode(c){
  var P=c[0],a=c[1],k=c[2],b,p,f=38000;
  if(P===98){var t=AC[a],w=t.s[k];if(w.charAt(0)==='=')w=t.s[w.slice(1)];p=[];for(var z=0;z<w.length;z++)p.push(t.d[AL.indexOf(w.charAt(z))]);p.push(30000);return{f:t.f,p:p}}
  if(P===99){p=k.slice();if(p.length%2)p.push(40000);return{f:a,p:p}}
  if(P===0||P===1||P===2){
   if(P===0)b=lsb(a&255,8).concat(lsb(~a&255,8),lsb(k&255,8),lsb(~k&255,8));
   else if(P===1)b=lsb(a&65535,16).concat(lsb(k&65535,16));
   else b=lsb(a&8191,13).concat(lsb(~a&8191,13),lsb(k&255,8),lsb(~k&255,8));
   p=pd([9000,4500],560,560,1690,b);
   p.push(Math.max(108000-sum(p),10000),9000,2250,560,40000);return{f:f,p:p}}
  if(P===3){b=lsb(a&255,8).concat(lsb(a&255,8),lsb(k&255,8),lsb(~k&255,8));
   return{f:f,p:frames(pd([4500,4500],550,550,1650,b),2,108000)}}
  if(P===4||P===5){tog^=1;b=[1,(P===5||k>63)?0:1,tog].concat(msb(a&31,5),msb(k&63,6));
   var l=[];b.forEach(function(x){l.push([x?0:1,889],[x?1:0,889])});
   return{f:36000,p:frames(bi(l),2,113778)}}
  if(P===6){tog^=1;var L=[[1,2666],[0,889]];
   function put(x,t){L.push([x?1:0,t],[x?0:1,t])}
   put(1,444);put(0,444);put(0,444);put(0,444);put(tog,889);
   msb(a&255,8).concat(msb(k&255,8)).forEach(function(x){put(x,444)});
   return{f:36000,p:frames(bi(L),2,106667)}}
  if(P>=7&&P<=9){b=lsb(k&127,7).concat(lsb(a,P===7?5:P===8?8:13));p=[2400,600];
   b.forEach(function(x){p.push(x?1200:600,600)});p.pop();return{f:40000,p:frames(p,3,45000)}}
  if(P===10){var id=(a>>>24)&3,v=(a>>>8)&65535,g1=(a>>>4)&15,g2=a&15,d=[v&255,v>>8],q=d[0]^d[1];q=(q&15)^(q>>4);
   d[2]=(q&15)|(g1<<4);d[3]=g2|((k&15)<<4);d[4]=(id<<6)|((k>>4)&63);d[5]=d[2]^d[3]^d[4];
   b=[];d.forEach(function(x){b=b.concat(lsb(x,8))});
   return{f:37000,p:frames(pd([3456,1728],432,432,1296,b),2,130000)}}
  if(P===11){b=lsb(a&15,4).concat(lsb(k&255,8),lsb(~a&15,4),lsb(~k&255,8));
   return{f:38000,p:frames(pd([4000,4000],500,1000,2000,b),2,64000)}}
  if(P===12){b=lsb(a&255,8).concat(lsb(~a&255,8),lsb(k&255,8),lsb(~k&255,8));
   return{f:40000,p:frames(pd([8500,4225],500,500,1500,b),2,90000)}}
 }
 return{encode:encode,_t:function(x){tog=x}}
})();
if(typeof module!=='undefined')module.exports=IR;

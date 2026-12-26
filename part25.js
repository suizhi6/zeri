
/* ===== 相术自动分析：本机像素测量 → 自动勾选 → 直出断语 ===== */
/* 说明：全部计算在本机 canvas 内完成，不上传。为“图像测量”（比例/明暗/纹理密度），非人脸识别模型。 */

function xaCanvas(img,maxW){
  var w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
  var s=Math.min(1,(maxW||260)/w);
  var c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*s)); c.height=Math.max(1,Math.round(h*s));
  var g=c.getContext('2d'); g.drawImage(img,0,0,c.width,c.height);
  return {c:c,w:c.width,h:c.height,d:g.getImageData(0,0,c.width,c.height).data};
}

function xaSkin(d,w,h){
  var m=new Uint8Array(w*h), i, p=0;
  for(i=0;i<d.length;i+=4,p++){
    var r=d[i],g=d[i+1],b=d[i+2];
    var mx=(r>g?(r>b?r:b):(g>b?g:b)), mn=(r<g?(r<b?r:b):(g<b?g:b));
    if(r>68 && g>30 && b>18 && mx-mn>10 && r>=g && (r-b)>10 && (r-g)>6) m[p]=1;
  }
  /* 3×3 去噪：邻域少于 4 的删掉 */
  var m2=new Uint8Array(w*h), x, y, cnt;
  for(y=0;y<h;y++) for(x=0;x<w;x++){
    if(!m[y*w+x]) continue;
    cnt=0;
    for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){
      var nx=x+dx, ny=y+dy;
      if(nx>=0&&nx<w&&ny>=0&&ny<h&&m[ny*w+nx]) cnt++;
    }
    if(cnt>=4) m2[y*w+x]=1;
  }
  return m2;
}

/* 最大连通域 + 行/列宽度 */
function xaBlob(m,w,h){
  var seen=new Uint8Array(w*h), best=null, stack=[], q=[];
  for(var s=0;s<w*h;s++){
    if(!m[s]||seen[s]) continue;
    q=[s]; seen[s]=1; var pts=[], minx=w,maxx=0,miny=h,maxy=0;
    while(q.length){
      var p=q.pop(), py=(p/w)|0, px=p-py*w;
      pts.push(p);
      if(px<minx)minx=px; if(px>maxx)maxx=px; if(py<miny)miny=py; if(py>maxy)maxy=py;
      if(px>0&&m[p-1]&&!seen[p-1]){seen[p-1]=1;q.push(p-1);}
      if(px<w-1&&m[p+1]&&!seen[p+1]){seen[p+1]=1;q.push(p+1);}
      if(py>0&&m[p-w]&&!seen[p-w]){seen[p-w]=1;q.push(p-w);}
      if(py<h-1&&m[p+w]&&!seen[p+w]){seen[p+w]=1;q.push(p+w);}
    }
    if(!best||pts.length>best.n) best={n:pts.length,minx:minx,maxx:maxx,miny:miny,maxy:maxy,pts:pts};
  }
  if(!best||best.n<w*h*0.02) return null;
  var W=best.maxx-best.minx+1, H=best.maxy-best.miny+1;
  var mask=new Uint8Array(W*H), rowW=new Float32Array(H), colW=new Float32Array(W);
  best.pts.forEach(function(p){
    var py=(p/w)|0, px=p-py*w;
    mask[(py-best.miny)*W+(px-best.minx)]=1;
  });
  for(var yy=0;yy<H;yy++){ var c1=0; for(var xx=0;xx<W;xx++) if(mask[yy*W+xx]) c1++;
    rowW[yy]=c1; }
  for(var xx2=0;xx2<W;xx2++){ var c2=0; for(var yy2=0;yy2<H;yy2++) if(mask[yy2*W+xx2]) c2++;
    colW[xx2]=c2; }
  return {W:W,H:H,mask:mask,rowW:rowW,colW:colW,x0:best.minx,y0:best.miny,area:best.n};
}

/* 取区域统计 */
function xaRegion(img,bx,by,bw,bh){
  var x1=Math.max(0,Math.round(bx)), y1=Math.max(0,Math.round(by));
  var x2=Math.min(img.w,Math.round(bx+bw)), y2=Math.min(img.h,Math.round(by+bh));
  var d=img.d, sumL=0,sumR=0,sumG=0,sumB=0,n=0,grays=[];
  for(var y=y1;y<y2;y++) for(var x=x1;x<x2;x++){
    var i=(y*img.w+x)*4, r=d[i],g=d[i+1],b=d[i+2];
    sumR+=r;sumG+=g;sumB+=b;
    sumL+=(0.299*r+0.587*g+0.114*b); n++;
  }
  if(!n) return null;
  return {L:sumL/n,R:sumR/n,G:sumG/n,B:sumB/n,w:Math.max(1,x2-x1),h:Math.max(1,y2-y1)};
}

/* 行/列亮度序列（在整幅图上） */
function xaRowL(img,bx,bw){
  var out=[];
  for(var y=0;y<img.h;y++){
    var s=0,n=0;
    for(var x=Math.max(0,bx);x<Math.min(img.w,bx+bw);x++){
      var i=(y*img.w+x)*4; s+=(0.299*img.d[i]+0.587*img.d[i+1]+0.114*img.d[i+2]); n++;
    }
    out.push(n?s/n:0);
  }
  return out;
}
function xaRowRed(img,bx,bw){
  var out=[];
  for(var y=0;y<img.h;y++){
    var s=0,n=0;
    for(var x=Math.max(0,bx);x<Math.min(img.w,bx+bw);x++){
      var i=(y*img.w+x)*4; s+=(img.d[i]-img.d[i+1]); n++;
    }
    out.push(n?s/n:0);
  }
  return out;
}

function xaL(img,x,y){
  var i=(y*img.w+x)*4;
  return 0.299*img.d[i]+0.587*img.d[i+1]+0.114*img.d[i+2];
}
function xaGrad(img,x1,y1,x2,y2){
  var e=0,n=0;
  for(var y=y1+2;y<y2-2;y++) for(var x=x1+2;x<x2-2;x++){
    var gx=Math.abs(xaL(img,x+2,y)-xaL(img,x-2,y));
    var gy=Math.abs(xaL(img,x,y+2)-xaL(img,x,y-2));
    e+=(gx+gy); n++;
  }
  return n?e/n:0;
}

/* ---------- 面相 ---------- */
function xaFace(img){
  var L=xaSkin(img.d,img.w,img.h), B=xaBlob(L,img.w,img.h);
  if(!B) return {err:'未能在照片中找到人脸肤色区域。请正对镜头、光线均匀、背景勿与人脸肤色相近，重新拍一张。'};
  var W=B.W,H=B.H,x0=B.x0,y0=B.y0;
  var maxW=0; for(var k=0;k<H;k++) if(B.rowW[k]>maxW) maxW=B.rowW[k];
  var aspect=maxW/H;
  var rowL=xaRowL(img,x0,W), rowR=xaRowRed(img,x0,W);
  /* 眉线：上部 18%~45% 最暗行 */
  var bx1=y0+Math.round(H*0.16), bx2=y0+Math.round(H*0.46), browY=-1, browL=999;
  for(var y=bx1;y<=bx2;y++){ if(rowL[y]<browL){ browL=rowL[y]; browY=y; } }
  /* 鼻底/鼻尖：45%~72% 最亮行 */
  var nx1=y0+Math.round(H*0.45), nx2=y0+Math.round(H*0.74), noseY=-1, noseL=-1;
  for(var y2=nx1;y2<=nx2;y2++){ if(rowL[y2]>noseL){ noseL=rowL[y2]; noseY=y2; } }
  /* 唇：66%~92% 最红行 */
  var lx1=y0+Math.round(H*0.66), lx2=y0+Math.round(H*0.92), lipY=-1, lipR=-1;
  for(var y3=lx1;y3<=lx2;y3++){ if(rowR[y3]>lipR){ lipR=rowR[y3]; lipY=y3; } }
  var faceAvg=(function(){ var r=xaRegion(img,x0,y0,W,H); return r; })();
  /* 三停 */
  var T1=Math.max(1,browY-y0), T2=Math.max(1,noseY-browY), T3=Math.max(1,(y0+H)-noseY);
  var tmin=Math.min(T1,T2,T3), tmax=Math.max(T1,T2,T3);
  /* 额宽、发际 */
  var topW=0,tn=0; for(var y4=0;y4<Math.round(H*0.1);y4++){ topW+=B.rowW[y4]||0; tn++; }
  topW=tn?topW/tn:maxW;
  var neckW=0,cn=0; for(var y5=Math.round(H*0.9);y5<H;y5++){ neckW+=B.rowW[y5]||0; cn++; }
  neckW=cn?neckW/cn:maxW;
  var cwVar=(function(){ var a=[],i;for(i=0;i<H*0.12;i++) a.push(B.rowW[i]||0);
    var m=a.reduce(function(p,c){return p+c;},0)/a.length;
    var v=a.reduce(function(p,c){return p+(c-m)*(c-m);},0)/a.length;
    return Math.sqrt(v)/(m||1); })();
  /* 额纹：额区暗横线数 */
  var fw=fwCount(rowL,y0+Math.round(H*0.05),Math.max(y0+4,browY-2),faceAvg.L);
  /* 眉长 */
  var browLen=xaDarkRun(img,x0,y0+H,browY,browL,W);
  /* 眼区 */
  var eyeY=browY+Math.round(H*0.09), eyeReg=xaRegion(img,x0+W*0.1,eyeY-H*0.05,W*0.8,H*0.1);
  var eyeGrad=xaGrad(img,x0+W*0.1,(eyeY-H*0.05)|0,(x0+W*0.9)|0,(eyeY+H*0.05)|0);
  /* 鼻梁亮度、鼻翼宽、鼻头 */
  var noseCol=xaRegion(img,x0+W*0.42,browY,W*0.16,noseY-browY);
  var noseTip=xaRegion(img,x0+W*0.35,noseY-H*0.06,W*0.3,H*0.12);
  var alarW=(B.rowW[noseY-y0]||maxW);
  /* 唇厚、口角 */
  var lipReg=xaRegion(img,x0+W*0.12,lipY-H*0.05,W*0.76,H*0.1);
  var lipThick=lipThickPix(rowR,lipY,faceAvg.R-faceAvg.G);
  /* 耳：最宽行位置 */
  var widestY=0; for(var y6=0;y6<H;y6++) if(B.rowW[y6]>maxW*0.98){ widestY=y6; break; }
  /* 印堂 */
  var yinReg=xaRegion(img,x0+W*0.4,browY-H*0.05,W*0.2,H*0.1);
  var yinDark=yinReg?(faceAvg.L-yinReg.L):0;
  var red=(faceAvg.R-faceAvg.G);
  var feats=[], why=[];
  /* 脸型 */
  var narrow=neckW/maxW, topR=topW/maxW;
  var faceType;
  if(topR<0.72 && narrow>0.55) faceType='火形脸（上尖下阔）';
  else if(aspect<0.70) faceType='木形脸（长方清秀）';
  else if(aspect>=0.86 && narrow>0.42) faceType='水形脸（圆润柔和）';
  else if(aspect>=0.76) faceType='土形脸（方圆厚重）';
  else faceType='金形脸（方正端方）';
  feats.push(faceType);
  why.push('面宽/面高 '+aspect.toFixed(2)+'、额宽比 '+topR.toFixed(2)+'、颏宽比 '+narrow.toFixed(2)+' → '+faceType);
  /* 三停 */
  if(tmax/tmin<1.28) feats.push('三停均等');
  else if(tmax===T1) feats.push('上停长（额高）');
  else if(tmax===T2) feats.push('中停长（眉眼鼻段）');
  else feats.push('下停长（口颏段）');
  why.push('三停 额'+T1+'／中'+T2+'／下'+T3+'（像素）→ '+feats[feats.length-1]);
  /* 额 */
  if(topR>=0.78) feats.push('额宽广明润'); else if(topR<=0.55) feats.push('额窄而低');
  if(fw>=2) feats.push('额有横纹');
  if(cwVar<0.09) feats.push('发际整齐'); else if(cwVar>0.35) feats.push('发际参差');
  why.push('额宽比 '+topR.toFixed(2)+'、额横纹 '+fw+' 条、发际起伏 '+cwVar.toFixed(2));
  /* 眉 */
  var browDark=(faceAvg.L-browL);
  if(browDark>=20) feats.push('眉浓而顺'); else if(browDark<=9) feats.push('眉淡而稀');
  if(browLen>=0.5) feats.push('眉长过目'); else if(browLen<=0.3) feats.push('眉短不过目');
  why.push('眉区比面均暗 '+browDark.toFixed(0)+' 级、眉横跨占面宽 '+(browLen*100).toFixed(0)+'%');
  /* 眼 */
  if(eyeReg && eyeGrad>=22) feats.push('眼神清亮'); else if(eyeGrad<=11) feats.push('眼神浑浊');
  var eyeSpan=eyeWide(img,x0,eyeY,W,H);
  if(eyeSpan>=0.16) feats.push('眼大而圆'); else if(eyeSpan>=0.08) feats.push('眼细而长');
  why.push('眼区纹理能量 '+eyeGrad.toFixed(0)+'、眼裂占面宽 '+(eyeSpan*100).toFixed(0)+'%');
  /* 鼻 */
  var noseHi=noseCol?noseCol.L-faceAvg.L:0;
  if(noseHi>=10) feats.push('鼻梁挺直'); else if(noseHi<=3) feats.push('鼻梁低陷');
  if(noseTip && noseTipL(noseTip,faceAvg)>0) feats.push('鼻头有肉');
  if(alarW/maxW>=0.62) feats.push('鼻翼丰厚');
  why.push('鼻梁亮度差 '+noseHi.toFixed(0)+'、鼻底宽占面宽 '+(alarW/maxW*100).toFixed(0)+'%');
  /* 口 */
  if(lipThick>=0.55) feats.push('口形方正唇厚'); else feats.push('唇薄口小');
  /* 口角属表情，静态照片测不准，不作自动断，留人工勾选 */
  why.push('唇区红行占唇带 '+(lipThick*100).toFixed(0)+'%');
  /* 颏 */
  if(narrow>=0.38) feats.push('颏（下巴）圆厚'); else feats.push('颏尖而削');
  /* 耳 */
  if(widestY < (browY-y0)-H*0.06) feats.push('耳高过眉');
  /* 气色 */
  if(faceAvg.L>=145 && red>=14) feats.push('面色明润');
  else if(faceAvg.L<112 || red<8) feats.push('面色晦暗');
  if(noseTip && (noseTip.L-faceAvg.L)>=12) feats.push('准头（鼻头）明亮');
  if(yinDark<=6) feats.push('印堂（两眉间）开阔'); else feats.push('印堂有纹或暗');
  why.push('全脸亮度 '+faceAvg.L.toFixed(0)+'、红润度 '+red.toFixed(0)+'、印堂暗度 '+yinDark.toFixed(0));
  return {feats:feats,why:why,ok:true};
}
function max(a,b){ return a>b?a:b; }
function noseTipL(r,avg){ return r.L-avg.L; }
function fwCount(rowL,y1,y2,baseL){
  var c=0;
  for(var y=y1;y<y2;y++){
    var a=rowL[y-2]||0,b=rowL[y+2]||0;
    if(baseL-rowL[y]>7 && rowL[y]<(a+b)/2-4) c++;
  }
  return c>=2?Math.round(c/2):0;
}
function xaDarkRun(img,x0,y0H,y,browL,W){
  var x1=x0, x2=x0+W, run=0, s=-1, e=-1;
  for(var x=x1;x<x2;x++){
    var i=(y*img.w+x)*4, l=0.299*img.d[i]+0.587*img.d[i+1]+0.114*img.d[i+2];
    if(l<browL-8){ if(s<0) s=x; e=x; }
  }
  return (s>=0&&e>s)?((e-s+1)/W):0;
}
function eyeWide(img,x0,y,W,H){
  var best=0;
  for(var yy=y-3;yy<=y+3;yy++){
    var base=0,n=0,x;
    for(x=x0;x<x0+W;x++){ var i=(yy*img.w+x)*4; base+=(0.299*img.d[i]+0.587*img.d[i+1]+0.114*img.d[i+2]); n++; }
    base=base/Math.max(1,n);
    var run=0,maxRun=0;
    for(x=x0;x<x0+W;x++){
      var i2=(yy*img.w+x)*4, l2=0.299*img.d[i2]+0.587*img.d[i2+1]+0.114*img.d[i2+2];
      if(l2<base-14){ run++; if(run>maxRun) maxRun=run; } else run=0;
    }
    if(maxRun/W>best) best=maxRun/W;
  }
  return best;
}
function lipThickPix(rowR,lipY,baseRed){
  var c=0;
  for(var y=lipY-7;y<=lipY+7;y++){ if((rowR[y]||0)>baseRed+1) c++; }
  return c/15;   /* 0~1，唇区红行占总行区间比例 */
}
function xaCornerUp(img,x0,lipY,W,H){
  var half=Math.round(H*0.08);
  function topRedY(x){
    var best=-999, by=-1;
    for(var y=lipY-half;y<=lipY+half;y++){
      var i=(y*img.w+x)*4, red=img.d[i]-img.d[i+1];
      if(red>best){ best=red; by=y; }
    }
    return by;
  }
  var xl=Math.round(x0+W*0.2), xm=Math.round(x0+W*0.5), xr=Math.round(x0+W*0.8);
  var a=topRedY(xl), b2=topRedY(xm), c=topRedY(xr);
  if(a<0||b2<0||c<0) return 0;
  return (((a+c)/2)-b2)/(H*0.05);   /* 正=口角高于唇中（上扬） */
}

/* ---------- 手相 ---------- */
function xaHand(img){
  var L=xaSkin(img.d,img.w,img.h), B=xaBlob(L,img.w,img.h);
  if(!B) return {err:'未能在照片中找到手掌肤色区域。请掌心朝上、平铺在手边或桌面，光线均匀，重新拍一张。'};
  var W=B.W,H=B.H,maxW=0; for(var k=0;k<H;k++) if(B.rowW[k]>maxW) maxW=B.rowW[k];
  var aspect=maxW/H;
  var fill=B.area/(W*H);
  /* 掌指分界：自上而下第一次宽度骤增（>1.35 倍）处为指根线 */
  var fingerLine=Math.round(H*0.3), i;
  for(i=1;i<H;i++){
    if(B.rowW[i]>maxW*0.62 && B.rowW[i]>B.rowW[Math.max(0,i-4)]*1.25){ fingerLine=i; break; }
  }
  var fingerRatio=fingerLine/H;
  var topW=mean(B.rowW,0,Math.max(1,fingerLine));
  var botW=mean(B.rowW,Math.round(H*0.6),H);
  var reg=xaRegion(img,B.x0,B.y0,W,H);
  var handType;
  var fingerW=mean(B.rowW,0,Math.max(1,fingerLine))/maxW;   /* 指段宽占掌宽 */
  var tipW=(B.rowW[0]||0)/maxW;
  if(fingerRatio>=0.42 && aspect<0.7) handType='木形手';
  else if(fingerRatio<=0.3 && aspect>=0.6) handType='金形手';
  else if(fill>=0.6 && aspect>=0.72) handType='土形手';
  else if(fingerW<0.45 && tipW<0.18 && aspect>=0.55) handType='火形手';
  else if(fill>=0.45 && aspect>=0.68) handType='水形手';
  else handType='木形手';
  var feats=['掌形（五行手型）|'+handType], why=[];
  why.push('掌宽/掌高 '+aspect.toFixed(2)+'、掌面填充率 '+(fill*100).toFixed(0)+'%、指段宽占掌宽 '+(fingerW*100).toFixed(0)+'%、指段长占掌高 '+(fingerRatio*100).toFixed(0)+'%');
  /* 掌色 */
  var red=reg?(reg.R-reg.G):0, lum=reg?reg.L:120;
  if(red>=16 && lum>=125) feats.push('掌色与掌质|掌色红润');
  else if(lum>=168 && red<10) feats.push('掌色与掌质|掌色苍白');
  if(fill>=0.55) feats.push('掌色与掌质|掌肉厚实');
  else if(fill<=0.38) feats.push('掌色与掌质|掌薄而硬');
  why.push('掌区亮度 '+lum.toFixed(0)+'、红润度 '+red.toFixed(0));
  /* 纹线：掌心梯度 */
  var cx1=(B.x0+W*0.2)|0, cx2=(B.x0+W*0.8)|0, cy1=(B.y0+H*0.22)|0, cy2=(B.y0+H*0.78)|0;
  var g=xaGrad(img,cx1,cy1,cx2,cy2);
  var rows=xaLineRows(img,cx1,cy1,cx2,cy2);
  var cols=xaLineCols(img,cx1,cy1,cx2,cy2);
  why.push('掌心纹理能量 '+g.toFixed(0)+'、掌横线 '+rows+' 条、掌纵线 '+cols+' 条、指根线位于掌高 '+(fingerRatio*100).toFixed(0)+'%');
  feats.push('生命线（地纹）|'+(cols>=1 && g>=10 ? '生命线深长清晰' : (g<6?'生命线短浅':'生命线末端分叉多')));
  feats.push('智慧线（人纹）|'+(rows>=2 && g>=12 ? '智慧线平直有力' : '智慧线断续'));
  feats.push('感情线（天纹）|'+(rows>=1 ? (g>=18?'感情线深长上翘':'感情线平直至中指') : '感情线短且浅'));
  feats.push('事业线与其他|'+(cols>=2 && g>=12 ? '事业线自掌根直上' : '事业线中段起'));
  if(fill>=0.5 && aspect>=0.72) feats.push('事业线与其他|掌丘饱满（拇指根、小指下）');
  return {feats:feats,why:why,ok:true};
}
function mean(a,s,e){ var t=0,n=0; for(var i=Math.max(0,s);i<Math.min(a.length,e);i++){ t+=a[i]; n++; } return n?t/n:0; }
function BotRound(B){ return (B.rowW[B.H-1]||0)>0 && B.rowW[Math.round(B.H*0.8)]>0; }
function xaLineRows(img,x1,y1,x2,y2){
  var cnt=0, on=false;
  for(var y=y1;y<y2;y++){
    var hit=0,n=0;
    for(var x=x1;x<x2;x++){
      var i=(y*img.w+x)*4;
      var gy=Math.abs(xaL(img,x,y+2)-xaL(img,x,y-2));
      if(gy>14) hit++;
      n++;
    }
    var r=hit/(n||1);
    if(r>0.18 && !on){ cnt++; on=true; }
    if(r<=0.1) on=false;
  }
  return cnt;
}
function xaLineCols(img,x1,y1,x2,y2){
  var cnt=0, on=false;
  for(var x=x1;x<x2;x++){
    var hit=0,n=0;
    for(var y=y1;y<y2;y++){
      var i=(y*img.w+x)*4;
      var gx=Math.abs(xaL(img,x+2,y)-xaL(img,x-2,y));
      if(gx>14) hit++;
      n++;
    }
    var r=hit/(n||1);
    if(r>0.18 && !on){ cnt++; on=true; }
    if(r<=0.1) on=false;
  }
  return cnt;
}

/* ---------- 自动勾选 + 输出 ---------- */
function xsSetCheck(which,names){
  var data=which==='hand'?XS_HAND:XS_FACE, boxId=which==='hand'?'xsHandBox':'xsFaceBox';
  var box=document.getElementById(boxId); if(!box) return 0;
  box.querySelectorAll('input[type=checkbox]').forEach(function(c){c.checked=false;});
  var picked=0, used={};
  /* names 形如 '组名|选项名' 或纯选项名 */
  names.forEach(function(nm){
    var gname=null,oname=nm;
    if(nm.indexOf('|')>=0){ var sp=nm.split('|'); gname=sp[0]; oname=sp[1]; }
    if(used[oname]) return;
    data.forEach(function(grp,gi){
      if(gname && grp.g.indexOf(gname)<0) return;
      grp.opts.forEach(function(o,oi){
        if(o[0]===oname){
          var cb=box.querySelector('input[data-k="'+(which[0]==='h'&&which==='hand'?'h':'f')+gi+'_'+oi+'"]');
          if(cb && !used[oname]){ cb.checked=true; picked++; used[oname]=1; }
        }
      });
    });
  });
  return picked;
}
function xsOutShow(which,res){
  var out=document.getElementById(which==='hand'?'xsHandOut':'xsFaceOut');
  var box=document.getElementById(which==='hand'?'xsHandBox':'xsFaceBox');
  if(!out) return;
  if(res.err){ out.innerHTML='<div class="zt-warn">'+res.err+'</div>'; return; }
  var r=which==='hand'?xsPick('xsHandBox',XS_HAND):xsPick('xsFaceBox',XS_FACE);
  var t=(which==='hand'?'手相':'面相');
  out.innerHTML='<div class="xs-res"><b>'+t+'自动断语（本机测出 '+r.length+' 项特征）</b><br><br>'+
    r.map(function(x,i){return (i+1)+'. '+x;}).join('<br><br>')+'</div>'+
    '<div class="xs-base"><b>测算依据（像素测量值）</b><br>'+res.why.join('<br>')+'</div>'+
    '<div class="zz-note">自动分析由本机 canvas 测量照片中的轮廓比例、明暗与纹理密度得出，再对应相书条目，<b>非人脸识别模型</b>，不做身份识别；照片不上传、不保存。相术据《麻衣神相》《神相全编》系民间相书整理，一相不独断，仅供娱乐与民俗参考。</div>';
  if(box) box.style.display='none';
}
function xsAuto(inp,which){
  var f=inp.files&&inp.files[0]; if(!f) return;
  var img=document.getElementById(which==='hand'?'xsHandImg':'xsFaceImg');
  var out=document.getElementById(which==='hand'?'xsHandOut':'xsFaceOut');
  if(out) out.innerHTML='<div class="zt-hint">正在本机测算……</div>';
  onceImg(img,f,function(){
    var im=document.getElementById(which==='hand'?'xsHandImg':'xsFaceImg');
    var parsed;
    try{ parsed=xaCanvas(im,280); }catch(e){ var o=document.getElementById(which==='hand'?'xsHandOut':'xsFaceOut'); if(o) o.innerHTML='<div class="zt-warn">照片读取失败，请换一张（JPG/PNG）。</div>'; return; }
    var res=which==='hand'?xaHand(parsed):xaFace(parsed);
    if(!res.err){
      var picked=xsSetCheck(which,res.feats);
      if(!picked){ res.err='照片已读到，但特征匹配失败，请换一张更正面、更清晰的照片。'; }
    }
    xsOutShow(which,res);
  });
}
function onceImg(img,f,cb){
  if(img.dataset.url){ try{URL.revokeObjectURL(img.dataset.url);}catch(e){} }
  var u=URL.createObjectURL(f);
  img.dataset.url=u;
  img.onload=function(){ img.onload=null; cb(); };
  img.src=u; img.style.display='block';
}

/* ---------- 摄像头取景 ---------- */
var XS_CAM={stream:null,which:null};
function xsCam(which){
  var box=document.getElementById(which==='hand'?'xsHandCam':'xsFaceCam');
  if(!box) return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    box.innerHTML='<div class="zt-warn">当前浏览器或非 https 打开时不支持直接调用摄像头，请用上面的“拍照／导入”按钮。</div>';
    return;
  }
  var v=document.createElement('video');
  v.setAttribute('playsinline',''); v.setAttribute('autoplay',''); v.style.cssText='width:100%;max-width:320px;border-radius:10px;background:#000';
  box.innerHTML='';
  box.appendChild(v);
  var bar=document.createElement('div'); bar.className='zt-row';
  bar.innerHTML='<button class="zt-btn" data-a="shot">拍下并测算</button><button class="zt-btn" data-a="off">关闭</button>';
  box.appendChild(bar);
  var fs=which==='hand'?{facingMode:'environment'}:{facingMode:'user'};
  navigator.mediaDevices.getUserMedia({video:fs,audio:false}).then(function(st){
    XS_CAM.stream=st; XS_CAM.which=which; v.srcObject=st; v.play();
    bar.querySelector('[data-a=shot]').onclick=function(){
      var c=document.createElement('canvas');
      var w=v.videoWidth||640,h=v.videoHeight||480;
      c.width=w;c.height=h; c.getContext('2d').drawImage(v,0,0,w,h);
      var img=document.getElementById(which==='hand'?'xsHandImg':'xsFaceImg');
      var out=document.getElementById(which==='hand'?'xsHandOut':'xsFaceOut');
      if(img){ if(img.dataset.url){try{URL.revokeObjectURL(img.dataset.url);}catch(e){}}
        img.dataset.url=c.toDataURL('image/jpeg',0.9); img.src=img.dataset.url; img.style.display='block'; }
      if(out) out.innerHTML='<div class="zt-hint">正在本机测算……</div>';
      var parsed=xaCanvas(img,280);
      var res=which==='hand'?xaHand(parsed):xaFace(parsed);
      if(!res.err){ var pk=xsSetCheck(which,res.feats); if(!pk) res.err='测到的特征不足以匹配条目，请调整距离与光线重拍。'; }
      xsOutShow(which,res);
      xsCamOff();
    };
    bar.querySelector('[data-a=off]').onclick=xsCamOff;
  }).catch(function(e){
    box.innerHTML='<div class="zt-warn">无法打开摄像头（'+(e&&e.name||'未知')+'）。线上 https 打开时可用；本地文件或浏览器禁权时，请用“拍照／导入”。</div>';
  });
}
function xsCamOff(){
  if(XS_CAM.stream){ try{ XS_CAM.stream.getTracks().forEach(function(t){t.stop();}); }catch(e){} XS_CAM.stream=null; }
  ['xsHandCam','xsFaceCam'].forEach(function(id){ var b=document.getElementById(id); if(b) b.innerHTML=''; });
}
function xsManual(which){
  var box=document.getElementById(which==='hand'?'xsHandBox':'xsFaceBox');
  if(!box) return;
  box.style.display=(box.style.display==='none'||!box.style.display)?'block':'none';
}
function xsRedo(which){
  var inp=document.getElementById(which==='hand'?'xsHandFile':'xsFaceFile');
  if(inp){ inp.value=''; inp.click(); }
}

/* ---------- 清空（覆盖旧版，避免空 src 触发图片报错） ---------- */
function xsClear(which){
  var box=document.getElementById(which==='hand'?'xsHandBox':'xsFaceBox');
  if(box) box.querySelectorAll('input[type=checkbox]').forEach(function(c){c.checked=false;});
  var out=document.getElementById(which==='hand'?'xsHandOut':'xsFaceOut'); if(out) out.innerHTML='';
  var img=document.getElementById(which==='hand'?'xsHandImg':'xsFaceImg');
  if(img){
    if(img.dataset.url){ try{URL.revokeObjectURL(img.dataset.url);}catch(e){} delete img.dataset.url; }
    img.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    img.style.display='none';
  }
  xsCamOff();
}


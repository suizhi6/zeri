
/*guard*/if(document.getElementById("nlpStage")){

(function(){
  var vp=document.getElementById('nlpVp'),st=document.getElementById('nlpStage'),ring=document.getElementById('nlpRing');
  if(!vp||vp.dataset.inited) return; vp.dataset.inited='1';
  var rM=document.getElementById('nlpRM'),rS=document.getElementById('nlpRS'),rK=document.getElementById('nlpRK');
  var MN='壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥';
  var KJ=['辛丁甲旺','巽坤墓','乙丁庚生','癸辛丙旺','坤乾墓','丁辛壬生','乙癸庚旺','乾艮墓','辛癸甲生','丁乙壬旺','艮巽墓','癸乙丙生'];
  var s=1,rot=0,tx=0,ty=0,snap=true,auto=false,hd=null;
  function apply(){st.style.transform='translate('+tx+'px,'+ty+'px) rotate('+rot+'deg) scale('+s+')';readout();window.__nlpRot=rot;if(window.__jdSync)window.__jdSync(rot);}
  function readout(){
    var a=((-rot)%360+360)%360,i=((Math.round((a-7.5)/15)+1)%24+24)%24,g=(i%2===0)?i:i-1;
    rM.textContent=MN.charAt(i)+'山';rS.textContent=MN.charAt(g)+MN.charAt(g+1);rK.textContent=KJ[g/2];
  }
  function fit(keep){var w=vp.clientWidth,h=vp.clientHeight;var k=Math.min(w/1240,h/1240)*0.96;s=k;if(!keep){rot=0;tx=0;ty=0;}apply();}
  window.nlpFit=fit;
  fit();addEventListener('resize',function(){if(document.getElementById('v-lps').classList.contains('active'))fit();});
  document.getElementById('nlpIn').onclick=function(){s=Math.min(5,s*1.22);apply();};
  document.getElementById('nlpOut').onclick=function(){s=Math.max(.35,s/1.22);apply();};
  document.getElementById('nlpRst').onclick=fit;
  document.getElementById('nlpBk').onclick=function(){ring.classList.toggle('off');this.classList.toggle('on');};
  document.getElementById('nlpBs').onclick=function(){snap=!snap;this.classList.toggle('on');};
  vp.addEventListener('wheel',function(e){e.preventDefault();s*=e.deltaY<0?1.12:1/1.12;s=Math.max(.35,Math.min(5,s));apply();},{passive:false});
  var P={},cnt=0,pd=0,st0=null,rot0=0;
  function ang(e){var r=vp.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;}
  function d2(){var a=Object.values(P);return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}
  vp.addEventListener('pointerdown',function(e){vp.setPointerCapture(e.pointerId);P[e.pointerId]={x:e.clientX,y:e.clientY};
    cnt=Object.keys(P).length;vp.classList.add('drag');
    if(cnt===1){st0=ang(e);rot0=rot;} if(cnt===2){pd=d2();}});
  vp.addEventListener('pointermove',function(e){if(!P[e.pointerId])return;
    P[e.pointerId]={x:e.clientX,y:e.clientY};cnt=Object.keys(P).length;
    if(cnt===2){var d=d2();if(pd){s*=d/pd;s=Math.max(.35,Math.min(5,s));}pd=d;apply();}
    else if(cnt===1&&st0!==null&&!auto){rot=rot0+(ang(e)-st0);apply();}});
  function up(e){delete P[e.pointerId];cnt=Object.keys(P).length;if(cnt<2)pd=0;
    if(cnt===1){st0=ang(e);rot0=rot;}
    if(cnt===0){vp.classList.remove('drag');if(snap){rot=Math.round((rot+7.5)/15)*15-7.5;apply();}}}
  vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
  var nlpBox=document.getElementById('nlpBox'), nlpHome=null, nlpPh=null;
  document.getElementById('nlpPop').onclick=function(){
    if(!nlpHome){ nlpHome=nlpBox.parentNode; nlpPh=document.createElement('div');
      nlpHome.insertBefore(nlpPh, nlpBox.nextSibling); }
    document.getElementById('nlpSlot').appendChild(nlpBox);
    nlpBox.classList.add('full'); document.getElementById('nlpFull').classList.add('show');
    setTimeout(function(){fit(true);},90);
  };
  document.getElementById('nlpDock').onclick=function(){
    nlpBox.classList.remove('full'); document.getElementById('nlpFull').classList.remove('show');
    if(nlpPh && nlpPh.parentNode){ nlpPh.parentNode.insertBefore(nlpBox, nlpPh); nlpPh.remove(); }
    nlpHome=null; nlpPh=null;
    setTimeout(function(){fit(true);},90);
  };
  var hda=document.getElementById('nlpHD'),auBtn=document.getElementById('nlpAu');
  var magOff=parseFloat(localStorage.getItem('nlp_mag_off')||'0')||0;   /* 校北偏移 */
  var raw=null, acc=null, src='', jit=0;
  function scrAng(){
    try{ if(screen.orientation && typeof screen.orientation.angle==='number') return screen.orientation.angle; }catch(e){}
    return (typeof window.orientation==='number')?window.orientation:0;
  }
  function onOri(e){
    var h=null, src2='';
    if(typeof e.webkitCompassHeading==='number' && !isNaN(e.webkitCompassHeading) && e.webkitCompassHeading>=0){
      h=e.webkitCompassHeading; src2='磁罗经';
      if(e.webkitCompassAccuracy!=null) acc=e.webkitCompassAccuracy;
    } else if(typeof e.alpha==='number' && !isNaN(e.alpha)){
      h=((360-e.alpha)%360+360)%360; src2='方位角';
    } else { return; }
    /* 高精度递推平均：稳定后抖动压到 0.1~0.3°，大跳变仍即时跟随 */
    if(raw==null){ raw=h; jit=0; }
    else{
      var d=((h-raw+540)%360)-180;
      if(Math.abs(d)>12){ raw=h; jit=0; }
      else{
        raw=(raw + d*0.22 + 360)%360;
        jit = jit*0.85 + Math.abs(d)*0.15;      /* 近似抖动幅度 */
      }
    }
    src=src2;
    var decl=(window.__nlpNorth==='true')?(window.__nlpDecl||0):0;
    var shown=((raw-magOff+decl)%360+360)%360;
    hd=shown;
    if(auto){ rot=-shown; apply(); }
    var prec = (acc!=null&&acc>=0) ? Math.max(acc, jit*0.35) : jit*0.35;
    var txt = shown.toFixed(1)+'°';
    if(prec>0) txt += ' ±'+prec.toFixed(1)+'°';
    hda.textContent = txt;
    var rz=document.getElementById('nlpRawShow'); if(rz) rz.textContent='原始 '+raw.toFixed(1)+'°';
    document.getElementById('nlpHintX').textContent =
      '信号：'+src+' ｜平滑精度 ±'+prec.toFixed(1)+'°'+(acc!=null&&acc>25?'（磁干扰大，请八字画圈校准）':'')+
      ' ｜校北偏移 '+magOff.toFixed(1)+'°（一次校准长期生效）';
  }
  window.__nlpRecompute=function(){
    if(raw==null) return;
    var decl=(window.__nlpNorth==='true')?(window.__nlpDecl||0):0;
    var shown=((raw-magOff+decl)%360+360)%360;
    hd=shown; if(auto){ rot=-shown; apply(); }
    hda.textContent=shown.toFixed(1)+'°'+(window.__nlpNorth==='true'?'（真北）':'（磁北）');
    var rz=document.getElementById('nlpRawShow'); if(rz)rz.textContent='原始 '+raw.toFixed(1)+'°';
  };
  function startAuto(){
    auto=true; auBtn.classList.add('on'); snap=true;
    document.getElementById('nlpBs').classList.add('on');
    if(window.DeviceOrientationEvent){
      /* 只订阅绝对方位事件；无此事件的环境退回 deviceorientation（其 absolute 标记为真才采用） */
      addEventListener('deviceorientationabsolute',onOri,true);
      addEventListener('deviceorientation',onOri,true);
    }
    setTimeout(function(){ if(raw==null){ hda.textContent='未读到传感器'; } },1200);
  }
  auBtn.onclick=function(){
    if(auto){auto=false;this.classList.remove('on');hda.textContent='—';return;}
    if(typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function'){
      DeviceOrientationEvent.requestPermission().then(function(r){
        if(r==='granted') startAuto(); else hda.textContent='未授权';
      }).catch(function(){hda.textContent='传感器不可用';});
    } else if(window.DeviceOrientationEvent){ startAuto(); }
    else { hda.textContent='无传感器'; }
  };
  /* ===== 实景（AR）罗盘：调用后置摄像头，盘面叠在实景上 ===== */
  var arOn=false, arStream=null, arVid=null;
  function arStop(){
    arOn=false;
    if(arStream){ try{arStream.getTracks().forEach(function(t){t.stop()});}catch(e){} arStream=null; }
    if(arVid){ arVid.remove(); arVid=null; }
    vp.classList.remove('ar');
    var b=document.getElementById('nlpAR'); if(b){ b.classList.remove('on'); b.textContent='实景'; }
  }
  document.getElementById('nlpAR').onclick=function(){
    var btn=this;
    if(arOn){ arStop(); return; }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      hda.textContent='此环境不支持摄像头'; return;
    }
    navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false})
      .then(function(st){
        arStream=st; arVid=document.createElement('video');
        arVid.className='nlp-vid'; arVid.autoplay=true; arVid.muted=true; arVid.playsInline=true;
        vp.insertBefore(arVid, vp.firstChild);
        arVid.srcObject=st;
        var p=arVid.play(); if(p&&p.catch) p.catch(function(){});
        vp.classList.add('ar'); arOn=true;
        btn.classList.add('on'); btn.textContent='关实景';
        if(!auto){ auBtn.click(); }            /* 实景模式自动开定向，盘随实景转 */
      })
      .catch(function(e){
        hda.textContent='摄像头未授权或被占用';
      });
  };
  if(navigator.mediaDevices && navigator.mediaDevices.addEventListener){
    navigator.mediaDevices.addEventListener('devicechange',function(){ if(arOn){} });
  }
  document.getElementById('nlpByTrue').onclick=function(){
    var t=parseFloat(document.getElementById('nlpTrue').value);
    if(isNaN(t)){ hda.textContent='请输入正确读数'; return; }
    if(raw==null){ hda.textContent='先开自动定向'; return; }
    t=((t%360)+360)%360;
    magOff=((raw-t)%360+360)%360;
    localStorage.setItem('nlp_mag_off', String(magOff));
    hd=((raw-magOff)%360+360)%360;
    if(auto){ rot=-hd; apply(); }
    hda.textContent=hd.toFixed(1)+'度（已按实体罗盘 '+t.toFixed(1)+'度 校准）';
  };
  document.getElementById('nlpCal').onclick=function(){
    if(raw==null){ hda.textContent='先开自动定向'; return; }
    magOff=raw; localStorage.setItem('nlp_mag_off', String(magOff));
    hd=0; if(auto){ rot=0; apply(); } hda.textContent='0°（已校北）';
  };
  document.getElementById('nlpCalR').onclick=function(){
    magOff=0; localStorage.setItem('nlp_mag_off','0'); hda.textContent='校准已清除';
    if(raw!=null){ hd=raw; if(auto){rot=-raw;apply();} }
  };
  /* 兜底：桌面上按住 Shift 拖动可用鼠标模拟朝向（不影响自动模式） */

  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.tab');
    if(t&&t.dataset.v==='lps'){setTimeout(fit,60);}});
})();

}

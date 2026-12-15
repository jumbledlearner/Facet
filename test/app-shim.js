// This is what lets FaceT run on its own. It gives the app the same `acubemy` interface the plugin uses,
// but talks to the cube over Web Bluetooth using the open source gan-web-bluetooth library (GAN Gen2/Gen3/Gen4 cubes).
(function(){
  const LIB_URL='https://esm.sh/gan-web-bluetooth@3.0.2';
  const SOLVED='UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';
  const L={ready:[],move:[],gyro:[],state:[],dev:[]};
  // remember the last state the cube was in, so after a refresh FaceT shows that until the real cube connects. FaceTest keeps its own
  const STATE_KEY=/\/test\//.test(location.pathname)?'cs.state.test':'cs.state.v1';
  function loadState(){ try{ const f=localStorage.getItem(STATE_KEY); return /^[URFDLB]{54}$/.test(f||'')?f:SOLVED; }catch(e){ return SOLVED; } }
  function keepState(f){ facelets=f; try{ localStorage.setItem(STATE_KEY,f); }catch(e){} }
  let known=false; // has the cube told us its real state since it connected?
  let facelets=loadState(), quat=null, cal=null, conn=null, sub=null, device={connected:false,deviceName:'',hasGyro:false}, reqT=null;
  const emit=(k,v)=>L[k].forEach(f=>{ try{ f(v); }catch(e){ console.error(e); } });
  const on=k=>f=>{ L[k].push(f); return ()=>{ L[k]=L[k].filter(x=>x!==f); }; };
  // quaternion helpers
  const qmul=(a,b)=>({w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z, x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y, y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x, z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w});
  const qinv=q=>({w:q.w,x:-q.x,y:-q.y,z:-q.z});
  // GAN reports its own axes; map them to Y up, Z front, X right (same frame acubemy uses)
  const toFrame=q=>({x:q.x,y:q.z,z:-q.y,w:q.w});
  const rel=q=>cal?qmul(qinv(cal),q):q;
  function setDevice(d){ device=Object.assign({},device,d); emit('dev',device); }

  // Load the library early (page start), so the Connect tap goes straight to Chrome's Bluetooth
  // picker (it must happen within a few seconds of the tap) and the service worker caches it for offline use.
  let libP=null;
  const loadLib=()=>libP||(libP=import(LIB_URL).catch(e=>{ libP=null; throw e; }));

  // MAC address. The library asks us first (isFallback=false), then tries automatic detection,
  // then asks again (isFallback=true). So: use a saved MAC straight away, otherwise let automatic
  // detection run, and only show the box if that fails.
  const macKey=dev=>'cs.mac.'+(dev&&dev.name||'');
  const savedMac=dev=>{ try{ return localStorage.getItem(macKey(dev))||null; }catch(e){ return null; } };
  function askMac(dev,isFallback){
    if(!isFallback) return Promise.resolve(savedMac(dev));
    return new Promise(res=>{
      const box=document.getElementById('macBox'); if(!box){ res(null); return; }
      box.hidden=false; document.getElementById('macMsg').textContent='Automatic detection failed for '+(dev&&dev.name||'your cube')+'. ';
      const inp=document.getElementById('macIn'); inp.value=savedMac(dev)||''; inp.focus();
      document.getElementById('macOk').onclick=()=>{ const v=inp.value.trim().toUpperCase();
        if(v && !/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(v)){ document.getElementById('macMsg').textContent='That should look like AB:12:CD:34:EF:56. '; return; }
        box.hidden=true; try{ if(v) localStorage.setItem(macKey(dev),v); }catch(e){} res(v||null); };
      document.getElementById('macCancel').onclick=()=>{ box.hidden=true; res(null); };
    });
  }
  function loadCal(id){ try{ const v=JSON.parse(localStorage.getItem('cs.cal.'+id)||'null'); return v&&typeof v.w==='number'?v:null; }catch(e){ return null; } }
  function forgetMacs(){ try{ Object.keys(localStorage).filter(k=>k.startsWith('cs.mac.')).forEach(k=>localStorage.removeItem(k)); }catch(e){} }

  function dropConn(){ try{ sub&&sub.unsubscribe(); }catch(e){} sub=null; conn=null; clearTimeout(reqT); }
  async function connect(){
    if(!navigator.bluetooth){ throw new Error('This browser has no Bluetooth access. Use Chrome on Android, Windows, Mac or Linux.'); }
    const lib=await loadLib();
    if(conn) disconnect();
    const c=await lib.connectGanCube(askMac);
    conn=c; known=false; quat=null; cal=loadCal(c.deviceMAC||c.deviceName);   // remember the last calibration for this cube
    setDevice({connected:true, hasGyro:false, battery:undefined, deviceName:(c.deviceName||'GAN cube'), mac:c.deviceMAC||''});
    sub=c.events$.subscribe(ev=>{
      if(conn!==c) return;
      if(ev.type==='MOVE'){
        emit('move',{move:ev.move, face:'URFDLB'[ev.face], prime:ev.direction===1, timestamp:ev.localTimestamp??performance.now()});
        clearTimeout(reqT); reqT=setTimeout(()=>{ if(conn===c) c.sendCubeCommand({type:'REQUEST_FACELETS'}).catch(()=>{}); },250);
      } else if(ev.type==='FACELETS'){ known=true; keepState(ev.facelets); emit('state',facelets); }
      else if(ev.type==='GYRO'){ quat=toFrame(ev.quaternion); if(!device.hasGyro) setDevice({hasGyro:true}); emit('gyro',rel(quat)); }
      else if(ev.type==='HARDWARE'){ const d={}; if(ev.gyroSupported!=null) d.hasGyro=!!ev.gyroSupported; if(ev.hardwareName) d.deviceName=ev.hardwareName; setDevice(d); }
      else if(ev.type==='BATTERY'){ setDevice({battery:ev.batteryLevel}); }
      else if(ev.type==='DISCONNECT'){ dropConn(); setDevice({connected:false}); }
    });
    for(const type of ['REQUEST_HARDWARE','REQUEST_FACELETS','REQUEST_BATTERY']){ try{ await c.sendCubeCommand({type}); }catch(e){ console.warn(type,e); } }
    emit('ready',{permissions:['moves','state','gyro'],device});
  }
  function disconnect(){ const c=conn; dropConn(); try{ c&&c.disconnect(); }catch(e){} setDevice({connected:false}); }

  window.acubemy={
    version:'app', SOLVED_FACELETS:SOLVED, FACES:'URFDLB',
    onReady:on('ready'), onMove:on('move'), onGyro:on('gyro'), onStateChange:on('state'), onDeviceChange:on('dev'),
    getDevice:()=>device, getFacelets:()=>facelets, stateKnown:()=>known, getQuaternion:()=>quat&&rel(quat), isSolved:()=>facelets===SOLVED,
    calibrateGyro:()=>{ if(quat){ cal=quat; try{ localStorage.setItem('cs.cal.'+(device.mac||device.deviceName),JSON.stringify(cal)); }catch(e){} } },
    // app only extras
    connect, disconnect, preload:()=>loadLib().then(()=>true,()=>false), forgetMacs,
    markSolved:async()=>{ if(conn){ await conn.sendCubeCommand({type:'REQUEST_RESET'}); await conn.sendCubeCommand({type:'REQUEST_FACELETS'}); } keepState(SOLVED); },
  };
})();

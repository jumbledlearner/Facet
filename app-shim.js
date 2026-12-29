// This is what lets FaceT run on its own. It gives the app the same `acubemy` interface the plugin uses,
// but talks to the cube over Web Bluetooth using the open source smartcube-web-bluetooth library (GAN, MoYu, QiYi, GiiKER and GoCube).
// the library lives in smartcube.js, right next to this file. where it's from and how to rebuild it is at the top of that file
(function(){
  const LIB_URL='./smartcube.js';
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
  let macDev=null; // the cube we last gave a MAC for, so a wrong one can be forgotten
  function askMac(dev,isFallback){
    macDev=dev;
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
  // the library keeps its own copy of the MAC too (smartcube-ble-mac), so clear both
  function forgetMacs(){ try{ Object.keys(localStorage).filter(k=>k.startsWith('cs.mac.')||k.startsWith('smartcube-ble-mac:')).forEach(k=>localStorage.removeItem(k)); }catch(e){} }

  // ---------- smart 2x2 ----------
  // kept completely apart from the 3x3: its own connection, its own turns, its own state. so both can be connected at once,
  // and nothing it does can confuse the 3x3 side. only the 2x2 timer and the guides listen to it
  const SOLVED2='UUUURRRRFFFFDDDDLLLLBBBB';
  const isTwo=c=>/251|MY22/i.test(c.deviceName||'');
  const L2={move:[],state:[],dev:[]}, emit2=(k,v)=>L2[k].forEach(f=>{ try{ f(v); }catch(e){ console.error(e); } });
  let conn2=null, sub2=null, reqT2=null, facelets2=SOLVED2, dev2={connected:false,deviceName:''};
  const setDev2=d=>{ dev2=Object.assign({},dev2,d); emit2('dev',dev2); };
  function drop2(){ try{ sub2&&sub2.unsubscribe(); }catch(e){} sub2=null; conn2=null; clearTimeout(reqT2); }
  async function start2(c){
    if(conn2) disconnect2();
    conn2=c;
    sub2=c.events$.subscribe(ev=>{
      if(conn2!==c) return;
      if(ev.type==='MOVE'){
        const mv=String(ev.move||'').trim(), face=mv[0]||'URFDLB'[ev.face];
        for(let i=0;i<(mv.includes('2')?2:1);i++) emit2('move',{face, prime:mv.includes("'")});
        clearTimeout(reqT2); reqT2=setTimeout(()=>{ if(conn2===c) c.sendCommand({type:'REQUEST_FACELETS'}).catch(()=>{}); },350);
      } else if(ev.type==='FACELETS'){ if((ev.facelets||'').length!==24) return; facelets2=ev.facelets; emit2('state',facelets2); }
      else if(ev.type==='BATTERY') setDev2({battery:ev.batteryLevel});
      else if(ev.type==='DISCONNECT'){ drop2(); setDev2({connected:false}); }
    });
    for(const type of ['REQUEST_HARDWARE','REQUEST_FACELETS','REQUEST_BATTERY']){ try{ await c.sendCommand({type}); }catch(e){ console.warn(type,e); } }
    setDev2({connected:true, deviceName:c.deviceName||'Smart 2x2', battery:undefined});
  }
  function disconnect2(){ const c=conn2; drop2(); try{ c&&c.disconnect(); }catch(e){} setDev2({connected:false}); }

  function dropConn(){ try{ sub&&sub.unsubscribe(); }catch(e){} sub=null; conn=null; clearTimeout(reqT); }
  async function connect(){
    if(!navigator.bluetooth){ throw new Error('This browser has no Bluetooth access. Use Chrome on Android, Windows, Mac or Linux.'); }
    const lib=await loadLib();
    macDev=null;
    let c;
    try{ c=await lib.connectSmartCube(askMac); }
    catch(e){
      // wrong MAC = the cube's data is gibberish and it times out. forget it, so next time you get to type it again
      if(macDev && /MAC|timed out/i.test(String(e&&e.message))){ try{ localStorage.removeItem(macKey(macDev)); }catch(x){} }
      throw e;
    }
    if(isTwo(c)){ await start2(c); return 'two'; } // the 3x3 stays connected if you had one
    if(conn) disconnect(); // swapping to a different 3x3
    const can=c.capabilities||{}; // what this cube can do, not all of them have a gyro or can be reset
    conn=c; known=false; quat=null; cal=loadCal(c.deviceMAC||c.deviceName);   // remember the last calibration for this cube
    setDevice({connected:true, hasGyro:false, battery:undefined, deviceName:(c.deviceName||'Smart cube'), mac:c.deviceMAC||''});
    sub=c.events$.subscribe(ev=>{
      if(conn!==c) return;
      if(ev.type==='MOVE'){
        // read the turn from its name (like R'), not from ev.direction. MoYu numbers its directions differently to GAN
        const mv=String(ev.move||'').trim(), face=mv[0]||'URFDLB'[ev.face];
        for(let i=0;i<(mv.includes('2')?2:1);i++) emit('move',{move:ev.move, face, prime:mv.includes("'"), timestamp:ev.localTimestamp??performance.now()});
        clearTimeout(reqT); if(can.facelets!==false) reqT=setTimeout(()=>{ if(conn===c) c.sendCommand({type:'REQUEST_FACELETS'}).catch(()=>{}); },250);
      } else if(ev.type==='FACELETS'){ if((ev.facelets||'').length!==54) return; known=true; keepState(ev.facelets); emit('state',facelets); }
      else if(ev.type==='GYRO'){ quat=toFrame(ev.quaternion); if(!device.hasGyro) setDevice({hasGyro:true}); emit('gyro',rel(quat)); }
      else if(ev.type==='HARDWARE'){ const d={}; if(ev.gyroSupported!=null) d.hasGyro=!!ev.gyroSupported; if(ev.hardwareName) d.deviceName=ev.hardwareName; setDevice(d); }
      else if(ev.type==='BATTERY'){ setDevice({battery:ev.batteryLevel}); }
      else if(ev.type==='DISCONNECT'){ dropConn(); setDevice({connected:false}); }
    });
    for(const type of ['REQUEST_HARDWARE','REQUEST_FACELETS','REQUEST_BATTERY']){ try{ await c.sendCommand({type}); }catch(e){ console.warn(type,e); } }
    emit('ready',{permissions:['moves','state','gyro'],device});
  }
  function disconnect(){ const c=conn; dropConn(); try{ c&&c.disconnect(); }catch(e){} setDevice({connected:false}); }

  const on2=k=>cb=>{ L2[k].push(cb); };
  window.acubemy={
    two:{ onMove:on2('move'), onState:on2('state'), onDevice:on2('dev'), getDevice:()=>dev2, getFacelets:()=>facelets2, disconnect:disconnect2,
      markSolved:async()=>{ if(conn2){ await conn2.sendCommand({type:'REQUEST_RESET'}); await conn2.sendCommand({type:'REQUEST_FACELETS'}); } } },
    version:'app', SOLVED_FACELETS:SOLVED, FACES:'URFDLB',
    onReady:on('ready'), onMove:on('move'), onGyro:on('gyro'), onStateChange:on('state'), onDeviceChange:on('dev'),
    getDevice:()=>device, getFacelets:()=>facelets, stateKnown:()=>known, getQuaternion:()=>quat&&rel(quat), isSolved:()=>facelets===SOLVED,
    // solveWay = you're holding it yellow on top, green in front. everything else counts from white on top, so flip it over (a z2) before saving
    calibrateGyro:(solveWay)=>{ if(quat){ cal=solveWay?qmul(quat,{w:0,x:0,y:0,z:1}):quat; try{ localStorage.setItem('cs.cal.'+(device.mac||device.deviceName),JSON.stringify(cal)); }catch(e){} } },
    // app only extras
    connect, disconnect, preload:()=>loadLib().then(()=>true,()=>false), forgetMacs,
    markSolved:async()=>{ if(conn){
      if(conn.capabilities && conn.capabilities.reset===false) throw new Error("this cube can't be reset from here. Try resetting it in its own app.");
      await conn.sendCommand({type:'REQUEST_RESET'}); await conn.sendCommand({type:'REQUEST_FACELETS'}); } keepState(SOLVED); },
  };
})();

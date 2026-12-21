'use strict';
// One route per guest. The host listens on both independently. The game only
// sees a link with send/close and two callbacks, never a signaling socket.
(()=>{
 const prefix='sjtu-walk-v1-';
 const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
 const randomId=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
 function rtc({host,code,ready,connected,failed}){
  const defaults=window.peerjs.util.defaultConfig;
  const config={...defaults,iceServers:[{urls:'stun:stun.cloudflare.com:3478'},...defaults.iceServers]};
  const peer=new Peer(prefix+(host?code:randomId()),{config,debug:0});
  let stopped=false,opened=false,linked=false,backoff=1200,retry;
  function attach(c){
   if(!c){failed('network');return}
   let closed=false;
   const link={
    route:'rtc',
    send(data){
     if(c.open&&c.dataChannel?.readyState==='open'&&c.dataChannel.bufferedAmount<65536)c.send(data)
    },
    close(){if(!closed){closed=true;c.close()}}
   };
   function lost(){
    if(stopped||closed)return;
    closed=true;c.close();
    if(!host)failed('channel');
    else link.onclose?.()
   }
   c.on('close',lost);c.on('error',lost);
   c.on('data',data=>{if(!closed&&!stopped)link.ondata?.(data)});
   c.on('open',()=>{
    if(stopped||closed){c.close();return}
    linked=true;connected(link)
   })
  }
  peer.on('connection',c=>{if(host&&!stopped)attach(c);else c.close()});
  peer.on('open',()=>{
   if(stopped)return;
   clearTimeout(retry);backoff=1200;opened=true;ready(true);
   if(!host&&!linked)attach(peer.connect(prefix+code,{reliable:true,serialization:'json'}))
  });
  // An established data channel survives losing the PeerJS directory.
  peer.on('disconnected',()=>{
   if(stopped)return;
   if(!opened||(!host&&!linked)){failed('network');return}
   if(!host)return;
   ready(false);
   clearTimeout(retry);
   retry=setTimeout(()=>{
    if(stopped||!peer.disconnected)return;
    if(peer.destroyed){failed('network');return}
    try{peer.reconnect()}catch{failed('network')}
   },backoff);
   backoff=Math.min(20000,backoff*2)
  });
  peer.on('error',e=>{
   if(stopped||opened&&(host||linked))return;
   failed(e.type==='peer-unavailable'?'missing':'network')
  });
  peer.on('close',()=>{if(!stopped)failed('network')});
  return {close(){stopped=true;clearTimeout(retry);peer.destroy()}}
 }

 // The public service receives a derived channel name and sealed game packets.
 // Different contexts derive the channel and the AES key independently.
 async function keys(code){
  const enc=new TextEncoder();
  const digest=label=>crypto.subtle.digest('SHA-256',enc.encode('sjtu-rooms-v1/'+label+'/'+code));
  const [name,raw]=await Promise.all([digest('channel'),digest('payload')]);
  return {name:hex(name),key:await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
 }
 function relay({host,code,ready,connected,failed}){
  const identity=randomId(),links=new Map(),encoder=new TextEncoder(),decoder=new TextDecoder();
  let ws,key,stopped=false,timer,seq=0,last=-Infinity,chain=Promise.resolve(),outbound=Promise.resolve();
  let queue=[],world,guests={},lastHost;
  // Share one world snapshot among all relay guests. Batch bursts and discard
  // superseded positions, keeping discrete events in order.
  function flush(){
   clearTimeout(timer);timer=null;
   if(!queue.length&&!world)return;
   const data=encoder.encode(JSON.stringify({from:identity,seq:++seq,queue,world,guests}));
   queue=[];world=null;guests={};last=performance.now();
   outbound=outbound.then(async()=>{
    if(ws?.readyState!==WebSocket.OPEN||ws.bufferedAmount>65536)return;
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data);
    const bytes=new Uint8Array(iv.length+body.byteLength);
    bytes.set(iv);bytes.set(new Uint8Array(body),iv.length);
    if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(btoa(String.fromCharCode(...bytes))))
   }).catch(()=>{if(!stopped)failed('network')})
  }
  function linkTo(id){
   const link={route:'relay',seq:0,
    close(){if(links.get(id)===link)links.delete(id)},
    send(m){
     if(stopped||links.get(id)!==link)return;
     if(host&&m.players){
      world={players:m.players,plaza:m.plaza,effects:m.effects,fleet:m.fleet,fleetRevision:m.fleetRevision};
      guests[id]=m.you
     }else if(!host&&m.mode&&queue.at(-1)?.[1]?.mode&&!queue.at(-1)[1].ticket){
      // Never coalesce away the handshake during a host socket restart.
      queue[queue.length-1]=[id,m]
     }else if(queue.length<48)queue.push([id,m]);
     timer??=setTimeout(flush,Math.max(0,80-(performance.now()-last)))
    }
   };
   links.set(id,link);connected(link);return link
  }
  async function unpack(text){
   const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
   const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12));
   return JSON.parse(decoder.decode(data))
  }
  async function receive(text){
   let packet;
   try{packet=await unpack(text)}catch{return}
   if(stopped||!packet)return;
   const {from,seq,queue,world,guests}=packet;
   if(from===identity||typeof from!=='string'||!/^[a-f0-9]{32}$/.test(from)||
      !Number.isSafeInteger(seq)||!Array.isArray(queue)||queue.length>48)return;
   const id=host?'host':identity;
   const messages=queue.filter(e=>Array.isArray(e)&&e[0]===id).map(e=>e[1]);
   if(!host&&world&&guests?.[identity])messages.push({...world,you:guests[identity]});
   if(!messages.length)return;
   let link=links.get(host?from:'host');
   if(!link&&host&&links.size<12&&messages[0]?.mode)link=linkTo(from);
   if(!link)return;
   if(!host&&lastHost!==from){lastHost=from;link.seq=0}
   if(seq<=link.seq)return;
   link.seq=seq;
   for(const m of messages)if(!stopped)link.ondata?.(m)
  }
  keys(code).then(k=>{
   if(stopped)return;
   key=k.key;
   ws=new WebSocket('wss://itty.ws/c/'+k.name);
   ws.onopen=()=>{
    if(stopped)return;
    ready(true);if(!host)linkTo('host')
   };
   ws.onmessage=event=>{
    if(stopped||typeof event.data!=='string'||event.data.length>65536)return;
    let text;
    try{text=JSON.parse(event.data)?.message}catch{return}
    if(typeof text==='string'&&text.length>=40)chain=chain.then(()=>receive(text)).catch(()=>{})
   };
   ws.onclose=ws.onerror=()=>{if(!stopped)failed('network')}
  }).catch(()=>{if(!stopped)failed('network')});
  return {close(graceful=false){
   if(stopped)return;
   stopped=true;clearTimeout(timer);
   if(graceful&&ws?.readyState===WebSocket.OPEN){
    flush();outbound.finally(()=>ws.close())
   }else ws?.close();
   for(const l of links.values())l.onclose?.();
   links.clear()
  }}
 }
 window.roomNetwork={rtc,relay,randomId}
})();

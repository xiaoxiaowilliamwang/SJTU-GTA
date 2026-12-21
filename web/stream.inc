 // Download immutable mesh bundles relative to the deployed project path.
 if(!window.DecompressionStream)throw Error('请升级浏览器后重试。');
 const waiting=new Map(),transfers=new Map();
 async function request(file){
  for(let attempt=0;;attempt++){
   const controller=new AbortController();
   // Slow links can take minutes to finish a landmark. Only time out
   // when no data arrives, so a download making progress isn't discarded.
   let timeout;
   const arm=()=>{clearTimeout(timeout);timeout=setTimeout(()=>controller.abort(),30000)};
   arm();
   try{
    const response=await fetch(file,{signal:controller.signal,cache:attempt?'reload':'default'});
    if(!response.ok)throw Error('HTTP '+response.status);
    if(!response.body)return await response.arrayBuffer();
    const reader=response.body.getReader(),parts=[];
    while(true){
     const {value,done}=await reader.read();
     if(done)break;
     parts.push(value);arm();
    }
    return await new Blob(parts).arrayBuffer()
   }catch(err){
    if(attempt>=2)throw err;
    await new Promise(ok=>setTimeout(ok,500*(attempt+1)))
   }finally{clearTimeout(timeout)}
  }
 }
 function decode(t,bytes){
  if(!worker){
   inflate(bytes).then(buf=>finish(t.url,buf),()=>finish(t.url,null));return
  }
  waiting.set(t.url,bytes);
  worker.postMessage([t.url,bytes,!!t.inst])
 }
 function finish(url,buf,prepared=null){
  const t=manifest.get(url);
  if(!t.loading)return;
  waiting.delete(url);active--;t.loading=false;
  if(!buf||buf.byteLength!==20*t.n){
   t.error=true;if(!t.full)failed.push(url);console.warn('场景分块不可用',url);
  }else{
   t.gpu=uploadWorld(new Uint8Array(buf),t.inst,prepared);downloaded+=buf.byteLength;version++;
   if(t.base?.gpu){t.base.gpu.dispose();t.base.gpu=null}
  }
  pump()
 }
 let worker;
 try{
  const js=decoderSource();
  const src=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
  worker=new Worker(src);URL.revokeObjectURL(src);
  worker.onmessage=({data:[url,result]})=>finish(url,result?.bytes.buffer,result);
  worker.onerror=()=>{
   worker?.terminate();worker=null;
   for(const [url,bytes] of waiting)decode(manifest.get(url),bytes)
  }
 }catch{worker=null}
 async function load(t){
  if(t.gpu||t.loading||t.error)return;
  t.loading=true;active++;
  try{
   const [file,offset,size]=window.MESH_FILES[t.url];
   if(!transfers.has(file))transfers.set(file,request(file).finally(()=>transfers.delete(file)));
   const data=await transfers.get(file);
   decode(t,new Uint8Array(size===data.byteLength?data:data.slice(offset,offset+size)))
  }catch(err){
   console.warn(err);finish(t.url,null)
  }
 }

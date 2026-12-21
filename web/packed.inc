 async function inflate(str){
  let bytes=str;
  if(typeof str==='string'){
   if(typeof Uint8Array.fromBase64==='function')bytes=Uint8Array.fromBase64(str);
   else{
    const raw=atob(str);bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   }
  }
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const buf=await new Response(stream).arrayBuffer(),words=new Uint32Array(buf),n=words[0],out=new Uint32Array(n*5);
  let j=1;
  for(let k=0;k<3;k++){
    let count=words[j++],offset=j;j+=count;
    const idx=count<65536?new Uint16Array(buf,j*4,n):new Uint32Array(buf,j*4,n);
    j+=Math.ceil(idx.byteLength/4);
    for(let i=0;i<n;i++)out[i*5+k]=words[offset+idx[i]];
  }
  for(let i=0;i<n*5;i+=15){
   out[i+3]=out[i+8]=out[i+13]=words[j++];
   out[i+4]=out[i+9]=out[i+14]=words[j++];
  }
  if(j!==words.length)throw Error("Corrupt tile");
  return out.buffer
 }
 // Keep triangle classification and vertex rearrangement off the UI thread.
 function decoderSource(){
  return lodBands.toString()+inflate.toString()+`
  onmessage=async({data:[url,s,instanced]})=>{
   try{
    const bytes=new Uint8Array(await inflate(s));
    const result=instanced||bytes.length<600?{bytes}:lodBands(bytes);
    postMessage([url,result],[result.bytes.buffer])
   }catch{postMessage([url,null])}
  }`
 }
 const jobs=new Set();
 // Resolve inert per-tile blocks lazily, so the JS engine doesn't parse
 // and retain the whole campus as a second copy of the renderer program.
 const packed=new Map(Array.from(document.querySelectorAll('script[data-mesh]'),el=>[el.dataset.mesh,el]));
 const payload=t=>packed.get(t.url)?.textContent;
 let worker;
 function done(url,buffer,prepared=null){
  const t=manifest.get(url);if(!jobs.delete(t))return;
  t.loading=false;active--;
  if(!buffer||buffer.byteLength!==20*t.n){
   t.error=true;failed.push(url);console.error('几何解压失败',url)
  }else{t.gpu=uploadWorld(new Uint8Array(buffer),t.inst,prepared);downloaded+=buffer.byteLength;version++}
  pump()
 }
 function local(t){inflate(payload(t)).then(b=>done(t.url,b),()=>done(t.url))}
 if(!window.DecompressionStream)throw Error('需要支持 DecompressionStream 的现代浏览器');
 try{
  const src=decoderSource();
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
  try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  worker.onmessage=({data:[url,result]})=>done(url,result?.bytes.buffer,result);
  worker.onerror=()=>{if(!worker)return;worker.terminate();worker=null;for(const t of jobs)local(t)}
 }catch(e){worker=null}
 function load(t){
  if(t.gpu||t.loading||t.error)return;
  t.loading=true;active++;jobs.add(t);
  if(worker)worker.postMessage([t.url,payload(t),t.inst]);else local(t)
 }

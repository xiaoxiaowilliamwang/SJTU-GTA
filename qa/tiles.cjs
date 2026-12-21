// Check every tile, including ones that never enter the initial camera view.
const fs=require('node:fs'),vm=require('node:vm');
const window={};
vm.runInNewContext(fs.readFileSync('web/tiles.js','utf8'),{window});
const assets=window.INSTANCES.flatMap(t=>t.lod?[t,t.lod]:[t]),files=[...window.TILES,...assets];
const result={spatialTiles:window.TILES.length,instanceTemplates:window.INSTANCES.length,files:files.length,bytes:0,failed:[]};
for(let t of files){
 let ok=false;
 try{
  const src=fs.readFileSync('web/'+t.url,'utf8');
  const body=src.slice(src.indexOf('","')+3,src.lastIndexOf('"'));
  const buf=Buffer.from(body,'base64');
  ok=buf.length===t.n*20&&src.startsWith('window.tileData("'+t.url+'","');
  result.bytes+=buf.length;
 }catch(e){console.error(e)}
 if(!ok)result.failed.push(t.url)
}
console.log(result);
fs.writeFileSync('qa/tiles.json',JSON.stringify(result,null,2));

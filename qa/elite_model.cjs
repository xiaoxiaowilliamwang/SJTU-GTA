// The GPU interpolates vertex positions by index. Test the real packed mesh
// for the story-only suit, including the unarmed collapse and ordinary teams.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const render=fs.readFileSync('web/render.js','utf8');
const box=vm.createContext({window:{}});
vm.runInContext(render.slice(render.indexOf('const dot=(a,b)=>'),render.indexOf('function bicycle()'))+'\nwindow.Mesh=Mesh;',box);
vm.runInContext(fs.readFileSync('web/avatar.js','utf8'),box);
const {makeVisitor,makeFall,Mesh}=box.window;
const accent='#ff973b';
function check(bytes){
 assert.ok(bytes.length>0&&bytes.length%60===0);
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const mat=new Map(),bands=[0,0];
 let top=-Infinity;
 for(let i=0;i<bytes.length;i+=20){
  const x=view.getFloat32(i,true),y=view.getFloat32(i+4,true),z=view.getFloat32(i+8,true);
  assert.ok(Number.isFinite(x+y+z)&&Math.max(Math.abs(x),Math.abs(y),Math.abs(z))<3);
  const m=bytes[i+19];mat.set(m,(mat.get(m)||0)+1);
  if(m===34&&bytes[i+16]===255&&bytes[i+17]===151&&bytes[i+18]===59)bands[+(x>0)]++;
  top=Math.max(z,top);
 }
 return {mat,bands,top};
}
function suited(bytes){
 const {mat,bands,top}=check(bytes);
 for(const k of [34,35,36,37,38,40])assert.ok(mat.has(k),'missing material '+k);
 assert.ok(!mat.has(33),'old visor');
 assert.ok(bands.every(x=>x>0),'both arm bands');
 assert.ok(top>1.65&&top<1.84);
}
const pose=(jacket,gait,slot=97)=>makeVisitor(Mesh,accent,gait,false,true,slot,1,null,null,false,jacket);
const home=pose('elite',0);
for(const jacket of ['elite','eliteAim']){
 for(const t of [-1,0,1]){
  const frame=pose(jacket,t);
  assert.equal(frame.length,home.length);suited(frame);
  for(let i=19;i<home.length;i+=20)assert.equal(frame[i],home[i]);
 }
}
assert.deepEqual(pose('eliteAim',0),home);
assert.notDeepEqual(pose('eliteAim',1),home);
assert.deepEqual(pose('elite',0,204),home,'respawn keeps the same face');
const fall=makeFall(Mesh,accent,97,true,'elite');
suited(fall.bytes);
for(let i=0;i<=20;i++)check(fall.animate(i/20));
assert.deepEqual(fall.animate(0),fall.bytes);
const team=check(pose('hood',0));
assert.ok(team.mat.has(33)&&!team.mat.has(37));
console.log('Suit, face, arm bands, gait, sight line, respawn, collapse and team separation passed.',home.length/60,'triangles');

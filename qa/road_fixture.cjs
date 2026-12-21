// Load the game's unmodified spatial logic without a DOM or GPU.
'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const app=fs.readFileSync('web/app.js','utf8'),els=new Map();
const doc={getElementById(id){
 if(!els.has(id))els.set(id,{textContent:'',style:{},hidden:false,setAttribute(){}});
 return els.get(id)
},addEventListener(){},querySelectorAll(){return []}};
const box={URLSearchParams,window:{},location:{search:''},document:doc,performance,setTimeout(){},clearTimeout(){},console,innerWidth:1280,innerHeight:800};
vm.runInNewContext(fs.readFileSync('web/data.js','utf8')+'\n'+fs.readFileSync('web/campus-lights.js','utf8')+'\n'+app.slice(app.indexOf('const $='),app.indexOf('const control=new PlayerController'))+'\nthis.out={vehicleSpawns,combatSpawns,canBoardCar,carClearance,vehicleOverlap,player,nav,preview,collision,d,dist,state,places,teleport,change,keys,control:new PlayerController,cam:new CameraController,drive,rates,setRate,turn,net,pos,getRoads:()=>lanes,mount:()=>{lanes??=new CarLanes;const z=lanes.ground(player.x,player.y,player.yaw);if(z<0)throw Error("Invalid driving fixture");stop();player.z=z;setTravelMode("car")}}}catch(e){throw e}',box);
module.exports={...box.out,els,box};

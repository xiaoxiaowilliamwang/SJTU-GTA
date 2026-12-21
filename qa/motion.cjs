// Deterministic network jitter test using the room client with a mock transport.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||'web/room.js','utf8');
function run(interval){
 const elements=new Map();
 function element(id){
  if(!elements.has(id))elements.set(id,{
   classList:{toggle(){}},style:{setProperty(){}},dataset:{},querySelector:element,
   append(){},replaceChildren(){},animate(){},close(){}
  });
  return elements.get(id)
 }
 const sent=[],link={route:'rtc',send(p){sent.push(p)},close(){}};
 const window={addEventListener(){},roomNetwork:{randomId:()=>'',rtc({connected}){connected(link)}}};
 let tick,now=1000;
 vm.runInNewContext(source,{window,location:{hash:''},performance:{now:()=>now},
  document:{body:element('body'),createElement:element,getElementById:element},
  setTimeout(){},clearTimeout(){},setInterval(fn){tick=fn},clearInterval(){}});
 const me={x:0,y:0,z:0,yaw:0,id:1,hp:100,mode:'walk',play:false,vehicle:null,carHp:100};
 const state={player:{...me},mode:'walk',arena:{receive(){},reset(){}}};
 const room=window.createRoom({state,spawns:[],stop(){},meet(){}});
 element('roomCode').value='ABCDEFGHJK';
 element('enterRoom').onsubmit({preventDefault(){}});
 const receive=(stamp,x)=>link.ondata({you:1,players:[me,{...me,id:0,stamp,x}],effects:[],fleet:[]});
 const jitter=[0,12,-6,18,3,-9,10,0],speeds=[];
 let next=0,previous=0,timer=0;
 for(let i=0;i<300;i++){
  const t=i*1000/60;now=1000+t;
  while(next*interval+jitter[next%jitter.length]<=t){
   const stamp=next++*interval;
   receive(stamp,Math.min(4000,stamp)*.004)
  }
  if(t>=timer){tick();timer+=70}
  room.frame(1/60);
  const x=room.others.get(0).x;
  if(t>1000&&t<4000)speeds.push((x-previous)*60);
  previous=x
 }
 const rms=Math.sqrt(speeds.reduce((sum,v)=>sum+(v-4)**2,0)/speeds.length);
 console.log({interval,rmsSpeedError:rms,idlePackets:sent.length});
 assert.ok(Math.abs(previous-16)<.001,'stationary destination');
 receive(5000,100);room.frame(1/60);
 assert.equal(room.others.get(0).x,100,'teleport');
 now+=interval;receive(5000+interval,100.3);room.frame(1/60);
 for(let i=0;i<60;i++){now+=1000/60;room.frame(1/60)}
 assert.ok(Math.abs(room.others.get(0).x-100.3)<.001,'stop if a stream stalls');
 state.player.x=5;tick();assert.equal(sent.at(-1).x,5,'immediate movement after idle');
 return {rms,idle:sent.length-1}
}
const results=[70,80].map(run);
for(const {rms,idle} of results){
 assert.ok(rms<.65,'constant-speed movement through jitter');
 assert.ok(idle>4&&idle<=10,'keepalives continue without sending every tick')
}

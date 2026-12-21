// Walking directions in the single-player campaign. No movement or state.route writes.
// Outdoor paths share the existing road graph. The last metres use the tested door,
// aisle and stair centre lines in the same local coordinate system as the rooms.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const visits={
    east:{name:'东中院',location:'西门穿过中庭 · 1-201 自习',
      path:[[-33.1,8.4,0,'东中院西门'],[-18,7.19,0,'穿过西门'],[-5,5.98,0,'穿过中庭'],[8.99,.6,0,'中庭南侧'],[11.8,-4,.12,'进自习大厅']],
      stairs:[[11.8,-28.5,.12,'穿过休息区'],[11.8,-39.5,4.1,'上二楼'],[11.8,-49.2,4.1,'直走到走廊'],[6.12,-48.88,4.1,'1-201 门前'],[6.12,-47.1,4.1,'开门进教室'],[6.12,-44.03,4.1,'沿过道走']],
      back:['出自习大厅','下楼到一层','沿楼梯下行','转向楼梯','沿走廊走','走出教室','走向前门'],
      cases:[['east-201','16',[[2.39,-44.03,4.1,'找 16 座'],[2.39,-44.93,4.1,'16 座书包']]]]},
    main:{name:'主图书馆',location:'南门 · 一楼借还书，二楼阅览',
      path:[[32,-18,0,'主图书馆南门'],[32,1.52,.12,'进主馆南门']],
      stairs:[[32,4.11,.12,'进门后向左'],[21.52,4.11,.12,'楼梯下方'],[21.52,16.39,5.16,'上二楼'],[21.52,19.18,5.16,'二楼阅览区'],[22.677,19.18,5.16,'走进阅览区']],
      back:['从南门离馆','转向南门','沿楼梯下行','走向楼梯','离开阅览区','返回中庭'],
      cases:[['main-south','S01',[[25.604,19.44,5.16,'南区 S01'],[25.604,20.53,5.16,'S01 书包']]],
             ['main-north','N07',[[22.677,31.23,5.16,'北区通道'],[27.428,31.23,5.16,'北区 N07'],[27.437,29.83,5.16,'N07 书包']]]]},
    dining1:{id:'canteen',name:'第一餐饮大楼',location:'南门 · 04 号窗口排队点餐',
      path:[[-9.8,-30.7,0,'一餐南广场'],[-5.25,-18.21,0,'走向南门'],[-5.25,-.161,.14,'一餐南门']]},
    dining2:{name:'第二餐饮大楼',location:'南门 · 大众自选与绿园露台',
      path:[[-11.318,-15.62,0,'二餐南广场'],[-11.32,-3.13,.02,'走向西侧台阶'],[-11.32,-.151,.364,'二餐南门']]},
    dining3:{name:'第三餐饮大楼',location:'文俊路 · 学生餐厅与民族风味餐厅',
      path:[[-3.749,-18.262,0,'文俊路'],[-3.625,-1.79,.045,'走向三餐台阶'],[-3.625,4.996,.429,'学生餐厅入口']]},
    dining4:{name:'第四餐饮大楼',location:'南洋西路 · 美食广场与自选餐厅',
      path:[[-5.46,-16.62,.02,'南洋西路'],[-5.94,-1.953,.045,'上四餐台阶'],[-5.94,-.584,.381,'四餐美食广场']]},
    lotus:{name:'捭阖塘咖啡店',location:'文俊路 · 生椰拿铁与临水门',
      path:[[6.746,-13.75,.05,'文俊路南侧'],[6.746,-1.882,.045,'走向红地毯'],[6.746,-.174,.443,'湖畔咖啡入口']]},
    coffee:{name:'一餐西侧咖啡店',location:'思源西路 · 点单与靠窗休息',
      path:[[.59,-4.755,0,'思源西路'],[.51,-1.998,.075,'咖啡店门前'],[0,-.175,.119,'咖啡店入口']]},
    market:{id:'market',name:'教育超市',location:'交大二店 · 提篮选购或门口快购',
      path:[[-1,-9.8,0,'交大二店'],[0,0,.12,'超市入口']]}
  };

  // Branch off the normal door path, staying in the public forecourt.
  // Stop on the user-facing side, not inside the station's collision box.
  const rainPaths={
    dining1:[2,'南门左侧蓝棚下',[[-5.25,-6.23,.016,'沿广场走'],[-8.724,-6.23,.016,'走到左侧蓝棚']]],
    market:[1,'入口右侧橱窗外',[[0,-6.24,.076,'穿过车位间通道'],[0,-2.22,.076,'到店门前右转'],[1.85,-2.208,.076,'绕开门扇'],[1.849,-1.072,.076,'沿橱窗右转'],[4.124,-1.076,.076,'沿橱窗走'],[5.328,-1.533,.076,'伞架前方']]],
    east:[4,'自习大厅门外左侧',[[14.72,.706,.12,'走到大厅左侧']]],
    main:[1,'南门左侧廊柱旁',[[32,-4.27,.19,'沿南门台阶走'],[30.115,-2.15,.39,'靠左侧廊柱']]]
  };

  function follow(line,p){
    // Find the closest segment in 3D. Floors can overlap in plan view.
    let best=Infinity,index=0;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
      const f=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.y-a.y)*dy+(p.z-a.z)*dz)/(dx*dx+dy*dy+dz*dz)));
      const d=Math.hypot(a.x+f*dx-p.x,a.y+f*dy-p.y,a.z+f*dz-p.z);
      if(d>=best)continue;
      best=d;index=i;
    }
    if(index===1&&Math.hypot(p.x-line[0].x,p.y-line[0].y)+.1<best+1)index=0;
    while(index<line.length-1&&Math.hypot(p.x-line[index].x,p.y-line[index].y)<1.12)index++;
    return {target:line[index],tail:line.slice(index),off:best};
  }

  api.directions=function(state,roads,distance,progress,clear){
    const places={}, stations={},cases=[],routes=new Map();
    for(const site of api.sites){
      const spec=visits[site.id];
      if(!spec)continue;
      const point=([x,y,z,name])=>({...site.world(x,y,z),name,site:site.id});
      const path=spec.path.map(point),gate=path[0],door=path.at(-1);
      const id=spec.id||site.id;
      places[id]={...door,name:spec.name,location:spec.location};
      const inside=[door,...(spec.stairs||[]).map(point)];
      let exit;
      if(spec.back){
        exit=inside.map((p,i)=>({...p,name:spec.back[i]})).reverse();
        exit.push({...path.at(-2),name:spec.back[0]});
      }
      routes.set(id,{site,path,gate,door,exit});
      const rack=api.rainStations?.[site.id];
      if(rack&&rainPaths[site.id]){
        const [x,y,z,face,label]=rack,[branch,location,last]=rainPaths[site.id];
        const stop=point([x,y-face*.212,z,'爱心伞架']),key='rain-'+site.id;
        stations[key]={...stop,location,name:label+' · 爱心伞'};
        // Distinct gate identities also invalidate a cached door itinerary.
        const first={...gate};
        const approach=[first,...path.slice(1,branch),...last.map(point),stop];
        routes.set(key,{site,path:approach,gate:first,door:stop});
      }
      for(const [key,seat,end] of spec.cases||[]){
        const line=[...inside,...end.map(point)];
        cases.push({id,key,seat,line,door,site});
      }
    }
    const player=state.player;
    let cached;
    function departure(){
      const here=[player.x,player.y];
      const nearest=roads.snap(here);
      const visible=i=>{
        const [x,y]=roads.nodes[i];
        return clear({x,y},.27);
      };
      // At the canteen a closer pavement runs diagonally behind a raised
      // tree bed. Pick a reachable vertex before asking for the road path.
      if(visible(nearest))return nearest;
      const candidates=[];
      for(const i of roads.main){
        if(i===nearest)continue;
        const [x,y]=roads.nodes[i],a=x-player.x,b=y-player.y;
        const d=a*a+b*b;
        if(d<45*45)candidates.push({i,d});
      }
      candidates.sort((a,b)=>a.d-b.d);
      return candidates.find(t=>visible(t.i))?.i??nearest;
    }
    function roadTo(gate,approach){
      if(!cached||cached.gate!==gate||distance(cached)>7){
        const start=departure(),end=roads.snap([gate.x,gate.y]);
        const path=roads.path(start,end), metres=[];
        let endPoint=approach.at(-1),total=0;
        function prepend(x,y){
          total+=Math.hypot(endPoint.x-x,endPoint.y-y);
          endPoint={x,y};
        }
        for(let j=approach.length-2;j>=0;j--)prepend(approach[j].x,approach[j].y);
        for(let j=path.length-1;j>=0;j--){
          prepend(...path[j]);metres[j]=total;
        }
        cached={x:player.x,y:player.y,gate,path,metres,index:0};
      }
      const {path,metres}=cached;
      if(!path.length)return {};
      // The snapped vertex can already be behind the player. Keep progress
      // along this path until replanning, even across a hairpin. Only skip
      // the bend if the shortcut to the next vertex is actually walkable.
      let i=cached.index;
      while(i<path.length-1){
        const [x,y]=path[i],[u,v]=path[i+1],a=player.x-x,b=player.y-y;
        const gap=Math.hypot(a,b);
        if(gap>1.25 && a*(u-x)+b*(v-y)<=0)break;
        // The passage past the white corner post is only 44 cm wide
        // after allowing for shoulders. On the small landing, complete
        // the turn before cutting across the edge of the red carpet.
        const edge=state.interiors.scene?.lotus&&gap<.57;
        if(gap>(edge?.064:.2)){
          if(!edge&&cached.blocked?.i===i&&distance(cached.blocked)<.56)break;
          if(!clear({x:u,y:v},.27)){
            cached.blocked={i,x:player.x,y:player.y};
            break;
          }
        }
        i++;
      }
      if(!cached.next||i!==cached.index){
        cached.index=i;
        cached.road=i?path.slice(i):path;
        const [x,y]=path[i];
        cached.next={x,y};
      }
      const {road,next}=cached;
      return {road,next,remaining:metres[i]+distance(next)};
    }
    // The bike bays leave a T-shaped footpath. The two sides are not
    // symmetric. The quick counter at x=-2.42 sticks out further than
    // the rack and the tree wells leave only a narrow passage in front.
    const shopRoute=routes.get('rain-market');
    const vendingSide=shopRoute&&[
      [-10.24,-1.39,'绕过饮料机'],[-6.08,-1.38,'沿售货机走'],
      [-4.67,-1.372,'沿橱窗走'],[-3.319,-1.38,'走到快购柜外'],
      [-1.849,-1.38,'经过快购柜'],[-1.85,-2.208,'绕开门扇']
    ].map(([x,y,name])=>({...shopRoute.site.world(x,y,.076),name,site:'market'}));
    const corners=shopRoute&&[-12.264,12.264].map(x=>({
      ...shopRoute.site.world(x,-1.356,.076),name:'沿停车带外侧走',site:'market'
    }));
    function vendingWaypoint(x,y){
      if(x< -9.78&&(y> -1.263||y< -1.482))return 0;
      if(x< -6.46)return 1;
      if(x< -5.017||x< -4.427&&y< -1.473)return 2;
      if(x< -3.694||x< -3.099&&y> -1.27)return 3;
      return x< -1.973?4:5;
    }
    const beyondTree=shopRoute&&{...shopRoute.site.world(10.152,-1.194,.076),name:'绕过树池',site:'market'};
    const shopExit=shopRoute&&[{...shopRoute.path[1],name:'穿过车位间通道'},shopRoute.gate];
    // Show the rest of the trip even before reaching the street. Leave
    // live waypoint selection to roadTo once the crossing is behind us.
    function continuation(id){
      const trip=routes.get(id);
      if(!trip.mapFromShop){
        const a=shopRoute.gate,b=trip.gate;
        const road=roads.path(roads.snap([a.x,a.y]),roads.snap([b.x,b.y]));
        trip.mapFromShop={road,tail:trip.path};
      }
      return trip.mapFromShop;
    }
    function shopFront(id,scene){
      if(!shopRoute||!scene?.market||scene.inside)return;
      const {x,y}=scene.site.local(player.x,player.y),k=Math.abs(x);
      const {path,door}=shopRoute;
      const rack=id==='rain-market',entry=id==='market';
      if(rack||entry){
        if(y< -16||k>18.5||y>.1)return;
      }else if(k>12.5||y< -5.38||y>.1)return;
      // Swing clearance to y=-1.853. Pass through the 34 cm
      // centre-line gap between the open leaf and the tree well.
      let tail;
      if(!rack&&!entry&&(k<.74||k<2.059&&y< -2.51)){
        // Stay on the centre line until clear of both parking rows, even
        // after a rapid change of destination or reversing a previous trip.
        tail=[];
      }else if(y< -5.02&&k>.84){
        if(!rack&&!entry)return;
        tail=rack?path.slice(1):[path[1],routes.get(id).door];
      }else if(x< -1.704&&(y> -3.38||k>11.76)&&(x< -2.064||y> -1.938)){
        tail=[...vendingSide.slice(vendingWaypoint(x,y)),path[2]];
        if(rack)tail.push(...path.slice(3));
      }else if(rack){
        const index=x<1.704?(y< -2.52||y> -1.91?2:3):
          x<2.17&&y< -1.404?4:x<3.804?5:x<4.735||y> -1.054&&x>5.84?6:7;
        tail=path.slice(index);
      }else{
        if(k<.74||y< -3.38&&k<11.76)return;
        const index=k<1.704||k<2.064&&y< -1.938?2:
          k<1.975?3:k>4.55||k>3.624&&y< -1.412?5:4;
        tail=path.slice(2,index+1).reverse();
        tail[0]={...tail[0],name:index===2?'绕开门扇':index===3?'走到门外':'沿橱窗回到店门'};
      }
      if(!rack){
        if(tail.at(-1)===path[2])tail[tail.length-1]={...path[2],name:entry?'走到店门口':'穿过车位间通道'};
        if(entry){
          if(tail.at(-1)!==routes.get(id).door)tail.push(routes.get(id).door);
        }else{
          cached=null;
          tail.push(...shopExit);
        }
      }
      if(x>9.56&&y< -1.435&&y>= -5.02)tail.unshift(beyondTree);
      if(k>11.76&&y< -1.864&&y>= -5.02)tail.unshift(corners[+(x>0)]);
      const onward=rack||entry?null:continuation(id);
      return {target:tail[0],tail,action:tail[0].name,place:id,door:rack?door:tail.at(-1),aisle:true,onward};
    }
    function outbound(){
      const scene=state.interiors.scene;
      if(!scene?.inside)return;
      const here=scene.site.id;
      if(scene.outbound)return scene.outbound(scene.site.local(player.x,player.y,player.z));
      if(scene.cafe||scene.market||scene.coffee){
        scene.exitGuide??=api.aisles(scene);
        return scene.exitGuide(scene.site.local(player.x,player.y,player.z));
      }
      const exit=routes.get(here)?.exit;
      if(!exit)return;
      const step=follow(exit,player);
      return {...step,action:step.target.name,leaving:here};
    }
    function towards(id,goal){
      const {path,gate,door,site}=routes.get(id);
      const scene=state.interiors.scene;
      const front=shopFront(id,scene);
      if(front)return front;
      const local=scene?.inside&&scene.site===site;
      if(local&&goal){
        const step=follow(goal.line,player);
        return {...step,action:step.target.name,place:id,seat:goal.seat};
      }
      const leave=outbound();
      if(leave)return {...leave,place:id};
      const step=follow(path,player);
      // Crossing diagonally from the east side of Wenjun Road cuts
      // through the planter on the corner. Keep following the pavement
      // until the turn to the dining hall is clear.
      const near=step.off<(site.id==='east'?7:13)&&
        ((site.id!=='dining3'&&site.id!=='lotus')||local||step.off<.45||clear(step.target,.27));
      const target=near?step.target:gate;
      return {target,action:target.name,place:id,tail:near?step.tail:path,door,
        ...(!near&&roadTo(gate,path))};
    }
    // Keep the actual volunteer as the map and interaction target. On the
    // final approach skip the snapped footpath node if the plaza is clear.
    function meet(actor,visible){
      if(!actor)return {};
      const tail=[actor];
      if(distance(actor)<16&&visible(actor))return {tail};
      const step=roadTo(actor,tail);
      if(step.next&&distance(step.next)<1.3&&step.road.length===1)return {tail};
      return {...step,tail};
    }
    function bag(){
      let chosen,score=Infinity;
      for(const c of cases){
        if(progress.data.seats?.includes(c.key))continue;
        const current=state.interiors.scene;
        const d=current?.site===c.site&&current.inside?distance(c.line.at(-1)):distance(c.door)+25;
        if(d<score){chosen=c;score=d}
      }
      if(chosen)return towards(chosen.id,chosen);
    }
    return {places,stations,bag,towards,outbound,meet,idFor:site=>visits[site]?.id||site};
  };
})();

// The two rooms are reached by different routes from the porch. Keep a
// through aisle at both landings, and 1.4 m between the rows of chairs.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,sin,cos}=Math;
  const nickel='metal:939993',charcoal='metal:394249',walnut='oak:905839',ivory='enamel:eae7db';
  function shell(m,colour){
    // The back widens into a rim with a slot for lifting the chair.
    // A rolled front edge returns under the seat.
    m.slab(colour,0,.004,.425,.441,.428,.041,.058);
    m.rod(colour,[-.151,.206,.439],[.151,.206,.439],.023,9);
    const at=(i,z,side)=>{
      const a=i*.149;
      return [.435*sin(a),-.247+.435*(1-cos(a))-.141*(z-.684)+side*.012,z-.188*a*a*(z-.443)];
    };
    function row(i,z,Z,top,bottom){
      const a=n=>at(i,z,n),b=n=>at(i+1,z,n),c=n=>at(i+1,Z,n),d=n=>at(i,Z,n);
      for(const n of [-1,1])m.quad(colour,a(n),b(n),c(n),d(n));
      if(top)m.quad(colour,c(-1),d(-1),d(1),c(1));
      if(bottom)m.quad(colour,a(-1),b(-1),b(1),a(1));
      if(i===-3||i===1)m.quad(colour,a(-1),d(-1),d(1),a(1));
      if(i===2||i===-2)m.quad(colour,b(-1),c(-1),c(1),b(1));
    }
    for(let i=-3;i<3;i++){
      row(i,.441,.72,i===-1||!i,true);
      if(i< -1||i>0)row(i,.72,.763,false,false);
      row(i,.763,.836,true,i===-1||!i);
    }
    for(const d of [-1,1]){
      const x=d*.174;
      for(const k of [-1,1]){
        m.rod(nickel,[x*1.13,k*.193,.014],[x,k*.142,.426],.015,8);
        m.post('rubber:39434a',x*1.13,k*.193,.002,.019,.022,8);
        m.contact(x*1.13,k*.193,.007,.157,.181,.626);
      }
      m.rod(nickel,[x,-.137,.409],[x,.148,.409],.016,8);
    }
    m.contact(0,0,.008,.923,.814,.348);
  }
  function bench(m){
    for(const sign of [-1,1]){
      for(const d of [-1,1]){
        const x=.18*sign,y=d*.174;
        m.rod(walnut,[x*1.106,y*1.071,.023],[x,y,.414],.019,7,.026);
        m.post('rubber:36342f',x*1.106,y*1.071,.001,.019,.023,7);
        m.contact(x*1.106,y*1.071,.008,.173,.175,.605);
      }
      m.box(walnut,.18*sign,0,.347,.034,.367,.064);
      m.rod(walnut,[.184*sign,-.178,.413],[.201*sign,-.245,.807],.021,8);
    }
    m.slab(walnut,0,0,.407,.463,.454,.029,.044);
    m.slab('leather:78402d',0,.006,.433,.451,.444,.042,.04);
    for(let j=-3;j<=3;j++){
      const a=j*.151,u=.437*sin(a),v=-.286+.437*(1-cos(a));
      m.box('ash:ab7145',u,v,.634,.068,.034,.193,a);
      m.box(walnut,u,v,.824,.068,.036,.013,a);
    }
    m.contact(0,0,.007,.898,.888,.337);
  }
  function table(m,upper){
    const edge=upper?walnut:nickel;
    const top=upper?'ash:d5b48a':'ash:dfceaf';
    m.slab(edge,0,0,.724,1.811,.962,.044,.051);
    m.slab(top,0,0,.759,1.817,.966,.024,.049);
    for(const d of [-1,1]){
      const x=d*.641;
      m.slab(charcoal,x,0,.008,.186,.756,.028,.067);
      m.post(upper?walnut:nickel,x,0,.033,.049,.642,12);
      m.post(edge,x,0,.033,.061,.043,12);
      m.box(charcoal,x,0,.673,.086,.786,.056);
      m.contact(x,0,.006,.386,.995,.619);
    }
    m.box(charcoal,0,0,.683,1.273,.051,.043);
    m.contact(0,0,.009,2.63,1.661,.365);
  }
  function seasoning(m){
    m.slab('ash:b88650',0,0,.005,.207,.157,.015,.027);
    m.slab(ivory,0,.037,.02,.186,.055,.116,.009);
    m.slab('paper:b8ad9b',0,.038,.135,.099,.012,.002,.006);
    m.box('paper:f1eee3',0,.038,.138,.084,.007,.038,.078);
    for(const [i,x] of [-.062,.006,.066].entries()){
      m.post(i===0?'glaze:55241f':i===1?'glaze:a63820':'glaze:eac790',x,-.029,.018,.025,.062,12,.021);
      m.post(nickel,x,-.029,.08,.024,.012,12);
      m.post('metal:c5cbc0',x,-.028,.09,.008,.011,9);
    }
    m.contact(0,0,.001,.326,.266,.60);
  }
  function add(s,zone,z,prefix,upper,positions){
    const seats=[],tables=[],chairs=[[],[]],caddies=[];
    function place(group,x,y,yaw,desk,colour=0){
      const id=prefix+String(seats.length+1).padStart(2,'0');
      const seat=s.seat({id,x,y,z,yaw,group,desk,zone,room:'third',eye:1.216,
        pitch:-.423,reach:1.822,label:'坐下用餐'});
      group.push(seat);seats.push(seat);
      chairs[colour].push([x,y,z,-yaw]);
      s.solid(x,y,.454,.487,z,.847);
      return seat;
    }
    for(const [i,[x,y]] of positions.entries()){
      tables.push([x,y,z]);s.solid(x,y,1.811,.955,z,.783);
      caddies.push([x,y,z+.784,.107*sin(i*9.724)]);
      const group=[];
      for(const k of [-1,1])for(const d of [-1,1]){
        const u=x+.447*d;
        place(group,u,y+.846*k,k===1?PI:0,[u,y+.163*k,z+.787],upper?0:+((i%3===1?d:k)===1));
      }
    }
    if(upper){
      // High windows over the porch give an eye-level view of Wenjun Road.
      s.solid(4.628,.642,5.812,.652,z,.792);
      s.part(zone,m=>{
        m.slab(walnut,4.628,.642,z+.72,5.829,.648,.054,.026);
        m.slab('ash:d9ab72',4.628,.642,z+.774,5.832,.65,.009,.022);
        m.box(walnut,4.628,.338,z+.769,5.811,.041,.082);
        for(let i=-2;i<=2;i++){
          const x=4.628+1.36*i;
          m.box(charcoal,x,.457,z,.043,.061,.731);
          m.rod(nickel,[x,.446,z+.24],[x,.874,z+.72],.016,8);
        }
        m.rod(nickel,[1.894,.457,z+.185],[7.361,.457,z+.185],.022,9);
        m.contact(4.628,.588,z+.007,6.273,1.372,.356);
      });
      const group=[];
      for(let i=0;i<4;i++){
        const x=2.591+1.36*i;
        const seat=place(group,x,1.316,PI,[x,.633,z+.787]);
        seat.window=true;seat.pitch=-.084;
      }
    }
    s.part(zone,m=>table(m,upper),tables,47);
    s.part(zone,seasoning,caddies,13);
    if(upper)s.part(zone,bench,chairs[0],38);
    else for(const [i,mat] of ['enamel:477e81',ivory].entries())s.part(zone,m=>shell(m,mat),chairs[i],39);
    return seats;
  }
  api.thirdTables=s=>{
    const {dining,upperHall}=s.rooms,q=s.third;
    const group=[2.672,9.913,13.911].flatMap(y=>[-19.983,-16.542,-13.107,-9.68].map(x=>[x,y]));
    q.street=add(s,dining,q.b,'M',false,group);
    q.upper=add(s,upperHall,q.f,'T',true,group);
  };
})();

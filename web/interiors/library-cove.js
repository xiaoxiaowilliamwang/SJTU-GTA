// Two reading groups along the glass return of the raised garden.
// The tall stacks, warm perimeter light and low lounge chairs are
// interpretations of the library's published reading-area photographs.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI/2,f=5.16,clear=9.47;
  const wood='oak:633d2f',edge='oak:926140',walnut='oak:4b2b20';
  const brass='metal:b49861',iron='metal:303a3d',black='rubber:2d2926';
  const mid=45.589,y0=11.781;
  const bay=1.129;
  function ceiling(s,z){
    z.ceiling=F.ceiling(43.967,8.105,9.159,1.672,2.412,3,4,.19,1.071);
    s.part(z,m=>{
      const tile='marble:eeeae2',dark='marble:654c3c',chalk='f7f6f0';
      m.box(tile,45.678,11.8,f-.094,7.19,10.345,.094);
      // Cut brass strips and a stone border continue the inlaid floor
      // of the hall below. The west strip is set back from the glass.
      for(const j of [-1,1]){
        const u=mid+2.857*j,v=y0+4.401*j;
        m.box(dark,u,y0,f-.019,.135,8.95,.022);
        m.box(brass,u-j*.087,y0,f-.018,.014,8.729,.022);
        m.box(dark,mid,v,f-.019,5.578,.144,.022);
        m.box(brass,mid,v-j*.092,f-.018,5.575,.015,.022);
      }
      // Dropped ceiling, shadow gap, continuous uplight with alternating
      // return grilles. All luminaires share the room's lighting channel.
      m.box(chalk,mid,y0,9.174,5.65,8.68,.239);
      for(const j of [-1,1]){
        const x=mid+3.229*j,y=y0+4.859*j;
        m.box('e9e5de',x,y0,9.061,.527,10.166,.291);
        m.box('e9e5de',mid,y,9.061,5.938,.466,.291);
        m.box('light:ffe2a6',mid+2.921*j,y0,9.136,.133,9.283,.039);
        m.box('light:ffe2a6',mid,y0+4.532*j,9.137,5.882,.187,.038);
        m.box('metal:857364',x-j*.262,y0,9.062,.021,10.049,.017);
        m.box('metal:857364',mid,y-j*.228,9.061,5.956,.016,.02);
      }
      for(const v of [9.363,11.752,14.173]){
        m.box('metal:788284',mid,v,9.159,1.06,.215,.041);
        for(let j=-3;j<=3;j++)m.box('b9b9b6',mid,v+j*.029,9.15,1.065,.014,.013);
        for(const k of [-1,1])m.post('ecebe2',mid+.96*k,v,9.14,.072,.061,18,.082);
      }
      z.ceiling.each((...args)=>F.light(m,...args));
    });
  }
  function cabinet(m){
    m.box(walnut,0,.321,.104,bay,.072,3.831);
    m.box(walnut,0,.201,0,bay,.289,.194);
    m.box(wood,0,.145,.119,bay,.468,.067);
    m.box(brass,0,-.091,.146,bay,.01,.008);
    m.box(wood,0,.148,3.492,bay,.428,.445);
    m.box(edge,0,-.049,3.749,bay,.063,.071);
    m.box(brass,0,-.09,3.741,bay,.007,.012);
    for(const t of [-1,1]){
      m.box(wood,t*(bay*.5-.017),.135,.176,.034,.409,3.331);
      m.box(edge,t*(bay*.5-.017),-.068,.176,.033,.02,3.333);
    }
    for(let j=0;j<=8;j++){
      const h=.211+j*.409;
      m.box(wood,0,.137,h-.048,bay-.063,.377,.048);
      m.box(edge,0,-.056,h-.043,bay-.065,.016,.036);
      m.box(brass,.412,-.069,h-.038,.115,.005,.026);
      m.box('paper:e9d5ae',.412,-.072,h-.034,.098,.004,.019);
      if(j>0)m.box('light:ffd89d',0,-.046,h-.059,bay-.087,.021,.012);
    }
    m.contact(0,.01,.008,1.764,1.273,.711);
  }
  function stacks(s,z){
    const cases=Array.from({length:8},(_,i)=>[48.802,y0+(i-3.5)*bay,f,-H]);
    s.part(z,cabinet,cases,38);
    // Sets of bindings repeat only in non-adjacent bays and the detailed
    // rows share buffers, the close and distant versions share their front.
    for(let i=0;i<3;i++){
      const places=cases.filter((_,k)=>[0,1,2,0,2,1,0,2][k]===i);
      for(const far of [false,true]){
        const p=s.part(z,m=>{
          for(let j=0;j<8;j++)api.libraryBindings.row(m,298+i*8+j,.212+j*.409,-.519,.519,far);
        },places,39);
        p.detail={distance:5.404,far};
      }
    }
    s.solid(48.966,y0,.522,9.031,f,3.954);
    s.part(z,m=>{
      for(const k of [-1,1]){
        const y=y0+4.641*k;
        m.box(walnut,48.992,y,f,.488,.253,3.932);
        for(let i=-3;i<=3;i++)m.box(edge,48.742,y+.034*i,f+.116,.044,.015,3.723);
      }
    });
  }
  function sideTable(m){
    m.contact(0,0,.007,1.204,1.285,.565);
    m.post(iron,0,0,.006,.286,.027,30,.261);
    m.post(brass,0,0,.03,.201,.022,30,.106);
    m.post(iron,0,0,.037,.038,.48,12,.042);
    m.post(brass,0,0,.411,.044,.046,15);
    m.post(iron,0,0,.454,.096,.05,19,.211);
    m.post(wood,0,0,.502,.413,.057,36);
    m.post(brass,0,0,.551,.414,.016,36,.409);
    m.post('marble:f5ebd6',0,0,.566,.406,.024,36,.399);
    // Pressed glass bud vase with three sprigs of different lengths.
    m.contact(.14,.045,.592,.25,.264,.738);
    m.post('glaze:627974',.14,.045,.59,.054,.117,14,.066);
    m.post('glaze:6d8784',.14,.045,.705,.066,.048,14,.033);
    m.post('glaze:5c6d67',.14,.045,.751,.033,.034,14);
    m.post('283d3a',.14,.045,.784,.026,.002);
    for(let i=0;i<5;i++){
      const a=i*2.37,b=.105+.031*cos(i),rise=.186+.049*sin(i);
      const x=.14+b*cos(a),y=.045+b*sin(a);
      m.rod('536442',[.14,.045,.783],[x,y,.783+rise],.0025,5,.0013);
      F.leaf(m,[x,y,.783+rise],a,.101,.025,.062,.022,i%2?'678044':'537453');
      const u=(x+.14)*.5,v=(y+.045)*.5;
      F.leaf(m,[u,v,.783+rise*.5],a+.87,.097,.023,.043,.046,'7c925e');
    }
    m.contact(-.13,.029,.592,.359,.45,.47);
    for(let i=0;i<2;i++){
      const z=.592+.022*i,a=i?.147:-.105;
      m.slab(i?'642b30':'313751',-.145,.046,z,.19,.258,.023,.008,a);
      m.slab('paper:eddfbc',-.145,.046,z+.003,.188,.261,.016,.007,a);
      m.sheet(i?'light':'tree',-.145,.046,z+.024,.193,.269,a);
    }
  }
  function chair(m,red,far){
    const cloth=red?'fabric:81354c':'fabric:c99337',piping=red?'fabric:612037':'fabric:a7782d';
    const pad=red?'fabric:95465b':'fabric:d8ad51',count=far?2:5;
    m.contact(0,0,.008,1.566,1.617,.636);
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=i*.322,y=j*.297;
      m.post(black,x,y,.004,.019,.019,8);
      m.rod(iron,[x,y,.019],[.288*i,.264*j,.303],.017,far?4:11,.026);
      m.contact(x,y,.009,.195,.195,.61);
      if(!far)m.rod(brass,[x,y,.018],[x-i*.003,y-j*.003,.05],.018,9,.019);
    }
    m.slab(piping,0,-.012,.247,.826,.759,.122,.096,0,.02,count);
    m.slab(cloth,0,0,.279,.859,.785,.128,.107,0,.049,count);
    m.slab(pad,0,.049,.333,.664,.692,.141,.091,0,.053,count);
    m.slab(cloth,0,-.309,.286,.843,.226,.6,.104,0,.061,count);
    m.slab(pad,0,-.227,.441,.644,.188,.431,.082,0,.047,count);
    for(const d of [-1,1]){
      m.slab(piping,d*.359,.018,.315,.156,.692,.348,.073,0,.029,count);
      m.slab(cloth,d*.36,.011,.333,.168,.724,.344,.075,0,.038,count);
      if(far)continue;
      m.slab(pad,d*.36,.022,.654,.165,.707,.026,.075,0,.012,count);
      m.oval(piping,d*.157,-.131,.633,.014,.008,.016,0,10,5);
    }
  }
  function seats(s,z){
    const tables=[],warm=[],red=[];
    for(let j=0;j<2;j++){
      const x=45.531+(j?-.165:.096),y=9.46+4.604*j;
      tables.push([x,y,f,j?2.034:-.589]);
      s.solid(x,y,.769,.769,f,.605);
      const group=[];
      for(const [i,yaw] of [j?.162:-.162,PI+(j?.237:-.244),-H+(j?.011:.193)].entries()){
        const a=x-sin(yaw)*1.293,b=y-cos(yaw)*1.293;
        const seat=s.seat({id:'K0'+(1+i+j*3),x:a,y:b,z:f,yaw,pitch:-.079,eye:1.174,
          label:'靠窗休息',zone:z,room:'cove',group,reach:1.823});
        api.restReading(s,seat,[['tree','gate','light'],['lake','skywell','grain']][j][i]);
        group.push(seat);
        (i===2?red:warm).push([a,b,f,-yaw]);
        s.solid(a,b,.843,.803,f,.884);
      }
    }
    s.part(z,sideTable,tables,29);
    for(const far of [false,true]){
      for(const [j,places] of [warm,red].entries()){
        s.part(z,m=>chair(m,j,far),places,36).detail={distance:5.634,far};
      }
    }
    const pots=[[43.029,7.628,f],[47.798,16.14,f,.368,.92]];
    for(const [x,y] of pots)s.solid(x,y,.511,.511,f,1.172);
    for(const far of [false,true])s.part(z,m=>F.pot(m,far),pots,31).detail={distance:6.153,far};
  }
  api.libraryCove=function(s){
    const z=s.rooms.cove=s.zone([42.135,6.716,49.216,16.891],f,{
      height:4.001,opening:[-1,0,-42.082,1.251],span:[-16.77,-6.74,5.203,9.323]
    });
    ceiling(s,z);
    stacks(s,z);
    seats(s,z);
  };
})();

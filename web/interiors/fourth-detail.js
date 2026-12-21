// Honey-coloured column jackets, signs and ceiling strips from the west
// entrance walk. The upper palette takes cues from the older faculty room.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,{text,background}=api.art;
  const bronze='metal:b89863',iron='metal:716e69',sill='stone:9b9a90',silver='metal:b4b1ad';
  const axes=[-10.977,-1.163,8.65];
  function printing(s){
    const a=s.atlas;
    for(const [i,headline,bottom,shade] of [[1,'一粥一饭','珍惜粮食','982a26'],[2,'品味校园','文明就餐','a55025']]){
      a.add('pillar'+i,161,377,(c,w,h)=>{
        background(c,w,h,shade);
        c.lineWidth=2;c.strokeStyle='#ddbf8b';c.strokeRect(9,10,w-18,h-20);
        for(let j=0;j<4;j++){
          text(c,headline[j],103,79+j*61,43,'fff3ce',670,'center');
          text(c,bottom[j],51,119+j*55,37,'f2d9ba',630,'center');
        }
        text(c,'SJTU',80,342,16,'e9c496',700,'center');
      });
    }
    a.add('diningWest',443,207,(c,w,h)=>{
      background(c,w,h,'efe5ce');
      c.fillStyle='#9e322a';c.fillRect(0,0,w,33);
      text(c,'南 洋 西 路     /     闵 行 校 区',24,17,14,'fff7e8',690);
      text(c,'第四餐饮大楼',25,86,49,'8e2827',760);
      text(c,'1F    美食广场',28,144,23,'493a33',580);
      text(c,'2F    自选餐厅',28,177,23,'493a33',580);
      text(c,'04',w-19,147,84,'ba8c59',720,'right');
    });
  }
  function column(m,upper,h){
    const wood=upper?'panel:dc8d50':'ash:cf9b66';
    m.box('stone:c2bbae',0,0,0,.613,.614,h);
    for(const d of [-1,1]){
      m.box(wood,d*.322,0,.127,.041,.617,h-.228);
      m.box(wood,0,d*.322,.127,.618,.041,h-.228);
      for(const r of [-1,1])m.box(bronze,d*.324,r*.324,.13,.039,.036,h-.224);
      if(upper)for(let j=-7;j<=7;j++){
        m.box('enamel:d2ad83',d*.344,.041*j,.143,.002,.003,h-.259);
        m.box('enamel:d2ad83',.041*j,d*.344,.144,.003,.002,h-.259);
      }
    }
    if(upper)for(let i=0;i<88;i++)
      m.box('enamel:d1ac85',0,0,.163+i*.042,.689,.688,.003);
    m.box(sill,0,0,.002,.727,.726,.148);
    for(const v of [.143,2.488,h-.115])m.box(bronze,0,0,v,.713,.712,.024);
    m.box('metal:d8cfbd',0,0,h-.096,.757,.753,.099);
    m.contact(0,0,.004,1.754,1.762,.482);
  }
  function posts(s,z,h,ceil,top){
    const pts=axes.flatMap(x=>[[x,6.8,h],[x,13.815,h]]);
    for(const [x,y] of pts)s.solid(x,y,.721,.721,h,ceil-h);
    s.part(z,m=>column(m,top,ceil-h),pts,69);
    s.part(z,m=>{
      for(const [j,[x,y]] of pts.entries()){
        m.sign('pillar'+(top?2:1),x,y-.351,h+1.106,.473,1.107);
        m.sign('pillar'+(top?2:1),x,y+.352,h+1.106,.473,1.107,Math.PI);
        if(j%2===0){
          m.box(iron,x-.351,y,h+1.415,.021,.534,.274);
          m.sign('diningWest',x-.365,y,h+1.422,.509,.248,-Math.PI/2);
        }
      }
    });
    const rings=[];
    for(const x of [-11.057,11.122])rings.push([x,.837,h]);
    s.part(z,m=>{
      m.post('e3e5df',0,0,.013,.304,ceil-h-.099,28);
      m.post('stone:a4a49c',0,0,.002,.322,.149,28);
      m.post(silver,0,0,.147,.324,.025,28);
      m.post('e6e6df',0,0,ceil-h-.281,.315,.241,32,.361);
      m.post(silver,0,0,ceil-h-.317,.319,.021,28);
      m.contact(0,0,.007,1.364,1.402,.415);
    },rings,47);
    for(const [x,y] of rings)s.solid(x,y,.609,.608,h,ceil-h);
  }
  function lobby(s){
    const {b,f}=s.fourth;
    s.part(s.rooms.dining,m=>{
      m.box('metal:736f64',-5.61,1.978,f-.375,5.385,1.964,.044);
      for(let j=0;j<50;j++){
        const x=-8.264+j*.108;
        m.box('metal:b1b0a1',x,1.978,f-.439,.035,1.955,.077);
      }
      for(const u of [-6.889,-4.255])F.light(m,u,1.733,f-.516,1.444,.149);
      m.box(bronze,-1.457,-.257,b+1.171,2.166,.051,1.071);
      m.sign('diningWest',-1.457,-.29,b+1.205,2.105,.997);
      m.box(silver,-1.456,-.404,b+2.369,1.86,.332,.057);
      m.box('lit:ffeec8',-1.456,-.518,b+2.351,1.789,.044,.019);
    });
  }
  api.fourthDetail=s=>{
    printing(s);
    const {b,f,roof}=s.fourth;
    posts(s,s.rooms.dining,b,f-.246,false);
    posts(s,s.rooms.upperHall,f,roof,true);
    lobby(s);
  };
})();

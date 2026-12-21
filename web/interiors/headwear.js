// Original personal accessories. The same eye-centred frame as hair.js.
// The solid parts are packed with the hairstyle. The two clear lens surfaces
// share a single translucent mesh and are drawn only at reading distance.
'use strict';
(() => {
 const api=window.SJTUInteriors,{PI,cos,sin,abs,sign,pow,hypot}=Math;
 const point=([x,y,z])=>[x*.001,.05+y*.001,1.623+z*.001];
 const graphite=[38,43,52],metal=[142,153,160],charcoal=[39,34,34],navy=[38,52,77];
 const supercurve=t=>sign(t)*pow(abs(t),.79);
 function lens(side,i,r){
  const a=i*PI/16;
  const x=34.5+26.8*r*supercurve(cos(a));
  const z=3.2+18.8*r*supercurve(sin(a))+.054*(x-34.5);
  const dx=x-8;
  const y=109.8-.181*dx-.0048*dx*dx-.0049*(z-4)**2;
  return [side*x,y,z];
 }
 function frames(m){
  for(const side of [-1,1]){
   const arc=i=>lens(side,i,1);
   const p=(x,y,z)=>[x*side,y,z];
   for(let i=0;i<32;i++)rod(m,arc(i),arc(i+1),i<16?1.7:1.11,i<16?charcoal:[85,70,57],6);
   rod(m,arc(14),p(0,109.6,11.7),1.39,[81,64,51],7);
   rod(m,arc(2),p(67,86,10),1.98,charcoal);
   rod(m,p(66,88,10),p(68.4,82,10),2.26,metal);
   rod(m,p(68.4,82,10),p(87,28,11.5),1.59,graphite);
   rod(m,p(87,28,11.5),p(89,-5,11.6),2.07,charcoal);
   rod(m,p(89,-5,11.6),p(88,-22,-9),2.03,charcoal);
   rod(m,p(8.2,108,-.8),p(11.3,99,-5),1.12,metal);
   rod(m,p(11.3,99,-7),p(9.4,100,-.65),2.36,[177,155,125]);
  }
 }
 api.lenses=function(Mesh){
  const m=new Mesh();
  for(const side of [-1,1]){
   const vertex=(i,r)=>{
    const p=lens(side,i,r);
    const nx=side*(.181+.0096*(abs(p[0])-8)),nz=.0098*(p[2]-4),f=1/hypot(nx,1,nz);
    return [point(p),[nx*f,f,nz*f],[0,0,0],41];
   };
   for(let i=0;i<32;i++)for(let j=0;j<4;j++){
    const a=vertex(i,j/4),b=vertex(i+1,j/4),c=vertex(i+1,(j+1)/4),d=vertex(i,(j+1)/4);
    m.values.push(a,c,d);
    if(j)m.values.push(a,b,c);
   }
  }
  return m.bytes();
 };
 function rod(m,a,b,r,col,n=6){m.tube(point(a),point(b),r*.001,col,n)}
 function quad(m,a,b,c,d,col,mat=32){
  m.quad(point(a),point(b),point(c),point(d),col,mat);
 }
 function headphones(m){
  const foam=[32,31,34],blue=[57,69,87],edge=[186,191,187];
  for(const side of [-1,1]){
   const cup=(x,r,i)=>{
    const a=i*PI/13,u=cos(a)*r,v=sin(a)*r;
    return [side*x,-10+.823*u-.15*v,-13+v+.115*u];
   };
   // Soft oval cushion, metal lip and closed inset back. Tubes alone
   // left two open rings that let the room show through the earpiece.
   const profile=[[86,24],[86,43,foam],[92,51,foam],[103,52,foam],[110,48,foam],
      [111,46,graphite],[113,46,metal],[116,46,blue],[123,44,blue],
      [127,39,graphite],[128,38,edge],[128,36,metal],[129,35,blue],[132,18,navy],[133,6,navy]];
   for(let i=0;i<26;i++){
    for(let j=1;j<profile.length;j++){
     const [x,r,col]=profile[j],[X,R]=profile[j-1];
     quad(m,cup(X,R,i),cup(X,R,i+1),cup(x,r,i+1),cup(x,r,i),col,j<5?39:32);
    }
    m.face(point(cup(133,6,i)),point(cup(133,6,i+1)),point(cup(133,0,0)),navy,32);
    m.face(point(cup(86,24,i+1)),point(cup(86,24,i)),point(cup(86,0,0)),foam,39);
   }
   // Yoke hinges and adjustable sliding rails.
   for(const dir of [-1,1]){
    const y=dir*29;
    rod(m,[side*115,-10+y,14],[side*115,-18+dir*14,39],3.2,metal);
    rod(m,[side*115,-18+dir*14,39],[side*116,-17,53],3.2,metal);
   }
   rod(m,[side*116,-17,46],[side*113,-16,77],5.4,graphite,10);
   for(let i=-2;i<=2;i++){
    const z=-13+4*i;
    rod(m,[side*133,-13,z],[side*133,-7,z],.65,metal,5);
   }
  }
  const band=(i,k)=>{
   const a=i*PI/24,r=k===1||k===2?1:0,y=k<2?-30:0;
   return [(116-11*r)*cos(a),y,55+(107-13*r)*sin(a)];
  };
  for(let i=0;i<24;i++)for(let k=0;k<4;k++){
   const h=(k+1)%4;
   quad(m,band(i,k),band(i,h),band(i+1,h),band(i+1,k),k===1?foam:blue,k===1?39:32);
  }
 }
 function cap(m){
  const ivory=[229,224,209],canvas=[204,204,195],seam=[181,177,165],fine=[137,159,175];
  // Six cloth panels above the sweatband. Lift the front a little
  // above the brow and follow the skull behind the ears.
  function crown(a,k,extra=0){
   const t=k*PI*.5,r=cos(t)*(1+.079*sin(PI*k)),rise=sin(t);
   return [(110*r+extra)*sin(a),-7+(133*r+extra)*cos(a),42+11*cos(a)*r+116*rise+extra*k];
  }
  for(let i=0;i<36;i++){
   const a=i*PI/18,b=(i+1)*PI/18;
   const col=i<6||i>=30?ivory:canvas;
   for(let j=0;j<7;j++){
    const v=j/7,t=(j+1)/7;
    const l=crown(a,v),r=crown(b,v);
    if(j===6)m.face(point(l),point(r),point(crown(a,1)),col,34);
    else quad(m,l,r,crown(b,t),crown(a,t),col,34);
    if(i%6===0)rod(m,crown(a,v,.73),crown(a,t,.73),1.05,seam,5);
   }
   const edge=(t,delta=0)=>crown(t,0,delta).map((x,k)=>k===2?x-7:x);
   quad(m,crown(a,0),crown(b,0),edge(b),edge(a),navy,34);
   quad(m,edge(a),edge(b),edge(b,-23),edge(a,-23),graphite,39);
  }
  const tip=i=>point([7.3*cos(i*PI/7),-7+7.3*sin(i*PI/7),160]);
  rod(m,[0,-7,156],[0,-7,160],7.3,navy,14);
  for(let i=0;i<14;i++)m.face(point([0,-7,161]),tip(i),tip(i+1),navy,34);
  // Curved peak, rolled edge and the two rows of top stitching.
  const brim=(i,t,z=0)=>{
   const u=i/11,x=u*(101-7*t);
   const root=Math.asin(101*u/110),base=crown(root,0);
   const y=(base[1]-4)*(1-t)+(195-80*u*u)*t;
   const height=(base[2]-2)*(1-t)+(37-23*u*u)*t;
   return [x,y,height+3*sin(t*PI)+z];
  };
  for(let i=-11;i<11;i++){
   for(let j=0;j<4;j++){
    const v=j/4,t=(j+1)/4;
    for(const z of [0,-5])quad(m,brim(i,v,z),brim(i+1,v,z),brim(i+1,t,z),brim(i,t,z),z?graphite:navy,34);
    if(i===-11||i===10){
     const a=i<0?-11:11;
     quad(m,brim(a,v),brim(a,v,-5),brim(a,t,-5),brim(a,t),navy,34);
    }
   }
   quad(m,brim(i,1),brim(i+1,1),brim(i+1,1,-5),brim(i,1,-5),navy,34);
   for(const t of [.902,.951])rod(m,brim(i,t,.46),brim(i+1,t,.46),.54,fine,4);
  }
  // Small embroidered double chevron.
  for(const d of [-1,1])for(let j=0;j<2;j++){
   const stitch=(s)=>crown(d*.155*s,.275-.066*j-.056*s,1.68);
   for(let i=0;i<4;i++)rod(m,stitch(i/4),stitch((i+1)/4),2.44,j?navy:[165,48,51],6);
  }
 }
 // Raised shell of the lost-property owner's jacket. The opening is
 // widest at the eyes. A rolled brim and inner lining frame the face.
 function hood(m){
  const shell=[237,181,50],shade=[190,126,26],lining=[129,88,44];
  const rows=[// height, half width, depth, centre, opening angle
   [-209,122,147,-36,.24],[-185,139,161,-29,.39],[-161,138,156,-25,.477],
   [-119,124,152,-14,.675],[-78,122,149,-8,.718],[-35,128,147,-3,.738],
   [9,131,149,-1,.711],[48,132,151,1,.625],[74,129,157,0,.451],
   [89,126,165,1,.219],[99,122,172,0,0],[111,116,162,-4,0],
   [133,98,133,-8,0],[151,73,99,-10,0],[162,43,61,-12,0],[168,1,1,-12,0]
  ];
  const n=36;
  function rim(i,j,h=0){
   const [z,w,d,centre,angle]=rows[j],a=angle+i*(2*PI-2*angle)/n;
   const fold=(.7*sin(7*a+.33*j)+.41*sin(12*a-.17*j))*Math.max(0,1-j/13);
   return [(w+fold*6+h)*sin(a),centre+(d+fold*4+h)*cos(a),z+.69*fold]
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
   quad(m,rim(i+1,j),rim(i,j),rim(i,j+1),rim(i+1,j+1),j===0?shade:shell,34);
   if(j<11&&(i<7||i>=n-7))
    quad(m,rim(i,j,-4),rim(i+1,j,-4),rim(i+1,j+1,-4),rim(i,j+1,-4),lining,34);
  }
  for(const side of [0,n]){
   for(let j=0;j<10;j++){
    rod(m,rim(side,j),rim(side,j+1),4.8,shade,8);
    rod(m,rim(side,j,3.5),rim(side,j+1,3.5),2.4,[250,213,110],6);
   }
  }
  for(const i of [9,27])for(let j=2;j<15;j++)rod(m,rim(i,j,1.2),rim(i,j+1,1.2),1.4,shade,5)
 }
 api.headwear=function(mesh,style){
  if(style==='hood')hood(mesh);
  if(style==='glasses')frames(mesh);
  if(style==='headset')headphones(mesh);
  if(style==='cap')cap(mesh);
 };
})();

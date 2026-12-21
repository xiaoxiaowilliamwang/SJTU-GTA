// Suspended track runs below the original rising grid. The white, glazed
// diagonal return follows the refectory wall; no ceiling over the windows.
'use strict';
(() => {
  const api=window.SJTUInteriors,{hypot,atan2,cos,sin}=Math;
  const rail='metal:34312e',frame='metal:c6c5b8',glass='glaze:afc6bd';
  function lamp(m){
    m.box(rail,0,0,-.061,.165,.073,.059);
    m.post(rail,0,0,-.141,.017,.091,8);
    m.rod(rail,[0,0,-.116],[.062,0,-.274],.061,10,.069);
    m.rod('metal:b29a6d',[.059,0,-.269],[.066,0,-.284],.067,10);
    m.rod('light:ffebb6',[.063,0,-.279],[.067,0,-.287],.06,10);
  }
  api.lotusCanopy=(s,z)=>{
    const {top,roof,lake,street}=s.lotus;
    const L=hypot(16.327,top(0)),angle=atan2(-top(0),16.327),u=cos(angle),v=sin(angle);
    const p=(i,o)=>[u*i+v*o,top(0)+v*i-u*o];
    const parts=[];
    s.part(z,m=>{
      const box=(mat,mid,t,h,W,D,H)=>m.box(mat,...p(mid,t),h,W,D,H,angle);
      // The dark grooves separate the precast panels and meet the mullions.
      box('e1dfd3',L/2,-.045,street-.057,L,.119,9.31);
      const n=14;
      for(let j=0;j<n;j++){
        const w=L/n,c=(j+.5)*w;
        const floor=j<10?lake:street;
        box('panel:c4bcac',c,.043,street,w-.011,.049,4.408-street);
        box('stone:6d6c63',c,.074,floor,w-.009,.026,.123);
        box('metal:ae9b72',c,.079,floor+.122,w-.016,.027,.022);
        // Milk glass band with an off-white return and dark stops.
        box('panel:bdcfc6',c,.031,4.396,w,.038,1.06);
        box(glass,c,.084,4.431,w-.043,.012,.981);
        box('e6e5dd',c,.031,5.482,w-.009,.05,4.112);
        box(frame,j*w,.088,4.354,.046,.103,1.114);
        if(j%3===1)box('d9dad1',j*w,.079,5.472,.23,.215,4.239);
      }
      for(const h of [4.339,5.429,9.555])box(frame,L/2,.085,h,L,.122,.066);
      box('metal:969284',L/2,.068,9.629,L,.183,.154);
      const track=(x,y,X,Y,b)=>{
        const S=hypot(X-x,Y-y),a=atan2(Y-y,X-x),n=Math.ceil(S/1.989);
        const loc=t=>[x+(X-x)*t,y+(Y-y)*t];
        m.box(rail,...loc(.5),b,S,.037,.061,a);
        for(let j=0;j<=n;j++){
          const [x,y]=loc((.06+.88*j/n));
          m.post('metal:716f64',x,y,b+.057,.008,roof(x,y)-b-.044,6);
        }
      };
      for(let i=0;i<lines.length;i++)track(...lines[i]);
    });
    const lines=[[.114,1.758,14.272,1.758,4.654],[.114,4.579,11.646,4.579,4.654],
      [.114,7.483,8.948,7.483,4.654],[.114,10.342,6.268,10.342,4.654],
      [1.836,.116,1.836,15.21,4.714],[4.681,.116,4.681,12.157,4.714],
      [7.458,.116,7.458,9.25,4.714],[10.347,.116,10.347,6.19,4.714]];
    for(const [x,y,X,Y,b] of lines){
      const n=Math.ceil(hypot(X-x,Y-y)/1.687);
      for(let j=0;j<n;j++){
        const t=(j+.447)/n;
        parts.push([x+(X-x)*t,y+(Y-y)*t,b,atan2(Y-y,X-x)+(j%2?1.86:-1.191)]);
      }
    }
    s.part(z,lamp,parts,38);
    for(const [x,y,r] of [[1.83,2.21,4.14],[3.67,7.45,5.41],[6.734,3.361,4.777],[10.37,2.327,4.166],[3.037,10.49,4.49],[6.31,8.52,3.639]]){
      s.illuminate(x,y,4.298,r);
    }
  };
})();

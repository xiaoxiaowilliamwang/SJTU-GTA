// Original two- to five-colour plates for the campus notebooks. Draw in
// a 200-unit square on the existing atlas, also used by the laptop display.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text}=api.art;
  const {cos,sin,PI}=Math;
  const colours={
    lake:['87c2c7','e9f0dc'],tree:['93b976','f5ebca'],light:['e1a25f','f7eccd'],
    gate:['78b8be','e3eddf'],rainwalk:['d98052','f9e5cf'],grain:['d4a55b','f8e4bd'],
    nightframe:['f8ac65','f6e6d4'],stacks:['ee9b56','f1edcf'],beats:['e98967','feecc9'],
    brickwork:['e9a362','f9e4c0'],riders:['85b9bd','f4eccb'],skywell:['8cbf95','f9f0d9'],
    sketchmap:['dc8982','ffe4ce']
  };
  function illustration(c,x,y,w,h,id,page=0){
    c.save();c.translate(x,y);c.scale(w/200,h/200);
    c.beginPath();c.rect(0,0,200,200);c.clip();
    c.lineJoin='round';c.lineCap='round';
    const ink=WorldConfig.library[id].color,[accent,paper]=colours[id];
    const pale='fff8dd',night='1a3039',red='c94836',sky='85bacb',gold='e8b05e';
    function rect(t,x,y,w,h){c.fillStyle='#'+t;c.fillRect(x,y,w,h)}
    function paint(t,pen=0){
      if(pen){c.strokeStyle='#'+t;c.lineWidth=pen;c.stroke()}
      else{c.fillStyle='#'+t;c.fill()}
    }
    function ring(t,x,y,r,pen=0,a=0,b=2*PI){
      c.beginPath();c.arc(x,y,r,a,b);paint(t,pen);
    }
    function oval(t,x,y,a,b,d=0,pen=0){
      c.beginPath();c.ellipse(x,y,a,b,d,0,PI*2);paint(t,pen);
    }
    function line(t,width,...xy){
      c.beginPath();c.moveTo(xy[0],xy[1]);
      for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
      if(!width)c.closePath();
      paint(t,width);
    }
    function curve(t,width,x,y,...points){
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(...points);paint(t,width);
    }
    function wheel(x,y,r,col=ink,turn=0){
      ring(col,x,y,r,5);ring(col,x,y,r-5,1);ring(col,x,y,5);
      for(let i=0;i<18;i++){
        const a=i*PI/9+turn;
        line(col,1.1,x,y,x+cos(a)*(r-5),y+sin(a)*(r-5));
      }
    }
    function block(x,y,w,h,rows,col){
      rect(col,x,y,w,h);
      const pitch=h/rows;
      for(let j=0;j<rows;j++){
        rect(night,x+3,y+j*pitch+2,w-6,pitch*.46);
        for(let i=x+8;i<x+w-4;i+=8)rect(paper,i,y+j*pitch+2,1.5,pitch*.46);
      }
    }
    rect(paper,0,0,200,200);
    switch(id){
      case 'gate':{
        // Siyuan Gate spans the canal. The two south arches meet on
        // a single northern support. Seven rods lead down to the island.
        if(page===0){
          rect(accent,0,0,200,133);ring(pale,146,38,21);
          for(let i=0;i<18;i++)ring(i%3?ink:night,i*13,126,9+8*cos(i*4)**2);
          rect(ink,0,130,200,70);
          line(night,0,0,200,62,129,138,129,200,200);
          for(const d of [-1,1]){
            line(paper,3,100+d*36,135,100+d*91,200);
            for(let j=0;j<3;j++)line(gold,1+j,100+d*(16+8*j),140+17*j,100+d*(18+8*j),145+17*j);
            for(const [tone,pad] of [[ink,4],[pale,0]]){
              curve(tone,8,100+106*d,146+pad,100+57*d,76+pad,100+23*d,39+pad,100+8*d,86+pad);
              line(tone,6,100+8*d,86+pad,100+2*d,127+pad);
            }
          }
          for(let i=-3;i<=3;i++)line(night,.93,100+i*3,88,100+i*.5,140);
          ring(red,100,85,10);ring(gold,100,85,7.5,1.3);ring(pale,100,85,3.5,1.3);
          oval(gold,100,151,17,6);rect(ink,89,131,22,16);
          for(let i=0;i<5;i++)ring(red,90+i*5,131,4.4);
        }else if(page===1){
          rect(ink,0,0,200,200);
          ring(gold,43,44,30);
          curve(accent,28,-9,59,20,30,69,71,90,92);
          curve(pale,21,-8,53,23,27,68,66,90,86);
          curve(pale,22,164,46,180,19,198,-1,225,-7);
          line(pale,17,89,88,166,48);
          for(let i=0;i<7;i++){
            const X=91+12*i,Y=98-6.2*i;
            line(paper,2,X,Y,11+4*i,221);ring(night,X,Y,3);
          }
          ring(red,130,56,37);ring(gold,130,56,31,2);
          for(let j=0;j<20;j++)ring(paper,130+cos(j*PI/10)*24,56+sin(j*PI/10)*24,1.8);
          ring(gold,130,56,16,3);ring(paper,130,56,7);
        }else{
          rect(accent,0,0,200,200);
          for(let j=0;j<16;j++)rect(paper,(j*11)%24,j*13,24+(j*17)%70,1);
          rect(ink,0,0,200,37);rect(ink,0,168,200,35);
          rect(night,44,0,112,200);rect(paper,50,0,100,200);
          for(let i=0;i<12;i++)rect(ink,98,17*i,2,8);
          for(const d of [-1,1]){
            curve(ink,13,100,48,100,121,100+d*46,131,100+d*72,194);
            curve(pale,9,100,48,100,121,100+d*46,131,100+d*72,194);
            for(let i=0;i<7;i++)ring(i%2?night:accent,100+d*(61+i*9),15+(i%3)*8,12);
          }
          oval(ink,100,47,11,19);oval(red,100,47,6,15);ring(gold,100,98,10);
        }
        break;
      }
      case 'lake':{
        if(page===0){
          rect(accent,0,98,200,102);ring('ee8d59',147,46,24);
          for(let k=0;k<2;k++){
            c.save();c.translate(100,99);c.scale(1,k?-1:1);
            const m=k?ink:night;
            for(const i of [-1,1])for(let j=0;j<4;j++)ring(m,i*(73+j*9),-16,8+j*4);
            rect(m,-103,-18,206,18);
            ring(m,0,0,58,13,PI,2*PI);ring(k?accent:paper,0,0,51,0,PI,2*PI);
            if(!k){
              ring(red,0,0,74,2,PI+.13,2*PI-.13);
              for(let j=0;j<=18;j++){
                const a=PI+.17+j*(PI-.34)/18;
                line(ink,2,63*cos(a),63*sin(a),74*cos(a),74*sin(a));
              }
            }
            c.restore();
          }
          for(let i=0;i<12;i++)rect(i%4?pale:ink,(i*47)%163,102+i*8,18+(i*23)%28,1.7);
        }else if(page===1){
          rect(accent,0,77,200,140);
          block(126,30,80,52,4,'b45337');block(71,51,65,35,3,'b45337');
          for(let i=0;i<16;i++)ring(i%3?ink:'528474',7+i*14,79,6+i%5);
          for(let j=0;j<28;j++)rect(j%4?paper:ink,(j*39)%216-21,89+(j*23)%86,14+j%13*2,1.6);
          curve(ink,2,-7,25,24,21,45,14,82,-4);
          for(let i=0;i<9;i++){
            const k=i*7;
            curve(ink,1.7,k,17-k*.27,k-15,55+i%4*3,k+17,64,k-12,99-i*5);
            for(let j=0;j<7;j++)oval(ink,k-3*sin(j),26-k*.27+j*7,2,6,(i%2?1:-1)*.41);
          }
          for(let j=0;j<5;j++)oval(pale,117,128,12+j*16,3+j*3,-.092,1.3);
        }else{
          rect('ec985b',0,0,200,200);ring(pale,127,81,39);
          rect(ink,0,99,200,110);
          for(let i=0;i<18;i++)ring(i%4?ink:night,i*12,94,8+5*sin(i*3)**2);
          for(let i=0;i<21;i++)rect(i%3?gold:pale,88+i+sin(i*2)*17,103+i*4.7,65-i*2,2);
          for(let i=0;i<4;i++)line(night,5,-7,158+i*12,36,145+i*13,97,201+i*14);
          for(let i=0;i<=7;i++)rect(night,-6+i*14,144+i*6,6,70);
          for(let i=0;i<7;i++)ring(night,i*24-11,10-6*i,33);
          line(night,9,9,169,27,59,78,8);
        }
        break;
      }
      case 'tree':{
        if(page===0){
          rect(ink,0,0,200,200);ring(gold,164,21,68);
          line(accent,0,93,177,68,153,18,157,29,125,4,97,49,98,30,36,78,70,
            97,7,123,68,172,35,157,95,198,96,167,128,181,157,128,152);
          for(const [x,y] of [[35,143],[14,101],[38,49],[97,28],[165,46],[181,102],[157,145]])
            line(pale,2,102,169,x,y);
          line(paper,4,117,210,102,169,97,46);
          for(let j=0;j<6;j++)for(const d of [-1,1])
            line(ink,1,99,68+j*13,99+d*(6+j),58+j*13);
        }else if(page===1){
          rect(sky,0,0,200,200);
          block(116,97,91,71,5,'b95536');rect(ink,0,163,200,41);
          rect(paper,12,167,190,7);
          for(let j=0;j<4;j++){
            const x=186-40*j,y=141-17*j;
            rect(night,x-2,y,6,174-y);
            for(let i=0;i<5;i++)ring(i%2?ink:accent,x-27+14*i,y-12-i%2*7,17);
          }
          line(night,12,43,197,55,119,39,66);
          line(night,6,54,117,94,67);
          for(let i=0;i<19;i++)ring(i%2?gold:'d67936',12+i*37%102,22+i*61%71,22);
          for(let i=0;i<15;i++)oval(gold,i*23%166,178+i*7%20,7,2,.55*i);
        }else{
          rect('86b7ab',0,0,200,200);
          for(let i=0;i<14;i++)line(paper,1,14*i,0,14*i-24,168);
          curve(ink,5,0,192,24,128,111,111,161,17);
          for(let i=0;i<5;i++){
            const x=24+i*30,y=153-i*27;
            for(const d of [-1,1]){
              c.save();c.translate(x,y);c.rotate(d*.91+.69);
              oval(i%2?night:ink,0,-31,17,36);
              line(accent,1,0,2,0,-63);
              for(let j=1;j<4;j++)line(accent,1,-12,-j*12-10,0,-j*12,12,-j*12-10);
              c.restore();
            }
          }
          for(const [x,y] of [[70,57],[116,158],[21,138],[168,73]]){ring(pale,x,y,5);ring(sky,x+1,y-1,3)}
        }
        break;
      }
      case 'light':{
        if(page===0){
          rect(ink,0,0,200,200);rect(night,0,113,200,87);
          for(let i=0;i<3;i++){
            rect(pale,14+52*i,21,38,75);rect(accent,14+52*i,37,38,3);
            line(gold,0,14+52*i,96,52+52*i,96,120+52*i,206,72+52*i,206);
          }
          line(night,8,0,117,169,117,206,188);
          for(const x of [18,112,152])rect(night,x,111,5,65);
          rect(paper,68,89,9,23);rect(accent,66,85,13,6);
        }else if(page===1){
          rect(ink,0,0,200,200);
          for(let j=0;j<7;j++){
            const w=172-22*j;
            rect(j%2?night:accent,100-w*.5,100-w*.48,w,w*.95);
            for(let k=0;k<4;k++)rect(ink,100-w*.42+k*w*.25,100-w*.47,2,10);
          }
          rect(sky,79,81,42,38);ring(pale,106,95,7);
          for(let i=0;i<16;i++)rect(paper,i*13,160+10*cos(i*.4),8,1);
        }else{
          rect(night,0,0,200,200);ring(paper,43,40,16);
          for(let j=0;j<9;j++)ring(ink,13+27*j,92,14+j%3*5);
          rect(ink,97,32,103,167);rect(accent,111,52,69,98);
          rect(night,114,56,63,93);rect(pale,120,62,52,84);
          line(gold,0,120,146,172,146,128,201,34,201);
          line(ink,0,117,58,143,72,143,134,117,149);ring(gold,137,105,2.6);
        }
        break;
      }
      case 'skywell':{
        if(page===0){
          rect(ink,0,0,200,200);
          for(let j=0;j<5;j++){
            const k=j*12,m=200-k*2;
            rect(j%2?ink:accent,k,k,m,m);
            rect(paper,k,k+4,m,3);
            for(let i=1;i<=7;i++)rect(night,k+i*m/8,k,1.5,12);
          }
          rect(sky,60,60,80,80);ring(pale,112,82,13);
          for(let i=0;i<5;i++)ring(ink,66+i*16,136,7+3*(i%3));
        }else if(page===1){
          rect(ink,0,0,200,200);
          line('cd9464',0,-24,200,63,26,137,26,224,200);
          for(let j=0;j<21;j++){
            const y=30+j*j*.41;
            line('ac7051',1,77-y*.455,y,123+y*.455,y);
          }
          for(const d of [-1,1]){
            for(let i=0;i<24;i++)ring(i%3?accent:ink,100+d*(43+i*3-4*sin(i)),25+i*7.5,10);
            for(let j=0;j<5+(d===-1);j++){
              const X=100+d*(22+j*7),Y=37+(d===1?9:0)+16*j+2.7*j*j,r=12+5*j;
              oval(night,X,Y+4,r+2,r*.59+1,d*.14);
              oval(j%2?sky:'abd6d6',X,Y,r,r*.57,d*.14);
              line(pale,1.5,X-.8*r,Y+.14*r,X+.77*r,Y-.21*r);
              for(const u of [-.39,.25])line(ink,1.5,X+r*(u-.16),Y-r*.45,X+r*(u+.09),Y+r*.45);
            }
            line(pale,3,100+d*40,27,100+d*110,149);
          }
          rect(paper,28,16,144,9);
        }else{
          rect('bc7855',0,0,200,200);
          for(let i=0;i<19;i++)line(ink,1,0,i*13,200,i*13-49);
          ring(night,46,129,143);ring(accent,46,129,137);ring('315f66',46,129,131);
          c.save();c.beginPath();c.arc(46,129,131,0,2*PI);c.clip();
          line(sky,0,-4,10,196,2,61,147,-6,142);
          for(let j=0;j<6;j++)line(ink,3,j*37-40,-6,58+j*37,211);
          for(let j=0;j<4;j++)line(pale,2,0,60+j*53,200,j*53);
          for(let j=0;j<3;j++)rect(gold,34+34*j,176-j*11,17,4);
          c.restore();
          for(let j=0;j<6;j++)oval(j%2?accent:ink,118+19*j,11+5*j,6,22,-.94+.41*j);
        }
        break;
      }
      case 'rainwalk':{
        if(!page){
          rect(night,0,0,200,200);
          line(accent,0,0,0,200,0,200,48,0,104);
          line(paper,4,0,110,200,54);
          for(let j=0;j<16;j++){
            const x=5+13*j,y=116-3.64*j;
            rect(paper,x,y,1.5,20+j%3*13);oval(sky,x,y+33+j%3*13,2.3,4.6);
          }
          for(let i=0;i<3;i++)oval(accent,117,175,16+30*i,4+7*i,0,1);
        }else if(page===1){
          line(night,6,-5,78,18,68,37,109,170,109,182,195);
          line(ink,0,12,68,186,68,157,164,39,164);
          for(let i=0;i<12;i++)line(paper,1.7,22+i*14,71,45+i*9.5,160);
          for(let j=0;j<5;j++)rect(paper,21+4*j,84+16*j,157-j*8,1.5);
          for(let j=0;j<6;j++)oval(j%2?gold:accent,35+j*24,75+8*cos(j*2),16,8,j);
          rect(night,6,61,186,7);ring(ink,47,38,17);ring(gold,44,35,11);
          for(let i=0;i<9;i++)line(sky,1,22+i*23,0,9+i*23,28);
        }else{
          rect('4e7981',0,0,200,200);
          for(const [x,y,n] of [[9,62,6],[147,108,5],[79,177,7],[171,9,4]])
            for(let j=1;j<=n;j++)oval(j%2?paper:sky,x,y,11*j,6*j,-.11,1.8);
          for(let j=0;j<73;j++)line(sky,1,(j*41)%217,(j*83)%201,(j*41)%217-5,(j*83)%201+9);
          oval(gold,75,123,19,9,-.21);
        }
        break;
      }
      case 'grain':{
        rect(accent,0,0,200,200);
        if(!page){
          c.save();c.translate(87,103);c.rotate(-.31);c.scale(.62,1.26);
          for(let i=0;i<19;i++){
            c.beginPath();
            for(let j=0;j<=72;j++){
              const a=j*PI/36,r=5+10*i+sin(i*9+a*2)*2+cos(a*4)*2.8*i*.13;
              c.lineTo(r*cos(a),r*sin(a));
            }
            c.closePath();paint(i%5?ink:paper,i%5?2:4);
          }
          c.restore();
        }else if(page===1){
          for(let i=-1;i<5;i++){
            line(ink,3,i*65,-4,i*65-75,204);
            for(let k=0;k<7;k++)line(ink,.7,i*65+k*8,7,i*65+k*8-40,119);
            for(const y of [6,153])for(const u of [9,52])ring(night,i*65+u-y*.36,y,2.3);
          }
          for(let j=0;j<3;j++){
            c.save();c.translate(80+j%2*46,158-63*j);c.rotate(.24+j%2*.25);
            oval(ink,0,0,13,22);oval(ink,1,29,11,7);
            for(let i=0;i<5;i++)line(paper,2,-8,-13+6*i,0,-9+6*i,9,-13+6*i);
            c.restore();
          }
        }else{
          for(let j=0;j<5;j++){
            rect(ink,0,41*j,200,3);
            for(let i=0;i<7;i++)curve(ink,.91,0,41*j+8+4*i,37,41*j+2+4*i,111,41*j+22+4*i,200,41*j+5+4*i);
          }
          for(let j=0;j<38;j++){
            const x=j*123%193,y=j*49%211,r=2+(j%6);
            oval(ink,x,y,r,r*.74);oval(pale,x+1,y-1,r*.56,r*.38);
          }
        }
        break;
      }
      case 'nightframe':{
        if(page===0){
          rect('efa268',0,0,200,200);
          ring(pale,151,93,42);
          for(let i=0;i<15;i++)ring(ink,15*i,142,24+(i%5)*4);
          rect('9c432e',7,64,85,136);
          line(night,0,-8,69,38,30,121,69);
          for(const x of [15,37,59,81])rect(paper,x,60,4,140);
          for(let j=0;j<3;j++)for(let i=0;i<3;i++){
            rect(ink,21+22*i,76+42*j,14,32);
            rect(accent,21+22*i,83+42*j,9,24);
          }
          for(let i=0;i<5;i++)rect(night,0,166+7*i,89+3*i,7);
        }else if(page===1){
          rect(night,0,0,200,200);
          ring(pale,133,35,17);ring(night,140,29,16);
          for(let i=0;i<4;i++)for(let j=0;j<4;j++){
            const x=14+i*45,y=69+j*34;
            rect(ink,x,y,37,28);
            if((i*5+j*7+2)%9<4){
              rect(accent,x+3,y+3,31,22);
              rect(pale,x+3,y+3,31,3);rect(night,x+16,y,2,27);
            }
          }
        }else{
          rect(night,0,0,200,200);
          rect('463345',0,147,202,58);
          for(let j=0;j<4;j++){
            const x=j*53-3;
            rect(ink,x,0,49,147);
            rect(accent,x,37,49,108);rect(pale,x,37,49,7);rect(night,x+24,37,3,110);
            line(accent,0,x,151,x+43,151,x+142,200,x+76,200);
          }
          for(const x of [41,105,172]){
            ring(night,x,88,6);
            line(night,15,x,104,x,125);
            line(night,6,x-5,125,x-10,145);line(night,6,x+5,125,x+10,145);
          }
        }
        break;
      }
      case 'stacks':{
        if(page===2){
          rect(ink,0,0,200,200);
          for(let j=0;j<6;j++)for(let i=0;i<13;i++){
            const x=i*16,y=j*35;
            rect(paper,x,y,7,27);rect(j%2?sky:gold,x+8,y+4,5,23);
            rect(ink,x+1,y+4,5,2);
          }
          line(night,0,0,126,200,193,200,200,0,200);
          for(let j=0;j<17;j++)line(red,5,12*j,36+4*j,12*j,146+4*j);
          line(red,13,-8,37,206,107);line(pale,2,-8,30,206,100);
          line(red,9,-8,129,206,200);
        }else if(page===1){
          for(let j=0;j<7;j++){
            if(j===3)continue;
            const y=32+(j*47)%26;
            rect([ink,accent,night][j%3],5+28*j,y,24,164-y);
            rect(pale,11+28*j,y+11,12,47);
            rect(paper,11+28*j,136,12,12);
            for(let k=0;k<3;k++)rect(ink,15+28*j,y+15+12*k,4,6);
          }
          line('78b6b6',2,114,53,92,80,92,156,112,160);
          rect(ink,0,164,200,4);rect(accent,0,168,200,22);rect(ink,0,190,200,10);
        }else{
          for(let i=0;i<5;i++){
            const y=i*39+40;
            for(let j=0;j<17;j++){
              const h=21+12*(.5+.5*sin(i*2+j*3));
              if(i===2&&j>4&&j<10)continue;
              rect([accent,ink,night][(i+j)%3],8+j*11,y-h,9,h);
              rect(pale,9+j*11,y-8,7,3);
            }
            rect(ink,4,y,192,3);
          }
          rect(ink,76,85,24,33);ring(accent,88,97,7);
        }
        break;
      }
      case 'beats':{
        rect(night,0,0,200,200);
        if(page===0){
          for(let i=0;i<63;i++){
            const h=5+Math.abs(sin(i*.4)*sin(i*.062)*78);
            rect(i%5?paper:accent,i*3.24,100-h,2,h*2);
          }
          for(const r of [29,35,48])ring(accent,100,100,r,2);
        }else if(page===1){
          rect(paper,9,9,182,167);
          for(let j=0;j<9;j++)rect('d7c7b0',16,12+17*j,168,1);
          curve(ink,5,27,116,42,77,119,31,81,138);
          curve(ink,5,81,138,105,154,120,94,144,75);
          line(night,12,147,68,199,16);line(pale,9,150,65,202,13);
          line(red,9,183,32,213,2);rect(accent,65,162,29,11);
          rect(ink,102,162,71,11);
        }else{
          for(let i=0;i<6;i++){
            const h=35-i*4,w=18-i*1.3,x=i*27+19;
            rect(ink,x,105-h,w,h);
            rect(i===5?gold:night,x+3,109-h,w-6,h-4);
          }
          line(pale,2,-2,136,184,102);
          for(let j=0;j<8;j++)rect(accent,28+j*17,157-j*3,9,2);
          for(let j=0;j<7;j++)ring(j%2?ink:accent,160,89,7+j*5,1.5,3.98,5.51);
        }
        break;
      }
      case 'brickwork':{
        if(!page){
          for(let j=0;j<12;j++)for(let i=-1;i<6;i++)
            rect((i*37+j*11)%7===1?ink:accent,i*43+j%2*21,j*18,41,16);
          line(ink,6,15,194,15,81,130,81,130,194);
          rect(paper,18,84,109,116);
        }else if(page===1){
          for(let j=0;j<7;j++)for(let i=-1;i<4;i++)
            rect(i%2?ink:accent,4+i*68+j%2*34,1+j*29,65,26);
          for(let j=0;j<17;j++)rect(night,69,j*12,2,7);
          rect(pale,11,81,118,43);
          line(night,3,52,111,37,102,52,93);line(night,3,89,111,104,102,89,93);
          line(night,2,38,102,103,102);
        }else{
          rect(ink,0,0,200,200);
          line(accent,0,0,27,105,0,105,200,0,170);
          for(let i=0;i<12;i++){
            const gap=16.6*i;
            line(paper,1.6,-8,gap*.7+29,105,gap,211,gap*.8+23);
            line(night,1.7,105,gap,211,gap*.8+23);
            for(const d of [-1,1])for(let j=0;j<3;j++){
              const u=.32*j+.2-.16*(i%2);
              const v=u*(d<0?29-.3*gap:23-.2*gap);
              const x=105+108*d*u;
              line(d<0?paper:night,1.4,x,gap+v,x,gap+v+16.5-4*u);
            }
          }
          rect(night,102,0,3,200);
        }
        break;
      }
      case 'riders':{
        if(!page){
          wheel(42,136,39);wheel(158,136,39);
          line(night,6,158,136,123,55,146,55);
          line(ink,5,57,64,88,64);
          line(accent,7,70,64,95,136,42,136,75,84,134,84,95,136);
          ring(ink,95,136,11,4);
          for(let k=0;k<4;k++)rect(accent,13+k*12,19+k*8,64,2);
        }else if(page===1){
          rect(accent,0,0,200,200);
          for(let d of [-1,1])for(let j=0;j<4;j++){
            const x=100+d*(94-21*j);
            line(j%2?ink:night,8,x,104,x+21*d,j*18);
          }
          line(ink,0,72,93,128,93,207,205,-6,205);
          for(let j=0;j<5;j++)rect(paper,98,100+21*j,3,5+j*2);
          line(pale,6,-5,138,58,131,100,156,142,131,205,138);
          rect(night,0,126,43,17);rect(night,158,126,45,17);
          ring(red,147,124,14);ring(gold,145,122,10);
          for(let j=0;j<7;j++)line(pale,2,19+j*29,59,9+j*32,82);
        }else{
          rect(night,0,0,200,200);
          for(const x of [38,119,164]){
            line(red,6,x+18,0,x,116);wheel(x,116,60,x===119?sky:paper,.003*x);
          }
          for(let i=0;i<4;i++)line(ink,7,3+i*47,202,3+i*47,133,23+i*47,133,23+i*47,203);
        }
        break;
      }
      case 'sketchmap':{
        for(let j=0;j<7;j++){
          rect(pale,j*31,0,3,200);rect(pale,0,j*31,200,3);
          rect(accent,6+j*30,127-j*8,19,15);
        }
        line(ink,5,21,176,56,176,56,64,147,64,147,25);
        ring(ink,21,176,8);ring(accent,147,26,11);ring(pale,147,26,5);
        text(c,'N',23,28,14,ink,700,'center');
        line(ink,2,16,50,23,37,30,50);
        if(page){
          ring(ink,56,64,27,2);ring(ink,56,64,19);ring(gold,51,61,13);
          line(night,2,56,58,56,79);
          rect(ink,84,139,80,34);
          text(c,'东中院',124,156,18,pale,700,'center');
        }
        if(page===2){
          for(let i=0;i<6;i++)oval(night,55+(i%2)*6,156-12*i,3,5,.07*i);
          for(let i=0;i<4;i++)oval(night,91+14*i,65+(i%2)*5,5,3);
          line(red,4,115,35,128,50,173,9);
        }
        break;
      }
    }
    c.restore();
  }
  api.plates={colours,illustration};
})();

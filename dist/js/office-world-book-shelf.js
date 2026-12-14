/* The cream, navy and gold World Book set in IMG_0289, on a new teak case
 * to the right of the office window when looking east from inside the room.
 * The case dimensions and the accompanying books are estimated to fit that
 * clear wall bay. All books are closed volumes with covers and page blocks.
 */
import {createFurnishingKit} from './furnishing-kit.js';

const volumeLetters=['A','B','C','D','E','F','G','H','I','J·K','L','M','N·O','P','Q·R','S','T','U·V','W·X·Y·Z','READING AND STUDY GUIDE'];
const yearBooks=[1964,1965,1966,1967,1968];

function spineAtlas(THREE){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=2048;
  const c=canvas.getContext('2d');if(!c)return null;
  const tileW=64,tileH=512;
  for(let index=0;index<25;index++){
    const x=index%8*tileW,y=Math.floor(index/8)*tileH;
    c.save();c.translate(x,y);c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#dfd2ad';
    c.save();c.translate(tileW/2,tileH*.377);c.rotate(Math.PI/2);
    const title=index<20?'WORLD BOOK':'YEAR BOOK';
    c.font='bold 21px Georgia, serif';
    c.scale(tileH*.475/c.measureText(title).width,1);
    c.fillText(title,0,0);c.restore();
    c.fillStyle='#8b754c';
    if(index<20){
      if(index===19){
        c.font='7px Georgia, serif';
        for(const [line,yy] of [['READING',.720],['AND',.742],['STUDY',.764],['GUIDE',.786]])c.fillText(line,tileW/2,tileH*yy);
      }else{
        c.font=(index===18?'11':'19')+'px Georgia, serif';
        c.fillText(volumeLetters[index],tileW/2,tileH*.758,tileW-9);
      }
      c.font='11px Georgia, serif';c.fillText(String(index+1),tileW/2,tileH*.874);
    }else{
      c.font='21px Georgia, serif';c.fillText(String(yearBooks[index-20]),tileW/2,tileH*.754,tileW-7);
      c.fillStyle='#ae9768';c.font='19px Georgia, serif';c.fillText('I',tileW/2,tileH*.876);
    }
    c.restore();
  }
  const texture=new THREE.CanvasTexture(canvas);texture.name='World Book alphabet and 1964–1968 yearbook spine lettering';
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

export function buildOfficeWorldBookShelf(THREE,plan){
  const kit=createFurnishingKit(THREE,plan,'Mother’s World Book bookcase');
  const {box,mesh,material}=kit;
  const veneer=material('Amber teak bookcases',0xb56432,{roughness:.42});
  const back=material('Shaded teak shelf backing',0x74401f);
  const edge=material('Honey wood shelf edges',0xcb773a,{roughness:.4});
  const cream=material('World Book cream cloth covers',0xeee6cb,{wood:false,roughness:.88});
  const navy=material('World Book dark navy spine panels',0x182a36,{wood:false,roughness:.76});
  const gold=material('World Book muted gold binding rules',0xb49b68,{wood:false,roughness:.52,metalness:.18});
  const paper=material('Office book warm ivory page edges',0xded9c6,{wood:false,roughness:.97});
  const pageShade=material('Office book fine page edge shadows',0xb9b29d,{wood:false,roughness:1});
  const letterMaterial=material('World Book alphabet and yearbook gold lettering',0xffffff,{wood:false,roughness:.75,alphaTest:.18});
  if(!letterMaterial.map){const texture=spineAtlas(THREE);if(texture){letterMaterial.map=texture;letterMaterial.needsUpdate=true;}}
  const otherColors=[0x8a3e32,0x384961,0xc3a36a,0x3e5349,0x72504b,0x4f6268,0xe2d3ad,0x5b3a44];
  const cloth=otherColors.map((color,i)=>material('Additional office clothbound book '+i,color,{wood:false,roughness:.87}));
  const darkPrint=material('Office book dark spine printing',0x544a37,{wood:false,roughness:.86});
  const caseWidth=.80,caseDepth=.31,caseHeight=2.027;
  const cabinet=kit.item({id:'office-world-book-shelf',name:'Teak bookcase with World Book encyclopedias and yearbooks',
    roomId:'office',x:7.54,z:-6.04,yaw:-Math.PI/2,width:caseWidth,depth:caseDepth,height:caseHeight,
    category:'storage',symbol:'shelf',collide:true,eras:[1981,1987],sourcePhoto:'IMG_0289.jpeg',
    notes:'Placed on the clear wall south of the east office window, which is the viewer’s right when facing the window. Matching teak casework holds twenty cream and navy World Book volumes, the 1964–1968 yearbooks and other clothbound books. Case dimensions, the completed alphabetic run and other books are inferred; the photographed binding colors, gold rules, title orientation and stacked yearbooks guide the set.'});

  box(cabinet,'World Book case recessed toe kick',caseWidth-.04,.06,.26,0,.03,-.012,back);
  box(cabinet,'World Book case veneer back',caseWidth-.01,caseHeight-.06,.014,0,(caseHeight+.06)/2,-.148,back);
  for(const side of [-1,1])box(cabinet,'World Book case thin teak end',.018,caseHeight,caseDepth,side*(caseWidth/2-.009),caseHeight/2,0,veneer);
  // The middle bay is taller to accommodate the pictured yearbooks resting
  // horizontally on top of the encyclopedia row, without touching a shelf.
  const shelfTops=[.077,.425,.773,1.235,1.583,2.027];
  for(const top of shelfTops){
    box(cabinet,'World Book case shelf',caseWidth-.036,.017,.303,0,top-.0085,-.0035,veneer);
    box(cabinet,'World Book case honey teak nosing',caseWidth-.036,.017,.008,0,top-.0085,.151,edge);
  }

  function spineSurface(parent,label,w,h,d,mat,low=0,high=h,lift=0,slot=-1){
    const positions=[],uvs=[],indices=[],segments=6;
    for(let row=0;row<2;row++)for(let i=0;i<=segments;i++){
      const u=i/segments,v=row,xx=(u-.5)*(w-.0014);
      positions.push(xx,row?high:low,d/2+.0015*Math.sin(Math.PI*u)+lift);
      if(slot<0)uvs.push(u,v);
      else uvs.push((slot%8*64+.5+u*63)/512,1-(Math.floor(slot/8)*512+.5+(1-v)*511)/2048);
    }
    for(let i=0;i<segments;i++){const a=i,b=i+1,c=i+segments+1,e=c+1;indices.push(a,b,c,b,e,c);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
    return mesh(parent,label,geometry,mat);
  }
  function boundBook(parent,name,w,h,d,cover){
    const book=new THREE.Group();book.name=name;parent.add(book);
    // Side boards and a recessed paper block give the book real thickness.
    for(const side of [-1,1])box(book,name+' cloth cover',.0018,h,d,side*(w/2-.0009),h/2,0,cover);
    box(book,name+' page block',w-.0042,h-.004,d-.007,0,h/2,-.0015,paper);
    spineSurface(book,name+' gently rounded cloth spine',w,h,d,cover);
    for(const fraction of [-.22,.22])box(book,name+' fine top page edge',.00055,.0003,d-.011,fraction*(w-.0042),h-.00185,-.0015,pageShade);
    return book;
  }
  function worldBook(w,h,d,slot,name){
    const book=boundBook(cabinet,name,w,h,d,cream);
    spineSurface(book,name+' navy title panel',w,h,d,navy,h*.359,h*.887,.00015);
    for(const [low,high] of [[.075,.081],[.092,.098],[.177,.184],[.193,.199],[.278,.285],[.293,.299],[.348,.354],[.887,.894],[.904,.909]])
      spineSurface(book,name+' fine gold binding rule',w,h,d,gold,h*low,h*high,.00025);
    if(letterMaterial.map)spineSurface(book,name+' printed spine title and volume',w,h,d,letterMaterial,0,h,.00045,slot);
    return book;
  }

  const worldBottom=shelfTops[2],worldHeight=.296,worldDepth=.218;
  const weights=[1.52,1.20,1.50,.90,.86,1.10,1.30,1.10,1,.85,.85,1.40,1.20,1.25,1.20,1.05,.95,.90,1.15,.85];
  const totalWeight=weights.reduce((a,b)=>a+b,0),rowWidth=.738;
  let cursor=-rowWidth/2;
  for(let i=0;i<20;i++){
    const width=weights[i]/totalWeight*rowWidth;
    const book=worldBook(width-.0007,worldHeight,worldDepth,i,'World Book volume '+(i+1)+' '+volumeLetters[i]);
    book.position.set(cursor+width/2,worldBottom,.014);cursor+=width;
  }
  // Turning an upright book counterclockwise makes the title read left to
  // right on the horizontal spine, as in the supplied shelf photograph.
  const yearThickness=.034,yearLength=.292,yearDepth=.212;
  for(const [year,x,level] of [[1965,-.154,0],[1966,-.154,1],[1967,.154,0],[1968,.154,1],[1964,0,2]]){
    const book=worldBook(yearThickness,yearLength,yearDepth,20+yearBooks.indexOf(year),'World Book Year Book '+year);
    book.rotation.z=Math.PI/2;
    book.position.set(x+yearLength/2,worldBottom+worldHeight+(level+.5)*yearThickness,.017);
  }

  let seed=289,otherBookCount=0;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  function ordinaryBook(w,h,d,index){
    const colorIndex=index%cloth.length,name='Additional office book '+(++otherBookCount);
    const book=boundBook(cabinet,name,w,h,d,cloth[colorIndex]);
    const print=colorIndex===2||colorIndex===6?darkPrint:gold;
    for(const y of [h*.13,h*.85])spineSurface(book,name+' narrow binding rule',w,h,d,print,y,y+.0012,.0002);
    for(let j=0;j<2+index%3;j++){
      const markWidth=w*(.49+.12*((j+index)%3));
      box(book,name+' small spine imprint',markWidth,.0017,.0005,0,h*(.61-j*.029),d/2+.00165,print);
    }
    box(book,name+' small publisher mark',Math.min(w*.24,.008),.006,.0005,0,h*.205,d/2+.00165,print);
    return book;
  }
  function bookRow(shelf,left,right,count,minHeight,maxHeight,offset){
    const widths=Array.from({length:count},()=>.65+rand()),sum=widths.reduce((a,b)=>a+b,0);
    let x=left;
    for(let i=0;i<count;i++){
      const w=widths[i]/sum*(right-left),h=minHeight+(maxHeight-minHeight)*rand(),d=.178+.052*rand();
      const book=ordinaryBook(w-.0008,h,d,offset+i);
      book.position.set(x+w/2,shelfTops[shelf],-.105+d/2+rand()*.012);x+=w;
    }
  }
  bookRow(0,-.368,.368,18,.239,.304,0);
  bookRow(1,-.368,.105,11,.228,.286,3);
  let stackTop=shelfTops[1];
  for(let i=0;i<3;i++){
    const thickness=.027+i*.004,length=.226-i*.009;
    const book=ordinaryBook(thickness,length,.205+i*.004,6+i);
    book.rotation.z=Math.PI/2;book.position.set(.240+length/2,stackTop+thickness/2,.017-i*.004);stackTop+=thickness;
  }
  bookRow(3,-.367,.367,17,.236,.293,5);
  bookRow(4,-.365,.365,14,.252,.335,2);

  const result=kit.finish();
  result.group.userData={...result.group.userData,sourcePhoto:'IMG_0289.jpeg',
    encyclopediaVolumes:20,volumeLetters:[...volumeLetters],yearBooks:[...yearBooks],otherBookCount,
    shelfTops:[...shelfTops],windowSide:'right when facing east from inside the office',
    estimatedPlacement:{x:7.54,z:-6.04,yaw:-Math.PI/2,width:caseWidth,depth:caseDepth,height:caseHeight},
    windowOpeningClearance:.18,officeClosetOpeningClearance:.085,
    note:'Real covered books, rounded spine surfaces and paper blocks; one shared canvas atlas contains only the World Book spine lettering. No photograph billboard or per-frame update.'};
  return result;
}

import {craftShelf} from './closet-craft-shelf.js';
// Small collection below the moving clothes rail. Heights clear the long uniform.
export function buildGamesDisplay({T,item,box,mesh,cylinder,oval,rod,group,flat,print,photo,cream,white,brown,dark,black,navy,red,brass,green,wood}){
  const p=item({id:'child-games',roomId:'child-closet',name:'Scrabble for Juniors, Hi-Ho! Cherry-O and Sorry!',x:4.78,z:-5.18,
    width:.80,depth:.41,height:.201,sourcePhoto:'IMG_0164.jpeg',notes:'Game spines reconstructed from the legible titles. The low placement leaves room for the moving outfits.'});
  box(p,'Low shelf',.80,.034,.405,0,.031,0,brown);
  for(const s of [-1,1])box(p,'Low shelf foot',.054,.014,.38,s*.34,.007,0,dark);
  const ink='#26344a',scarlet='#c92533';
  function game(title,w,h,d,x,y,z,m,draw){
    box(p,title+' box',w,h,d,x,y+h/2,z,m);
    const art=print(title+' spine',840,80,c=>{
      c.fillStyle='#fff9e0';c.fillRect(0,0,840,80);
      c.textAlign='center';c.textBaseline='middle';draw(c);
    });
    flat(p,title+' printed edge',art,w-.004,h-.003,x,y+h/2,z+d/2+.0006);
  }
  game('Scrabble for Juniors',.592,.051,.339,-.014,.048,0,cream,c=>{
    for(const [i,l] of Array.from('SCRABBLE').entries()){
      c.fillStyle=[scarlet,'#13628d','#367c4f'][i%3];c.fillRect(75+i*46,14,42,51);
      c.fillStyle='#fffef5';c.font='bold 37px sans-serif';c.fillText(l,96+i*46,42);
    }
    c.fillStyle=ink;c.font='bold 38px sans-serif';c.fillText('FOR JUNIORS',601,43);
    c.fillStyle='#bd222b';c.fillRect(764,12,55,56);c.fillStyle='white';c.font='bold 20px serif';c.fillText('S & R',792,40);
  });
  game('Hi-Ho! Cherry-O',.438,.041,.308,-.053,.099,-.01,red,c=>{
    c.fillStyle=scarlet;c.fillRect(0,0,840,80);c.fillStyle='white';c.font='bold italic 62px serif';c.fillText('Hi-Ho! Cherry-O',419,43);
    for(const x of [86,714]){
      c.fillStyle='#fff7dc';c.fillRect(x-19,5,83,70);
      for(const dx of [0,37]){
        c.strokeStyle='#247248';c.lineWidth=4;c.beginPath();c.moveTo(x+18,13);c.lineTo(x+dx,50);c.stroke();
        c.fillStyle=scarlet;c.beginPath();c.arc(x+dx,51,15,0,2*Math.PI);c.fill();
      }
    }
  });
  game('Sorry!',.563,.047,.319,.013,.14,.003,cream,c=>{
    c.fillStyle=ink;c.font='bold 19px serif';c.fillText('PARKER BROTHERS',120,41);
    c.fillStyle=scarlet;c.font='bold italic 80px sans-serif';c.fillText('SORRY!',422,43);
    for(const [i,col] of ['#1c594d','#274e86','#d7a129',scarlet].entries()){
      c.fillStyle=col;c.fillRect(631+i*42,6,42,68);
    }
  });
  box(p,'Dark display board',.547,.014,.303,.013,.194,0,navy);
  const figures=item({id:'child-soldiers',name:'Painted toy soldiers and horses',roomId:'child-closet',x:4.793,z:-5.18,width:.54,depth:.296,
    height:.106,bottom:.201,supportId:'child-games',sourcePhoto:'IMG_0165.jpeg'});
  function soldier(x,z,angle,mounted,coat){
    const q=group(figures,'Painted soldier',x,0,z,angle),base=mounted?.018:0;
    oval(q,'Miniature base',green,0,.002,0,.019,.002,mounted?.043:.015,10);
    if(mounted){
      oval(q,'Dark horse',black,0,.037,0,.013,.014,.034);
      rod(q,'Horse neck',black,[0,.037,.018],[0,.064,.029],.012,.007);
      oval(q,'Horse head',brown,0,.063,.036,.009,.008,.015);
      rod(q,'Horse tail',black,[0,.042,-.024],[0,.014,-.044],.006,.002);
      for(const s of [-1,1]){
        rod(q,'Pricked ear',black,[s*.004,.067,.03],[s*.006,.075,.028],.003,0);
        for(const k of [-1,1]){
          const a=[s*.008,.009,k*.023+s*.005];
          rod(q,'Horse leg',black,[s*.008,.034,k*.019],a,.004,.0025);
          rod(q,'White fetlock',white,a,[a[0],.003,a[2]],.003);
        }
      }
    }
    const f=group(q,'Uniform',0,base,0);
    for(const s of [-1,1]){
      const x=s*(mounted?.015:.006);
      rod(f,'White trousers',cream,[s*.005,.031,0],[x,.014,.005],.005,.004);
      rod(f,'Polished boot',black,[x,.016,.005],[x,.003,.006],.004);
      rod(f,'Bright sleeve',coat,[s*.012,.048,0],[s*.016,.03,.007],.004);
      oval(f,'White glove',white,s*.016,.028,.007,.004,.004,.004,8);
      rod(f,'Cross belt',cream,[s*.01,.05,.007],[-s*.006,.031,.008],.0015);
    }
    cylinder(f,'Dress coat',.012,.009,.021,0,.04,0,coat,8);
    cylinder(f,'Gold trim',.01,.01,.003,0,.031,0,brass,8);
    oval(f,'Painted face',wood,0,.057,0,.008,.009,.008,8);
    cylinder(f,'Tall hat',.01,.009,.015,0,.071,0,black,10);
    cylinder(f,'Gilt band',.01,.01,.002,0,.065,0,brass,10);
    oval(f,'Red plume',red,.005,.08,0,.003,.006,.003,8);
  }
  for(const [x,z,r,m] of [[-.188,.04,.5,1],[-.117,-.065,.17,1],[-.03,.047,-.19,0],[.014,.04,.15,0],[-.058,-.019,.28,0],[-.008,-.028,-.14,0],[.102,.029,-.8,1]])
    soldier(x,z,r,m,x<-.11?navy:red);
  // Original pixel coordinates on the 141 x 322 sample. Keep both the open
  // space between the legs and the football profile. Never synthesize a face.
  const outline=[[23,319],[26,302],[28,266],[37,219],[44,184],[18,182],[6,172],[4,148],[14,131],
    [21,123],[25,91],[30,78],[44,67],[67,62],[62,43],[66,25],[77,13],[96,4],[109,7],
    [116,19],[117,32],[110,44],[100,58],[121,63],[129,75],[134,109],[137,151],[136,209],
    [130,225],[121,221],[123,169],[117,160],[115,226],[114,284],[118,300],[115,310],[96,309],
    [93,277],[91,254],[87,231],[81,220],[73,218],[61,245],[50,285],[44,310],[41,318]];
  const w=.084,h=.191;
  const card=item({id:'child-smu',roomId:'child-closet',name:'Dad in his SMU football uniform',x:4.61,z:craftShelf.z,bottom:craftShelf.topY,
    height:.198*1.5,width:.098*1.5,depth:.05,supportId:craftShelf.id,supportTopAboveFloor:craftShelf.topY,sourcePhoto:'IMG_0164.jpeg',notes:'The original photographed cutout is 50 percent taller with its aspect ratio preserved. It stands beside the Battle Bones box on the craft shelf.'});
  box(card,'Photograph stand',.096,.005,.046,0,.0025,0,dark);
  box(card,'Rear photo support',.011,.015,.009,.02,.011,-.005,dark);
  const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2((x/140-.5)*w,(1-y/321)*h)));
  const geo=new T.ShapeGeometry(shape),uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+pos.getX(i)/w,pos.getY(i)/h);
  mesh(card,'Original football photograph',geo,photo('SMU photo surface','footballArt'),0,.003,0);
  mesh(card,'Thin card backing',new T.ExtrudeGeometry(shape,{depth:.0015,bevelEnabled:false}),cream,0,.003,-.0018);
  // Enlarge the photograph and stand together without thickening the card.
  card.scale.set(1.5,1.5,1);
}

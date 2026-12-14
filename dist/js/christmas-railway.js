// The green engine and two different coach liveries follow IMG_0381.
import {model,tau} from './occasion-model.js';
const radius=1.16,iron=0x272725,brass=0xc39249,cream=0xffedc5;
export function christmasRailway(T,floorY){
  const layout=new T.Group();layout.name='Christmas railway around the coffee table';
  layout.position.set(-1.5,floorY+.003,-4.31);
  layout.add(model(T,'Circular track',({root,box,ring,mat})=>{
    const metal=mat(0xbaa787,{metalness:.68,roughness:.35});
    for(const r of [radius-.037,radius+.037])ring(root,'Brass rail',metal,0,.017,0,r,.005,144).rotation.x=Math.PI/2;
    for(let i=0;i<116;i++){
      const a=tau*i/116;
      box(root,'Dark sleeper',0x382b23,radius*Math.sin(a),.006,radius*Math.cos(a),.031,.012,.138).rotation.y=a;
    }
  }));
  function car(index){
    const color=[0x2b563c,0x24528d,0xb23823][index];
    return model(T,['Green steam locomotive','Blue coach','Red coach'][index],({root,box,cyl,ball,ring,glow,paint,mesh})=>{
      box(root,'Chassis',iron,0,.089,0,.359,.039,.139);
      box(root,'Painted sill',index?color:0xb33520,0,.112,0,.362,.016,.15);
      for(const x of [-.195,.195])box(root,'Hook and drawbar',iron,x,.066,0,.055,.012,.032);
      for(const s of [-1,1]){
        for(const x of (index?[-.113,.113]:[-.112,0,.112])){
          cyl(root,'Flanged wheel',iron,x,.04,s*.038,.04,.021,.04,16).rotation.x=Math.PI/2;
          cyl(root,'Painted wheel face',index?0x53473c:0xb53326,x,.04,s*.051,.032,.007,.032,16).rotation.x=Math.PI/2;
          ball(root,'Axle hub',brass,x,.04,s*.059,.008);
        }
        if(!index)box(root,'Brass connecting rod',brass,0,.039,s*.062,.238,.009,.006);
      }
      if(index){
        box(root,'Lower enamel coach body',color,0,.147,0,.307,.069,.14);
        box(root,'Warm coach ceiling',cream,0,.261,0,.311,.014,.149);
        for(const s of [-1,1]){
          box(root,'Ivory windowsill',cream,0,.183,s*.066,.306,.013,.015);
          for(let i=0;i<5;i++)box(root,'Upright between open windows',cream,-.144+.072*i,.22,s*.066,.014,.076,.015);
          box(root,'Bench seat',0x70412b,0,.173,s*.042,.265,.01,.045);
          for(const x of [-.147,.147])box(root,'Guard rail',iron,x,.169,s*.069,.006,.11,.007);
          const m=paint('Coach number two',64,64,c=>{c.clearRect(0,0,64,64);c.fillStyle='#fff6d4';c.font='bold 56px serif';c.fillText('2',17,52);});
          m.alphaTest=.4;
          for(const x of [-.118,.118])mesh(root,'Gold class number',new T.PlaneGeometry(.033,.033),m,x,.148,s*.0705).rotation.y=s<0?Math.PI:0;
        }
        box(root,'Overhanging dark roof',iron,0,.275,0,.374,.017,.177);
        box(root,'Raised cream roof ventilator',cream,0,.29,0,.302,.019,.086);
        for(let i=0;i<7;i++)for(const s of [-1,1])box(root,'Clerestory vent',iron,(i-3)*.04,.29,s*.043,.021,.009,.002);
        box(root,'Clerestory cap',0x4c4034,0,.302,0,.322,.006,.098);
      }else{
        box(root,'Green cab',color,-.113,.157,0,.117,.087,.157);
        for(const s of [-1,1])for(const x of [-.165,-.059])box(root,'Cab pillar',color,x,.232,s*.071,.014,.087,.014);
        box(root,'Cab roof',iron,-.11,.279,0,.163,.018,.189);
        cyl(root,'Steam boiler',iron,.059,.172,0,.058,.213,.058,24).rotation.z=Math.PI/2;
        for(const x of [-.012,.067,.145])ring(root,'Boiler band',brass,x,.172,0,.058,.0035).rotation.y=Math.PI/2;
        cyl(root,'Stack',iron,.129,.264,0,.019,.112,.028);
        cyl(root,'Chimney lip',brass,.129,.317,0,.031,.009);
        cyl(root,'Dome',color,.02,.236,0,.028,.038);
        ball(root,'Steam dome crown',brass,.02,.254,0,.028,.014,.028);
        box(root,'Red buffer beam',0xb62e17,.178,.104,0,.017,.047,.17);
        ball(root,'Headlamp',glow(0xffd891),.174,.181,0,.011,.019,.019);
      }
    },true);
  }
  const train=[0,1,2].map(car);layout.add(...train);
  let phase=.45;
  function move(dt){
    phase=(phase+dt*.47)%tau;
    train.forEach((coach,i)=>{
      const a=phase-i*.365,r=radius-.005;
      coach.position.set(r*Math.sin(a),.021,r*Math.cos(a));coach.rotation.y=a;
    });
  }
  move(0);return {layout,train,move,radius};
}

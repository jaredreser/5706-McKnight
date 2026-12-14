import {model,tau} from './occasion-model.js';

// The curled birthday cake sits to one side of the umbrella pole. The body
// follows a sideways U, with each band of star-tip icing normal to the bend.
export function alligatorCake(T){
  return model(T,'Alligator birthday cake',({root,mesh,ball,group,box,cyl,tube,mat,glow})=>{
    const cream=0xfff4cd,olive=0x63632a,dark=0x301709;
    const icing=[0x9c3617,0xf89913,0xf6cd36,0x527339,dark,cream,0x6d3517];
    box(root,'Cake board',0xd4b275,0,.005,0,.721,.01,.372);
    box(root,'Foil',mat(0xf5e4cd,{roughness:.23,metalness:.35}),0,.011,0,.717,.005,.368);
    const gator=group(root,0,.014,0);
    const spine=new T.CatmullRomCurve3([[-.178,-.054],[.036,-.064],[.203,-.055],[.268,-.016],[.262,.058],[.189,.094],[.06,.104],[-.056,.089]].map(([x,z])=>new T.Vector3(x,0,z)));
    for(let i=0;i<=40;i++){
      const t=i/40,p=spine.getPointAt(t),dir=spine.getTangentAt(t);
      const r=.077-.065*t**2.18;
      const band=group(gator,p.x,0,p.z);
      band.rotation.y=Math.atan2(-dir.z,dir.x);
      const c=icing[i%icing.length];
      // Stop the dome at the board, so frosting never shows through glass.
      const dome=new T.SphereGeometry(1,12,7,0,tau,0,Math.acos(-.53/.95));
      mesh(band,'Band of buttercream',dome,c,0,.53*r,0).scale.set(.022,.95*r,r);
      for(let j=0;j<13;j++){
        const a=(j/12-.5)*3.91;
        ball(band,'Piped rosette',c,0,(.53+.936*Math.cos(a))*r,r*Math.sin(a),.014,.011,.011,6);
      }
      for(const s of [-1,1])ball(band,'Shell border',cream,0,.006,s*r*.98,.013,.007,.008,7);
    }
    for(const s of [-1,1]){
      const z=-.055+s*.068;
      ball(gator,'Foreleg',olive,-.131,.027,z+s*.018,.039,.027,.03);
      for(let j=-1;j<2;j++)ball(gator,'Toe',olive,-.15+j*.014,.013,z+s*.035,.013,.013,.016);
    }
    const head=group(gator,-.241,0,-.052);
    head.rotation.y=.35;
    ball(head,'Lower jaw',olive,-.018,.026,0,.096,.026,.069,22);
    ball(head,'Smile',0x79211b,-.023,.047,0,.093,.013,.065,22);
    ball(head,'Upper jaw',olive,-.019,.082,0,.096,.032,.07,22);
    ball(head,'Brow',olive,.048,.087,0,.06,.056,.073,20);
    for(let j=0;j<25;j++){
      const a=tau*(j/30-.40);
      cyl(head,'Vanilla tooth',cream,-.024-.09*Math.cos(a),.048,.064*Math.sin(a),.0005,.021,.007,6);
      ball(head,'Scallop',cream,-.014-.091*Math.cos(a),.007,.059*Math.sin(a),.011,.007,.01);
    }
    for(const s of [-1,1]){
      ball(head,'Nostril',dark,-.085,.105,s*.024,.01,.006,.008);
      ball(head,'Sugar eye',cream,.029,.13,s*.041,.028,.027,.023,16);
      ball(head,'Chocolate pupil',dark,.012,.142,s*.054,.01,.012,.01,12);
    }
    for(const x of [-.218,-.003]){
      const y=x<-.1?.118:.117,z=x<-.1?-.072:-.063;
      cyl(gator,'Candle',cream,x,y+.054,z,.008,.112);
      const twist=Array.from({length:65},(_,i)=>[x+.008*Math.sin(i*tau/16),y+i*.00168,z+.008*Math.cos(i*tau/16)]);
      tube(gator,'Candle spiral',0xe3ad62,twist,.0016,64);
      cyl(gator,'Wick',dark,x,y+.113,z,.001,.011);
      ball(gator,'Candlelight',glow(0xffad32),x,y+.128,z,.006,.014,.006);
    }
  });
}

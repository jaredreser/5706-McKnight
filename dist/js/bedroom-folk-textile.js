/* Authored interpretation of the stitched wall hanging in IMG_9955/9956.
 * These are the textile's flat figures, not portraits of the photographed
 * family. Occluded regions remain a restrained continuation, not an exact copy.
 */
export const bedroomFolkTextileEvidence={
  sources:['IMG_9955.jpeg','IMG_9956.jpeg'],
  treatment:'authored interpretation of visible applique and stitched motifs',
  observed:['dark brown ground','cream village walls','red and ochre roofs','blue roof and doorway details','branching olive forms','cream-clothed figures with dark hair','red trousers','dotted cream dress','horizontal carrying-bar shapes','gold elongated motifs'],
  uncertain:'The complete outline, obscured center and right-hand motifs, and exact story or origin of the textile are not established.'
};

export function paintBedroomFolkTextile(c,w,h){
  c.save();c.scale(w/768,h/384);
  const palette={ground:'#302824',groundLight:'#443129',olive:'#626c3c',leaf:'#798049',deepLeaf:'#4d5935',cream:'#e2d8ba',ivory:'#ece3c9',blue:'#4b7e83',red:'#a94f39',ochre:'#c89142',gold:'#d8a547',ink:'#362d2b',skin:'#b48761'};
  c.fillStyle=palette.ground;c.fillRect(0,0,768,384);
  let seed=5706;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
  function poly(points,color,stitch=true){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=color;c.fill();
    if(stitch){c.save();c.strokeStyle='rgba(20,20,15,.42)';c.lineWidth=1.15;c.setLineDash([2,2.6]);c.stroke();c.restore();}
  }
  function thread(points,color,width=3){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();
  }
  function rect(x,y,width,height,color){c.fillStyle=color;c.fillRect(x,y,width,height);}
  function oval(x,y,rx,ry,color,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=color;c.fill();}

  // Rust patchwork seams retain dark open ground between the separate motifs.
  for(const band of [
    [[0,72],[118,61],[236,71],[338,50],[450,67],[582,52],[768,69]],
    [[0,183],[109,168],[215,181],[365,159],[520,183],[648,166],[768,177]],
    [[0,304],[112,282],[237,296],[382,277],[523,295],[650,276],[768,286]],
  ])thread(band,'#624134',9);
  for(const x of [29,169,296,435,578,713])thread([[x,0],[x+8,93],[x-4,205],[x+10,384]],'#51362d',5);

  // The left cluster is read from the exposed red roof, rounded ochre roof,
  // cream walls, and blue-green small roof below it in both photographs.
  poly([[18,154],[19,210],[85,211],[88,152]],palette.cream);
  poly([[10,157],[53,90],[96,158]],palette.red);
  rect(29,171,14,34,palette.blue);rect(57,174,17,20,palette.ink);
  thread([[20,163],[84,164]],'#ad9b72',2);
  poly([[91,162],[91,210],[156,211],[158,163]],'#d2cab0');
  c.beginPath();c.moveTo(84,162);c.bezierCurveTo(94,132,149,125,166,160);c.lineTo(84,162);c.fillStyle=palette.ochre;c.fill();
  rect(112,175,21,35,'#a4533c');rect(141,177,8,17,palette.ink);
  poly([[25,246],[25,302],[89,302],[88,245]],palette.ivory);
  poly([[18,247],[48,204],[94,246]],palette.blue);
  rect(35,262,15,40,palette.ink);rect(60,260,16,20,'#9ca890');
  poly([[103,246],[103,297],[149,297],[151,246]],'#caad87');
  poly([[96,247],[123,221],[159,247]],'#af523e');
  rect(116,263,15,34,palette.ink);
  // Thin sewn uprights and small roof-edge stitches, rather than printed labels.
  for(const x of [21,89,151])thread([[x,164],[x-2,208]],'#f1e8cb',2);
  thread([[51,100],[74,144],[88,153]],'#c37850',1.8);

  // The original has conspicuous olive branching forms with long leaf-like
  // patches. Their exact botanical or narrative meaning is deliberately unset.
  thread([[208,383],[234,307],[265,232],[288,155],[304,66]],palette.deepLeaf,21);
  thread([[449,384],[472,317],[490,253],[529,187],[554,92],[557,0]],palette.olive,19);
  thread([[646,384],[647,312],[670,249],[698,173],[729,94]],palette.deepLeaf,15);
  const leaves=[
    [[236,284],[187,258],[156,214],[198,222],[247,250]],
    [[251,251],[280,212],[337,190],[321,224],[273,254]],
    [[274,195],[225,171],[209,139],[248,150],[291,179]],
    [[288,143],[320,116],[366,100],[349,132],[301,154]],
    [[476,309],[411,297],[370,257],[413,260],[481,282]],
    [[491,261],[531,236],[598,230],[561,260],[503,281]],
    [[515,217],[466,198],[427,163],[477,167],[527,193]],
    [[544,147],[579,121],[630,117],[606,146],[548,169]],
    [[650,315],[594,291],[570,263],[617,269],[660,291]],
    [[674,250],[709,221],[759,216],[742,247],[679,270]],
    [[700,189],[651,164],[630,137],[671,146],[712,166]],
  ];
  leaves.forEach((points,i)=>poly(points,i%3===0?palette.leaf:palette.olive));
  for(const vein of [[[169,224],[222,256]],[[283,237],[322,206]],[[394,268],[458,293]],[[524,261],[579,241]],[[607,284],[646,306]],[[696,252],[743,229]]])thread(vein,'#414c30',2.2);
  // Flat gold forms and their dark seams are visible; no identity is invented.
  for(const [x,y,angle]of [[217,258,-.7],[303,219,-.15],[451,281,-.15],[555,248,-.12],[729,237,-.1]]){
    c.save();c.translate(x,y);c.rotate(angle);
    poly([[-21,-7],[15,-8],[22,-3],[15,7],[-20,7]],palette.gold);
    thread([[-11,-2],[9,-2],[12,1]],'#7b532c',2);c.restore();
  }

  function stitchedFigure(x,y,scale,{dress=false,dots=false,bar=false,lean=0,trousers=palette.red}={}){
    c.save();c.translate(x,y);c.rotate(lean);c.scale(scale,scale);
    // Simple stitched silhouette, including dark hair and tiny flat face.
    poly([[-10,-34],[-11,-55],[-5,-61],[9,-59],[13,-36]],palette.ink,false);
    oval(0,-47,7,10,palette.skin);
    thread([[-5,-56],[5,-56],[10,-47]],'#241f1e',3);
    if(dress){
      poly([[-10,-32],[9,-32],[21,23],[11,29],[-16,27],[-23,21]],palette.ivory);
      thread([[-13,26],[-12,46]],trousers,8);thread([[9,27],[13,46]],trousers,8);
    }else{
      poly([[-13,-32],[10,-32],[14,3],[-15,5]],palette.ivory);
      poly([[-14,4],[0,4],[-4,44],[-17,44]],trousers);
      poly([[1,4],[14,3],[18,42],[7,45]],trousers);
    }
    if(dots){for(const [px,py]of [[-7,-18],[7,-9],[-12,1],[4,7],[-6,19],[15,18]])oval(px,py,2.3,2.9,palette.ink);}
    if(bar){
      thread([[-11,-29],[-24,-43],[-23,-68]],palette.cream,7);
      thread([[10,-29],[23,-43],[25,-68]],palette.cream,7);
      thread([[-34,-70],[37,-70]],'#d4bb81',5);
      thread([[-31,-68],[-31,-52]],'#8f673e',2);
    }else{
      thread([[-12,-27],[-29,-8],[-34,5]],palette.cream,7);
      thread([[11,-28],[29,-12],[33,-21]],palette.cream,7);
      oval(-35,6,3.8,4.5,palette.skin);oval(34,-23,3.8,4.5,palette.skin);
    }
    thread([[-13,46],[-24,47]],'#b17855',4);thread([[13,46],[23,46]],'#b17855',4);
    c.restore();
  }
  // The spotted skirt and overhead bar are especially legible in IMG_9956.
  stitchedFigure(322,191,.90,{dress:true,dots:true,bar:true});
  stitchedFigure(389,73,.70,{bar:true,trousers:'#a86b52'});
  stitchedFigure(487,83,.72,{dress:true,bar:false,lean:-.12});
  stitchedFigure(628,89,.81,{bar:true,trousers:'#ad6650'});
  stitchedFigure(691,162,.68,{dress:true,lean:.10});
  stitchedFigure(595,313,.88,{lean:-.23,trousers:'#bd765a'});
  stitchedFigure(717,345,.70,{dress:false,lean:.14,trousers:'#96765a'});
  // Small rust pieces and short vertical stitches give the surrounding work
  // the patch-by-patch character of the visible textile, without faux writing.
  for(const [x,y]of [[358,136],[421,326],[540,335],[734,126]]){
    poly([[x-11,y-12],[x+10,y-13],[x+9,y+18],[x-9,y+19]],palette.red);
    thread([[x,y-9],[x-1,y+14]],'#5b322b',1.5);
  }
  // A deterministic fine warp/weft lets cloth survive close viewing while
  // keeping the visible scene readable at its small browser size.
  for(let i=0;i<10500;i++){
    const x=rand()*768,y=rand()*384;
    c.fillStyle=i%2?'rgba(240,218,171,.095)':'rgba(12,19,13,.11)';c.fillRect(x,y,.8,2.0+rand()*1.8);
  }
  for(let y=1;y<384;y+=3){c.fillStyle=y%2?'rgba(17,14,11,.065)':'rgba(235,218,178,.055)';c.fillRect(0,y,768,.55);}
  c.strokeStyle='#221f1b';c.lineWidth=9;c.strokeRect(4.5,4.5,759,375);
  c.setLineDash([2,4]);c.lineWidth=1;c.strokeStyle='#98734b';c.strokeRect(10.5,10.5,747,363);c.setLineDash([]);
  c.restore();
}

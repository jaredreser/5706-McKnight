// Project a unit UV square onto four points in the source frame.
export function homography(corners){
  const equations=[];
  for(const [[u,v],[x,y]] of [[[0,0],corners[0]],[[1,0],corners[1]],[[1,1],corners[2]],[[0,1],corners[3]]]){
    equations.push([u,v,1,0,0,0,-x*u,-x*v,x]);
    equations.push([0,0,0,u,v,1,-y*u,-y*v,y]);
  }
  for(let i=0;i<8;i++){
    let pivot=i;for(let r=i+1;r<8;r++)if(Math.abs(equations[r][i])>Math.abs(equations[pivot][i]))pivot=r;
    [equations[i],equations[pivot]]=[equations[pivot],equations[i]];
    const divisor=equations[i][i];
    if(Math.abs(divisor)<1e-12)throw new Error('Degenerate crop quadrilateral.');
    for(let c=i;c<=8;c++)equations[i][c]/=divisor;
    for(let r=0;r<8;r++)if(r!==i){const factor=equations[r][i];for(let c=i;c<=8;c++)equations[r][c]-=factor*equations[i][c];}
  }
  return equations.map(row=>row[8]);
}

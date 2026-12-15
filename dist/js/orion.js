// Right ascension and declination in degrees, followed by the visual radius
// of each glow. The angular positions follow the J2000 star catalogue.
// https://en.wikipedia.org/wiki/List_of_stars_in_Orion
const stars=[
  ['Betelgeuse',88.793,7.407,1.88,0xffb17b],
  ['Bellatrix',81.283,6.350,1.37,0xd8eeff],
  ['Rigel',78.634,-8.202,1.94,0xc9e5ff],
  ['Saiph',86.939,-9.669,1.32,0xd7eaff],
  ['Alnitak',85.190,-1.943,1.18,0xc4deff],
  ['Alnilam',84.053,-1.202,1.26,0xe6f4ff],
  ['Mintaka',83.002,-.299,1.16,0xcbe5ff],
  ['Meissa',83.785,9.934,.86],
  ['42 Ori',83.846,-4.838,.48],['Theta Ori',83.82,-5.39,.62,0xffd5e3],
  ['Iota Ori',83.858,-5.910,.68],
  // Fainter stars in the bow and raised arm.
  ['Pi 1',73.724,10.151,.51],['Pi 2',72.653,8.900,.58],
  ['Tabit',72.460,6.961,.75],['Pi 4',72.802,5.605,.65],
  ['Pi 5',73.563,2.441,.62],['Pi 6',74.637,1.714,.53],
  ['Mu',90.596,9.648,.58],['Nu',91.893,14.768,.53],
  ['Xi',92.985,14.209,.54],['Chi 1',88.596,20.276,.54],['Chi 2',90.980,20.139,.51]
];

// A luminous core, small diffraction spikes and a soft outer glow. All stars
// share this tiny texture, without bloom, lights or frame-by-frame updates.
function starMap(T){
  const n=64,rgba=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=Math.hypot(x,y);
    const core=Math.exp(-42*r*r);
    const rays=.42*Math.exp(-36*Math.min(Math.abs(x),Math.abs(y))-3*r);
    const light=Math.min(1,1.34*core+rays+.37*Math.exp(-4.3*r))*Math.max(0,Math.min(1,(1-r)*4));
    rgba.set([255,255,255,Math.round(255*light)],4*(j*n+i));
  }
  const map=new T.DataTexture(rgba,n,n);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

export function buildOrion(T){
  // Face south above the rooftops. Increasing right ascension is to the
  // viewer's left. Rotate the entire pattern together, keeping the angles.
  const rad=Math.PI/180,tilt=-48*rad,radius=245;
  const positions=[],colors=[],uv=[],indices=[],directions=[];
  for(const [name,ra,dec,glow,tint=0xd5e6ff] of stars){
    const a=(ra-84)*rad,d=dec*rad;
    const direction=new T.Vector3(Math.cos(d)*Math.sin(a),Math.sin(d),Math.cos(d)*Math.cos(a));
    const center=direction.clone().multiplyScalar(radius),s=radius*Math.tan(glow*rad);
    const color=new T.Color(tint).multiplyScalar(1.24);
    const base=positions.length/3;
    directions.push({name,vector:direction.applyAxisAngle(new T.Vector3(1,0,0),tilt)});
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      positions.push(center.x+x*s,center.y+y*s,center.z);
      colors.push(color.r,color.g,color.b);uv.push((x+1)*.5,(y+1)*.5);
    }
    indices.push(base,base+2,base+1,base,base+3,base+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.rotateX(tilt);
  const constellation=new T.Mesh(g,new T.MeshBasicMaterial({
    map:starMap(T),vertexColors:true,transparent:true,blending:T.AdditiveBlending,
    depthWrite:false,fog:false,toneMapped:false
  }));
  constellation.name='Orion';constellation.renderOrder=-5;
  constellation.userData.stars=directions;
  return constellation;
}

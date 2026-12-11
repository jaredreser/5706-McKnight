// One uniform calibration for both ground axes. All model coordinates are meters.
// Reference: supplied IMG_9930.webp (close aerial), cross-checked against IMG_9929.webp.
export const calibration = Object.freeze({
  pixelsPerMeter: 22.3,
  originPixel: [369, 964],
  scaleBar: { pixels: 136, feet: 20 },
  estimatedScaleUncertainty: 0.05,
  note: 'Image-derived dimensions, not a boundary survey. Canopy-obscured edges are approximate.'
});

export const fromPixel = (u, v) => [(u - 369) / 22.3, (v - 964) / 22.3];
const boxFromPixels = (u0, v0, u1, v1) => {
  const [x0, z0] = fromPixel(u0, v0);
  const [x1, z1] = fromPixel(u1, v1);
  return { x0, x1, z0, z1 };
};

export const site = {
  yardHeight: 0.15,
  roadY: 0,
  lot: { x0: -12.38, x1: 9.24, z0: -29.78, z1: 9.24 },
  street: { x0: -52, x1: 52, z0: 12.65, z1: 20.25 },
  sidewalk: { x0: -52, x1: 52, z0: 9.24, z1: 10.31, width: 1.07 },
  berm: { x0: -52, x1: 52, z0: 10.31, z1: 12.65 },
  house: {
    main: boxFromPixels(185, 700, 554, 964),
    westWing: boxFromPixels(185, 634, 303, 700),
    eastWing: boxFromPixels(399, 598, 554, 700),
    outline: [[185, 964], [554, 964], [554, 598], [399, 598], [399, 700], [303, 700], [303, 634], [185, 634]].map(([u, v]) => fromPixel(u, v)),
    wallY: 0.43, wallHeight: 2.47, eaveY: 2.98, ridgeY: 4.86,
    ridgeZ: (810 - 964) / 22.3,
    porchDepth: 1.6, frontDoorX: 1.35, wallInset: 0.34,
    exteriorOpenings: {
      frontDoor: {width:1.38,height:2.12},
      // Jared confirmed the family room had a large window here, not a door.
      familyWindow: {width:2.60,height:1.40,sillAboveFloor:.65},
      // Jared confirmed two master windows on the north/backyard wall.
      // Their exact spacing and dimensions are estimates within that room.
      masterRearWindows: {centers:[4.85,6.85],width:1.12,height:1.26,sillAboveFloor:.725},
      // Outside access is confirmed; the driveway-facing wall is provisional.
      utilityDoor: {z:-13.35,width:.90,height:2.04,landingDepth:.50,stepDepth:.32},
    },
  },
  garage: {
    ...boxFromPixels(110, 331, 278, 490),
    wallY: 0.22, wallHeight: 2.45, eaveY: 2.85, ridgeY: 4.28,
    wallInset: 0.25,
  },
  driveway: {
    points: [
      [-12.1, 12.65], [-7.95, 12.65], [-8.48, 10.31], [-8.48, -17.05],
      [-4.35, -17.05], [-4.35, -21.5], [-11.65, -21.5], [-11.65, 10.31]
    ],
    laneWidth: 3.17,
  },
  walkway: {
    width: 1.02,
    points: [[1.35, -0.75], [1.35, 0.55], [0.95, 2.2], [0.1, 4.2], [0.15, 6.4], [0.8, 8.2], [0.8, 10.31], [0.8, 12.65]],
  },
  sapling: { x: -5.65, z: 4.75, height: 1.3716, crownWidth: 0.90 },
  shrubs: { height: 0.98, width: 0.98, depth: 0.86 },
  bounds: { x0: -49, x1: 49, z0: -34, z1: 29 },
};

export function surfaceHeight(x, z) {
  const g = site.garage;
  if (x > g.x0 + .25 && x < g.x1 - .25 && z > g.z0 + .25 && z < g.z1 - .25) return g.wallY;
  const h = site.house;
  const inMain=x>h.main.x0+h.wallInset&&x<h.main.x1-h.wallInset&&z>h.main.z0+h.wallInset&&z<h.main.z1-h.porchDepth;
  const inWing=[h.westWing,h.eastWing].some(b=>x>b.x0+h.wallInset&&x<b.x1-h.wallInset&&z>b.z0+h.wallInset&&z<h.main.z0+h.wallInset+.15);
  if(inMain||inWing)return h.wallY+.035;
  const utility=h.exteriorOpenings.utilityDoor,west=h.main.x0+h.wallInset;
  if(Math.abs(z-utility.z)<utility.width/2+.11){
    if(x>=west-utility.landingDepth&&x<=west+.20)return h.wallY+.035;
    if(x>=west-utility.landingDepth-utility.stepDepth&&x<west-utility.landingDepth)return (site.yardHeight+.018+h.wallY+.035)/2;
  }
  if (x > h.main.x0 + .34 && x < h.main.x1 - .34 && z > h.main.z1 - h.porchDepth && z < h.main.z1 - .20) return h.wallY + .035;
  if (Math.abs(x - h.frontDoorX) < .84 && z >= -.27 && z <= .21) return h.wallY;
  if (Math.abs(x - h.frontDoorX) < .89 && z > .21 && z < .58) return h.wallY * .60;
  if (z >= site.street.z0 && z <= site.street.z1) return site.roadY;
  if (z >= site.sidewalk.z0 && z <= site.sidewalk.z1) return site.yardHeight + .024;
  if (z > site.sidewalk.z1 && z < site.street.z0) {
    let inDrive = false;
    const p = site.driveway.points;
    for (let i=0,j=p.length-1;i<p.length;j=i++) {
      if ((p[i][1]>z)!==(p[j][1]>z) && x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0]) inDrive=!inDrive;
    }
    if (inDrive || Math.abs(x-.8)<site.walkway.width/2) {
      return .008 + (site.yardHeight+.018-.008)*(site.street.z0-z)/(site.street.z0-site.sidewalk.z1);
    }
  }
  return site.yardHeight;
}

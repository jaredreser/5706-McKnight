// A shared datum keeps the bottles on the middle shelf in both kitchens.
// +Z in the appliance's own frame points west toward the kitchen aisle.
export function refrigeratorLayout(plan){
  return {x:-3.85+(plan.kitchenFamilyLayout?.shiftX??0),z:-8.47,yaw:-Math.PI/2,shelf:.755};
}

export function addRefrigerator(T,kit,plan,{B,enamelBody,chrome,dark,ivory,almond}){
  const {x,z,yaw,shelf}=refrigeratorLayout(plan);
  const fridge=kit.item({id:'kitchen-fridge',name:'Top freezer refrigerator',roomId:'kitchen',x,z,width:.78,depth:.76,height:1.82,yaw,category:'appliance',symbol:'fridge'});
  const liner=kit.material('Ivory refrigerator liner',0xfff8e5,{roughness:.33,wood:false,emissive:0x342f22});
  const frost=kit.material('Frosted crisper fronts',0xc3dad8,{roughness:.26,wood:false});
  const light=kit.material('Fridge bulb cover',0xffefce,{wood:false,emissive:0xffdda2,emissiveIntensity:.8});
  B(fridge,'Refrigerator recessed base',.68,.05,.56,0,.025,-.02,dark);
  B(fridge,'Insulated back',.75,1.75,.065,0,.915,-.319,almond);
  B(fridge,'Ivory rear liner',.655,1.045,.012,0,.64,-.282,liner);
  for(const side of [-1,1]){
    B(fridge,'Enamel side',.048,1.75,.565,side*.351,.915,-.004,almond);
    B(fridge,'Refrigerator side liner',.008,1.033,.548,side*.325,.64,-.002,liner);
    B(fridge,'Recessed crisper bin',.301,.179,.432,side*.155,.218,-.038,frost);
    B(fridge,'Crisper rim',.302,.021,.043,side*.155,.300,.180,ivory);
  }
  B(fridge,'Liner base',.654,.082,.565,0,.081,-.004,liner);
  B(fridge,'Top freezer compartment',.659,.629,.565,0,1.4755,-.004,almond);
  B(fridge,'Refrigerator lamp',.189,.026,.071,0,1.144,.157,light);
  for(const y of [.337,.537,shelf,1.048]){
    B(fridge,'Refrigerator shelf',.645,.011,.472,0,y-.0055,-.033,frost);
    B(fridge,'Ivory shelf trim',.643,.020,.018,0,y-.010,.199,liner);
  }
  enamelBody(fridge,'Top freezer door',.73,.56,.05,0,1.49,.307,ivory);
  B(fridge,'Freezer dark gasket',.721,.016,.012,0,1.194,.335,dark);
  B(fridge,'Small fridge badge',.10,.025,.005,.21,1.70,.336,chrome);
  function handle(y,h){
    B(fridge,'Refrigerator vertical handle',.023,h,.042,-.275,y,.365,chrome);
    for(const side of [-1,1])B(fridge,'Fridge handle bracket',.026,.025,.030,-.275,y+side*(h/2-.015),.343,chrome);
  }
  handle(1.443,.30);
  const start=fridge.children.length;
  enamelBody(fridge,'Lower refrigerator door',.73,1.10,.05,0,.635,.307,ivory);
  handle(.938,.37);
  B(fridge,'Door inner panel',.63,1.023,.016,0,.635,.277,liner);
  for(const y of [.177,.57,.916]){
    B(fridge,'Door rack base',.557,.016,.056,0,y,.242,ivory);
    B(fridge,'Door rack rail',.557,.025,.010,0,y+.073,.218,chrome);
    for(const side of [-1,1])B(fridge,'Rack end',.013,.095,.061,side*.274,y+.039,.243,liner);
  }
  for(const piece of fridge.children.slice(start))piece.userData.motion='fridge-door';

  return function attach(result){
    const panels=result.group.children.filter(m=>m.userData.motion==='fridge-door');
    const pivot=new T.Vector3(x-.307,0,z+.365);
    let open=false,progress=0;
    function pose(t){
      progress=t;
      const angle=(Math.PI/2)*t*t*(3-2*t);
      for(const m of panels){
        m.rotation.y=angle;
        m.position.copy(pivot).applyQuaternion(m.quaternion).negate().add(pivot);
        m.updateMatrix();
      }
    }
    const available=()=>result.group.visible&&result.getEra()!==2026;
    const control={id:'kitchen-fridge-door',roomId:'kitchen',name:'Refrigerator',
      x:x-.33,y:plan.floorY+.94,z:z-.15,range:1.35,furnishingIds:['kitchen-fridge'],isAvailable:available,
      getPrompt:()=>open?'Close refrigerator':'Open refrigerator',getState:()=>({open,progress}),
      activate(){if(available())open=!open;},
      setOpen(value){open=!!value&&available();pose(open?1:0);}};
    const changeYear=result.setEra;
    result.setEra=year=>{control.setOpen(false);return changeYear(year);};
    result.interactives=[control];
    result.update=dt=>{
      if(progress!==Number(open)&&dt>0)pose(T.MathUtils.clamp(progress+(open?1:-1)*dt/.56,0,1));
    };
  };
}

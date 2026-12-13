/* An original DOS-like virtual filesystem. Illustrative filenames and notes,
 * not recovered copies of Jared's mother's thesis. */
export function createHerculesDOS(THREE,{createCanvas=null}={}){
  const root={
    THESIS:{
      CHAPTERS:{
        'CHAP1.TXT':'HERCULES - Chapter outline\nOrigins and mythological tradition.\nReview sources and references.',
        'CHAP2.TXT':'HERCULES - The labors\nOrganize material on the twelve labors.',
        'CHAP3.TXT':'HERCULES - Reception\nCompare literary and artistic traditions.'
      },
      NOTES:{
        'LION.TXT':'Nemean lion - compare versions of the first labor.',
        'ART.TXT':'Images of Hercules in ancient Greek art.',
        'IDEAS.TXT':'Questions, comparisons and revisions.'
      },
      SOURCES:{
        'BIBLIO.TXT':'Bibliography working file.\nAncient sources and modern scholarship.',
        'GREEK.TXT':'Greek names and variant spellings.'
      },
      'OUTLINE.TXT':'HERCULES - Master thesis\nI. Introduction\nII. Mythological tradition\nIII. The labors\nIV. Literary and artistic reception\nV. Conclusion',
      'README.TXT':'Remembered thesis workspace.\nReconstructed sample files; original thesis text is not included.'
    },
    'README.TXT':"5706 McKnight - Mother's computer"
  };
  const canvas=createCanvas?createCanvas(512,384):(typeof document!=='undefined'?document.createElement('canvas'):null);
  if(canvas){canvas.width=512;canvas.height=384;}
  const context=canvas?.getContext('2d')||null;
  const texture=canvas?new THREE.CanvasTexture(canvas):null;
  if(texture){texture.colorSpace=THREE.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;}
  let path=['THESIS'],lines=[];
  const current=()=>path.reduce((obj,name)=>obj[name],root);
  const prompt=()=> 'C:\\'+path.join('\\')+'>';
  function entries(){return Object.entries(current()).map(([name,value])=>({name,directory:typeof value==='object'}));}
  function dir(){
    lines.push(' Directory of '+prompt().slice(0,-1),'');
    for(const {name,directory} of entries())lines.push(' '+name.padEnd(15,' ')+(directory?'<DIR>':'    TEXT'));
    lines.push('');
  }
  function resolve(argument){
    const raw=argument.toUpperCase().replace(/\//g,'\\');
    let next=raw.startsWith('C:')||raw.startsWith('\\')?[]:[...path];
    for(const segment of raw.replace(/^C:/,'').split('\\')){
      if(!segment||segment==='.')continue;
      if(segment==='..')next.pop();else next.push(segment);
    }
    let value=root;for(const name of next){if(!value||typeof value!=='object'||!Object.hasOwn(value,name))return null;value=value[name];}
    return {path:next,value};
  }
  function draw(){
    if(!context)return;
    context.fillStyle='#102dcc';context.fillRect(0,0,512,384);
    context.fillStyle='#ffffff';context.font='14px monospace';context.textBaseline='top';
    const display=[...lines,prompt()+' _'].slice(-23);
    display.forEach((line,i)=>context.fillText(line.slice(0,58),13,11+i*15));
    if(texture)texture.needsUpdate=true;
  }
  function execute(command){
    const input=String(command||'').trim();if(!input)return;
    const [op,...rest]=input.split(/\s+/),arg=rest.join(' ');
    lines.push(prompt()+input.toUpperCase());
    switch(op.toUpperCase()){
      case 'DIR':dir();break;
      case 'CD':case 'CHDIR':{
        if(!arg){lines.push(prompt().slice(0,-1));break;}
        const resolved=resolve(arg);if(!resolved||typeof resolved.value!=='object')lines.push('Invalid directory');
        else {path=resolved.path;dir();}break;}
      case 'TYPE':{
        const resolved=resolve(arg);if(!resolved||typeof resolved.value!=='string')lines.push('File not found');
        else lines.push(...resolved.value.split('\n'));break;}
      case 'CLS':lines=[];break;
      case 'HELP':lines.push('DIR       List directory','CD name   Enter directory','CD ..     Go up one level','TYPE file Read sample file','CLS       Clear screen','HELP      Show commands');break;
      default:lines.push('Bad command or file name');
    }
    lines=lines.slice(-100);draw();
  }
  lines.push('MS-DOS style workspace','HERCULES - Thesis files','Reconstructed example directory','');dir();draw();
  return {canvas,texture,execute,entries,prompt,getState:()=>({path:[...path],lines:[...lines]})};
}

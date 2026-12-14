// Album art and sleeve notes are a reading activity. The app pauses its game
// input while active; keyboard events inside the dialog never reach the room.
export function createRecordCollectionUI({document,albums=[],canOpen=()=>true,onOpen=()=>{},onClose=()=>{}}){
  const records=[...albums];
  let active=false,index=0,dialog=null,opener=null,restoreInert=[];
  let heading,closeButton,previousButton,nextButton,counter,scroll,article,cover,coverFallback;
  let artist,title,year,edition,trackCount,trackGroups,sources,catalog,status;
  const thumbnails=[];
  const element=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
  const focus=(node,preventScroll=true)=>node?.focus?.({preventScroll});
  const text=value=>value===undefined||value===null?'':String(value);
  const imageURL=album=>text(album.cover);

  function button(label,className,action){
    const node=element('button',className,label);node.type='button';node.addEventListener('click',action);return node;
  }
  function arrow(direction){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',direction<0?'m14 6-6 6 6 6':'m10 6 6 6-6 6');icon.append(path);return icon;
  }
  function fitArtwork(){
    if(!active||!scroll?.clientHeight)return;
    const styles=document.defaultView?.getComputedStyle?.(article);
    const padding=(parseFloat(styles?.paddingTop)||0)+(parseFloat(styles?.paddingBottom)||0);
    scroll.style.setProperty?.('--record-artwork-size',`${Math.max(1,scroll.clientHeight-padding)}px`);
  }
  function createDialog(){
    dialog=element('dialog','record-collection');dialog.id='record-collection';dialog.hidden=true;
    dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-labelledby','record-collection-title');
    dialog.setAttribute('aria-describedby','record-collection-help');
    const panel=element('div','record-collection-panel');
    const header=element('header','record-collection-header'),headText=element('div');
    headText.append(element('p','record-eyebrow','By the record player'));
    heading=element('h2',null,'The record collection');heading.id='record-collection-title';heading.tabIndex=-1;headText.append(heading);
    closeButton=button('Return to room','record-close',close);closeButton.setAttribute('aria-label','Close the record collection and return to the room');
    const closeMark=element('span','record-close-mark','×');closeMark.setAttribute('aria-hidden','true');closeButton.prepend(closeMark);
    header.append(headText,closeButton);

    const navigation=element('div','record-navigation');navigation.setAttribute('role','group');navigation.setAttribute('aria-label','Browse albums');
    previousButton=button('Previous','record-step',()=>select(index-1));previousButton.prepend(arrow(-1));previousButton.setAttribute('aria-label','Previous album');
    nextButton=button('Next','record-step',()=>select(index+1));nextButton.append(arrow(1));nextButton.setAttribute('aria-label','Next album');
    counter=element('span','record-counter');
    const help=element('p','record-keyboard-help','Left and right arrows browse. Escape returns to the room.');help.id='record-collection-help';
    navigation.append(previousButton,counter,nextButton,help);

    scroll=element('div','record-collection-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label','Album details and tracklist');
    article=element('article','record-album');article.setAttribute('aria-labelledby','record-album-title');
    const artwork=element('figure','record-artwork');
    cover=element('img','record-cover');cover.decoding='async';cover.draggable=false;
    coverFallback=element('figcaption','record-cover-fallback','Cover image unavailable.');coverFallback.hidden=true;
    cover.addEventListener('error',()=>{cover.hidden=true;coverFallback.hidden=false;});artwork.append(cover,coverFallback);
    const details=element('div','record-album-details');
    artist=element('p','record-artist');title=element('h3','record-album-title');title.id='record-album-title';
    year=element('p','record-year');edition=element('p','record-edition');
    const tracksHeader=element('div','record-tracks-heading');tracksHeader.append(element('h4',null,'Tracklist'));
    trackCount=element('span','record-track-count');tracksHeader.append(trackCount);
    trackGroups=element('div','record-track-groups');
    sources=element('details','record-sources');
    details.append(artist,title,year,edition,tracksHeader,trackGroups,sources);article.append(artwork,details);scroll.append(article);

    const shelf=element('section','record-catalog');shelf.setAttribute('aria-labelledby','record-catalog-heading');
    const shelfHeading=element('div','record-catalog-heading'),shelfTitle=element('h3',null,'Browse the sleeves');shelfTitle.id='record-catalog-heading';
    shelfHeading.append(shelfTitle,element('span',null,`${records.length} ${records.length===1?'album':'albums'}`));
    catalog=element('div','record-catalog-list');catalog.setAttribute('role','group');catalog.setAttribute('aria-label','Album covers');
    records.forEach((album,i)=>{
      const entry=button('', 'record-thumbnail',()=>select(i,{focusThumbnail:true}));entry.dataset.recordId=text(album.id);
      entry.setAttribute('aria-label',`${text(album.artist)}: ${text(album.title)}${album.year?`, ${text(album.year)}`:''}`);
      const image=element('img');image.src=imageURL(album);image.alt='';image.loading='lazy';image.decoding='async';image.draggable=false;
      image.addEventListener('error',()=>{image.hidden=true;entry.classList.add('record-thumbnail-unavailable');});
      entry.append(image,element('span','record-thumbnail-artist',text(album.artist)),element('span','record-thumbnail-title',text(album.title)));
      thumbnails.push(entry);catalog.append(entry);
    });
    shelf.append(shelfHeading,catalog);
    status=element('p','record-sr-only');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
    panel.append(header,navigation,scroll,shelf,status);dialog.append(panel);document.body.append(dialog);
    dialog.addEventListener('keydown',handleKeyDown);dialog.addEventListener('keyup',handleKeyUp);
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    dialog.addEventListener('close',()=>{if(active&&dialog.getAttribute('open')===null)close();});
    document.addEventListener('focusin',event=>{if(active&&!dialog.contains(event.target))focus(heading);});
    const Observer=document.defaultView?.ResizeObserver;
    if(Observer)new Observer(fitArtwork).observe(scroll);
  }

  function render(){
    const album=records[index],groups=Array.isArray(album.trackGroups)?album.trackGroups:[];
    artist.textContent=text(album.artist);title.textContent=text(album.title);
    year.textContent=text(album.year);year.hidden=!year.textContent;
    edition.textContent=text(album.editionNote);edition.hidden=!edition.textContent;
    cover.hidden=false;coverFallback.hidden=true;cover.alt=`${text(album.artist)}, ${text(album.title)} album cover`;cover.src=imageURL(album);
    const count=groups.reduce((total,group)=>total+(group.tracks?.length||0),0);
    trackCount.textContent=`${count} ${count===1?'track':'tracks'}`;trackGroups.replaceChildren();
    for(const group of groups){
      const section=element('section','record-track-group');
      if(group.label)section.append(element('h5',null,text(group.label)));
      const list=element('ol','record-track-list');
      for(const track of group.tracks||[])list.append(element('li',null,text(track)));
      section.append(list);trackGroups.append(section);
    }
    sources.open=false;sources.replaceChildren();
    const links=element('ul');
    for(const source of album.sources||[]){
      let url;try{url=new URL(text(source.url),document.baseURI);}catch{continue;}
      if(!['https:','http:'].includes(url.protocol))continue;
      const li=element('li'),link=element('a',null,text(source.label)||url.hostname);
      link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';li.append(link);links.append(li);
    }
    sources.hidden=!links.children.length;
    if(links.children.length)sources.append(element('summary',null,'Edition sources'),links);
    counter.textContent=`${index+1} of ${records.length}`;
    previousButton.disabled=nextButton.disabled=records.length<2;
    thumbnails.forEach((thumbnail,i)=>{thumbnail.setAttribute('aria-pressed',String(i===index));thumbnail.tabIndex=i===index?0:-1;});
    status.textContent=`Album ${index+1} of ${records.length}. ${text(album.artist)}. ${text(album.title)}${album.year?`. ${text(album.year)}`:''}.`;
  }
  function select(next,{focusThumbnail=false}={}){
    if(!records.length)return false;
    index=(next+records.length)%records.length;render();scroll.scrollTop=0;
    if(active){thumbnails[index].scrollIntoView?.({block:'nearest',inline:'nearest'});if(focusThumbnail)focus(thumbnails[index]);}
    return true;
  }
  function open(selection){
    if(active)return true;
    if(!records.length||!canOpen())return false;
    if(selection!==undefined){
      const requested=typeof selection==='number'?selection:records.findIndex(album=>album.id===selection);
      if(!Number.isInteger(requested)||requested<0||requested>=records.length)return false;
      index=requested;
    }else index=0;
    if(!dialog)createDialog();
    opener=document.activeElement;render();scroll.scrollTop=0;active=true;dialog.hidden=false;
    document.body.classList.add('record-collection-open');
    if(typeof dialog.showModal==='function')dialog.showModal();
    else{
      dialog.setAttribute('open','');
      restoreInert=[...document.body.children].filter(node=>node!==dialog).map(node=>[node,node.getAttribute('inert')]);
      for(const [node]of restoreInert)node.setAttribute('inert','');
    }
    fitArtwork();onOpen();focus(heading);thumbnails[index].scrollIntoView?.({block:'nearest',inline:'nearest'});return true;
  }
  function close(){
    if(!active)return false;
    active=false;
    if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');
    dialog.hidden=true;document.body.classList.remove('record-collection-open');
    for(const [node,value]of restoreInert){if(value===null)node.removeAttribute('inert');else node.setAttribute('inert',value);}restoreInert=[];
    if(opener?.isConnected)focus(opener);opener=null;onClose();return true;
  }
  function handleKeyDown(event){
    if(!active)return false;
    event.stopPropagation();const code=event.code||event.key;
    if(code==='Escape'){event.preventDefault();close();return true;}
    if(code==='Tab'){
      const candidates=[...dialog.querySelectorAll('button,a[href],summary,[tabindex]')].filter(node=>!node.disabled&&node.tabIndex>=0&&node.getClientRects().length);
      if(candidates.length){const current=candidates.indexOf(document.activeElement),step=event.shiftKey?-1:1;
        focus(candidates[current<0?(event.shiftKey?candidates.length-1:0):(current+step+candidates.length)%candidates.length],false);}
      else focus(heading);
      event.preventDefault();return true;
    }
    if(event.altKey||event.ctrlKey||event.metaKey)return true;
    if(code==='ArrowLeft'||code==='ArrowRight'){
      event.preventDefault();select(index+(code==='ArrowLeft'?-1:1),{focusThumbnail:Boolean(event.target?.closest?.('.record-catalog'))});return true;
    }
    if((code==='Home'||code==='End')&&event.target?.closest?.('.record-catalog')){
      event.preventDefault();select(code==='Home'?0:records.length-1,{focusThumbnail:true});return true;
    }
    // Space and Enter keep native button, link and disclosure activation.
    if(event.target?.closest?.('button,a,summary,input,select,textarea,[contenteditable=true]'))return true;
    const distance=code==='ArrowDown'?48:code==='ArrowUp'?-48:code==='PageDown'||code==='Space'||code===' '?scroll.clientHeight*.82*(event.shiftKey?-1:1):code==='PageUp'?-scroll.clientHeight*.82:null;
    if(distance!==null){event.preventDefault();scroll.scrollTop+=distance;}
    else if(code==='Home'||code==='End'){event.preventDefault();scroll.scrollTop=code==='Home'?0:scroll.scrollHeight;}
    return true;
  }
  function handleKeyUp(event){if(!active)return false;event.stopPropagation();return true;}
  return{open,close,handleKeyDown,handleKeyUp,get active(){return active;},getState:()=>({active,index,count:records.length,selectedId:records[index]?.id??null})};
}

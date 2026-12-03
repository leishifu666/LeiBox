import { createSurface, type MotionOptions, type MotionController } from './motion-runtime';
import { demoLooks } from './model-ring-lookbook-data';

export type LookbookPiece = { id: string; name: string; kind?: string; price: number; sizes: readonly string[]; image?: string; hotspot?: readonly [number, number] };
export type LookbookLook = { id: string; name: string; image: string; thumbnail?: string; shadow?: string; foot?: number; pieces: readonly LookbookPiece[] };
export type LookbookCartItem = { lookId: string; lookName: string; piece: LookbookPiece; size: string };
export type ModelRingLookbookOptions = MotionOptions & {
  looks?: readonly LookbookLook[]; brand?: string; tagline?: string; dropName?: string; receiptLine?: string;
  active?: number; view?: 'ring' | 'grid'; autoplay?: boolean; autoplayInterval?: number; currency?: string; bundleDiscount?: number; background?: string;
  onSelect?: (look: LookbookLook, index: number) => void;
  onViewChange?: (view: 'ring' | 'grid') => void;
  onLookOpen?: (look: LookbookLook) => void;
  onCartChange?: (items: readonly LookbookCartItem[]) => void;
};
type Controller = Omit<MotionController, 'update'> & { update(options: ModelRingLookbookOptions): void };
type Choice = { size: string; touched: boolean };
const TAU = Math.PI * 2;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const modulo = (n: number, size: number) => size ? ((n % size) + size) % size : 0;
const angle = (n: number) => modulo(n + Math.PI, TAU) - Math.PI;
const pad = (n: number) => String(n).padStart(2, '0');

export function createModelRingLookbook(target: HTMLElement, initial: ModelRingLookbookOptions, css: string): Controller {
  let options = { brand:'LEIBOX', tagline:'A little less screen time.', dropName:'Drop 01', receiptLine:'Studio collection', currency:'USD', bundleDiscount:.1, autoplayInterval:5000, background:'#ececec', ...initial };
  let looks = options.looks ?? demoLooks;
  const scope = createSurface(target,{markup:'<section class="ml-scene notranslate" translate="no"></section>',css,width:1440,height:900,responsive:true},options);
  const root = scope.root.querySelector<HTMLElement>('.ml-scene')!;
  const doc = target.ownerDocument;
  const win = doc.defaultView!;
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] => {
    const node = doc.createElement(tag); node.className = className; if(text !== undefined) node.textContent = text; return node;
  };
  const button = (name: string, className: string, action: string, text=name) => {
    const node=make('button',className,text);node.type='button';node.setAttribute('aria-label',name);node.dataset.action=action;return node;
  };
  const money = (value: number) => new Intl.NumberFormat('en-US',{style:'currency',currency:options.currency,minimumFractionDigits:value%1 ? 2 : 0,maximumFractionDigits:2}).format(value);
  const key = (look: LookbookLook, piece: LookbookPiece) => JSON.stringify([look.id,piece.id]);
  const choices = new Map<string,Choice>();
  let cart: LookbookCartItem[] = [];
  let active = modulo(Math.round(options.active ?? 0),looks.length);
  let view: 'ring'|'grid' = options.view ?? 'ring';
  let position=active, destination=active, velocity=0, frame=0, lastTime=0, visible=true, destroyed=false;
  let autoRequested=options.autoplay ?? true, autoTimer=0, morphTimer=0, toastTimer=0;
  let modal: 'look'|'index'|'bag'|null=null, returnFocus: HTMLElement|null=null, hot=-1;
  let width=1440,height=900,modelHeight=560,mobile=false,baseWidth=320;
  let models: {body:HTMLElement;figure:HTMLElement;hit:HTMLButtonElement;caption:HTMLElement}[]=[];
  let drag: {id:number;x:number;y:number;start:number;moving:boolean;samples:{x:number;t:number}[]} | null=null;
  let suppressClickUntil=0, wheelAmount=0,wheelUntil=0;
  const animations=new Set<Animation>();

  const top=make('header','ml-top');
  const signal=make('span','ml-signal ml-cap');
  const clock=make('span','ml-clock');
  const bars=make('span','ml-bars');bars.setAttribute('aria-hidden','true');for(let n=0;n<4;n++)bars.append(make('i'));
  signal.append(clock,bars,make('span','ml-service','NO SERVICE'));
  const brand=button('Return to first look','ml-logo','home');
  const battery=make('span','ml-battery ml-cap','▰ 12%');battery.setAttribute('aria-hidden','true');
  const bagButton=button('Bag','ml-pill ml-bag-button','bag','BAG (0)');
  top.append(signal,brand,battery,bagButton);
  const stage=make('div','ml-stage');stage.tabIndex=0;stage.setAttribute('role','region');stage.setAttribute('aria-roledescription','carousel');stage.setAttribute('aria-label','Looks — arrow keys turn the ring, Enter opens a look');
  const bodies=make('div','ml-bodies'), captions=make('div','ml-captions');stage.append(bodies,captions);
  const controls=make('footer','ml-controls'),now=make('div','ml-now'),nowTop=make('div','ml-now-top');
  const count=make('span','ml-cap');
  const auto=button('Autoplay','ml-auto','autoplay');
  const title=make('span','ml-title');nowTop.append(count,auto);now.append(nowTop,title);
  const mini=make('ul','ml-mini');mini.setAttribute('aria-label','Pieces in this look');
  const shop=button('Shop the look','ml-shop','open','');shop.append(make('span','ml-cap','SHOP THE LOOK'),make('span','ml-plus','＋'));
  controls.append(now,mini,shop);
  const indexButton=button('Index','ml-pill ml-index-button','index','INDEX');indexButton.setAttribute('aria-expanded','false');
  const viewButtons=make('div','ml-views');viewButtons.setAttribute('role','group');viewButtons.setAttribute('aria-label','View');
  viewButtons.append(button('Ring','ml-view','ring','RING'),button('Grid','ml-view','grid','GRID'));
  const cursor=make('span','ml-cursor ml-cap','DRAG');cursor.setAttribute('aria-hidden','true');
  const live=make('span','ml-sr');live.setAttribute('aria-live','polite');
  const empty=make('p','ml-empty','No looks yet');empty.hidden=looks.length>0;
  const overlay=make('div','ml-overlay');overlay.inert=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-hidden','true');
  const toast=make('span','ml-toast ml-cap');toast.setAttribute('role','status');
  root.append(top,stage,controls,indexButton,viewButtons,cursor,empty,overlay,live,toast);

  function figure(look: LookbookLook, large=false) {
    const fig=make('div','ml-figure');fig.style.setProperty('--foot',String(look.foot ?? 0));
    if(look.shadow){const image=make('img','ml-cast');image.src=look.shadow;image.alt='';image.draggable=false;fig.append(image);}
    const image=make('img','ml-person');image.src=large?look.image:(look.thumbnail ?? look.image);image.alt='';image.draggable=false;image.decoding='async';
    // Transparent cutouts can be replaced by ordinary artwork without changing
    // the projection. A missing asset still leaves an operable labelled target.
    image.addEventListener('error',()=>fig.classList.add('ml-image-error'),{once:true});
    fig.append(image);return fig;
  }

  function paintModels() {
    bodies.replaceChildren();captions.replaceChildren();models=looks.map((look,index)=>{
      const body=make('div','ml-model'),fig=figure(look,index===active),hit=button(`Look ${pad(index+1)}: ${look.name}`,'ml-hit','look','');hit.dataset.index=String(index);hit.tabIndex=-1;
      fig.append(hit);body.append(fig);const caption=make('span','ml-caption ml-cap',`${pad(index+1)}  ${look.name}`);caption.style.setProperty('--i',String(index));
      bodies.append(body);captions.append(caption);return {body,figure:fig,hit,caption};
    });
    empty.hidden=!!looks.length;stage.hidden=controls.hidden=indexButton.hidden=viewButtons.hidden=!looks.length;
  }
  function applyAppearance() {
    brand.textContent=options.brand;root.setAttribute('aria-label',options.tagline);root.style.setProperty('--ml-bg',options.background);root.dataset.view=view;
    root.style.height=`${options.height ?? 900}px`;root.classList.toggle('is-grid',view==='grid');
    viewButtons.querySelectorAll('button').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.action===view)));
    auto.setAttribute('aria-pressed',String(autoRequested&&!scope.reduced()));auto.textContent=autoRequested&&!scope.reduced()?'Ⅱ':'▶';
  }
  function choice(look: LookbookLook,piece: LookbookPiece) {
    const id=key(look,piece);let state=choices.get(id);
    if(!state){state={size:piece.sizes[Math.min(1,piece.sizes.length-1)] ?? 'One size',touched:piece.sizes.length<=1};choices.set(id,state);}return state;
  }
  function isAdded(piece: LookbookPiece) {return cart.some(item=>item.lookId===looks[active]?.id&&item.piece.id===piece.id);}
  function announce(message: string) {toast.textContent=message;toast.classList.add('is-on');scope.clearTimeout(toastTimer);toastTimer=scope.setTimeout(()=>toast.classList.remove('is-on'),2500);}
  function updateNow(notify=false) {
    const look=looks[active];count.textContent=`${pad(looks.length?active+1:0)} / ${pad(looks.length)}`;title.textContent=look?.name ?? '';
    const selectedImage=models[active]?.figure.querySelector<HTMLImageElement>('.ml-person');
    if(look&&selectedImage&&selectedImage.getAttribute('src')!==look.image)selectedImage.src=look.image;
    models.forEach((item,index)=>{item.hit.tabIndex=view==='grid'||index===active?0:-1;item.hit.setAttribute('aria-current',String(index===active));item.caption.classList.toggle('is-current',index===active);});
    mini.replaceChildren();look?.pieces.forEach((piece,index)=>{
      const item=make('li'),control=button(`${piece.name}, ${money(piece.price)}`,'ml-mini-piece','piece','');control.dataset.piece=String(index);
      const icon=make('span','ml-mini-image');if(piece.image){const image=make('img');image.src=piece.image;image.alt='';image.loading='lazy';icon.append(image);}
      const label=make('span','ml-mini-text');label.append(make('span','ml-cap',piece.name),make('i','',money(piece.price)));control.append(icon,label);item.append(control);mini.append(item);
    });
    if(notify&&look){live.textContent=`Look ${active+1}: ${look.name}`;options.onSelect?.(look,active);}
  }

  // Perspective projection on an elliptical floor. Only DOM transforms change;
  // depth also controls blur, stacking and the front figure's slight emphasis.
  function renderRing() {
    if(view==='grid')return;
    const radius=width*(mobile?.84:.44),perspective=width*(mobile?1.1:.8);
    const frontY=height-(mobile?168:120)-40,backY=136+(height-136)*.06-40;
    models.forEach(({body},index)=>{
      const theta=angle((index-position)*TAU/looks.length),distance=Math.abs(theta)/(TAU/looks.length);
      const depth=perspective/(perspective+radius*(1-Math.cos(theta))),emphasis=clamp(1-distance,0,1);
      const scale=depth*(1+((mobile?1.12:1.165)-1)*emphasis);
      const x=width/2+Math.sin(theta)*radius*depth,y=backY+(frontY-backY)*depth+(mobile?0:height*.03)*emphasis;
      const blur=distance<=1?distance*1.8:Math.min(1.8+(distance-1)*2,6.5);
      body.style.transform=`translate3d(${x.toFixed(1)}px,${(y-height).toFixed(1)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;
      body.style.filter=blur>.05?`blur(${blur.toFixed(1)}px)`:'';body.style.zIndex=String(Math.round(scale*1000));
      const outside=x+baseWidth*scale/2<0||x-baseWidth*scale/2>width;body.style.opacity=outside?'0':'1';body.inert=outside;
    });
  }
  function renderGrid() {
    const rows=Math.ceil(looks.length/3),top=mobile?72:80,cellHeight=(height-(mobile?104:96)-top)/Math.max(1,rows),cellWidth=width/3;
    const scale=Math.max(.03,Math.min(cellHeight-40,cellWidth*7/4*.92)/modelHeight);
    models.forEach(({body,caption},index)=>{
      const x=cellWidth*(index%3+.5),bottom=top+cellHeight*(Math.floor(index/3)+1)-32;
      body.style.transform=`translate3d(${x.toFixed(1)}px,${(bottom-height).toFixed(1)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;
      body.style.filter='';body.style.opacity='1';body.style.zIndex=String(10+Math.floor(index/3));body.inert=false;
      caption.style.transform=`translate3d(${x.toFixed(1)}px,${(bottom+12).toFixed(1)}px,0) translateX(-50%)`;
    });
  }
  function measure() {
    width=root.clientWidth||1440;height=root.clientHeight||900;mobile=width<810;
    modelHeight=Math.max(200,Math.round((height-(mobile?168:120)-18-136)/1.12));baseWidth=modelHeight*4/7;
    root.style.setProperty('--model-h',`${modelHeight}px`);root.classList.toggle('is-mobile',mobile);root.classList.toggle('is-compact',width<1200);
    if(view==='grid')renderGrid();else renderRing();
  }
  function cancelFrame() {if(frame)scope.cancelAnimationFrame(frame);frame=0;lastTime=0;}
  function tick(time: number) {
    frame=0;if(destroyed||!visible||doc.hidden)return;
    const dt=lastTime?Math.min(.034,(time-lastTime)/1000):1/60;lastTime=time;
    if(scope.reduced()){position=destination;velocity=0;}else for(let i=0;i<3;i++){const step=dt/3;velocity+=(-95*(position-destination)-2*Math.sqrt(95)*velocity)*step;position+=velocity*step;}
    const moving=Math.abs(position-destination)>.0005||Math.abs(velocity)>.0005;
    if(!moving){position=destination;velocity=0;}renderRing();root.classList.toggle('is-moving',moving||!!drag?.moving);
    root.dataset.position=position.toFixed(5);
    if(moving||drag?.moving)frame=scope.requestAnimationFrame(tick);else lastTime=0;
  }
  function startMotion() {
    if(scope.reduced()){cancelFrame();position=destination;velocity=0;renderRing();root.dataset.position=String(position);return;}
    if(!frame&&visible&&!doc.hidden&&view==='ring')frame=scope.requestAnimationFrame(tick);
  }
  function stopAuto() {scope.clearTimeout(autoTimer);autoTimer=0;}
  function scheduleAuto() {
    stopAuto();if(!autoRequested||scope.reduced()||looks.length<2||modal||view==='grid'||!visible||doc.hidden||drag)return;
    autoTimer=scope.setTimeout(()=>{select(destination+1);},Math.max(1000,options.autoplayInterval));
  }
  function pauseAuto() {autoRequested=false;applyAppearance();stopAuto();}
  function select(next: number,shortest=false) {
    if(!looks.length)return;
    let value=looks.length===1?0:Math.round(next);
    if(shortest){let delta=modulo(value-active,looks.length);if(delta>looks.length/2)delta-=looks.length;value=Math.round(destination)+delta;}
    destination=value;const index=modulo(value,looks.length);const changed=index!==active;
    if(changed&&modal==='look')closeModal();
    active=index;root.dataset.active=String(active);
    if(changed)updateNow(true);startMotion();scheduleAuto();
  }
  function changeView(next: 'ring'|'grid') {
    if(view===next||modal)return;
    pauseAuto();cancelFrame();scope.clearTimeout(morphTimer);
    // Read the current interpolated frame before interrupting a reverse morph.
    const snapshots=models.map(({body})=>win.getComputedStyle(body).transform);
    root.classList.remove('is-morphing');models.forEach(({body},i)=>body.style.transform=snapshots[i]);
    void root.offsetWidth;view=next;applyAppearance();
    models.forEach(({body},i)=>{const quarter=Math.round(Math.abs(angle((i-position)*TAU/looks.length))/Math.PI*4);body.style.setProperty('--delay',`${quarter*(next==='grid'?.32:.24)}s`);});
    if(!scope.reduced())root.classList.add('is-morphing');
    if(view==='grid')renderGrid();else renderRing();updateNow();options.onViewChange?.(view);
    morphTimer=scope.setTimeout(()=>{root.classList.remove('is-morphing');if(view==='ring')startMotion();},scope.reduced()?0:2600);
  }

  function closeModal() {
    if(!modal)return;
    const was=modal;modal=null;root.dataset.modal='';overlay.className='ml-overlay';overlay.inert=true;overlay.setAttribute('aria-hidden','true');
    top.inert=stage.inert=controls.inert=indexButton.inert=viewButtons.inert=false;indexButton.setAttribute('aria-expanded','false');
    if(was==='look'){
      const zoom=overlay.querySelector<HTMLElement>('.ml-zoom-model'),targetModel=models[active]?.figure;
      if(zoom&&targetModel&&!scope.reduced())animateBetween(zoom,targetModel.getBoundingClientRect(),false);
    }
    returnFocus?.focus({preventScroll:true});scheduleAuto();
  }
  function beginModal(kind: NonNullable<typeof modal>,label: string) {
    if(!modal)returnFocus=scope.root.activeElement as HTMLElement|null;
    modal=kind;pauseAuto();drag=null;root.dataset.modal=kind;cursor.classList.remove('is-on');overlay.replaceChildren();
    overlay.className=`ml-overlay is-open ml-${kind}-overlay`;overlay.inert=false;overlay.setAttribute('aria-hidden','false');overlay.setAttribute('aria-label',label);
    top.inert=stage.inert=controls.inert=indexButton.inert=viewButtons.inert=true;
  }
  function trackAnimation(node: HTMLElement,keyframes: Keyframe[],settings: KeyframeAnimationOptions) {
    const animation=node.animate(keyframes,settings);animations.add(animation);animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));return animation;
  }
  function animateBetween(node: HTMLElement,other: DOMRect,opening: boolean) {
    const box=node.getBoundingClientRect(),transform=`translate(${other.left-box.left}px,${other.bottom-box.bottom}px) scale(${other.height/Math.max(1,box.height)})`;
    trackAnimation(node,opening?[{transform},{transform:'none'}]:[{transform:'none'},{transform}],{duration:950,easing:'cubic-bezier(.16,1,.3,1)',fill:opening?'none':'forwards'});
  }
  function openLook(pieceIndex?: number) {
    const look=looks[active];if(!look)return;const from=models[active].figure.getBoundingClientRect();
    beginModal('look',`Look ${pad(active+1)}: ${look.name}`);hot=-1;
    const heading=make('div','ml-look-heading');heading.append(make('h2','',`${pad(active+1)}. ${look.name}`),button('Close look','ml-close','close','×'));
    const zoomStage=make('div','ml-zoom-stage'),zoom=make('div','ml-zoom-model'),fig=figure(look,true),pins=make('div','ml-pins');
    look.pieces.forEach((piece,index)=>{
      if(!piece.hotspot)return;const pin=button(`${pad(index+1)}: ${piece.name}, ${money(piece.price)}`,'ml-pin','hotspot',pad(index+1));pin.dataset.piece=String(index);pin.style.left=`${piece.hotspot[0]}%`;pin.style.top=`${piece.hotspot[1]}%`;pin.style.setProperty('--i',String(index));
      const tip=make('span','ml-tip');tip.append(make('span','',piece.name),make('i','',money(piece.price)));pin.append(tip);pins.append(pin);
    });
    fig.append(pins);zoom.append(fig);zoomStage.append(zoom);const receipt=make('aside','ml-receipt');receipt.setAttribute('aria-label','In this look');
    overlay.append(heading,zoomStage,make('p','ml-look-hint ml-cap','TAP A DOT TO SHOP THE PIECE'),receipt);
    renderReceipt();heading.querySelector('button')!.focus({preventScroll:true});
    if(!scope.reduced())animateBetween(zoom,from,true);
    if(pieceIndex!==undefined)activatePiece(pieceIndex,true);
    options.onLookOpen?.(look);
  }
  function renderReceipt() {
    const receipt=overlay.querySelector<HTMLElement>('.ml-receipt');if(!receipt||!looks[active])return;
    const focused=scope.root.activeElement as HTMLElement|null,hadFocus=!!focused&&receipt.contains(focused);
    const openPickers=new Set([...receipt.querySelectorAll<HTMLElement>('.ml-picker')].filter(node=>!node.hidden).map(node=>node.parentElement?.dataset.piece));
    const look=looks[active],oldScroll=receipt.querySelector('.ml-items')?.scrollTop ?? 0;
    receipt.replaceChildren();const head=make('div','ml-receipt-head');head.append(make('span','ml-receipt-logo',options.brand),make('span','ml-cap',`${options.dropName} · ${options.receiptLine}`),make('span','ml-cap',`LOOK ${pad(active+1)} — ${look.name}`));
    const items=make('ul','ml-items');look.pieces.forEach((piece,index)=>{
      const state=choice(look,piece),added=isAdded(piece),row=make('li','ml-receipt-item');row.dataset.piece=String(index);
      row.append(make('span','ml-item-number ml-cap',pad(index+1)),make('span','ml-item-name ml-cap',piece.name),make('span','ml-item-price ml-cap',money(piece.price)),make('span','ml-item-kind ml-cap',piece.kind ?? 'Piece'));
      const add=button(`${added?'In bag':'Add to bag'}: ${piece.name}`,'ml-item-add','pick',added?'IN BAG':'ADD');add.disabled=added;add.dataset.piece=String(index);add.setAttribute('aria-expanded','false');row.append(add);
      const picker=make('div','ml-picker');picker.hidden=true;const sizes=make('div','ml-sizes');sizes.setAttribute('role','group');sizes.setAttribute('aria-label',`Size for ${piece.name}`);
      (piece.sizes.length?piece.sizes:['One size']).forEach(size=>{const item=button(size,'ml-size','size',size);item.dataset.piece=String(index);item.dataset.size=size;item.setAttribute('aria-pressed',String(state.size===size));sizes.append(item);});
      const confirm=button(`Confirm ${piece.name}`,'ml-confirm','add','ADD TO BAG');confirm.dataset.piece=String(index);picker.append(sizes,confirm);row.append(picker);items.append(row);
    });
    const subtotal=look.pieces.reduce((sum,piece)=>sum+piece.price,0),discount=clamp(options.bundleDiscount,0,1),bundle=make('div','ml-bundle');
    const message=make('p','ml-message ml-cap');message.setAttribute('role','status');
    const totals=make('dl','ml-totals');for(const [label,value] of [['SUBTOTAL',money(subtotal)],[`FULL LOOK −${Math.round(discount*100)}%`,'−'+money(subtotal*discount)],['TOTAL',money(subtotal*(1-discount))]]){const line=make('div',label==='TOTAL'?'ml-total':'ml-cap');line.append(make('dt','',label),make('dd','',value));totals.append(line);}
    const complete=look.pieces.length>0&&look.pieces.every(isAdded),addAll=button('Add full look to bag','ml-cta','bundle',complete?'FULL LOOK IN BAG ✓':'ADD FULL LOOK TO BAG ⟶');addAll.disabled=complete||!look.pieces.length;
    bundle.append(message,totals,addAll);const foot=make('div','ml-receipt-foot');foot.append(make('span','ml-barcode'),make('span','ml-cap','THANK YOU FOR LOGGING OFF'));
    receipt.append(head,items,bundle,foot);items.scrollTop=oldScroll;if(hot>=0)activatePiece(hot);
    receipt.querySelectorAll<HTMLElement>('.ml-receipt-item').forEach(row=>{
      const add=row.querySelector<HTMLButtonElement>('.ml-item-add')!;
      if(openPickers.has(row.dataset.piece)&&!add.disabled){row.querySelector<HTMLElement>('.ml-picker')!.hidden=false;add.textContent='CLOSE';add.setAttribute('aria-expanded','true');}
    });
    // Replacing receipt rows detaches the clicked control. Restore a live local
    // focus target so Escape and Tab still work after an item is added.
    if(hadFocus){
      const match=[...receipt.querySelectorAll<HTMLButtonElement>('button')].find(node=>!node.disabled&&node.getClientRects().length&&!node.closest('[hidden]')&&node.dataset.action===focused?.dataset.action&&node.dataset.piece===focused?.dataset.piece&&node.dataset.size===focused?.dataset.size);
      (match??receipt.querySelector<HTMLButtonElement>('.ml-item-add:not(:disabled)')??overlay.querySelector<HTMLButtonElement>('.ml-close'))?.focus({preventScroll:true});
    }
  }
  function togglePicker(index: number,force?: boolean) {
    const row=overlay.querySelector<HTMLElement>(`.ml-receipt-item[data-piece="${index}"]`);if(!row)return;
    const picker=row.querySelector<HTMLElement>('.ml-picker')!,open=force ?? picker.hidden;
    if(mobile)overlay.querySelectorAll<HTMLElement>('.ml-picker').forEach(node=>{if(node!==picker){node.hidden=true;node.parentElement?.querySelector('button')?.setAttribute('aria-expanded','false');}});
    picker.hidden=!open;const add=row.querySelector<HTMLButtonElement>('.ml-item-add')!;add.textContent=open?'CLOSE':'ADD';add.setAttribute('aria-expanded',String(open));
    if(open){activatePiece(index,true);row.querySelector<HTMLButtonElement>('.ml-size[aria-pressed=true]')?.focus({preventScroll:true});}
  }
  function activatePiece(index: number,scroll=false) {
    hot=index;overlay.querySelectorAll<HTMLElement>('[data-piece]').forEach(node=>node.classList.toggle('is-hot',Number(node.dataset.piece)===index));
    const pin=overlay.querySelector<HTMLElement>(`.ml-pin[data-piece="${index}"]`),tip=pin?.querySelector<HTMLElement>('.ml-tip');
    if(pin&&tip){pin.classList.toggle('is-left',pin.getBoundingClientRect().right+tip.offsetWidth>root.getBoundingClientRect().right-24);}
    const row=overlay.querySelector<HTMLElement>(`.ml-receipt-item[data-piece="${index}"]`);
    if(scroll&&row){const list=row.parentElement!;const y=row.offsetTop-list.offsetTop;if(y<list.scrollTop||y+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTo({top:y,behavior:scope.reduced()?'instant':'smooth'});}
  }
  function addPieces(indices: number[]) {
    const look=looks[active];for(const index of indices){const piece=look.pieces[index];if(!piece||isAdded(piece))continue;cart.push({lookId:look.id,lookName:look.name,piece,size:choice(look,piece).size});}
    bagButton.textContent=`BAG (${cart.length})`;options.onCartChange?.(cart.map(item=>({...item})));renderReceipt();announce(`${indices.length===1?'Piece':'Pieces'} added to bag`);
  }
  function bundle() {
    const look=looks[active],remaining=look.pieces.map((_,i)=>i).filter(i=>!isAdded(look.pieces[i]));
    const unchosen=remaining.filter(i=>!choice(look,look.pieces[i]).touched);
    if(unchosen.length){unchosen.forEach((i,n)=>{if(!mobile||n===0)togglePicker(i,true);});const message=overlay.querySelector('.ml-message')!;message.textContent='Pick a size for: '+unchosen.map(i=>look.pieces[i].name).join(', ');return;}
    addPieces(remaining);
  }
  function openIndex() {
    beginModal('index','Look index');indexButton.setAttribute('aria-expanded','true');
    const scrim=button('Close index','ml-scrim','close',''),panel=make('div','ml-index-panel'),head=make('div','ml-panel-head');head.append(make('span','ml-cap',options.dropName),button('Close index','ml-pill','close','CLOSE ×'));
    const list=make('ol','ml-index-list');looks.forEach((look,index)=>{const li=make('li'),item=button(`Look ${pad(index+1)}: ${look.name}`,'ml-index-item','index-select','');item.dataset.index=String(index);item.setAttribute('aria-current',String(index===active));item.style.setProperty('--i',String(index));item.append(make('span','ml-cap',pad(index+1)),make('span','ml-index-name',look.name),make('span','ml-index-meta ml-cap',`${look.pieces.length} pieces · ${money(look.pieces.reduce((sum,piece)=>sum+piece.price,0))}`));li.append(item);list.append(li);});
    panel.append(head,list);overlay.append(scrim,panel);list.querySelector<HTMLButtonElement>('[aria-current=true]')?.focus({preventScroll:true});
  }
  function openBag() {
    beginModal('bag','Shopping bag');const scrim=button('Close bag','ml-scrim','close',''),panel=make('div','ml-bag-panel'),head=make('div','ml-panel-head');head.append(make('h2','ml-cap',`BAG (${cart.length})`),button('Close bag','ml-pill','close','CLOSE ×'));
    const list=make('ul','ml-bag-list');cart.forEach((item,index)=>{const row=make('li');const text=make('div');text.append(make('span','ml-cap',item.piece.name),make('span','ml-muted',`${item.size} · ${money(item.piece.price)}`));const remove=button(`Remove ${item.piece.name}`,'ml-pill','remove','REMOVE');remove.dataset.cart=String(index);row.append(text,remove);list.append(row);});
    if(!cart.length)list.append(make('li','ml-cap','YOUR BAG IS EMPTY'));
    const total=looks.reduce((amount,look)=>{
      const items=cart.filter(item=>item.lookId===look.id),full=look.pieces.length>0&&look.pieces.every(piece=>items.some(item=>item.piece.id===piece.id));
      return amount+items.reduce((sum,item)=>sum+item.piece.price,0)*(full?1-clamp(options.bundleDiscount,0,1):1);
    },0);
    const sum=make('div','ml-total');sum.append(make('span','','TOTAL'),make('span','',money(total)));panel.append(head,list,sum);overlay.append(scrim,panel);head.querySelector('button')!.focus({preventScroll:true});
  }

  scope.on(root,'click',(event: Event)=>{
    const control=(event.target as Element).closest<HTMLButtonElement>('button[data-action]');if(!control||control.disabled)return;
    const action=control.dataset.action,index=Number(control.dataset.index),p=Number(control.dataset.piece);
    if(action==='close'){closeModal();return;}
    if(action==='look'){
      if(performance.now()<suppressClickUntil)return;pauseAuto();
      if(view==='grid'){select(index,true);position=destination;openLook();}else if(index===active)openLook();else select(index,true);
    }else if(action==='home'){pauseAuto();select(0,true);}
    else if(action==='autoplay'){autoRequested=!autoRequested;applyAppearance();scheduleAuto();}
    else if(action==='ring'||action==='grid')changeView(action);
    else if(action==='index')openIndex();
    else if(action==='index-select'){closeModal();select(index,true);}
    else if(action==='open')openLook();
    else if(action==='piece')openLook(p);
    else if(action==='hotspot')togglePicker(p,true);
    else if(action==='pick')togglePicker(p);
    else if(action==='size'){
      const piece=looks[active].pieces[p],state=choice(looks[active],piece);state.size=control.dataset.size!;state.touched=true;
      control.parentElement!.querySelectorAll('button').forEach(node=>node.setAttribute('aria-pressed',String(node===control)));overlay.querySelector('.ml-message')!.textContent='';
    }else if(action==='add'){choice(looks[active],looks[active].pieces[p]).touched=true;addPieces([p]);}
    else if(action==='bundle')bundle();
    else if(action==='bag')openBag();
    else if(action==='remove'){
      cart.splice(Number(control.dataset.cart),1);bagButton.textContent=`BAG (${cart.length})`;options.onCartChange?.(cart.map(item=>({...item})));openBag();
    }
  });
  scope.on(root,'keydown',(event: Event)=>{
    const e=event as KeyboardEvent;
    if(modal){
      if(e.key==='Escape'){e.preventDefault();closeModal();return;}
      if(e.key==='Tab'){
        const items=[...overlay.querySelectorAll<HTMLElement>('button:not(:disabled),[tabindex="0"]')].filter(node=>node.getClientRects().length&& !node.closest('[hidden]'));
        const first=items[0],last=items.at(-1),current=scope.root.activeElement;
        if(e.shiftKey&&(current===first||!overlay.contains(current))){e.preventDefault();last?.focus();}
        else if(!e.shiftKey&&(current===last||!overlay.contains(current))){e.preventDefault();first?.focus();}
      }return;
    }
    if(!stage.contains(e.target as Node))return;
    const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:view==='grid'&&e.key==='ArrowDown'?3:view==='grid'&&e.key==='ArrowUp'?-3:0;
    if(step){e.preventDefault();pauseAuto();select(destination+step);if(view==='grid')models[active]?.hit.focus({preventScroll:true});}
    else if(e.key==='Enter'&&(e.target===stage)){e.preventDefault();openLook();}
    else if(e.key==='Home'||e.key==='End'){e.preventDefault();pauseAuto();select(e.key==='Home'?0:looks.length-1,true);}
  });
  scope.on(overlay,'pointerover',(event: Event)=>{const pin=(event.target as Element).closest<HTMLElement>('.ml-pin');if(pin)activatePiece(Number(pin.dataset.piece));});
  scope.on(overlay,'focusin',(event: Event)=>{const pin=(event.target as Element).closest<HTMLElement>('.ml-pin');if(pin)activatePiece(Number(pin.dataset.piece));});
  scope.on(stage,'pointerdown',(event: Event)=>{
    const e=event as PointerEvent;if(modal||view==='grid'||looks.length<2||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:destination,moving:false,samples:[{x:e.clientX,t:e.timeStamp}]};
  });
  scope.on(stage,'pointermove',(event: Event)=>{
    const e=event as PointerEvent;
    if(e.pointerType==='mouse'&&!modal){const point=scope.point(e);cursor.style.transform=`translate(${point.x}px,${point.y}px)`;cursor.classList.add('is-on');const hit=(e.target as Element).closest<HTMLElement>('.ml-hit');const viewing=!!hit&&(view==='grid'||Number(hit.dataset.index)===active);cursor.textContent=viewing?'VIEW':'DRAG';cursor.classList.toggle('is-view',viewing);}
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moving){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.2)return;drag.moving=true;stage.setPointerCapture(e.pointerId);pauseAuto();root.classList.add('is-dragging');}
    drag.samples.push({x:e.clientX,t:e.timeStamp});if(drag.samples.length>6)drag.samples.shift();
    destination=drag.start-dx/Math.max(mobile?90:120,width*.3);const index=modulo(Math.round(destination),looks.length);if(index!==active){active=index;root.dataset.active=String(active);updateNow(true);}startMotion();
  });
  const release=(event: Event)=>{
    const e=event as PointerEvent;if(!drag||drag.id!==e.pointerId)return;
    const state=drag;drag=null;root.classList.remove('is-dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
    if(!state.moving){scheduleAuto();return;}
    suppressClickUntil=performance.now()+100;const first=state.samples[0],last=state.samples.at(-1)!,speed=last.t>first.t?(last.x-first.x)/(last.t-first.t):0,origin=Math.round(state.start),dx=e.clientX-state.x;
    let next=event.type==='pointercancel'?Math.round(destination):mobile?(Math.abs(dx)>30||Math.abs(speed)>.3?origin+(dx<0?1:-1):origin):Math.round(destination-speed*160/Math.max(120,width*.3));
    next=clamp(next,origin-2,origin+2);select(next);
  };
  scope.on(stage,'pointerup',release);scope.on(stage,'pointercancel',release);
  scope.on(stage,'lostpointercapture',(event: Event)=>{
    // Touch starts with implicit capture on the hit button. Transferring it to
    // the stage bubbles a loss from that button; the stage still owns the drag.
    if(event.target===stage&&drag?.moving&&(event as PointerEvent).pointerId===drag.id){drag=null;root.classList.remove('is-dragging');select(Math.round(destination));}
  });
  scope.on(stage,'pointerleave',()=>cursor.classList.remove('is-on'));
  scope.on(stage,'wheel',(event: Event)=>{
    const e=event as WheelEvent;if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||modal||view==='grid'||looks.length<2)return;
    e.preventDefault();if(e.timeStamp<wheelUntil)return;wheelAmount+=e.deltaX;if(Math.abs(wheelAmount)>45){pauseAuto();select(Math.round(destination)+(wheelAmount>0?1:-1));wheelAmount=0;wheelUntil=e.timeStamp+520;}
  },{passive:false});
  const resizeObserver=new scope.ResizeObserver(()=>measure());resizeObserver.observe(root);
  const intersection=new scope.IntersectionObserver(entries=>{visible=entries.at(-1)?.isIntersecting ?? true;if(visible){startMotion();scheduleAuto();}else{cancelFrame();stopAuto();}});intersection.observe(root);
  scope.on(doc,'visibilitychange',()=>{if(doc.hidden){cancelFrame();stopAuto();}else{startMotion();scheduleAuto();}});
  scope.on(scope.matchMedia('(prefers-reduced-motion: reduce)'),'change',()=>{scope.controller.update({});applyAppearance();startMotion();scheduleAuto();});
  function setClock(){clock.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit'}).format(new Date());}
  setClock();scope.setInterval(setClock,60000);
  paintModels();applyAppearance();measure();root.dataset.active=String(active);root.dataset.position=String(position);updateNow();scheduleAuto();
  const first=models[active]?.figure.querySelector<HTMLImageElement>('.ml-person');
  const ready=()=>{if(!destroyed)root.dataset.ready='true';};
  if(!first||first.complete)ready();else{scope.on(first,'load',ready,{once:true});scope.on(first,'error',ready,{once:true});}

  return {...scope.controller,update(next){
    if(destroyed)return;const oldLooks=looks;options={...options,...next};scope.controller.update(next);
    if(next.looks!==undefined&&next.looks!==oldLooks){
      const selectedId=oldLooks[active]?.id;closeModal();looks=next.looks;
      const preserved=looks.findIndex(look=>look.id===selectedId);active=preserved>=0?preserved:modulo(active,looks.length);position=destination=active;velocity=0;
      cart=cart.flatMap(item=>{const look=looks.find(look=>look.id===item.lookId),piece=look?.pieces.find(piece=>piece.id===item.piece.id);return look&&piece&&(!piece.sizes.length||piece.sizes.includes(item.size))?[{...item,lookName:look.name,piece}]:[];});
      for(const look of looks)for(const piece of look.pieces){const state=choices.get(key(look,piece));if(state&&piece.sizes.length&&!piece.sizes.includes(state.size))choices.delete(key(look,piece));}
      bagButton.textContent=`BAG (${cart.length})`;root.dataset.active=String(active);paintModels();updateNow();
      options.onCartChange?.(cart.map(item=>({...item})));
    }
    if(next.autoplay!==undefined)autoRequested=next.autoplay;
    if(next.view!==undefined){if(next.view!==view&&modal)closeModal();changeView(next.view);}
    if(next.active!==undefined)select(next.active,true);
    applyAppearance();measure();startMotion();scheduleAuto();if(modal==='look')renderReceipt();
  },destroy(){
    if(destroyed)return;destroyed=true;cancelFrame();stopAuto();animations.forEach(animation=>animation.cancel());animations.clear();choices.clear();cart=[];scope.controller.destroy();
  }};
}

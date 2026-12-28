/** Replay the real HTML controls only inside gallery previews. Downloaded files stay intact. */
const PLAYER = String.raw`
(() => {
  const slug = __SLUG__;
  const click = selector => document.querySelector(selector)?.click();
  const later = (fn, delay) => window.setTimeout(fn, delay);
  const repeat = (fn, interval) => { fn(); window.setInterval(fn, interval); };
  const start = () => {
    document.documentElement.setAttribute('translate', 'no');
    if (slug === 'glass-badge-upgrade') {
      const begin=()=>{
        const root=document.querySelector('[data-motion-surface]')?.shadowRoot;
        const button=root?.getElementById('upgradeBtn');
        if(!button||document.body.dataset.motionReady!=='true'){later(begin,50);return;}
        parent.postMessage({type:'leibox-preview-ready',slug},'*');
        const pulse=()=>{
          const r=button.getBoundingClientRect();
          button.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse',clientX:r.left+r.width*.36,clientY:r.top+r.height*.5}));
          later(()=>button.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'})),1100);
        };
        later(()=>repeat(pulse,2600),1000);
      };begin();return;
    }
    if (slug === 'model-ring-lookbook') {
      const begin=()=>{
        const root=document.querySelector('[data-motion-surface]')?.shadowRoot;
        const scene=root?.querySelector('.ml-scene');
        if(scene?.dataset.ready!=='true'){later(begin,80);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          later(()=>repeat(()=>{
            const stage=root.querySelector('.ml-stage');
            stage.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
          },2300),600);
        }));
      };begin();return;
    }
    if (slug === 'liquid-glass-navigation' || slug === 'window-shade-theme') {
      const isNav=slug==='liquid-glass-navigation',root=document.getElementById(isNav?'glassNavigation':'shadeTheme');
      const begin=()=>{
        if(root.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          if(isNav){let index=0;later(()=>repeat(()=>{index=(index+1)%3;const key=['product','resources','company'][index];document.querySelector('.nav-trigger[data-menu="'+key+'"]').dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));later(()=>document.querySelector('#pane-'+key+' .menu-item:nth-child(2)').dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'})),600);},2200),1000);}
          else {const control=document.getElementById('windowWrap');later(()=>repeat(()=>control.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})),2600),1200);}
        }));
      };begin();return;
    }
    if (slug === 'optical-glass-cards') {
      const root=document.getElementById('opticalGallery');
      const begin=()=>{if(root.dataset.ready!=='true'){later(begin,50);return;}requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));};
      begin();return;
    }
    if (slug === 'perforated-stamp-cards') {
      const root=document.getElementById('stampCards'),cards=[...document.querySelectorAll('.card-slot')];
      const begin=()=>{
        if(root.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          let start=null,previous=null;
          const move=now=>{
            if(start===null)start=now;
            const elapsed=now-start,phase=elapsed%7200,index=Math.floor(phase/2400),local=phase%2400;
            const card=local<1700?cards[index]:null;
            if(previous&&previous!==card)previous.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));
            if(card){const r=card.getBoundingClientRect();card.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:r.left+r.width*(.5+Math.sin(elapsed*.003)*.28),clientY:r.top+r.height*(.5+Math.cos(elapsed*.0024)*.28)}));}
            previous=card;root.dataset.previewTime=elapsed.toFixed(1);requestAnimationFrame(move);
          };requestAnimationFrame(move);
        }));
      };begin();return;
    }
    if (slug === 'elemental-card-carousel') {
      const root=document.getElementById('stage');
      const begin=()=>{
        if(root.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          let index=0;later(()=>repeat(()=>{index=(index+1)%4;document.querySelector('.card[data-index="'+index+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));},2600),1800);
        }));
      };begin();return;
    }
    if (slug === 'image-dust-disintegration') {
      const root=document.getElementById('imageDustDisintegration');
      const activate=id=>document.getElementById(id).dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
      const begin=()=>{
        if(root.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          let previous='';
          repeat(()=>{const phase=root.dataset.phase;if(phase===previous)return;previous=phase;
            if(phase==='ready'){document.getElementById('card').classList.add('is-touch-open');later(()=>activate('btnDelete'),1000);}
            if(phase==='gone')later(()=>activate('btnRestore'),650);
          },120);
        }));
      };
      begin();return;
    }
    if (slug === 'glass-ripple-onboarding') {
      const root=document.getElementById('glassRippleOnboarding');
      const pulse=document.getElementById('starburstBtn');
      const begin=()=>{
        if(root.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          later(()=>repeat(()=>pulse.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})),2200),500);
        }));
      };
      begin();return;
    }
    if (slug === 'liquid-call-cta') {
      const root=document.getElementById('liquidCta');
      const book=document.getElementById('bookBtn');
      const move=(x,y)=>{
        const r=book.getBoundingClientRect(),s=r.width/287;
        root.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:r.left+r.width*.5+x*s,clientY:r.top+r.height*.5+y*s}));
      };
      const begin=()=>{
        if(root.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          const actions=[()=>move(-40,0),()=>move(30,0),()=>move(40,-72),()=>move(40,-155),()=>move(0,0),()=>move(-100,40),()=>move(-240,100),()=>root.dispatchEvent(new PointerEvent('pointerleave'))];
          let step=0;later(()=>repeat(()=>actions[step++%actions.length](),650),400);
        }));
      };
      begin();return;
    }
    if (slug === 'hanging-art-gallery') {
      const gallery=document.getElementById('gallery-scene');
      const buttons=[...document.querySelectorAll('.sr-controls button')];
      const begin=()=>{
        if(gallery.dataset.ready!=='true'){later(begin,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          const order=[1,0,3,4,2];let step=0;
          later(()=>repeat(()=>buttons[order[step++%order.length]].dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})),1400),500);
        }));
      };
      begin();return;
    }
    if (slug === 'account-burn') {
      const stage=document.getElementById('stage');
      const button=document.getElementById('hold-btn');
      let previous='';
      const play=()=>{
        const state=stage.dataset.state;
        if(state===previous)return;
        previous=state;
        if(state==='delete')later(()=>button.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,button:0,isPrimary:true})),450);
        if(state==='signin')later(()=>document.getElementById('restore-btn').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})),1100);
      };
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        parent.postMessage({type:'leibox-preview-ready',slug},'*');
        play();setInterval(play,120);
      }));
      return;
    }
    if (slug === 'genie-menu') {
      const trigger=document.getElementById('triggerBtn');
      const activate=()=>trigger.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
      const items=[...document.querySelectorAll('.menu-item-btn')];
      activate();
      // The hidden preview needs its first paint announced before the full
      // animation, because browsers may throttle frames under an opaque poster.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          const actions=[...items.map(item=>()=>item.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}))),activate,activate];
          let step=0;
          later(()=>repeat(()=>actions[step++%actions.length](),800),650);
      }));
      return;
    }
    if (slug === 'status-picker') {
      const online = document.querySelector('.status-orb[data-status="online"]');
      const focus = document.querySelector('.status-orb[data-status="focus"]');
      const dnd = document.querySelector('.status-orb[data-status="dnd"]');
      const activate = node => node.dispatchEvent(new MouseEvent('click', {bubbles:true, detail:1}));
      const hover = option => option.dispatchEvent(new PointerEvent('pointerenter', {pointerType:'mouse'}));
      const actions = [
        () => activate(document.getElementById('collapsedTrigger')), () => hover(focus), () => activate(focus),
        () => activate(document.getElementById('collapsedTrigger')), () => hover(dnd), () => activate(dnd),
        () => activate(document.getElementById('collapsedTrigger')), () => hover(online), () => activate(online),
      ];
      Promise.allSettled([...document.images].map(img => img.decode())).then(() => {
        let step = 0;
        requestAnimationFrame(() => requestAnimationFrame(() => {
          parent.postMessage({type:'leibox-preview-ready',slug}, '*');
          later(() => repeat(() => actions[step++ % actions.length](), 1100), 600);
        }));
      });
      return;
    }
    if (slug === 'knoll-morph-menu') {
      const actions = [
        () => click('#menuToggle'),
        ...['studio', 'projects', 'journal'].map(key => () =>
          document.querySelector('.nav-item-btn[data-key="' + key + '"]')
            ?.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))),
        () => click('#menuToggle'),
      ];
      let step = 0;
      later(() => repeat(() => actions[step++ % actions.length](), 1100), 350);
      return;
    }
    if (slug === 'retro-computer-cord') {
      const screen = document.getElementById('mac-body');
      const computer = screen.parentElement;
      const unplug = () => {
        const box = screen.getBoundingClientRect();
        const x = box.left + box.width / 2, y = box.top + box.height / 2;
        const send = (type, move) => computer.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: x + move, clientY: y }));
        send('pointerdown', 0);
        const began = performance.now();
        const drag = now => {
          const progress = Math.min(1, (now - began) / 540);
          const move = 200 * (1 - (1 - progress) ** 2);
          send('pointermove', move);
          if (progress < 1) requestAnimationFrame(drag);
          else send('pointerup', move);
        };
        requestAnimationFrame(drag);
      };
      const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => {
        parent.postMessage({ type: 'leibox-preview-ready', slug }, '*');
        let step = 0;
        later(() => repeat(() => {
          const action = step++ % 4;
          if (action === 0) screen.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
          if (action === 1) unplug();
          if (action === 2) click('#reconnect-btn');
          if (action === 3) click('#handwriting-btn');
        }, 1250), 700);
      }));
      Promise.allSettled([...document.images].map(img => img.decode())).then(ready);
      return;
    }
    if (slug === 'multi-cursor-builder') {
      const ready=()=>{
        const root=document.querySelector('#multi-cursor-builder [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true'||Number(root.querySelector('.art')?.style.opacity)!==1){later(ready,50);return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        const port=root.querySelector('.mc-port');let step=0;
        later(()=>repeat(()=>{const positions=[650,1350,2100,2800,0];port.scrollTo({top:positions[step++%positions.length],behavior:'smooth'});},3200),2200);
      };
      ready();return;
    }
    if (slug === 'album-cover-tunnel') {
      const ready=()=>{
        const root=document.querySelector('#album-cover-tunnel [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();
        const canvas=root.querySelector('canvas');
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>repeat(()=>canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})),2300),700);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'stacked-metadata') {
      const ready=()=>{
        const root=document.querySelector('#stacked-metadata [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        const rows=[...root.querySelectorAll('.sm-row')];let previous=-1,index=0;
        later(()=>repeat(()=>{
          if(previous>=0)rows[previous].dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse'}));
          previous=index++%rows.length;
          rows[previous].dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));
        },1400),600);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'transfer-glow') {
      const ready=()=>{
        const root=document.querySelector('#transfer-glow [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();root.querySelector('.tg-scene').dataset.preview='true';
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>repeat(()=>{
          const scene=root.querySelector('.tg-scene');
          if(scene.dataset.open!=='true'){root.querySelector('.tg-launch').click();later(()=>root.querySelector('.tg-send').click(),700);}
          else if(scene.dataset.state==='success'){root.querySelector('.tg-send').click();later(()=>{root.querySelector('.tg-launch').click();later(()=>root.querySelector('.tg-send').click(),700);},500);}
          else if(scene.dataset.state==='confirm')root.querySelector('.tg-send').click();
        },6200),850);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'shader-flood') {
      const ready=()=>{
        const root=document.querySelector('#shader-flood [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();root.querySelector('.sf-scene').style.background='#f4f4f4';
        const cards=[...root.querySelectorAll('.sf-card')];let previous=0,step=1;
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>repeat(()=>{
          if(previous>=0){const card=cards[previous],r=card.getBoundingClientRect();card.dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse',clientX:r.right+2,clientY:r.top+r.height*.45}));}
          const index=[0,3,1,4,2,5][step++%6],card=cards[index],r=card.getBoundingClientRect();
          card.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',clientX:r.left+1,clientY:r.top+r.height*.45}));previous=index;
        },1900),650);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'ascii-sharks') {
      const ready=()=>{
        const root=document.querySelector('#ascii-sharks [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();root.querySelector('.ao-scene').dataset.preview='true';
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'ink-spread-carousel') {
      const ready=()=>{
        const root=document.querySelector('#ink-spread-carousel [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();root.querySelector('.ib-scene').style.background='#f4f4f4';
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        let step=0;
        later(()=>repeat(()=>{
          const photo=root.querySelector('.ib-photo'),box=photo.getBoundingClientRect();
          const positions=[[.82,.5],[.24,.3],[.65,.8],[.15,.52]],point=positions[step++%positions.length];
          photo.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,clientX:box.left+box.width*point[0],clientY:box.top+box.height*point[1]}));
        },2000),550);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'ai-brand-cover-cards') {
      const ready=()=>{const root=document.querySelector('[data-motion-surface]')?.shadowRoot;if(!root||document.body.dataset.motionReady!=='true')return;observer.disconnect();root.querySelector('.bp-scene').style.background='#f4f4f4';parent.postMessage({type:'leibox-preview-ready',slug},'*');const cards=[...root.querySelectorAll('.bp-card')];let i=0;repeat(()=>{cards.forEach(card=>card.dispatchEvent(new PointerEvent('pointerleave')));cards[i++%3].dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));},1800);};
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'folded-emoji-scroll') {
      const ready=()=>{
        const root=document.querySelector('#folded-emoji-scroll [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();root.querySelector('.fe-scene').style.background='#f4f4f4';
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>{
          const port=root.querySelector('.fe-scroll'),began=performance.now();
          const move=now=>{const t=((now-began)%9000)/9000,u=t<.5?t*2:2-t*2;port.scrollTop=(port.scrollHeight-port.clientHeight)*.4*(.5-.5*Math.cos(u*Math.PI));requestAnimationFrame(move);};
          requestAnimationFrame(move);
        },650);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'matcha-powder-reveal') {
      const ready=()=>{const root=document.querySelector('#matcha-powder-reveal [data-motion-surface]')?.shadowRoot;if(!root||document.body.dataset.motionReady!=='true')return;observer.disconnect();root.querySelector('.mp-scene').style.background='#f4f4f4';root.querySelector('.mp-grip').style.display='none';root.querySelector('.mp-controls').style.display='none';requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));};
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'gradient-ring-cards') {
      const ready=()=>{
        const root=document.querySelector('#gradient-ring-cards [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();root.querySelector('.gr-scene').style.background='#f4f4f4';
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'fluid-tooltip') {
      const ready=()=>{
        const root=document.querySelector('#fluid-tooltip [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();
        const style=document.createElement('style');style.textContent='.ft-scene{background:#f4f4f4!important;height:100vh!important}.ft-stage{border-radius:32px;overflow:hidden;transform:translate(-50%,-50%) scale(calc(var(--ft-fit,1)*.84))!important;box-shadow:0 18px 45px #0002}';root.append(style);
        const buttons=[...root.querySelectorAll('.ft-trigger')];let current=5,step=0;
        buttons[current].dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
        const announce=()=>{
          if(Number(root.querySelector('.ft-tooltip').style.opacity)<.999){requestAnimationFrame(announce);return;}
          parent.postMessage({type:'leibox-preview-ready',slug},'*');
          const order=[4,3,2,1,0,1,2,3,4,5];
          later(()=>repeat(()=>{buttons[current].dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));current=order[step++%order.length];buttons[current].dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));},510),650);
        };requestAnimationFrame(announce);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'spider-music-player') {
      const ready=()=>{
        const root=document.querySelector('#spider-player [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();
        // Replay only the two visible tracks. The full player's scrollIntoView
        // can otherwise pull the parent carousel sideways during playback.
        root.querySelectorAll('.sm-row').forEach(row=>{row.scrollIntoView=()=>{};});
        const style=document.createElement('style');style.textContent='.sm-scene{background:#f4f4f4!important;height:100vh!important}.motion-frame,.motion-body{min-height:100vh!important;background:#f4f4f4!important}';root.append(style);
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>repeat(()=>{
          root.querySelector('[data-action="next"]')?.click();
          later(()=>root.querySelector('[data-action="previous"]')?.click(),3500);
        },7000),600);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'brand-poster-cards') {
      const ready=()=>{
        const root=document.querySelector('#brand-posters [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();const style=document.createElement('style');style.textContent='.bp-scene{background:#f4f4f4!important}';root.append(style);
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        const cards=[...root.querySelectorAll('.bp-card')];let current=-1;
        later(()=>repeat(()=>{if(current>=0)cards[current].dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}));current=(current+1)%3;cards[current].dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));},1500),350);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'dot-matrix-trio' || slug === 'particle-texture-trio') {
      const ready = () => {
        if (document.body.dataset.motionReady !== 'true') return;
        observer.disconnect();
        requestAnimationFrame(() => requestAnimationFrame(() => parent.postMessage({type:'leibox-preview-ready',slug},'*')));
      };
      const observer = new MutationObserver(ready);
      observer.observe(document.body, {attributes:true,attributeFilter:['data-motion-ready']});
      ready(); return;
    }
    if (slug === 'selection-flower') {
      const ready=()=>{
        const root=document.querySelector('#selection-flower-demo [data-motion-surface]')?.shadowRoot;
        if (!root || document.body.dataset.motionReady !== 'true') return;
        observer.disconnect();
        const style=document.createElement('style');style.textContent='.sf-scene{background:#f4f4f4!important}';root.append(style);
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        let index=0;
        const replay=()=>{
          const p=root.querySelectorAll('.sf-article p')[index++%3],text=p.firstChild.nodeType===3?p.firstChild:p.firstChild.firstChild;
          const start=Math.min(9,text.length-1),end=Math.min(text.length,start+48);
          p.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerId:95,pointerType:'mouse'}));
          const began=performance.now();
          const grow=now=>{
            const t=Math.min(1,(now-began)/1050),range=document.createRange();
            range.setStart(text,start);range.setEnd(text,start+Math.max(1,Math.round((end-start)*t)));
            const selection=root.getSelection();selection.removeAllRanges();selection.addRange(range);document.dispatchEvent(new Event('selectionchange'));
            if(t<1)requestAnimationFrame(grow);else later(()=>window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:95,pointerType:'mouse'})),400);
          };
          requestAnimationFrame(grow);
        };
        later(()=>repeat(replay,2700),350);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'collection-layout-morph') {
      const ready=()=>{
        const root=document.querySelector('#collection-layout [data-motion-surface]')?.shadowRoot;
        if(!root||document.body.dataset.motionReady!=='true')return;
        observer.disconnect();
        const style=document.createElement('style');style.textContent='.clm-scene{height:100vh;background:#f4f4f4!important}.motion-frame,.motion-body{min-height:100vh!important;background:#f4f4f4!important}';root.append(style);
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>repeat(()=>{
          root.querySelector('[data-view="card"]')?.click();
          later(()=>root.querySelector('[data-view="pack"]')?.click(),1400);
          later(()=>root.querySelector('[data-view="list"]')?.click(),2800);
        },4200),550);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'inline-text-morph') {
      const ready=()=>{
        if(document.body.dataset.motionReady!=='true')return;
        observer.disconnect();
        requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        later(()=>repeat(()=>{
          const sequence=[[0,'agent'],[650,'agent'],[1250,'agent'],[1950,'customize'],[2500,'language'],[3100,'customize'],[3600,'language'],[4100,'language'],[4700,'language'],[5200,'customize'],[5700,'customize'],[6200,'customize'],[6700,'customize'],[7200,'customize'],[7700,'customize']];
          sequence.forEach(([delay,group])=>later(()=>click('[data-group="'+group+'"]'),delay));
        },9500),500);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'notes-text-color') {
      const ready = () => {
        const root=document.querySelector('#notes-demo [data-motion-surface]')?.shadowRoot;
        if (!root || document.body.dataset.motionReady !== 'true') return;
        observer.disconnect();
        const style=document.createElement('style');style.textContent='.nc-scene{background:#f4f4f4!important}';root.append(style);
        requestAnimationFrame(() => requestAnimationFrame(() => parent.postMessage({type:'leibox-preview-ready',slug},'*')));
        const select=(whole=false)=>{
          const p=root.querySelectorAll('.nc-article p')[3];
          if(whole){p.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return;}
          const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),wanted='nobody reads the case study',start=p.textContent.indexOf(wanted);
          let total=0,node,a,b;while((node=walk.nextNode())){if(!a&&start<total+node.length)a=[node,start-total];if(start+wanted.length<=total+node.length){b=[node,start+wanted.length-total];break;}total+=node.length;}
          if(!a||!b)return;const range=document.createRange();range.setStart(...a);range.setEnd(...b);const selection=root.getSelection();selection.removeAllRanges();selection.addRange(range);document.dispatchEvent(new Event('selectionchange'));
        };
        later(()=>repeat(()=>{
          select();
          later(()=>root.querySelector('[data-color="cyan"]')?.click(),650);
          later(()=>root.querySelector('[data-color="pink"]')?.click(),1350);
          later(()=>root.querySelector('.nc-done')?.click(),2150);
          later(()=>select(true),2850);
          later(()=>root.querySelector('[data-color="green"]')?.click(),3500);
          later(()=>root.querySelector('.nc-back')?.click(),4450);
        },5300),450);
      };
      const observer=new MutationObserver(ready);observer.observe(document.body,{attributes:true,attributeFilter:['data-motion-ready']});ready();return;
    }
    if (slug === 'elastic-panel-resize') {
      const handle = document.querySelector('.er-handle');
      const scene = document.querySelector('.er-scene');
      if (!handle || !scene) return;
      // This isolated, noninteractive iframe replays actual pointer handlers.
      // Synthetic pointers have no browser capture to acquire.
      handle.setPointerCapture = () => {};
      later(() => repeat(() => {
        const rect=scene.getBoundingClientRect(),start=parseFloat(scene.dataset.position)*rect.width;
        const pointer=(type,x,target=window)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,button:0,buttons:type==='pointerup'?0:1,pointerId:91,pointerType:'mouse',clientX:rect.left+x,clientY:rect.top+rect.height*.6}));
        pointer('pointerenter',start,handle);
        later(() => {
          pointer('pointerdown',start,handle);
          const began=performance.now();
          const move=now=>{
            const t=Math.max(0,(now-began)/1000);
            const stops=[[0,start],[.7,rect.width*.31],[1.4,rect.width*.46],[2.1,rect.width*.12],[2.6,rect.width*.12]];
            const index=stops.findIndex((stop,i)=>i<stops.length-1&&t>=stop[0]&&t<stops[i+1][0]);
            if(index<0){pointer('pointerup',rect.width*.12);pointer('pointerleave',rect.width*.12,handle);return;}
            const a=stops[index],b=stops[index+1],p=(t-a[0])/(b[0]-a[0]);
            pointer('pointermove',a[1]+(b[1]-a[1])*(p*p*(3-2*p)));requestAnimationFrame(move);
          };
          requestAnimationFrame(move);
        },350);
      },4700),500);
      return;
    }
    if (slug === 'reasoning-effort-slider' || slug === 'deep-agent-composer') {
      const root = document.querySelector('#deep-agent-demo [data-motion-surface]')?.shadowRoot;
      if (!root) return;
      let step = 0;
      if (slug === 'deep-agent-composer') later(() => root.querySelector('.composer-model-tools .morph-menu-compact button')?.click(), 350);
      later(() => repeat(() => {
        root.querySelectorAll('.reasoning-effort-stops button')[[2,0,1][step++ % 3]]?.click();
      }, 1800), 500);
      return;
    }
    if (slug === 'galaxy-effort-slider' || slug === 'glass-folder' || slug === 'cosmic-panels' || slug === 'sailing-toc' || slug === 'crumpled-paper' || slug === 'glass-tab-menu' || slug === 'hammerhead-chart' || slug === 'blue-fluted-glass' || slug === 'staggered-radial-menu' || slug === 'soft-action-wheel' || slug === 'bounding-box-resize') {
      const ready = () => {
        if (document.body.dataset.motionReady !== 'true') return;
        observer.disconnect();
        requestAnimationFrame(() => requestAnimationFrame(() => parent.postMessage({ type: 'leibox-preview-ready', slug }, '*')));
        if (slug === 'galaxy-effort-slider') later(() => repeat(() => {
          const slider = document.querySelector('.ge-control');
          const key = value => slider?.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true }));
          key('Home');
          for (let i = 1; i <= 5; i++) later(() => key('ArrowRight'), i * 480);
          later(() => key('Home'), 5300);
        }, 6500), 450);
        if (slug === 'bounding-box-resize') {
          // Replaying a control must not take keyboard focus from the host's
          // sidebar link and dismiss its floating preview.
          document.querySelectorAll('.bb-workspace button,.bb-chip input').forEach(node => { node.focus = () => {}; if (node.tagName === 'INPUT') node.select = () => {}; });
          const handle = key => document.querySelector('.bb-handle[data-handle="' + key + '"]');
          const pointer = (type, node, x, y) => node.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 92, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
          const drag = (key, dx, dy, duration) => {
            const node = handle(key), rect = node.getBoundingClientRect();
            const scale = document.querySelector('.bb-workspace').getBoundingClientRect().width / 624;
            const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
            pointer('pointerenter', node, x, y);
            pointer('pointerdown', node, x, y);
            const began = performance.now();
            const move = now => {
              const t = Math.min(1, (now - began) / duration), ease = t * t * (3 - 2 * t);
              const px = x + dx * scale * ease, py = y + dy * scale * ease;
              pointer('pointermove', window, px, py);
              if (t < 1) requestAnimationFrame(move);
              else { pointer('pointerup', window, px, py); later(() => { pointer('pointerleave', node, px, py); node.blur(); }, 220); }
            };
            requestAnimationFrame(move);
          };
          later(() => repeat(() => {
            drag('se', 93, 61, 1200);
            later(() => {
              const input = document.querySelector('.bb-chip[data-axis="height"] input');
              input.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 93 }));
              input.value = '200'; input.dispatchEvent(new Event('input', { bubbles: true }));
              input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
              handle('se').blur();
            }, 1900);
            later(() => drag('e', -93, 0, 1000), 3400);
            later(() => handle('se').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })), 5700);
          }, 6500), 650);
        }
        if (slug === 'soft-action-wheel' || slug === 'staggered-radial-menu') {
          const closeDelay = slug === 'soft-action-wheel' ? 1500 : 1800;
          // These demos move focus on a keyboard click. Autoplay must leave it on the card.
          const toggle = () => document.querySelector('.rm-toggle')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
          later(() => repeat(() => {
            toggle();
            later(toggle, closeDelay);
          }, closeDelay * 2), 450);
        }
        if (slug === 'glass-tab-menu') later(() => repeat(() => {
          click('.gt-tab:nth-of-type(2)');
          later(() => click('.gt-tab:nth-of-type(3)'), 700);
          later(() => click('.gt-toggle'), 1500);
          later(() => click('.gt-toggle'), 3100);
          later(() => click('.gt-tab:nth-of-type(1)'), 3900);
        }, 4700), 500);
        if (slug === 'glass-folder') later(() => repeat(() => {
          click('.gf-root .gf-hit');
          later(() => click('.gf-root .gf-key--add'), 1100);
          later(() => click('.gf-root .gf-hit'), 2600);
        }, 4800), 900);
        if (slug === 'sailing-toc') {
          let step=0;
          later(() => repeat(() => click('.st-link[data-index="'+[10,12,4,8,3][step++%5]+'"]'), 2400), 900);
        }
        if (slug === 'crumpled-paper') {
          let current = 0;
          later(() => repeat(() => {
            const paper = document.querySelectorAll('.cp-hit')[current++ % 3];
            paper?.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
            later(() => paper?.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })), 1500);
          }, 2300), 400);
        }
      };
      const observer = new MutationObserver(ready);
      observer.observe(document.body, { attributes: true, attributeFilter: ['data-motion-ready'] });
      ready();
      return;
    }
    if (slug === 'thinking-particles') {
      window.setInterval(() => { if (document.querySelector('.thinking-demo')?.dataset.state === 'complete') click('.tp-stop'); }, 25500);
    } else if (slug === 'bouncy-access') {
      later(() => repeat(() => click('#toggle-btn'), 2200), 600);
    } else if (slug === 'morphing-timer') {
      later(() => repeat(() => {
        click('#btn-toggle');
        later(() => click('.card-h .ctrl-btn:last-child'), 900);
        later(() => click('.card-m .ctrl-btn:last-child'), 1600);
        later(() => click('#btn-toggle'), 2700);
      }, 4400), 500);
    } else if (slug === 'velocity-drag') {
      let cycle = 0;
      later(() => repeat(() => {
        const card = document.querySelector('.event-card');
        const calendar = document.querySelector('#calendar-body');
        if (!card || !calendar) return;
        const from = card.getBoundingClientRect(), bounds = calendar.getBoundingClientRect();
        const x = from.left + from.width * .45, y = from.top + Math.min(35, from.height / 2);
        const tx = bounds.left + bounds.width * (cycle++ % 2 ? .35 : .73);
        const ty = bounds.top + bounds.height * .58;
        card.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: x, clientY: y }));
        const began = performance.now();
        const drag = now => {
          const progress = Math.min(1, (now - began) / 1850);
          const ease = progress * progress * (3 - 2 * progress);
          window.dispatchEvent(new MouseEvent('mousemove', {
            clientX: x + (tx - x) * ease,
            clientY: y + (ty - y) * ease - Math.sin(progress * Math.PI) * 100
          }));
          if (progress < 1) requestAnimationFrame(drag);
          else window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }));
        };
        requestAnimationFrame(drag);
      }, 4200), 500);
    } else if (slug === 'brand-line-cards') {
      const cards = [...document.querySelectorAll('.card')];
      let previous = null;
      const began = performance.now();
      const move = now => {
        const time = (now - began) / 1000;
        const card = cards[Math.floor(time / 3.6) % cards.length];
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const point = {
          bubbles: true, pointerId: 1, pointerType: 'mouse',
          clientX: rect.left + rect.width * (.5 + Math.sin(time * 1.3) * .28),
          clientY: rect.top + rect.height * (.42 + Math.cos(time * 1.1) * .19)
        };
        if (previous !== card) {
          previous?.dispatchEvent(new PointerEvent('pointerleave', point));
          card.dispatchEvent(new PointerEvent('pointerenter', point));
          previous = card;
        }
        card.dispatchEvent(new PointerEvent('pointermove', point));
        requestAnimationFrame(move);
      };
      requestAnimationFrame(move);
    }
    // AI Generating already animates through its own requestAnimationFrame loop.
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();`;

export function interactionPreviewCss(slug: string) {
  return `
    html, body { width: 100%; height: 100%; min-height: 100%; margin: 0; overflow: hidden; }
    html, body { background: #f4f4f4 !important; }
    ${slug === 'focus-switch' ? '.stage { background: #f4f4f4 !important; }' : ''}
    ${slug === 'glass-ripple-onboarding' ? ':root{--page-bg:#f4f4f4}.stage{background:#f4f4f4}' : ''}
    ${slug === 'liquid-call-cta' ? ':root{--bg:#f4f4f4}.stage{background:#f4f4f4}.feedback-toast{display:none}' : ''}
    ${slug === 'hanging-art-gallery' ? '.gallery-scene{--gallery-bg:#f4f4f4}.sr-controls{display:none!important}' : ''}
    ${slug === 'account-burn' ? ':root{--bg-light:#f4f4f4}.stage,#screen-delete{background:#f4f4f4!important}' : ''}
    ${slug === 'status-picker' ? '.stage { --bg:#f4f4f4; background:#f4f4f4!important; }' : ''}
    ${slug === 'genie-menu' ? '.stage {background:#f4f4f4!important;background-image:none!important}.glass-frame{inset:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;backdrop-filter:none}.sheet{background:transparent;border-radius:0;box-shadow:none}.menu-anchor{top:calc(50% - 140px);right:calc(50% - 124px)}.speed-control,.action-toast{display:none}' : ''}
    ${slug === 'dot-matrix-trio' ? '.dm-scene { background:#f4f4f4!important; }' : ''}
    ${slug === 'glass-folder' || slug === 'cosmic-panels' ? '.glass-folder-demo,.cosmos-demo { min-height:100%;background:#f4f4f4!important; }' : ''}
    ${slug === 'brand-line-cards' ? '.gallery { width: 94%; min-height: 100%; padding: 0; gap: 16px; }' : ''}
    ${slug === 'gradient-cover-wall' ? '.cover-wall { width: 88%; gap: 20px; }' : ''}
    ${slug === 'thinking-particles' ? '.thinking-demo { min-height:100%;background:#f4f4f4!important; }' : ''}
    ${slug === 'crumpled-paper' ? '.crumple-demo { height:100%;min-height:100%;background:#f4f4f4!important; }' : ''}
    ${slug === 'glass-tab-menu' ? '.glass-tab-demo { height:100%;min-height:100%;background:#f4f4f4!important; }' : ''}
    ${slug === 'optical-glass-cards' ? 'html,body,.optical-gallery{background:#f4f4f4!important}' : ''}
    ${slug === 'perforated-stamp-cards' ? 'html,body,.viewport{background:#f4f4f4!important}' : ''}
    ${slug === 'elemental-card-carousel' ? ':root{--bg-base:#f4f4f4}html,body,.stage{background:#f4f4f4!important}' : ''}
    ${slug === 'image-dust-disintegration' ? ':root {--bg-color:#f4f4f4;--dot-color:#dedede}html,body,.stage{background-color:#f4f4f4!important}' : ''}
    ${slug === 'staggered-radial-menu' || slug === 'soft-action-wheel' ? '.radial-menu-demo { height:100%;min-height:100%;background:#f4f4f4!important; }' : ''}
    ${slug === 'galaxy-effort-slider' ? '.galaxy-effort-demo { height:100%;min-height:100%;background:#f4f4f4!important; }' : ''}
    ${slug === 'sailing-toc' ? '.st-demo { --st-surface:#f4f4f4; }' : ''}
    ${slug === 'elastic-panel-resize' ? '.er-scene { background:#f4f4f4!important; }.er-scene::before { display:none; }' : ''}
    ${slug === 'inline-text-morph' ? '.itm-scene { background:#f4f4f4!important; }' : ''}
    ${slug === 'hammerhead-chart' ? 'html, body { min-height:100%; background:#f4f4f4!important; }' : ''}
    .dot { will-change: auto; backface-visibility: visible; }
  `;
}

export function interactionPreviewDocument(source: string, slug: string) {
  // Type studies get real wheel input from the card link, never synthetic events.
  if (slug.startsWith("type-")) return source.replace(/<html\b/i, "<html data-leibox-motion-preview");
  if (slug.startsWith('entrance-') || slug === 'model-ring-lookbook' || slug === 'focus-switch') source = source.replace(/<html\b/i, '<html data-leibox-motion-preview');
  const library = source.includes("data-leibox-library");
  if (library || slug === "liquid-glass-navigation" || slug === "window-shade-theme" || slug === "optical-glass-cards" || slug === "perforated-stamp-cards" || slug === "elemental-card-carousel" || slug === "image-dust-disintegration" || slug === "retro-computer-cord" || slug === "distortion-waves" || slug === "pixel-toggle" || slug === "image-accordion" || slug === "image-compare" || slug === "card-swap" || slug === "multi-cursor-builder" || slug === "album-cover-tunnel" || slug === "stacked-metadata" || slug === "transfer-glow" || slug === "matcha-powder-reveal" || slug === "shader-flood") source = source.replace(/<html\b/i, "<html data-leibox-motion-preview");
  const script = library ? "" : slug === "focus-switch" ? `
    customElements.whenDefined('focus-switch').then(() => {
      const focusSwitch = document.querySelector('focus-switch');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        parent.postMessage({ type: 'leibox-preview-ready', slug: 'focus-switch' }, '*');
      }));
      const toggle = () => { if (!document.hidden) focusSwitch.checked = !focusSwitch.checked; };
      const first = setTimeout(toggle, 850);
      const replay = setInterval(toggle, 3600);
      addEventListener('pagehide', () => { clearTimeout(first); clearInterval(replay); }, { once: true });
    });
  ` : slug === "blister-dropdown" ? `
    addEventListener('load', () => {
      document.getElementById('btnSoundToggle').click();
      document.getElementById('btnAutoPlay').click();
      requestAnimationFrame(() => parent.postMessage({ type: 'leibox-preview-ready', slug: 'blister-dropdown' }, '*'));
    }, { once: true });
  ` : slug === "pixel-toggle" || slug === "distortion-waves" ? "" : PLAYER.replace('__SLUG__', JSON.stringify(slug));
  const style = library || slug === "distortion-waves"
    ? "<style>html,body{overflow:hidden;background:#fff}</style>"
    : `<style>${interactionPreviewCss(slug)}</style>`;
  // Gallery-sized scenes need at most 30 draws per second. One scheduler shares
  // the frame between the original animation and the pointer replay driver.
  const scheduler = `<script>(() => {
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    const queue = new Map(); let next = 0, frame = 0, last = 0, paused = false;
    const tick = now => {
      frame = 0;
      if (now - last >= 1000 / 30 - .5) {
        last = now; const batch = [...queue.values()]; queue.clear();
        batch.forEach(callback => callback(now));
      }
      if (queue.size && !frame) frame = request(tick);
    };
    window.requestAnimationFrame = callback => {
      const id = ++next; queue.set(id, callback);
      if (!paused && !frame) frame = request(tick);
      return id;
    };
    window.cancelAnimationFrame = id => {
      queue.delete(id); if (!queue.size && frame) { cancel(frame); frame = 0; }
    };
    addEventListener('message', event => {
      if (event.source !== parent || event.data?.type !== 'leibox-preview-pause') return;
      paused = event.data.paused === true;
      if (paused && frame) { cancel(frame); frame = 0; }
      if (!paused && queue.size && !frame) frame = request(tick);
    });
  })();</script>`;
  return source
    .replace(/@import\s+url\(['"]?https:\/\/fonts\.googleapis\.com[^)]*\)\s*;/gi, '')
    .replace(/<\/head>/i, `${style}${scheduler}</head>`)
    .replace(/<\/body>/i, `<script>${script}</script></body>`);
}

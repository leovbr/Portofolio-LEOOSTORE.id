/* Technology stack: two continuous, touch-draggable marquee rows. */
(()=> {
 const grid=document.getElementById("techSkillGrid");
 if(!grid)return;
 const cards=[...grid.querySelectorAll(".tech-skill")];
 if(cards.length!==19)return;
 const oldExtra=document.getElementById("techExtraGrid");
 const showAll=document.getElementById("techShowAll");
 const footer=grid.parentElement.querySelector(".tech-window-foot");
 if(showAll)showAll.remove();
 if(footer)footer.remove();

 const heading=grid.parentElement.querySelector(".tech-stack-heading");
 const marquee=document.createElement("div");
 marquee.className="tech-marquee";
 marquee.setAttribute("aria-label","Technology skills and proficiency");
 const rows=[cards.slice(0,10),cards.slice(10)];
 rows.forEach((row,index)=>{
  const viewport=document.createElement("div");
  viewport.className="tech-marquee-viewport";
  viewport.setAttribute("aria-label",index===0?"Technology skills row one":"Technology skills row two");
  viewport.dataset.speed=index===0?"25":"21";
  const track=document.createElement("div");
  track.className="tech-marquee-track";
  const originals=document.createElement("div");
  originals.className="tech-marquee-group";
  row.forEach(card=>{
   card.classList.add("is-visible");
   originals.appendChild(card);
  });
  const duplicate=originals.cloneNode(true);
  duplicate.classList.add("is-duplicate");
  duplicate.setAttribute("aria-hidden","true");
  duplicate.inert=true;
  track.append(originals,duplicate);
  viewport.appendChild(track);
  marquee.appendChild(viewport);
 });
 grid.replaceWith(marquee);
 oldExtra?.remove();

 // Animate progress values once, without depending on the old expandable grid.
 cards.forEach(card=>{
  const number=card.querySelector(".tech-percent");
  const target=Number(number?.dataset.target||0);
  if(!number||card.dataset.animated==="true")return;
  card.dataset.animated="true";
  const start=performance.now();
  const tick=now=>{
   const p=Math.min((now-start)/850,1);
   number.textContent=Math.round(target*(1-Math.pow(1-p,3)))+"%";
   if(p<1)requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 });

 const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const states=[];
 marquee.querySelectorAll(".tech-marquee-viewport").forEach(viewport=>{
  const track=viewport.querySelector(".tech-marquee-track");
  const group=track.querySelector(".tech-marquee-group");
  const state={viewport,track,group,offset:0,width:0,speed:Number(viewport.dataset.speed),paused:false,dragging:false,startX:0,startOffset:0,moved:false,last:0};
  const measure=()=>{state.width=group.getBoundingClientRect().width;state.offset=state.width?state.offset%state.width:0;};
  measure();
  if("ResizeObserver"in window)new ResizeObserver(measure).observe(group);
  else window.addEventListener("resize",measure);
  viewport.addEventListener("pointerenter",()=>{if(!state.dragging)state.paused=true;});
  viewport.addEventListener("pointerleave",()=>{if(!state.dragging)state.paused=false;});
  viewport.addEventListener("pointerdown",event=>{
   if(event.pointerType==="mouse"&&event.button!==0)return;
   state.dragging=true;state.paused=true;state.moved=false;state.startX=event.clientX;state.startOffset=state.offset;
   viewport.setPointerCapture?.(event.pointerId);
  });
  viewport.addEventListener("pointermove",event=>{
   if(!state.dragging)return;
   const dx=event.clientX-state.startX;
   if(Math.abs(dx)>5)state.moved=true;
   if(state.width)state.offset=((state.startOffset-dx)%state.width+state.width)%state.width;
   track.style.transform="translate3d("+(-state.offset)+"px,0,0)";
  });
  const release=()=>{
   if(!state.dragging)return;
   state.dragging=false;
   state.paused=viewport.matches(":hover");
   if(state.moved)viewport.dataset.dragged="true";
  };
  viewport.addEventListener("pointerup",release);
  viewport.addEventListener("pointercancel",release);
  viewport.addEventListener("click",event=>{
   if(viewport.dataset.dragged==="true"){event.preventDefault();event.stopPropagation();viewport.dataset.dragged="false";}
  },true);
  states.push(state);
 });
 let previous=performance.now();
 const frame=now=>{
  const dt=Math.min((now-previous)/1000,.05);previous=now;
  states.forEach(state=>{
   if(!reduceMotion&&!state.paused&&!state.dragging&&state.width){
    state.offset=(state.offset+state.speed*dt)%state.width;
    state.track.style.transform="translate3d("+(-state.offset)+"px,0,0)";
   }
  });
  requestAnimationFrame(frame);
 };
 requestAnimationFrame(frame);
})();
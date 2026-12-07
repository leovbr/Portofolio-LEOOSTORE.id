/* Reveal skill bars and count percentages once when the technology panel enters view. */
(()=>{
 const grid=document.getElementById('techSkillGrid');
 if(!grid)return;
 const cards=[...grid.querySelectorAll('.tech-skill')];
 const animate=()=>{
  cards.forEach(card=>{
   if(card.dataset.animated==='true')return;
   card.dataset.animated='true';
   card.classList.add('is-visible');
   const number=card.querySelector('.tech-percent');
   const target=Number(number?.dataset.target||0);
   if(!number)return;
   const duration=950;
   const start=performance.now();
   const tick=(now)=>{
    const progress=Math.min((now-start)/duration,1);
    const eased=1-Math.pow(1-progress,3);
    number.textContent=Math.round(target*eased)+'%';
    if(progress<1)requestAnimationFrame(tick);
   };
   requestAnimationFrame(tick);
  });
 };
 if(!('IntersectionObserver'in window)){animate();return;}
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){animate();observer.disconnect();}
 },{threshold:.2});
 observer.observe(grid);
})();

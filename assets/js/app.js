const SUPABASE_URL="https://bxsvpwgaeeocpefaukkq.supabase.co";
const SUPABASE_KEY="sb_publishable_7pAX9I2gbAGPNoHcboD-8w_v5vZbsKx";
const db=window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY) : null;
const initialProjects=[
{id:"leoostore",name:"LEOOSTORE.id",category:"ecommerce",categoryLabel:"E-commerce",description:"Platform toko digital untuk katalog produk game dan layanan top-up.",status:"In development",url:"",art:"LEO",images:[]},
{id:"kyvora",name:"Kyvora.id",category:"web",categoryLabel:"Website",description:"Website katalog akun game dengan pengalaman visual bertema gaming.",status:"In development",url:"",art:"KYO",images:[]},
{id:"owner-dashboard",name:"Owner Dashboard",category:"business",categoryLabel:"Business tools",description:"Dashboard pengelolaan penjualan, produk, pengeluaran, dan laporan usaha.",status:"In development",url:"",art:"DB",images:[]}
];
const grid=document.querySelector("#projectGrid"),filters=document.querySelector("#projectFilters"),menuToggle=document.querySelector("#menuToggle"),mainNav=document.querySelector("#mainNav");
let projects=initialProjects,categories=[{slug:"ecommerce",label:"E-commerce"},{slug:"business",label:"Business tools"},{slug:"web",label:"Web design"}];
function safeText(value=""){return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))}
let projectViewMode="vertical";
function renderFilters(active="all"){
 if(!filters)return;
 filters.innerHTML='<button class="filter-chip '+(active==="all"?"active":"")+'" data-filter="all">All projects</button>'+
  categories.map(c=>'<button class="filter-chip '+(active===c.slug?"active":"")+'" data-filter="'+safeText(c.slug)+'">'+safeText(c.label)+'</button>').join("")+
  '<div class="project-view-toggle" role="group" aria-label="Cara menampilkan proyek">'+
   '<button type="button" class="project-view-button '+(projectViewMode==="vertical"?"active":"")+'" data-project-view="vertical" aria-label="Tampilkan proyek ke bawah" aria-pressed="'+(projectViewMode==="vertical")+'" title="Scroll ke bawah"><span aria-hidden="true">↓</span></button>'+
   '<button type="button" class="project-view-button '+(projectViewMode==="horizontal"?"active":"")+'" data-project-view="horizontal" aria-label="Geser proyek ke samping" aria-pressed="'+(projectViewMode==="horizontal")+'" title="Geser kanan-kiri"><span aria-hidden="true">↔</span></button>'+
  '</div>';
}
let projectCardSlideTimers=[];
function initProjectCardAutoSlides(){
 projectCardSlideTimers.forEach(timer=>clearInterval(timer));projectCardSlideTimers=[];
 if(!grid)return;
 grid.querySelectorAll(".project-gallery.swipe").forEach(track=>{
  const slides=track.querySelectorAll("img");if(slides.length<2)return;
  const timer=setInterval(()=>{
   if(document.hidden||!track.isConnected||!track.clientWidth)return;
   const current=Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/track.clientWidth)));
   const next=(current+1)%slides.length;
   track.scrollTo({left:next*track.clientWidth,behavior:"smooth"});
  },5000);
  projectCardSlideTimers.push(timer);
 });
}
function renderProjects(category="all"){
 if(!grid)return;projectCardSlideTimers.forEach(timer=>clearInterval(timer));projectCardSlideTimers=[];grid.classList.toggle("is-horizontal",projectViewMode==="horizontal");const visible=projects.filter(p=>category==="all"||p.category===category);
 if(!visible.length){grid.innerHTML='<div class="empty-state">Belum ada project di kategori ini.</div>';return}
 grid.innerHTML=visible.map(p=>{
 const projectNumber=Math.max(1,projects.findIndex(item=>item.id===p.id)+1);
 const pics=p.images||[];const ratioClass=p.image_aspect_ratio==="9:16"?"ratio-9-16":p.image_aspect_ratio==="1:1"?"ratio-1-1":"ratio-16-9";let gallery="";
 if(pics.length)gallery='<div class="project-gallery swipe '+ratioClass+'" data-project-gallery="' + safeText(p.id) + '" aria-label="Galeri foto ' + safeText(p.name) + '">' + pics.map((src,i)=>'<img src="'+safeText(src)+'" alt="'+safeText(p.name)+' — foto '+(i+1)+'" loading="lazy">').join("") + '</div><button class="project-preview-trigger" type="button" data-preview-id="'+safeText(p.id)+'">Preview foto</button>';
 else gallery='<div class="project-art"><span class="art-label">'+safeText(p.categoryLabel)+'</span><span class="art-monogram">'+safeText(p.art||p.name.slice(0,3).toUpperCase())+'</span></div>';
 const descriptionParts=String(p.description||"").split(/\r?\n/).map(line=>line.trim()).filter(Boolean);const cardParts=descriptionParts.filter(line=>line!=="Panduan Penggunaan DashboardOwner");const cardDescription=cardParts[0]||"";const hasMoreDescription=descriptionParts.length>1;
 return '<article class="project-card">'+gallery+'<div class="project-info"><div class="project-meta"><span>'+safeText(p.categoryLabel)+'</span><span class="project-status">'+safeText(p.status)+'</span></div>'+(p.show_price&&p.price_min!=null&&p.price_max!=null?'<div class="project-price"><span>Price</span><strong>'+new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(p.price_min)+' – '+new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(p.price_max)+'</strong></div>':'')+'<h3>'+safeText(p.name)+'</h3>'+(cardDescription?'<div class="project-description-preview"><p>'+safeText(cardDescription.length>190?cardDescription.slice(0,190).trimEnd()+"…":cardDescription)+'</p>'+(hasMoreDescription?'<button class="description-more" type="button" data-description-id="'+safeText(p.id)+'">Lihat seluruh deskripsi dan cara menggunakannya</button>':'')+'</div>':'')+'<div class="project-links">'+(p.url&&!p.is_private?'<a href="'+safeText(p.url)+'" target="_blank" rel="noopener">View project ↗</a>':(p.is_private?'<span class="project-status">Private project</span>':'<span class="project-status">Preview segera tersedia</span>'))+(p.show_admin_url&&p.admin_url?'<a class="admin-project-link" href="'+safeText(p.admin_url)+'" target="_blank" rel="noopener noreferrer">Admin panel ↗</a>':'')+(p.is_for_sale?'<a class="buy-website-link" href="https://wa.me/6285823538473?text='+encodeURIComponent("Halo LEOOSTORE.id, saya ingin membeli website ini: Project #"+projectNumber+" — "+p.name)+'" target="_blank" rel="noopener">Beli website ↗</a>':'')+'</div></div></article>'
 }).join("");
 if(projectViewMode==="horizontal")grid.scrollLeft=0;
 initProjectCardAutoSlides();
syncSelectedProjectCard();
}
function syncSelectedProjectCard(){
 if(!grid)return;
 const cards=[...grid.querySelectorAll(":scope > .project-card")];
 if(!cards.length)return;
 if(projectViewMode==="horizontal"){
  const center=grid.getBoundingClientRect().left+grid.clientWidth/2;
  let nearest=null,distance=Infinity;
  cards.forEach(card=>{const rect=card.getBoundingClientRect();const d=Math.abs(rect.left+rect.width/2-center);if(d<distance){distance=d;nearest=card}});
  cards.forEach(card=>card.classList.toggle("is-selected",card===nearest));
 }else{
  const selected=grid.querySelector(":scope > .project-card.is-selected");
  cards.forEach(card=>card.classList.toggle("is-selected",card===selected));
 }
}
let projectSelectionFrame=0;
grid?.addEventListener("scroll",()=>{
 if(projectViewMode!=="horizontal"||projectSelectionFrame)return;
 projectSelectionFrame=requestAnimationFrame(()=>{projectSelectionFrame=0;syncSelectedProjectCard()});
},{passive:true});
grid?.addEventListener("click",event=>{
 const card=event.target.closest("#projectGrid > .project-card");
 if(!card)return;
 if(projectViewMode==="vertical"){
  grid.querySelectorAll(":scope > .project-card").forEach(item=>item.classList.toggle("is-selected",item===card));
 }else syncSelectedProjectCard();
});
async function loadPublicProjects(){try{
 if(!db)throw new Error("Supabase SDK gagal dimuat. Periksa koneksi CDN atau refresh halaman.");
 const [projectResult,categoryResult]=await Promise.all([
 db.from("portfolio_projects").select("id,name,category,category_label,description,status,url,admin_url,show_admin_url,image_path,image_paths,image_aspect_ratio,is_private,is_for_sale,price_min,price_max,show_price,sort_order").eq("is_published",true).order("sort_order").order("created_at",{ascending:false}),
 db.from("portfolio_categories").select("slug,label,sort_order").eq("is_active",true).order("sort_order").order("label")
 ]);
 if(projectResult.error)throw projectResult.error;
 if(categoryResult.error)throw categoryResult.error;
 if(categoryResult.data?.length)categories=categoryResult.data;
 projects=(projectResult.data||[]).map(p=>{const paths=p.image_paths?.length?p.image_paths:(p.image_path?[p.image_path]:[]);return {...p,categoryLabel:p.category_label||categories.find(c=>c.slug===p.category)?.label||p.category,art:p.name.slice(0,3).toUpperCase(),images:paths.map(path=>db.storage.from("portfolio-projects").getPublicUrl(path).data.publicUrl)}});
 renderFilters("all");renderProjects("all");
 }catch(error){console.error("Portfolio Supabase load failed:",error);if(grid)grid.innerHTML='<div class="empty-state" role="alert">Data portfolio belum berhasil dimuat. Periksa koneksi lalu <button type="button" id="retryPortfolioLoad" class="text-link">coba lagi</button>.</div>';document.querySelector("#retryPortfolioLoad")?.addEventListener("click",loadPublicProjects)}}
filters?.addEventListener("click",event=>{const button=event.target.closest("[data-filter]");if(!button)return;filters.querySelectorAll(".filter-chip").forEach(chip=>chip.classList.toggle("active",chip===button));renderProjects(button.dataset.filter)});
filters?.addEventListener("click",event=>{
 const button=event.target.closest("[data-project-view]");
 if(!button)return;
 projectViewMode=button.dataset.projectView==="horizontal"?"horizontal":"vertical";
 filters.querySelectorAll("[data-project-view]").forEach(control=>{
  const active=control===button;
  control.classList.toggle("active",active);
  control.setAttribute("aria-pressed",String(active));
 });
 grid?.classList.toggle("is-horizontal",projectViewMode==="horizontal");
 if(projectViewMode==="horizontal"&&grid){grid.scrollLeft=0;grid.scrollTo({left:0,behavior:"auto"});}
 requestAnimationFrame(()=>syncSelectedProjectCard());
});
menuToggle?.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open))});
mainNav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{mainNav.classList.remove("open");menuToggle?.setAttribute("aria-expanded","false")}));

const descriptionModal=document.querySelector("#descriptionModal"),descriptionModalTitle=document.querySelector("#descriptionModalTitle"),descriptionModalBody=document.querySelector("#descriptionModalBody");
const projectPreviewModal=document.querySelector("#projectPreviewModal"),projectPreviewTrack=document.querySelector("#projectPreviewTrack"),projectPreviewCount=document.querySelector("#projectPreviewCount");
let projectPreviewTimer=null,projectPreviewActiveProject=null;
function closeProjectPreview(){if(projectPreviewTimer){clearInterval(projectPreviewTimer);projectPreviewTimer=null}if(projectPreviewModal){projectPreviewModal.hidden=true;document.body.classList.remove("modal-open")}projectPreviewActiveProject=null}
function openProjectPreview(project){if(!projectPreviewModal||!projectPreviewTrack||!project?.images?.length)return;closeProjectPreview();projectPreviewActiveProject=project;projectPreviewTrack.innerHTML=project.images.map((src,i)=>'<div class="project-preview-slide"><img src="'+safeText(src)+'" alt="'+safeText(project.name)+' — foto '+(i+1)+'"></div>').join("");projectPreviewTrack.scrollLeft=0;projectPreviewCount.textContent="1 / "+project.images.length;projectPreviewModal.hidden=false;document.body.classList.add("modal-open");if(project.images.length>1){projectPreviewTimer=setInterval(()=>{if(projectPreviewModal.hidden||!projectPreviewActiveProject)return;const count=projectPreviewTrack.children.length;const current=Math.round(projectPreviewTrack.scrollLeft/projectPreviewTrack.clientWidth);const next=(current+1)%count;projectPreviewTrack.scrollTo({left:next*projectPreviewTrack.clientWidth,behavior:"smooth"});projectPreviewCount.textContent=(next+1)+" / "+count},5000)}}
projectPreviewTrack?.addEventListener("scroll",()=>{if(!projectPreviewActiveProject)return;const count=projectPreviewTrack.children.length;const current=Math.max(0,Math.min(count-1,Math.round(projectPreviewTrack.scrollLeft/projectPreviewTrack.clientWidth)));projectPreviewCount.textContent=(current+1)+" / "+count},{passive:true});
document.querySelector("#projectPreviewClose")?.addEventListener("click",closeProjectPreview);
projectPreviewModal?.addEventListener("click",event=>{if(event.target===projectPreviewModal)closeProjectPreview()});
document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeDescriptionModal();closeProjectPreview()}});
grid?.addEventListener("click",event=>{const previewButton=event.target.closest("[data-preview-id]");if(previewButton){const project=projects.find(p=>String(p.id)===previewButton.dataset.previewId);if(project)openProjectPreview(project);return}const button=event.target.closest("[data-description-id]");if(!button)return;const project=projects.find(p=>String(p.id)===button.dataset.descriptionId);if(!project)return;descriptionModalTitle.textContent=project.name;descriptionModalBody.textContent=project.description||"";descriptionModal.hidden=false;document.body.classList.add("modal-open")});
function closeDescriptionModal(){if(descriptionModal){descriptionModal.hidden=true;document.body.classList.remove("modal-open")}}
document.querySelector("#descriptionModalClose")?.addEventListener("click",closeDescriptionModal);
descriptionModal?.addEventListener("click",event=>{if(event.target===descriptionModal)closeDescriptionModal()});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeDescriptionModal()});
const testimonialPublicList=document.querySelector("#testimonialPublicList");
const homeTestimonialsGrid=document.querySelector("#homeTestimonialsGrid");
if((testimonialPublicList||homeTestimonialsGrid)&&window.supabase){
 const publicDb=window.supabase.createClient("https://bxsvpwgaeeocpefaukkq.supabase.co","sb_publishable_7pAX9I2gbAGPNoHcboD-8w_v5vZbsKx");
 const testimonialQuery=publicDb.from("portfolio_testimonials").select("client_name,client_role,company,content,rating,image_paths,video_paths,created_at").eq("is_published",true).order("sort_order").order("created_at",{ascending:false});
 testimonialQuery.then(({data,error})=>{
  const empty='<div class="testimonial-page-card"><span class="quote-mark">“</span><p>Testimonials from real project collaborations will appear here.</p><small>We only publish feedback with client permission.</small></div>';
  if(error){console.warn("Could not load public testimonials:",error);if(testimonialPublicList)testimonialPublicList.innerHTML=empty;if(homeTestimonialsGrid)homeTestimonialsGrid.innerHTML=empty;return}
  if(!data?.length){if(testimonialPublicList)testimonialPublicList.innerHTML=empty;if(homeTestimonialsGrid)homeTestimonialsGrid.innerHTML=empty;return}
  const card=t=>{const media=[...(t.image_paths||[]).map(path=>({type:"image",url:publicDb.storage.from("portfolio-projects").getPublicUrl(path).data.publicUrl})),...(t.video_paths||[]).map(path=>({type:"video",url:publicDb.storage.from("portfolio-projects").getPublicUrl(path).data.publicUrl}))];const gallery=media.length?'<div class="testimonial-media-track" aria-label="Galeri media testimoni">'+media.map((m,i)=>m.type==="image"?'<div class="testimonial-media-slide testimonial-photo-slide"><img src="'+m.url+'" alt="Foto testimoni '+(i+1)+'" loading="lazy"></div>':'<div class="testimonial-media-slide"><div class="brand-video-player"><video src="'+m.url+'" playsinline preload="metadata"></video><div class="brand-video-overlay"><button type="button" class="brand-video-bigplay" aria-label="Putar video">▶</button></div><div class="brand-video-controls"><button type="button" class="brand-video-toggle" aria-label="Putar video">▶</button><span class="brand-video-time">0:00 / 0:00</span><input class="brand-video-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Posisi video"><button type="button" class="brand-video-mute" aria-label="Matikan suara">♫</button><button type="button" class="brand-video-full" aria-label="Layar penuh">⛶</button></div></div></div>').join("")+'</div>':'';return '<article class="testimonial-page-card"><span class="quote-mark">“</span>'+gallery+'<div class="testimonial-stars">'+("★".repeat(Math.max(1,Math.min(5,Number(t.rating)||5))))+'</div><p>'+safeText(t.content)+'</p><small>'+safeText(t.client_name)+(t.client_role?" · "+safeText(t.client_role):"")+(t.company?" · "+safeText(t.company):"")+'</small></article>'};
  if(testimonialPublicList)testimonialPublicList.innerHTML=data.map(card).join("");
  if(homeTestimonialsGrid)homeTestimonialsGrid.innerHTML=data.slice(0,3).map(card).join("");
  initBrandedVideoPlayers(testimonialPublicList);
  initBrandedVideoPlayers(homeTestimonialsGrid);
  initTestimonialAutoSlides(testimonialPublicList);
  initTestimonialAutoSlides(homeTestimonialsGrid);
 });
}

function initTestimonialAutoSlides(root){
 if(!root)return;
 root.querySelectorAll(".testimonial-media-track").forEach(track=>{
  if(track.dataset.autoReady)return;track.dataset.autoReady="1";
  const slides=()=>Array.from(track.querySelectorAll(".testimonial-media-slide"));
  let timer=null,pausedByUser=false;
  const activeIndex=()=>{const list=slides();if(!list.length)return 0;const width=track.clientWidth+10;return Math.max(0,Math.min(list.length-1,Math.round(track.scrollLeft/width)))};
  const stop=()=>{if(timer){clearInterval(timer);timer=null}};
  const start=()=>{stop();if(slides().length<2)return;timer=setInterval(()=>{if(document.hidden||pausedByUser)return;const list=slides();if(list.some(slide=>{const v=slide.querySelector("video");return v&&!v.paused&&!v.ended}))return;const next=(activeIndex()+1)%list.length;track.scrollTo({left:next*(track.clientWidth+10),behavior:"smooth"})},5000)};
  track.addEventListener("pointerdown",()=>{pausedByUser=true;stop()},{passive:true});
  track.addEventListener("touchstart",()=>{pausedByUser=true;stop()},{passive:true});
  track.addEventListener("pointerup",()=>{setTimeout(()=>{pausedByUser=false;start()},1200)},{passive:true});
  track.addEventListener("touchend",()=>{setTimeout(()=>{pausedByUser=false;start()},1200)},{passive:true});
  track.addEventListener("wheel",()=>{pausedByUser=true;stop();setTimeout(()=>{pausedByUser=false;start()},1800)},{passive:true});
  track.querySelectorAll("video").forEach(video=>{video.addEventListener("play",stop);video.addEventListener("pause",start);video.addEventListener("ended",start)});
  start();
 });
}
function initBrandedVideoPlayers(root){
 if(!root)return;
 root.querySelectorAll(".brand-video-player").forEach(player=>{
  if(player.dataset.ready)return;player.dataset.ready="1";
  const video=player.querySelector("video"),play=player.querySelector(".brand-video-toggle"),big=player.querySelector(".brand-video-bigplay"),time=player.querySelector(".brand-video-time"),seek=player.querySelector(".brand-video-seek"),mute=player.querySelector(".brand-video-mute"),full=player.querySelector(".brand-video-full");
  const fmt=n=>{if(!Number.isFinite(n))return "0:00";const m=Math.floor(n/60),s=Math.floor(n%60);return m+":"+String(s).padStart(2,"0")};
  const update=()=>{const d=Number.isFinite(video.duration)?video.duration:0;time.textContent=fmt(video.currentTime)+" / "+(d?fmt(d):"--:--");seek.value=d?String(Math.round(video.currentTime/d*1000)):"0";play.textContent=video.paused?"▶":"Ⅱ";play.setAttribute("aria-label",video.paused?"Putar video":"Jeda video");big.hidden=!video.paused;player.classList.toggle("is-playing",!video.paused);};
  const toggle=()=>{if(video.paused)video.play().catch(()=>{});else video.pause()};
  play.addEventListener("click",toggle);big.addEventListener("click",toggle);
  video.addEventListener("click",toggle);video.addEventListener("play",update);video.addEventListener("pause",update);video.addEventListener("timeupdate",update);video.addEventListener("loadedmetadata",update);video.addEventListener("ended",update);
  seek.addEventListener("input",()=>{if(video.duration)video.currentTime=video.duration*(Number(seek.value)/1000)});
  video.muted=false;video.defaultMuted=false;video.volume=1;const syncSound=()=>{mute.textContent=video.muted?"×♫":"♫";mute.setAttribute("aria-label",video.muted?"Nyalakan suara":"Matikan suara");mute.title=video.muted?"Suara mati":"Suara aktif"};mute.addEventListener("click",()=>{video.muted=!video.muted;syncSound()});syncSound();
  const isPlayerFullscreen=()=>document.fullscreenElement===player||document.webkitFullscreenElement===player;
  const syncFullscreenButton=()=>{const active=isPlayerFullscreen();full.textContent=active?"⛶":"⛶";full.setAttribute("aria-label",active?"Keluar dari layar penuh":"Layar penuh");full.title=active?"Keluar dari layar penuh":"Layar penuh"};
  full.addEventListener("click",async()=>{try{if(isPlayerFullscreen()){if(document.exitFullscreen)await document.exitFullscreen();else if(document.webkitExitFullscreen)document.webkitExitFullscreen();return}if(player.requestFullscreen){await player.requestFullscreen()}else if(video.webkitEnterFullscreen){video.webkitEnterFullscreen()}}catch(error){console.warn("Fullscreen tidak tersedia di browser ini:",error)}});
  document.addEventListener("fullscreenchange",syncFullscreenButton);
  document.addEventListener("webkitfullscreenchange",syncFullscreenButton);
  syncFullscreenButton();
  update();
 });
}
const defaultWebsitePackages=[
 {id:"basic",name:"Basic",price:995000,description:"Paket website sederhana untuk memulai kehadiran digital bisnis Anda.",features:["Landing page 1 halaman","Domain .my.id / .biz.id (1 tahun)","Hosting 500MB–1GB (shared)","Mobile friendly (responsive)"],enabled:true},
 {id:"standard",name:"Standard",price:1995000,description:"Paket website profesional dengan ruang lebih luas untuk kebutuhan bisnis.",features:["Hingga 5 halaman website","Domain .com / .id (1 tahun)","Hosting 1GB–2GB (shared)","Responsive design","Formulir kontak / WhatsApp"],enabled:true},
 {id:"premium",name:"Premium",price:3495000,description:"Solusi website lengkap dengan fitur yang dapat disesuaikan.",features:["Hingga 10 halaman website","Domain .com / .id (1 tahun)","Hosting 2GB–5GB (shared)","Custom UI/UX","Dashboard admin","Optimasi SEO dasar"],enabled:true}
];
function formatPackagePrice(value){return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(value)||0)}
function renderWebsitePackages(packages){
 const track=document.querySelector("#packageTrack"),dots=document.querySelector("#packageDots");if(!track)return;
 const visible=(Array.isArray(packages)?packages:defaultWebsitePackages).filter(p=>p.enabled!==false);
 if(!visible.length){track.innerHTML='<div class="package-empty">Paket website belum tersedia.</div>';if(dots)dots.innerHTML="";return}
 track.innerHTML=visible.map((p,i)=>'<article class="package-card '+(i===1?'is-featured':'')+'" data-package-card="'+safeText(p.id||i)+'"><div class="package-card-top"><span class="package-kicker">WEBSITE PACKAGE</span>'+(i===1?'<span class="package-popular">POPULAR</span>':'')+'</div><h3>'+safeText(p.name||"Website")+'</h3><div class="package-price">'+formatPackagePrice(p.price)+'</div><p class="package-description">'+safeText(p.description||"")+'</p><div class="package-divider"></div><ul class="package-features">'+(Array.isArray(p.features)?p.features:[]).map(x=>'<li>'+safeText(x)+'</li>').join("")+'</ul><button class="package-detail-toggle" type="button" aria-expanded="false">Lihat Detail <span>⌄</span></button><div class="package-detail-extra" hidden><p>'+safeText(p.description||"Hubungi kami untuk detail paket.")+'</p><small>Fitur dan kebutuhan tambahan dapat dibicarakan sebelum pengerjaan.</small></div><a class="package-order" href="https://wa.me/6285823538473?text='+encodeURIComponent("Halo LEOOSTORE.id, saya ingin konsultasi paket "+(p.name||"website")+". Mohon info lebih lanjut.")+'" target="_blank" rel="noopener">Pesan Sekarang <span>↗</span></a></article>').join("");
 if(dots)dots.innerHTML=visible.map((p,i)=>'<button type="button" class="package-dot '+(i===0?'active':'')+'" data-package-dot="'+i+'" aria-label="Lihat paket '+safeText(p.name)+'"></button>').join("");
 const update=()=>{const cards=[...track.querySelectorAll(".package-card")];if(!cards.length)return;const center=track.scrollLeft+track.clientWidth/2;let best=0,dist=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft+card.offsetWidth/2-center);if(d<dist){dist=d;best=i}});cards.forEach((card,i)=>card.classList.toggle("is-centered",i===best));dots?.querySelectorAll(".package-dot").forEach((dot,i)=>dot.classList.toggle("active",i===best))};
 track.onscroll=()=>{if(track._packageFrame)return;track._packageFrame=requestAnimationFrame(()=>{track._packageFrame=0;update()})};
 dots?.querySelectorAll("[data-package-dot]").forEach(dot=>dot.addEventListener("click",()=>{const card=track.querySelectorAll(".package-card")[Number(dot.dataset.packageDot)];card?.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"})}));
 track.querySelectorAll(".package-detail-toggle").forEach(btn=>btn.addEventListener("click",()=>{const extra=btn.nextElementSibling,open=extra.hidden;extra.hidden=!open;btn.setAttribute("aria-expanded",String(open));btn.innerHTML=open?'Tutup Detail <span>⌃</span>':'Lihat Detail <span>⌄</span>'}));
 track.querySelectorAll(".package-card").forEach(card=>{
  card.tabIndex=0;
  card.setAttribute("role","group");
  card.setAttribute("aria-label","Pilih paket "+(card.querySelector("h3")?.textContent||"website"));
  card.addEventListener("click",event=>{
   if(event.target.closest("a"))return;
   track.querySelectorAll(".package-card").forEach(item=>item.classList.remove("is-selected"));
   card.classList.add("is-selected");
   track.querySelectorAll(".package-card").forEach(item=>item.setAttribute("aria-pressed",String(item===card)));
   card.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"});
  });
  card.addEventListener("keydown",event=>{
   if(event.target!==card)return;
   if(event.key==="Enter"||event.key===" "){event.preventDefault();card.click()}
  });
 });

 update();requestAnimationFrame(()=>{const first=track.querySelector(".package-card");if(first)track.scrollLeft=0;update()});
}
async function loadPublicPackages(){try{if(!db){renderWebsitePackages(defaultWebsitePackages);return}const {data,error}=await db.from("portfolio_site_settings").select("website_packages").eq("id",1).maybeSingle();if(error)throw error;renderWebsitePackages(Array.isArray(data?.website_packages)?data.website_packages:defaultWebsitePackages)}catch(error){console.warn("Website packages unavailable:",error);renderWebsitePackages(defaultWebsitePackages)}}
(function initPackageNavigation(){const track=document.querySelector("#packageTrack");if(!track)return;document.querySelector(".package-prev")?.addEventListener("click",()=>track.scrollBy({left:-Math.min(380,track.clientWidth*.8),behavior:"smooth"}));document.querySelector(".package-next")?.addEventListener("click",()=>track.scrollBy({left:Math.min(380,track.clientWidth*.8),behavior:"smooth"}));})();
async function loadPublicSiteSettings(){try{if(!db)return;const {data,error}=await db.from("portfolio_site_settings").select("clients_count,custom_title,custom_description,benefits").eq("id",1).maybeSingle();if(error)throw error;if(!data)return;const count=document.querySelector("#heroClientCount");if(count){count.textContent=Number(data.clients_count||0).toLocaleString("id-ID")+"+";count.dispatchEvent(new Event("hero-count-ready"));}const title=document.querySelector(".hero-proof-card:nth-child(2) b");if(title&&data.custom_title)title.textContent=data.custom_title;const desc=document.querySelector(".hero-proof-card:nth-child(2) small");if(desc&&data.custom_description)desc.textContent=data.custom_description;const list=document.querySelector("#heroBenefitList");const benefitItems=Array.isArray(data.benefits)?data.benefits:(Array.isArray(data.benefits?.items)?data.benefits.items:[]);if(list&&benefitItems.length){list.innerHTML=benefitItems.map(item=>"<li>"+safeText(item)+"</li>").join("");list.className="benefit-animation-"+(data.benefits?.animation||"none")}}catch(error){console.warn("Hero settings unavailable:",error)}}
const year=document.querySelector("#year");if(year)year.textContent=new Date().getFullYear();loadPublicProjects();loadPublicSiteSettings();loadPublicPackages();
/* Tap testimonial photos to view the original ratio at viewport size */
(function initTestimonialMediaLightbox(){
 const roots=[document.querySelector("#testimonialPublicList"),document.querySelector("#homeTestimonialsGrid")].filter(Boolean);
 if(!roots.length)return;
 const modal=document.createElement("div");
 modal.className="media-lightbox";modal.hidden=true;modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","Preview media");
 modal.innerHTML='<div class="media-lightbox-inner"><button type="button" class="media-lightbox-close" aria-label="Tutup preview">×</button><div class="media-lightbox-content"></div></div>';
 document.body.appendChild(modal);
 const content=modal.querySelector(".media-lightbox-content");
 const close=()=>{modal.hidden=true;content.replaceChildren();document.body.classList.remove("modal-open")};
 modal.querySelector(".media-lightbox-close").addEventListener("click",close);
 modal.addEventListener("click",e=>{if(e.target===modal)close()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close()});
 roots.forEach(root=>root.addEventListener("click",e=>{
  const img=e.target.closest(".testimonial-photo-slide img");if(!img)return;
  const full=document.createElement("img");full.src=img.currentSrc||img.src;full.alt=img.alt||"Foto testimoni";
  content.replaceChildren(full);modal.hidden=false;document.body.classList.add("modal-open");
 }));
})();


/* Hero motion: reveal on entry, count-up from the live Supabase value */
(function initPortfolioMotion(){
 const hero=document.querySelector(".hero");
 if(!hero||!("IntersectionObserver" in window))return;
 document.documentElement.classList.add("motion-enabled");
 const revealTargets=[...hero.querySelectorAll(".hero-proof-card,.hero-proof-benefits,.hero-note,.hero-visual")];
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   const target=entry.target;target.classList.add("is-visible");
   if(target.matches(".hero-client-proof"))animateClientCount();
   observer.unobserve(target);
  });
 },{threshold:.18});
 revealTargets.forEach(target=>observer.observe(target));
 const count=document.querySelector("#heroClientCount");
 let countAnimated=false,countRunning=false;
 function animateClientCount(){
  if(!count||countAnimated||countRunning)return;
  const target=Number(String(count.textContent).replace(/[^0-9]/g,""))||0;
  if(target<=0)return;
  countAnimated=true;countRunning=true;
  const duration=1100,start=performance.now();
  function frame(now){
   const progress=Math.min(1,(now-start)/duration),eased=1-Math.pow(1-progress,3);
   count.textContent=Math.round(target*eased).toLocaleString("id-ID")+"+";
   if(progress<1)requestAnimationFrame(frame);else countRunning=false;
  }
  count.textContent="0+";requestAnimationFrame(frame);
 }
 if(count){
  count.addEventListener("hero-count-ready",()=>{
   if(count.closest(".hero-client-proof")?.classList.contains("is-visible"))animateClientCount();
  });
 }
})();


/* Hold-to-press photo feedback; restore as soon as the pointer is released */
(function initPhotoPressFeedback(){
 const roots=[document.querySelector("#projectGrid"),document.querySelector("#homeTestimonialsGrid"),document.querySelector("#testimonialPublicList")].filter(Boolean);
 let pressedImage=null;
 const release=()=>{if(pressedImage){pressedImage.classList.remove("photo-pressed");pressedImage=null}};
 roots.forEach(root=>root.addEventListener("pointerdown",event=>{
  const img=event.target.closest(".project-art img,.project-gallery img,.testimonial-photo-slide img");
  if(!img||event.pointerType==="mouse")return;
  release();
  pressedImage=img;
  img.classList.add("photo-pressed");
 },{passive:true}));
 document.addEventListener("pointerup",release,{passive:true});
 document.addEventListener("pointercancel",release,{passive:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)release()});
})();


/* Interactive explanations for each technology skill. */
(()=> {
 const descriptions = {
  "Python": ["Bahasa pemrograman serbaguna yang mudah dibaca dan sering digunakan untuk otomasi, pengolahan data, scripting, serta pengembangan backend.", "Membuat script untuk mengolah data atau mengotomatisasi pekerjaan."],
  "JavaScript": ["Bahasa pemrograman yang membuat halaman web menjadi interaktif. JavaScript juga dapat berjalan di server melalui runtime seperti Node.js.", "Menangani interaksi halaman, validasi form, dan komunikasi dengan API."],
  "HTML": ["Standar markup untuk menyusun struktur dan konten halaman web, seperti heading, paragraf, gambar, formulir, dan bagian halaman.", "Menyusun struktur halaman website dan elemen checkout."],
  "CSS": ["Bahasa stylesheet untuk mengatur tampilan website, termasuk warna, tipografi, layout, responsivitas, dan animasi.", "Membuat tampilan website responsif untuk ponsel dan desktop."],
  "Supabase": ["Platform backend berbasis PostgreSQL yang menyediakan database, autentikasi, API, dan penyimpanan file.", "Menyimpan data project serta mengelola gambar melalui Storage."],
  "SQL": ["Bahasa untuk membaca, menambahkan, memperbarui, dan menghapus data dalam database relasional seperti PostgreSQL.", "Mengelola data produk, pesanan, dan informasi project."],
  "Backend": ["Bagian aplikasi yang berjalan di sisi server. Backend menangani logika bisnis, pemrosesan data, autentikasi, dan komunikasi dengan database atau layanan lain.", "Membuat endpoint API dan memproses permintaan dari frontend."],
  "Cloudflare": ["Platform jaringan dan cloud yang menyediakan layanan seperti Workers untuk menjalankan kode serverless, D1 sebagai database, serta Pages untuk deployment web.", "Menjalankan backend API dengan Cloudflare Workers."],
  "GitHub": ["Platform untuk menyimpan repository Git, melacak perubahan kode, bekerja dengan branch, dan berkolaborasi dalam pengembangan software.", "Mengelola source code dan riwayat perubahan project."],
  "Node.js": ["Runtime JavaScript yang memungkinkan kode JavaScript dijalankan di luar browser, termasuk untuk membangun server dan layanan backend.", "Menjalankan tool pengembangan dan aplikasi berbasis JavaScript di lingkungan server."],
  "npm": ["Node Package Manager, alat untuk memasang, memperbarui, dan mengelola package atau library JavaScript dalam sebuah project.", "Mengelola dependensi project dan menjalankan script pengembangan."],
  "Git": ["Sistem version control untuk merekam perubahan kode, membandingkan versi, serta mengembalikan project ke kondisi sebelumnya.", "Mencatat perubahan kode dan mengelola riwayat pengembangan."],
  "REST API": ["Pola komunikasi antaraplikasi melalui HTTP dengan endpoint dan metode seperti GET, POST, PUT, serta DELETE.", "Menghubungkan frontend dengan backend dan layanan eksternal."],
  "Cloudflare Workers": ["Platform serverless untuk menjalankan kode backend di jaringan Cloudflare tanpa mengelola server sendiri.", "Menjalankan endpoint backend dan logika pemrosesan pesanan."],
  "Cloudflare D1": ["Database SQL serverless dari Cloudflare yang menggunakan SQLite dan dapat diakses dari aplikasi Workers.", "Menyimpan dan membaca data aplikasi melalui backend Workers."],
  "Supabase Storage": ["Layanan penyimpanan file dari Supabase untuk mengelola aset seperti gambar dan dokumen dengan bucket.", "Menyimpan gambar produk atau aset website."],
  "Midtrans": ["Payment gateway yang menyediakan integrasi pembayaran digital melalui berbagai metode pembayaran.", "Menghubungkan proses checkout dengan pembayaran online."],
  "Web Push": ["Teknologi notifikasi web yang memungkinkan website mengirim pemberitahuan ke perangkat pengguna dengan izin mereka.", "Mengirim pemberitahuan status pesanan kepada pelanggan."],
  "Wrangler": ["Command-line interface resmi untuk mengembangkan, menguji, dan melakukan deployment aplikasi Cloudflare Workers.", "Mengelola konfigurasi dan deployment backend Cloudflare."]

 };
 const modal=document.getElementById("skillInfoModal");
 const title=document.getElementById("skillInfoTitle");
 const desc=document.getElementById("skillInfoDescription");
 const example=document.getElementById("skillInfoExample");
 const close=()=>{if(modal){modal.hidden=true;document.body.classList.remove("modal-open")}};
 document.querySelector(".tech-hero-visual")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-skill-info]");
  if(!button||!modal)return;
  const name=button.dataset.skillInfo, info=descriptions[name];
  if(!info)return;
  title.textContent=name;desc.textContent=info[0];example.textContent=info[1];
  modal.hidden=false;document.body.classList.add("modal-open");
 });
 document.getElementById("skillInfoClose")?.addEventListener("click",close);
 modal?.addEventListener("click",event=>{if(event.target===modal)close()});
 document.addEventListener("keydown",event=>{if(event.key==="Escape")close()});
})();


/* Staggered expand/collapse for the additional technology cards. */
(()=> {
 const extra=document.getElementById("techExtraGrid");
 const button=document.getElementById("techShowAll");
 if(!extra||!button)return;
 let expanded=false;
 extra.style.maxHeight="0px";
 button.addEventListener("click",()=>{
  expanded=!expanded;
  button.setAttribute("aria-expanded",String(expanded));
  button.innerHTML=expanded
   ? 'Sembunyikan <span aria-hidden="true">⌃</span>'
   : 'Lihat semuanya <span aria-hidden="true">⌄</span>';
  if(expanded){
   extra.inert=false;
   extra.setAttribute("aria-hidden","false");
   extra.classList.add("is-expanded");
   extra.style.maxHeight=extra.scrollHeight+"px";
  }else{
   extra.style.maxHeight=extra.scrollHeight+"px";
   requestAnimationFrame(()=>{
    extra.classList.remove("is-expanded");
    extra.style.maxHeight="0px";
   });
   extra.inert=true;
   extra.setAttribute("aria-hidden","true");
  }
 });
 extra.addEventListener("transitionend",event=>{
  if(event.propertyName!=="max-height")return;
  if(expanded)extra.style.maxHeight="none";
 });
})();

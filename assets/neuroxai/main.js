document.querySelectorAll('.bio-open,.read,.zoom').forEach(button => {
  button.onclick = () => document.getElementById('d-' + (button.dataset.id || 'bio')).showModal();
});
document.querySelectorAll('dialog').forEach(d => d.onclick = e => { if(e.target === d)d.close() });


const list=document.getElementById('newstape')
if(list){
 const button=document.querySelector('.allnews')
 const label=button.textContent
 function matchHeight(){
   const neighbor=document.querySelector('.recognition ul')
   list.style.setProperty('--room',innerWidth>730?Math.round(neighbor.getBoundingClientRect().height)+'px':'206px')
 }
 new ResizeObserver(matchHeight).observe(document.querySelector('.recognition ul'))
 matchHeight()
 button.addEventListener('click',()=>{
  const open=list.classList.toggle('expanded')
  list.scrollTop=0
  button.setAttribute('aria-expanded',String(open))
  button.textContent=open?'Show less ↑':label
 })
}
function activateLanguage(lang){
 document.querySelectorAll('[data-language]').forEach(panel=>panel.hidden=panel.dataset.language!==lang)
 document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===lang)))
}
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>activateLanguage(button.dataset.lang)))
function readAnchor(){
 if(location.hash==='#zh-apply')activateLanguage('zh')
 if(location.hash==='#apply')activateLanguage('en')
}
readAnchor()
window.addEventListener('hashchange',readAnchor)
const filters=[...document.querySelectorAll('[data-topic-filter]')]
filters.forEach(btn=>btn.onclick=()=>{
 const topic=btn.dataset.topicFilter
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
 let count=0
 document.querySelectorAll('article[data-topic]').forEach(a=>{
   a.hidden=topic!=='all' && a.dataset.topic!==topic
   if(!a.hidden)count++
 })
 document.querySelectorAll('.yearblock').forEach(group=>{
   group.hidden=!group.querySelector('article:not([hidden])')
   document.querySelector('a[href="#'+group.id+'"]').hidden=group.hidden
 })
 document.querySelector('#resultCount').textContent=count+' papers'
})

function turn(button){
  const id=button.dataset.to
  button.closest('dialog').close()
  document.querySelector('.zoom[data-id="cover-'+id+'"]')?.focus({preventScroll:true})
  const target=document.getElementById('d-cover-'+id)
  target.showModal()
  target.scrollTop=0
  target.querySelector('[aria-label="'+button.getAttribute('aria-label')+'"]').focus({preventScroll:true})
}
document.querySelectorAll('[data-to]').forEach(b=>b.addEventListener('click',()=>turn(b)))
document.addEventListener('keydown',e=>{
  const which={ArrowRight:'Next',ArrowLeft:'Previous'}[e.key]
  if(!which)return
  const b=document.querySelector('dialog.enlarge[open] [aria-label="'+which+' milestone"]')
  if(b){e.preventDefault();turn(b)}
})

// Progressive enhancement: without scripting the two papers stay readable in order.
const spotlight=document.querySelector('.spotlight')
if(spotlight)setupSpotlight(spotlight)
function setupSpotlight(root){
 const slides=[...root.querySelectorAll('.feature')]
 const track=root.querySelector('.feature-track')
 const controls=root.querySelector('.feature-controls')
 const toggle=controls.querySelector('.rotation')
 const next=controls.querySelector('.slide-next')
 const prev=controls.querySelector('.slide-prev')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0, paused=reduced.matches, hover=false, timer, touch
 let visible=true
 function schedule(){
  clearTimeout(timer)
  toggle.toggleAttribute('data-paused',paused)
  toggle.title=paused?'Start automatic rotation':'Pause automatic rotation'
  toggle.setAttribute('aria-label',toggle.title)
  track.setAttribute('aria-live',paused?'polite':'off')
  if(!paused&&!hover&&visible&&!document.hidden&&!touch&&!track.contains(document.activeElement)){
   timer=setTimeout(()=>move(1,false),8000)
  }
 }
 function display(){
  slides.forEach((slide,i)=>{
   slide.inert=i!==current
   slide.setAttribute('aria-hidden',String(i!==current))
   slide.classList.toggle('is-active',i===current)
  })
  controls.querySelector('.position b').textContent=String(current+1).padStart(2,'0')
 }
 function move(direction,manual=true){
  const outgoing=slides[current]
  if(manual)paused=true
  if(outgoing.contains(document.activeElement))(direction>0?next:prev).focus({preventScroll:true})
  current=(current+direction+slides.length)%slides.length
  const incoming=slides[current]
  display()
  if(!reduced.matches&&incoming.animate){
   const options={duration:480,easing:'cubic-bezier(.25,.75,.25,1)'}
   for(const el of slides)el.getAnimations().forEach(animation=>animation.cancel())
   outgoing.animate([{visibility:'visible',transform:'translateX(0)'},{visibility:'visible',transform:'translateX('+(-direction*100)+'%)'}],options)
   incoming.animate([{transform:'translateX('+(direction*100)+'%)'},{transform:'translateX(0)'}],options)
  }
  schedule()
 }
 next.onclick=()=>move(1)
 prev.onclick=()=>move(-1)
 toggle.onclick=()=>{paused=!paused;schedule()}
 root.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  move(e.key==='ArrowRight'?1:-1)
 })
 root.addEventListener('mouseenter',()=>{hover=true;schedule()})
 root.addEventListener('mouseleave',()=>{hover=false;schedule()})
 root.addEventListener('focusin',e=>{
  if(e.target!==toggle||toggle.matches(':focus-visible'))paused=true
  schedule()
 })
 root.addEventListener('focusout',()=>queueMicrotask(schedule))
 track.addEventListener('touchstart',e=>{
  touch=e.touches.length===1?e.touches[0]:null
  schedule()
 },{passive:true})
 track.addEventListener('touchcancel',()=>{touch=null;schedule()},{passive:true})
 track.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX
  const dy=e.changedTouches[0].clientY-touch.clientY
  touch=null
  if(Math.abs(dx)>42&&Math.abs(dx)>1.5*Math.abs(dy))move(dx<0?1:-1)
  else schedule()
 },{passive:true})
 document.addEventListener('visibilitychange',schedule)
 reduced.addEventListener('change',()=>{if(reduced.matches)paused=true;schedule()})
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   schedule()
  }).observe(root)
 }
 root.setAttribute('data-ready','')
 controls.hidden=false
 display()
 schedule()
}

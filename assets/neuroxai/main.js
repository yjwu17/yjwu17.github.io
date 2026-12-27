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

export function bindDesktopNavigation(nav, signal) {
  if (!nav) return;
  const groups=[...nav.querySelectorAll('.nav-group')].map(group=>({
    group,trigger:group.querySelector('.nav-trigger'),panel:group.querySelector('.nav-dropdown'),
    links:[...group.querySelectorAll('[role=menuitem]')],
  }));
  let active, timer;
  const cancel=()=>window.clearTimeout(timer);
  const close=(restore=false)=>{
    cancel();
    if(!active)return;
    const {trigger,panel}=active.item;
    active=null;
    trigger.setAttribute('aria-expanded','false');
    if(restore)trigger.focus();
    panel.hidden=true;
  };
  const open=(item,pinned=false)=>{
    cancel();
    if(active?.item!==item)close();
    active={item,pinned};
    item.panel.hidden=false;
    item.trigger.setAttribute('aria-expanded','true');
  };

  for(const item of groups) {
    const {group,trigger,panel,links}=item;
    group.addEventListener('pointerenter',event=>{
      if(event.pointerType!=='mouse')return;
      cancel();
      if(active?.item===item||active?.pinned||active?.item.panel.contains(document.activeElement))return;
      timer=window.setTimeout(()=>open(item),100);
    },{signal});
    group.addEventListener('pointerleave',event=>{
      if(event.pointerType!=='mouse')return;
      cancel();
      if(active?.item===item&&!active.pinned&&!panel.contains(document.activeElement))timer=window.setTimeout(()=>close(),160);
    },{signal});
    trigger.addEventListener('click',()=>{
      if(active?.item===item)close();
      else open(item,true);
    },{signal});
    trigger.addEventListener('keydown',event=>{
      if(!['ArrowDown','ArrowUp'].includes(event.key))return;
      event.preventDefault();
      open(item,true);
      links[event.key==='ArrowUp'?links.length-1:0].focus();
    },{signal});
    panel.addEventListener('keydown',event=>{
      const index=links.indexOf(event.target);
      const target={Home:0,End:links.length-1,ArrowDown:(index+1)%links.length,ArrowUp:(index+links.length-1)%links.length};
      if(index<0||!Object.hasOwn(target,event.key))return;
      event.preventDefault();
      links[target[event.key]].focus();
    },{signal});
    group.addEventListener('focusout',event=>{
      if(active?.item===item&&!group.contains(event.relatedTarget))close();
    },{signal});
  }

  document.addEventListener('pointerdown',event=>{
    if(active&&!active.item.group.contains(event.target))close();
  },{signal});
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||!active)return;
    const inside=active.item.group.contains(document.activeElement);
    close(inside);
    if(inside)event.preventDefault();
  },{signal});
  matchMedia('(max-width: 1024px)').addEventListener('change',event=>{if(event.matches)close();},{signal});
  signal.addEventListener('abort',()=>close(),{once:true});
}

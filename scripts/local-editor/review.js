(function(){
 'use strict';
 const excluded='script,style,svg,[data-search-ignore],.doc-permalink,.mobile-table-label,.bp-mini-node,.bp-node-preview';
 function tokens(root,protectedRoots=[]){
  const result=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   if(node.parentElement?.closest(excluded)||protectedRoots.some(element=>element.contains(node)))continue;
   const roles=[];
   for(let parent=node.parentElement;parent&&parent!==root;parent=parent.parentElement){
    if(parent.matches('strong,b'))roles.push('strong');
    if(parent.matches('em,i'))roles.push('em');
    if(parent.matches('code'))roles.push('code');
    if(parent.matches('a[href]'))roles.push('link:'+parent.getAttribute('href'));
   }
   const style=roles.sort().join('|');
   for(const match of node.textContent.matchAll(/[\p{L}\p{N}_]+|[^\s]/gu))
    result.push({key:match[0]+'\u0000'+style,node,start:match.index,end:match.index+match[0].length});
  }
  return result;
 }
 function added(before,after){
  let first=0,lastBefore=before.length,lastAfter=after.length;
  while(first<lastBefore&&first<lastAfter&&before[first].key===after[first].key)first++;
  while(lastBefore>first&&lastAfter>first&&before[lastBefore-1].key===after[lastAfter-1].key){lastBefore--;lastAfter--;}
  const a=before.slice(first,lastBefore),b=after.slice(first,lastAfter);
  const common=new Set(),trace=[],v=new Map([[1,0]]),get=(map,key)=>map.get(key)??-Infinity;
  let complete=false;
  outer:for(let d=0;d<=Math.min(a.length+b.length,600);d++){
   trace.push(new Map(v));
   for(let k=-d;k<=d;k+=2){
    let x=k===-d||(k!==d&&get(v,k-1)<get(v,k+1))?get(v,k+1):get(v,k-1)+1;
    let y=x-k;
    while(x<a.length&&y<b.length&&a[x].key===b[y].key){x++;y++;}
    v.set(k,x);
    if(x>=a.length&&y>=b.length){
     let cx=a.length,cy=b.length;
     for(let depth=trace.length-1;depth>=0;depth--){
      const previous=trace[depth],diagonal=cx-cy;
      const pk=diagonal===-depth||(diagonal!==depth&&get(previous,diagonal-1)<get(previous,diagonal+1))?diagonal+1:diagonal-1;
      const px=get(previous,pk),py=px-pk;
      while(cx>px&&cy>py){common.add(cy-1);cx--;cy--;}
      if(depth===0)break;
      if(cx===px)cy--;else cx--;
     }
     complete=true;break outer;
    }
   }
  }
  if(!complete){
   // Bounded fallback: keep exact unchanged text-node sequences unmarked.
   const oldChunks=new Set(before.map(t=>t.node).filter((n,i,all)=>all.indexOf(n)===i).map(n=>n.textContent));
   return b.filter(t=>!oldChunks.has(t.node.textContent));
  }
  return b.filter((_,index)=>!common.has(index));
 }
 window.createDocumentationReview=function({article,panel,review,ru,protectedRoots,initialEditing=false}){
  if(!review?.iteration?.id||typeof review.beforeHtml!=='string')return null;
  const oldDocument=new DOMParser().parseFromString(review.beforeHtml,'text/html');
  const oldArticle=oldDocument.querySelector('[data-doc-article]');if(!oldArticle)return null;
  const before=tokens(oldArticle),key='documentation-review:'+review.iteration.id;
  let enabled=true,editing=initialEditing;try{enabled=localStorage.getItem(key)!=='off';}catch{}
  const control=document.createElement('button');control.type='button';control.className='doc-review__toggle';
  control.textContent=ru?'Подсветка правок':'Highlight changes';
  control.title=(ru?'Последняя итерация: ':'Latest iteration: ')+review.iteration.label;
  panel.append(control);
  function clear(){
   article.querySelectorAll('mark.doc-review-change').forEach(mark=>mark.replaceWith(...mark.childNodes));
   article.querySelectorAll('.doc-review-media').forEach(element=>element.classList.remove('doc-review-media'));
   article.normalize();
  }
  function apply(){
   clear();control.setAttribute('aria-pressed',String(enabled));control.hidden=editing;
   if(!enabled||editing)return;
   const changed=added(before,tokens(article,protectedRoots?.()||[])),ranges=[];
   for(const token of changed){
    const previous=ranges.at(-1);
    if(previous?.node===token.node&&/^\s*$/.test(token.node.textContent.slice(previous.end,token.start)))previous.end=token.end;
    else ranges.push({...token});
   }
   for(const {node,start,end}of ranges.reverse()){
    const range=document.createRange();range.setStart(node,start);range.setEnd(node,end);
    const mark=document.createElement('mark');mark.className='doc-review-change';
    range.surroundContents(mark);
   }
   for(const img of article.querySelectorAll('img'))if(review.changedImages?.includes(img.getAttribute('src')))
    (img.closest('figure')||img).classList.add('doc-review-media');
  }
  control.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off');}catch{}apply();});
  apply();
  return {beforeEdit(){editing=true;clear();control.hidden=true;},afterEdit(){editing=false;apply();}};
 };
}());

/* typo.js — يرسم الأسس والرموز السفلية (N_th، 10^-8) رسمًا صحيحًا في المحاكيات والنصوص،
   ويفصل الأرقام عن الكلمات العربية الملاصقة لها. يُحمَّل في <head> قبل أي رسم. */
(function(){
'use strict';
var AR=/[؀-ۿ]/;
var GREEK='Α-Ωα-ωϑϕϵ';
var BASE='[A-Za-z0-9₀-₉'+GREEK+'\\)\\]|⟩∞]';
var SUBARG='\\{[^{}]{1,12}\\}|\\([^()]{1,8}\\)|[A-Za-z'+GREEK+'][A-Za-z0-9]{0,3}|[0-9][0-9A-Za-z]{0,3}';
var SUPARG='\\{[^{}]{1,12}\\}|\\((?:[^()]|\\([^()]*\\)){1,24}\\)|[-−+]?[0-9]+(?:\\.[0-9]+)?|[-−]?[A-Za-z'+GREEK+'*†′∞][0-9]?';
var RXS=('('+BASE+')(?:_('+SUBARG+'))?(?:\\^('+SUPARG+'))?');
/* e-notation (5.01e+16) → 5.01×10^16 ، ثم يرسمها الكود أدناه أسًّا مرفوعًا. لا يُطبَّق في مقرري البرمجة حيث هي كود فعلي */
var NOSCI=/\/(ca1|ca2)\//.test(location.pathname);
var SCIRX=/(^|[^A-Za-z0-9_.#])([0-9]+(?:\.[0-9]+)?)[eE]([-+−]?)([0-9]+)(?!\.?[0-9A-Za-z_])/g;
function sci(t){if(NOSCI||typeof t!=='string'||!/[0-9][eE][-+−]?[0-9]/.test(t))return t;
  return t.replace(SCIRX,function(_,p,m,sg,ex){ex=ex.replace(/^0+(?=[0-9])/,'');if(ex==='0')return p+m;var e=(sg==='-'||sg==='−'?'-':'')+ex;return p+(m==='1'?'10^'+e:m+'×10^'+e)});}
function hasSci(t){return !NOSCI&&/[0-9][eE][-+−]?[0-9]/.test(t)}
function strip(a){if(!a)return a;var c=a.charAt(0);if((c==='{'&&a.slice(-1)==='}')||(c==='('&&a.slice(-1)===')'))return a.slice(1,-1);return a}
/* tokenize → [{s,l}] l:0 base,-1 sub,1 sup ; returns null if nothing to do */
function tok(t){
  if(t.indexOf('_')<0&&t.indexOf('^')<0)return null;
  var out=[],last=0,m,hit=false,RX=new RegExp(RXS,'g');
  while((m=RX.exec(t))){
    if(m[2]===undefined&&m[3]===undefined){continue}
    var st=m.index,pre=t.charAt(st-1);
    /* skip code identifiers like half_life, best_h, pi_est, data_plot.m */
    if(m[2]!==undefined){var a=st;while(a>0&&/[A-Za-z0-9_]/.test(t.charAt(a-1)))a--;var head=t.slice(a,st+m[1].length),tail=t.slice(RX.lastIndex).match(/^[A-Za-z0-9_.]*/)[0];
      if(/_/.test(head)||(/^[a-z]{2,}$/.test(head)&&/^[a-z0-9]+$/.test(m[2].replace(/[{}()]/g,'')))||/_/.test(tail)||/\.m\b/.test(tail)||/^_/.test(tail)){continue}}
    hit=true;
    if(st>last)out.push({s:t.slice(last,st),l:0});
    out.push({s:m[1],l:0});
    if(m[2]!==undefined)out.push({s:nest(strip(m[2])),l:-1});
    if(m[3]!==undefined)out.push({s:nest(strip(m[3]).replace(/-/g,'−')),l:1});
    last=RX.lastIndex;
  }
  if(!hit)return null;
  if(last<t.length)out.push({s:t.slice(last),l:0});
  var r=[];out.forEach(function(o){if(!o.s)return;var p=r[r.length-1];if(p&&p.l===o.l)p.s+=o.s;else r.push({s:o.s,l:o.l})});
  return r;
}
var SUB={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','a':'ₐ','e':'ₑ','h':'ₕ','i':'ᵢ','j':'ⱼ','k':'ₖ','l':'ₗ','m':'ₘ','n':'ₙ','o':'ₒ','p':'ₚ','r':'ᵣ','s':'ₛ','t':'ₜ','u':'ᵤ','v':'ᵥ','x':'ₓ','+':'₊','-':'₋','−':'₋','=':'₌','(':'₍',')':'₎','β':'ᵦ','γ':'ᵧ','ρ':'ᵨ','φ':'ᵩ','χ':'ᵪ'};
var SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','−':'⁻','=':'⁼','(':'⁽',')':'⁾','n':'ⁿ','i':'ⁱ','a':'ᵃ','b':'ᵇ','c':'ᶜ','d':'ᵈ','e':'ᵉ','f':'ᶠ','g':'ᵍ','h':'ʰ','j':'ʲ','k':'ᵏ','l':'ˡ','m':'ᵐ','o':'ᵒ','p':'ᵖ','r':'ʳ','s':'ˢ','t':'ᵗ','u':'ᵘ','v':'ᵛ','w':'ʷ','x':'ˣ','y':'ʸ','z':'ᶻ','.':'·','*':'*','†':'†','′':'′','²':'²','³':'³','¹':'¹','⁰':'⁰','⁴':'⁴','⁵':'⁵','⁶':'⁶','⁷':'⁷','⁸':'⁸','⁹':'⁹','⁻':'⁻','ⁿ':'ⁿ'};
function nest(x){if(x.indexOf('^')<0&&x.indexOf('_')<0)return x;var r=tok(x);if(!r)return x;return r.map(function(o){if(!o.l)return o.s;var u=uni(o.s,o.l<0?SUB:SUP);return u===null?(o.l<0?'_':'^')+o.s:u}).join('')}
function uni(s,map){var o='';for(var i=0;i<s.length;i++){var c=map[s[i]];if(c===undefined)return null;o+=c}return o}
/* text with Arabic: use Unicode sub/superscripts where possible, and space numbers off Arabic words */
function arabicFix(t){
  var r=tok(t);
  if(r){t=r.map(function(o){if(!o.l)return o.s;var u=uni(o.s,o.l<0?SUB:SUP);if(u===null){(window.__tfxMiss=window.__tfxMiss||[]).push(t)}return u!==null?u:(o.l<0?o.s:'^'+o.s)}).join('')}
  return t.replace(/([0-9%°])(?=[؀-ۿ])/g,'$1 ').replace(/([؀-ۿ])(?=[0-9])/g,'$1 ');
}
/* ---------------- canvas ---------------- */
if(window.CanvasRenderingContext2D){
  var P=CanvasRenderingContext2D.prototype,fT=P.fillText,sT=P.strokeText,mT=P.measureText;
  function fsize(f){var m=/(\d+(?:\.\d+)?)px/.exec(f);return m?parseFloat(m[1]):10}
  function small(f,k){return f.replace(/(\d+(?:\.\d+)?)px/,function(_,n){return (parseFloat(n)*k).toFixed(2)+'px'})}
  function runs(ctx,t){
    if(typeof t!=='string')return null;
    if(AR.test(t)){var mb=(window.__tfxMiss||[]).length,a=arabicFix(t);
      if(!window.__tfxMiss||window.__tfxMiss.length===mb)return a===t?null:{plain:a};
      window.__tfxMiss.length=mb;(window.__tfxBidi=window.__tfxBidi||[]).push(t);
      /* mixed Arabic + math that has no Unicode form: lay pieces out right-to-left ourselves */
      var f0=ctx.font,sm0=small(f0,.72),h0=fsize(f0),pcs=[],re=/[A-Za-z0-9\u0391-\u03C9\u2066√|⟨∞][^\u0600-\u06FF\n،؛؟]*[A-Za-z0-9\u0391-\u03C9\u2069)\]|⟩°%²³⁻⁰¹⁴-⁹₀-₉]|[A-Za-z\u0391-\u03C9]/g,last=0,m,W0=0;
      function addTxt(x){if(x)pcs.push({s:x.replace(/([0-9%°])(?=[\u0600-\u06FF])/g,'$1 ').replace(/([\u0600-\u06FF])(?=[0-9])/g,'$1 '),m:null})}
      while((m=re.exec(t))){var seg=m[0];var op=(seg.match(/\(/g)||[]).length,cp=(seg.match(/\)/g)||[]).length;while(cp>op&&/\)$/.test(seg)){seg=seg.slice(0,-1);cp--}var core=seg.replace(/[\u2066-\u2069]/g,'');if(!tok(core))continue;
        var lead=seg.match(/^[\s\u2066-\u2069]*/)[0].length,trail=seg.match(/[\s\u2066-\u2069]*$/)[0].length;
        addTxt(t.slice(last,m.index+lead));pcs.push({s:t.slice(m.index+lead,m.index+seg.length-trail).replace(/[\u2066-\u2069]/g,''),m:1});last=m.index+seg.length-trail}
      addTxt(t.slice(last));
      pcs.forEach(function(p){if(p.m){p.r=tok(p.s);p.w=0;p.r.forEach(function(o){ctx.font=o.l?sm0:f0;o.w=mT.call(ctx,o.s).width;p.w+=o.w})}else{ctx.font=f0;var d0=ctx.direction;ctx.direction='rtl';p.w=mT.call(ctx,p.s).width;ctx.direction=d0}W0+=p.w});ctx.font=f0;
      return {bidi:pcs,W:W0,f:f0,sm:sm0,h:h0};
    }
    var r=tok(t);if(!r)return null;
    var f=ctx.font,sm=small(f,.72),W=0;
    r.forEach(function(o){ctx.font=o.l?sm:f;o.w=mT.call(ctx,o.s).width;W+=o.w});ctx.font=f;
    return {r:r,W:W,f:f,sm:sm,h:fsize(f)};
  }
  function draw(fn,ctx,t,x,y,mw){
    t=sci(t);var R=runs(ctx,t);
    if(!R)return fn.apply(ctx,[t,x,y].concat(mw===undefined?[]:[mw]));
    if(R.plain!==undefined)return fn.apply(ctx,[R.plain,x,y].concat(mw===undefined?[]:[mw]));
    if(R.bidi){var al2=ctx.textAlign;if(al2==='start')al2='right';else if(al2==='end')al2='left';var sc2=(mw!==undefined&&R.W>mw&&mw>0)?mw/R.W:1,W2=R.W*sc2,xr=al2==='left'?x+W2:al2==='right'?x:x+W2/2;
      ctx.save();ctx.translate(xr,y);if(sc2!==1)ctx.scale(sc2,1);ctx.textAlign='left';var cx2=0;
      R.bidi.forEach(function(p){cx2-=p.w;if(p.m){ctx.direction='ltr';var c3=cx2;p.r.forEach(function(o){ctx.font=o.l?R.sm:R.f;fn.call(ctx,o.s,c3,o.l<0?R.h*.28:o.l>0?-R.h*.38:0);c3+=o.w})}else{ctx.font=R.f;ctx.direction='rtl';ctx.textAlign='right';fn.call(ctx,p.s,cx2+p.w,0);ctx.textAlign='left'}});ctx.restore();return}
    var al=ctx.textAlign,dir=ctx.direction==='rtl'||(ctx.direction==='inherit'&&ctx.canvas&&getComputedStyle(ctx.canvas).direction==='rtl');
    if(al==='start')al=dir?'right':'left';else if(al==='end')al=dir?'left':'right';
    var sc=(mw!==undefined&&R.W>mw&&mw>0)?mw/R.W:1,W=R.W*sc;
    var x0=al==='left'?x:al==='right'?x-W:x-W/2;
    ctx.save();ctx.textAlign='left';ctx.direction='ltr';
    ctx.translate(x0,y);if(sc!==1)ctx.scale(sc,1);
    var cx=0;R.r.forEach(function(o){ctx.font=o.l?R.sm:R.f;fn.call(ctx,o.s,cx,o.l<0?R.h*.28:o.l>0?-R.h*.38:0);cx+=o.w});
    ctx.restore();
  }
  P.fillText=function(t,x,y,mw){draw(fT,this,t,x,y,mw)};
  P.strokeText=function(t,x,y,mw){draw(sT,this,t,x,y,mw)};
  P.measureText=function(t){t=sci(t);var R=runs(this,t);if(!R)return mT.call(this,t);if(R.plain!==undefined)return mT.call(this,R.plain);if(R.bidi){var mm=mT.call(this,t);try{Object.defineProperty(mm,'width',{value:R.W})}catch(e){}return mm}var m=mT.call(this,R.r.map(function(o){return o.s}).join(''));try{Object.defineProperty(m,'width',{value:R.W})}catch(e){}return m};
}
/* ---------------- DOM text ---------------- */
var SKIP=/^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|KBD|SAMP|INPUT|SELECT|OPTION|svg|text|tspan|TITLE|SUB|SUP)$/;
function skip(n){for(var e=n.parentNode;e&&e.nodeType===1;e=e.parentNode){if(SKIP.test(e.nodeName)||e.isContentEditable||(e.classList&&(e.classList.contains('nofix')||e.classList.contains('code')||e.classList.contains('matlab'))))return true}return false}
function codey(t){return /@\(|\.\^|\.\*|\bfunction\s*(\[[^\]]*\]|\w+)\s*=|;\s*(\n|$)|(^|\n)\s*end\b|==|disp\(|fprintf|linspace|\^\s*2\s*;/.test(t)}
function frag(t){var r=tok(t),fr=document.createDocumentFragment();if(!r){fr.appendChild(document.createTextNode(t));return fr}
  r.forEach(function(o){if(!o.l)fr.appendChild(document.createTextNode(o.s));else{var e=document.createElement(o.l<0?'sub':'sup');e.appendChild(tok(o.s)?frag(o.s):document.createTextNode(o.s));fr.appendChild(e)}});return fr}
function fixNode(n){
  var t=n.nodeValue;if(!n.parentNode||!t)return;
  if(hasSci(t)&&!codey(t)&&!skip(n)){var t2=sci(t);if(t2!==t){t=t2;if(!tok(t)){n.nodeValue=t;return}}}
  if(t.indexOf('_')<0&&t.indexOf('^')<0)return;
  if(codey(t))return;
  if(skip(n)){var pe=n.parentNode;if(pe&&/^(OPTION|text|tspan|TITLE)$/.test(pe.nodeName)&&!(pe.closest&&pe.closest("code,pre,textarea,.nofix,.code,.matlab"))){var r0=tok(t),ok=true;if(r0){var u0=r0.map(function(o){if(!o.l)return o.s;var u=uni(o.s,o.l<0?SUB:SUP);if(u===null)ok=false;return u}).join('');if(ok&&u0!==t)n.nodeValue=u0}}return}
  if(!tok(t))return;
  var out=document.createDocumentFragment();
  var pp=n.parentNode,lp=/^[:\s]+/.exec(t);
  if(lp&&pp.firstChild===n&&pp.parentNode&&pp.nodeName==='SPAN'){try{if(getComputedStyle(pp).direction==='ltr'&&getComputedStyle(pp.parentNode).direction==='rtl'){pp.parentNode.insertBefore(document.createTextNode(lp[0]),pp);t=t.slice(lp[0].length);n.nodeValue=t}}catch(e){}}
  var rtl=AR.test(t);if(!rtl){try{rtl=getComputedStyle(n.parentNode).direction==='rtl'}catch(e){}}
  if(!rtl){out.appendChild(frag(t))}
  else{var re=/[^\u0600-\u06FF\n،؛؟]+/g,last=0,m;
    while((m=re.exec(t))){var seg=m[0];if(!tok(seg))continue;
      var a0=seg.search(/[A-Za-z0-9\u0370-\u03FF(\[√|⟨−∂∫Σ∑Δ]/);if(a0<0)continue;var a=m.index+a0,b=m.index+seg.replace(/[\s:;,.،]+$/,'').length;if(b<=a)continue;
      if(a>last)out.appendChild(document.createTextNode(t.slice(last,a)));
      var bd=document.createElement('bdi');bd.setAttribute('dir','ltr');bd.appendChild(frag(t.slice(a,b)));out.appendChild(bd);last=b}
    if(last<t.length)out.appendChild(document.createTextNode(t.slice(last)))}
  var w=document.createElement('span');w.className='tfx';w.appendChild(out);n.parentNode.replaceChild(w,n);
}
function fixEq(e){ /* Arabic sentences inside LTR equation boxes */
  if(e.dataset&&e.dataset.tfx){if(AR.test(e.textContent))return;e.style.direction='';e.style.textAlign='';delete e.dataset.tfx;return}/* text no longer Arabic: drop the forced RTL */
  if(AR.test(e.textContent)&&getComputedStyle(e).direction==='ltr'){var s=e.textContent.trim();if(AR.test(s.charAt(0))||AR.test(s.slice(0,12))){e.style.direction='rtl';e.style.textAlign='right';e.dataset.tfx='1'}}
}
function walk(root){
  if(!root)return;
  if(root.nodeType===3){fixNode(root);return}
  if(root.nodeType!==1||SKIP.test(root.nodeName))return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode()))a.push(n);a.forEach(fixNode);
  if(root.querySelectorAll){var q=root.matches&&root.matches('.eq')?[root]:[];q=q.concat([].slice.call(root.querySelectorAll('.eq')));q.forEach(fixEq)}
}

/* synchronous hooks so live readouts (rewritten every frame) never flicker */
try{
  var tcD=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
  Object.defineProperty(Node.prototype,'textContent',{configurable:true,enumerable:tcD.enumerable,get:function(){return tcD.get.call(this)},set:function(v){tcD.set.call(this,v);if(this.nodeType===1){var s=String(v);if(s.indexOf('_')>=0||s.indexOf('^')>=0||hasSci(s))walk(this);else if(this.classList&&this.classList.contains('eq'))fixEq(this)}}});
  var ihD=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:ihD.enumerable,get:function(){return ihD.get.call(this)},set:function(v){ihD.set.call(this,v);var s=String(v);if(s.indexOf('_')>=0||s.indexOf('^')>=0||hasSci(s)||/[\u0600-\u06FF]/.test(s))walk(this)}});
}catch(e){}
var st=document.createElement('style');st.textContent='.readout>.eq{display:block!important}';(document.head||document.documentElement).appendChild(st);
var pend=[],sch=false;
function flush(){sch=false;var p=pend;pend=[];obs&&obs.disconnect();p.forEach(walk);obs&&obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true})}
var obs=window.MutationObserver?new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')pend.push(m.target);else{var t=m.target;if(t.nodeType===1&&t.classList&&t.classList.contains('eq'))delete t.dataset.tfx;for(var i=0;i<m.addedNodes.length;i++)pend.push(m.addedNodes[i]);if(t.nodeType===1&&t.classList&&t.classList.contains('eq'))pend.push(t)}});if(!sch){sch=true;(window.requestAnimationFrame||setTimeout)(flush)}}):null;
function start(){walk(document.body);obs&&obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

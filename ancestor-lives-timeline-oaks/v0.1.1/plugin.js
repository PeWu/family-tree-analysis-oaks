"use strict";(()=>{var D=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},X=new Map;function ie(e,t){let n=null,d=!1,m=0,c=null,h=new Map,b=new Map,v=new Set,u=null,y=null,M=(r,o)=>{!n||d||(o&&o.length>0?n.postMessage(r,o):n.postMessage(r))},k=r=>M(r),E=(r,o,s)=>{if(d||!n)return Promise.reject(new D({code:"CANCELLED",message:"Plugin session is not active"}));if(s?.aborted)return Promise.reject(new D({code:"CANCELLED",message:"Request aborted"}));let l=`p_${++m}`;return new Promise((w,a)=>{let f;if(s){let x=()=>{h.get(l)&&(h.delete(l),k({kind:"notification",method:"cancelRequest",params:{requestId:l}}),a(new D({code:"CANCELLED",message:"Request cancelled"})))};s.addEventListener("abort",x,{once:!0}),f=()=>s.removeEventListener("abort",x)}h.set(l,{resolve:w,reject:a,cleanupAbort:f}),M({kind:"request",requestId:l,method:r,params:o})})},j=r=>({get init(){return c??r},getPeople:(o,s)=>E("getPeople",o,s?.signal),getAncestors:(o,s)=>E("getAncestors",o,s?.signal),getDescendants:(o,s)=>E("getDescendants",o,s?.signal),getAll:o=>E("getAll",{},o?.signal),getMedia:(o,s)=>E("getMedia",o,s?.signal),async getMediaObjectUrl(o,s){let l=await E("getMedia",{mediaId:o,maxWidth:s?.maxWidth,maxHeight:s?.maxHeight},s?.signal),w=new Blob([l.data],{type:l.mimeType||"application/octet-stream"}),a=URL.createObjectURL(w);return v.add(a),X.set(a,w),a},revokeMediaObjectUrl(o){if(v.delete(o)){X.delete(o);try{URL.revokeObjectURL(o)}catch{}}},openPersonLink:(o,s)=>E("openPersonLink",{personId:o,url:s}),selectPerson:o=>k({kind:"notification",method:"selectPerson",params:{personId:o}}),setRootPerson:o=>k({kind:"notification",method:"requestRootPerson",params:{personId:o}}),setPluginState:o=>k({kind:"notification",method:"updatePluginState",params:{pluginState:o}}),setSettingsSchema:o=>k({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:o}}),reportFatalError:(o,s)=>k({kind:"notification",method:"fatalError",params:{message:o,stack:s}})}),z=null,$=!1,R=[],N=Promise.resolve(),P=async r=>{if(!d)try{switch(r.method){case"setRootPerson":{c&&(c={...c,rootPersonId:r.params.personId}),z&&e.onRootPersonChange&&await e.onRootPersonChange(r.params.personId,z);break}case"setSelectedPerson":{c&&(c={...c,selectedPersonId:r.params.personId}),z&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(r.params.personId,z);break}case"setSettings":{c&&(c={...c,settings:r.params.settings}),z&&e.onSettingsChange&&await e.onSettingsChange(r.params.settings,z);break}case"setLocale":{c&&(c={...c,locale:r.params.locale}),z&&e.onLocaleChange&&await e.onLocaleChange(r.params.locale,z);break}case"setTheme":{c&&(c={...c,theme:r.params.theme}),z&&e.onThemeChange&&await e.onThemeChange(r.params.theme,z);break}}}catch(o){let s=o instanceof Error?o.message:String(o),l=o instanceof Error?o.stack:void 0;k({kind:"notification",method:"fatalError",params:{message:s,stack:l}})}},T=r=>{N=N.then(()=>P(r))},U=async r=>{if(d)return;let o=r.data;if(!(!o||typeof o!="object")){if(o.kind==="response"){let s=h.get(o.requestId);if(!s)return;h.delete(o.requestId),s.cleanupAbort?.();let l=o.payload;l.ok?s.resolve(l.result):s.reject(new D(l.error));return}if(o.kind==="request"&&o.method==="export"){if(!z||!e.onExport){M({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${o.params.format}" is not implemented`}}});return}let s=new AbortController;b.set(o.requestId,s);try{let l=await e.onExport(o.params.format,o.params.options,z,s.signal);if(s.signal.aborted){M({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let w=l.data instanceof ArrayBuffer?[l.data]:[];M({kind:"response",requestId:o.requestId,payload:{ok:!0,result:l}},w)}catch(l){if(s.signal.aborted||l instanceof DOMException&&l.name==="AbortError"){M({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let w=l instanceof Error?l.message:String(l),a=l instanceof D?{code:l.code,message:l.message,...l.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:w};M({kind:"response",requestId:o.requestId,payload:{ok:!1,error:a}})}finally{b.get(o.requestId)===s&&b.delete(o.requestId)}return}if(o.kind==="notification"){if(o.method==="cancelRequest"){let s=b.get(o.params.requestId);s&&(s.abort(),b.delete(o.params.requestId));return}if(o.method==="init"){try{c=o.params,z=j(o.params);let s=await e.onInit(o.params,z);if(d)return;k({kind:"notification",method:"ready",params:s}),$=!0;let l=R.splice(0);for(let w of l)T(w)}catch(s){let l=s instanceof Error?s.message:String(s),w=s instanceof Error?s.stack:void 0;k({kind:"notification",method:"fatalError",params:{message:l,stack:w}})}return}$?T(o):R.push(o)}}},i=r=>{n||d||(n=r,n.onmessage=o=>{U(o)},n.start(),k({kind:"notification",method:"booted"}))};if(t?.port)i(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)i(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(i),u=r=>{if(r.source!==window.parent)return;let o=r.data;!o||o.type!=="oaks:bootstrap"||o.protocolVersion!=="1"||!r.ports?.[0]||(u&&(window.removeEventListener("message",u),u=null),i(r.ports[0]))},window.addEventListener("message",u);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(y=r=>{if(d||!n||r.defaultPrevented)return;let o=r.target;if(o){let f=o.tagName?.toUpperCase();if(f==="INPUT"||f==="TEXTAREA"||f==="SELECT"||o.isContentEditable||o.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let s=r.key==="Escape"&&!r.ctrlKey&&!r.metaKey&&!r.altKey,l=r.key==="/"&&!r.ctrlKey&&!r.metaKey&&!r.altKey,w=(r.key==="k"||r.key==="K")&&(r.metaKey||r.ctrlKey)&&!r.altKey,a=r.altKey&&!r.ctrlKey&&!r.metaKey&&(r.key==="1"||r.key==="2"||r.key==="3"||r.code==="Digit1"||r.code==="Digit2"||r.code==="Digit3");!s&&!l&&!w&&!a||(r.preventDefault(),k({kind:"notification",method:"hostShortcut",params:{key:r.key,...r.code?{code:r.code}:{},...r.ctrlKey?{ctrlKey:!0}:{},...r.metaKey?{metaKey:!0}:{},...r.altKey?{altKey:!0}:{},...r.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",y)),{destroy(){if(!d){if(d=!0,R.length=0,typeof window<"u"&&(u&&(window.removeEventListener("message",u),u=null),y&&(window.removeEventListener("keydown",y),y=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let r=window.__OAKS_PORT_CALLBACKS__.indexOf(i);r!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(r,1)}for(let[,r]of b)r.abort();b.clear();for(let[,r]of h)r.cleanupAbort?.(),r.reject(new D({code:"CANCELLED",message:"Plugin destroyed"}));h.clear();for(let r of v){X.delete(r);try{URL.revokeObjectURL(r)}catch{}}if(v.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var Ue={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function se(e){return e.replace(/[&<>"']/g,t=>Ue[t]??t)}function J(e){return!!(e instanceof D&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function le(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},d=()=>{t?.abort();let m=++e,c=new AbortController;return t=c,{seq:m,signal:c.signal,isCurrent:()=>m===e&&!c.signal.aborted}};return{begin:d,cancel:n,async run(m){let c=d();try{let h=await m(c);return c.isCurrent()?h:void 0}catch(h){if(!c.isCurrent()||J(h))return;throw h}}}}function Fe(e,t){let n=t.locale?` lang="${se(t.locale)}"`:"",d=t.orientation==="landscape"?"landscape":"portrait",m=se(t.title),c=t.css?`
${t.css}`:"";return`<!DOCTYPE html>
<html${n}>
<head>
<meta charset="utf-8">
<title>${m}</title>
<style>
@page { size: ${d}; margin: 12mm; }
html, body { margin: 0; padding: 0; background: #ffffff; color: #0f172a; font-family: system-ui, -apple-system, sans-serif; }${c}
</style>
</head>
<body>
${e}
</body>
</html>`}function ce(e,t){return Fe(e,{title:t.title,locale:t.locale,orientation:t.orientation==="portrait"?"portrait":"landscape",css:`body { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 12px; box-sizing: border-box; }
svg { max-width: 100%; max-height: 100%; height: auto; display: block; }`})}function Q(e,t){let n={...e};if(t)for(let[d,m]of Object.entries(t))m!==void 0&&(n[d]=m);return n}function de(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:ie(e())}function Be(e){switch(e){case"about":return"ABT";case"before":return"BEF";case"after":return"AFT";case"between":return"BET";case"from_to":return"RANGE";case"calculated":return"CAL";case"estimated":return"EST";default:return null}}function je(e){if(!e)return null;let t=typeof e.year=="number"&&Number.isFinite(e.year)?e.year:null,n=typeof e.month=="number"&&Number.isFinite(e.month)?e.month:null,d=typeof e.day=="number"&&Number.isFinite(e.day)?e.day:null,m=typeof e.end?.year=="number"&&Number.isFinite(e.end.year)?e.end.year:null;if(t===null&&!e.raw)return null;let c=t!==null&&n!==null&&d!==null?`${String(t).padStart(4,"0")}-${String(n).padStart(2,"0")}-${String(d).padStart(2,"0")}`:null;return{raw:e.raw??(t!==null?String(t):""),year:t,month:n,day:d,iso:c,qualifier:Be(e.qualifier),yearTo:m}}function De(e){return e==="M"||e==="F"?e:"U"}function Oe(e){let t=e.replace(/\//g," ").replace(/\s+/g," ").trim();if(!t)return{given:null,surname:null};let n=t.split(" ");return n.length===1?{given:n[0],surname:null}:{given:n.slice(0,-1).join(" "),surname:n[n.length-1]}}function ue(e,t){let n=new Map((e.events??[]).map(i=>[i.id,i])),d=new Map((e.places??[]).map(i=>[i.id,i])),m=new Map((e.notes??[]).map(i=>[i.id,i])),c=new Map((e.sources??[]).map(i=>[i.id,i])),h=new Map((e.citations??[]).map(i=>[i.id,i])),b=new Map(e.people.map(i=>[i.id,i])),v=i=>typeof i=="string"?n.get(i):i,u=i=>{let r=i.place??(i.placeId?d.get(i.placeId):void 0);return r?.name?.trim()||r?.title?.trim()||null},y=i=>(typeof i=="string"?m.get(i):i)?.text?.trim()||null,M=i=>{let r=typeof i=="string"?h.get(i):i;if(!r)return null;let o=r.source??(r.sourceId?c.get(r.sourceId):void 0);return{id:r.id,sourceId:r.sourceId??o?.id??null,sourceTitle:o?.title??null,page:r.page??null,text:r.text??null}},k=i=>{let r=[];for(let o of i??[]){let s=v(o);if(!s)continue;let l=(s.notes??[]).map(y).filter(a=>!!a),w=(s.citations??[]).map(M).filter(a=>!!a);r.push({type:s.type,label:s.label??null,date:je(s.date),place:u(s),value:s.description?.trim()||null,note:l.length?l.join(`
`):null,citations:w})}return r},E=new Map;for(let i of e.sources??[])E.set(i.id,{id:i.id,title:i.title||null,author:i.author??null,publication:i.publication??null});let j=new Date().getFullYear(),z=[],$=new Map;for(let i of e.people){let r=k(i.events);for(let I of i.attributes??[])I.type.split(":")[0]==="OCCU"&&I.value&&(r.some(V=>V.type==="OCCU"&&V.value===I.value)||r.push({type:"OCCU",label:null,date:null,place:null,value:I.value,note:null,citations:[]}));let o=r.find(I=>I.type==="BIRT")??r.find(I=>I.type==="CHR"||I.type==="BAPM")??null,s=r.find(I=>I.type==="DEAT")??r.find(I=>I.type==="BURI"||I.type==="CREM")??null,l=o?{date:o.date,place:o.place}:null,w=s?{date:s.date,place:s.place}:null,a=l?.date?.year??null,x=!!!s&&(a===null||j-a<=100),A=new Set;for(let I of i.citations??[]){let H=M(I);H&&A.add(H.id)}for(let I of r)for(let H of I.citations)A.add(H.id);let g=i.primaryName.full?.trim()||[i.primaryName.given,i.primaryName.surname].filter(Boolean).join(" ").trim()||"Unknown",p=Oe(g),C=i.primaryName.given?.trim()||p.given,L=i.primaryName.surname?.trim()||p.surname,F=(i.alternateNames??[]).map(I=>I.full?.trim()).filter(I=>!!(I&&I!==g)),G=(i.notes??[]).map(y).filter(I=>!!I),W=Array.from(new Set([i.primaryMediaId,...i.mediaIds??[]].filter(I=>!!I))),K={id:i.id,name:g,given:C,surname:L,suffix:i.primaryName.suffix??null,altNames:F,sex:De(i.sex),birth:l,death:w,living:x,famc:[...i.parentFamilyIds??[]],fams:[...i.spouseFamilyIds??[]],events:r,notes:G,citationCount:A.size,mediaIds:W,primaryMediaId:i.primaryMediaId??W[0]??null,mediaCount:W.length};z.push(K),$.set(K.id,K)}let R=[],N=new Map;for(let i of e.families){let r=i.partner1Id?b.get(i.partner1Id):void 0,o=i.partner2Id?b.get(i.partner2Id):void 0,s=null,l=null;r&&o?r.sex==="M"&&o.sex!=="M"?(s=r.id,l=o.id):r.sex==="F"&&o.sex!=="F"||o.sex==="M"&&r.sex!=="M"?(s=o.id,l=r.id):(s=r.id,l=o.id):r?r.sex==="F"?l=r.id:s=r.id:o&&(o.sex==="M"?s=o.id:l=o.id);let w={key:i.id,husband:s,wife:l,children:[...i.childIds??[]],events:k(i.events)};R.push(w),N.set(w.key,w);for(let a of w.events)a.citations.length>0&&(s&&$.has(s)&&($.get(s).citationCount+=a.citations.length),l&&$.has(l)&&($.get(l).citationCount+=a.citations.length))}let P=(t&&$.has(t)?t:z[0]?.id)??"",T=new Map;if(P&&$.has(P)){T.set(P,0);let i=[P];for(;i.length>0;){let r=i.shift(),o=T.get(r),s=$.get(r);if(s)for(let l of s.famc){let w=N.get(l);if(w)for(let a of[w.husband,w.wife])a&&$.has(a)&&!T.has(a)&&(T.set(a,o+1),i.push(a))}}}let U=new Map;if(P&&$.has(P)){U.set(P,0);let i=[P];for(;i.length>0;){let r=i.shift(),o=U.get(r),s=$.get(r);if(!s)continue;let l=new Set;for(let w of[...s.famc,...s.fams]){let a=N.get(w);if(a){a.husband&&l.add(a.husband),a.wife&&l.add(a.wife);for(let f of a.children)l.add(f)}}for(let w of l)$.has(w)&&!U.has(w)&&(U.set(w,o+1),i.push(w))}}return{rootId:P,people:z,families:R,byId:$,familyByKey:N,sources:E,ancestorGen:T,steps:U}}var fe=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],_e=new Set(fe);function Y(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&_e.has(t)?t:"en"}function pe(e,t,n){let d=new Map,m=e.byId.get(t);if(!m)return d;let c=[[1,m]];for(;c.length>0;){let[h,b]=c.shift();if(d.set(h,b),Math.floor(Math.log2(h))>=n)continue;let u=e.familyByKey.get(b.famc[0]??""),y=u?.husband?e.byId.get(u.husband):void 0,M=u?.wife?e.byId.get(u.wife):void 0;y&&!d.has(2*h)&&c.push([2*h,y]),M&&!d.has(2*h+1)&&c.push([2*h+1,M])}return d}var me=e=>Math.floor(Math.log2(e)),he=e=>e>=2&&e.toString(2)[1]==="0",Ge={bg:{self:"\u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",father:"\u0431\u0430\u0449\u0430",mother:"\u043C\u0430\u0439\u043A\u0430"},cs:{self:"v\xFDchoz\xED osoba",father:"otec",mother:"matka"},de:{self:"Ausgangsperson",father:"Vater",mother:"Mutter"},en:{self:"self",father:"father",mother:"mother"},es:{self:"persona principal",father:"padre",mother:"madre"},fi:{self:"p\xE4\xE4henkil\xF6",father:"is\xE4",mother:"\xE4iti"},fr:{self:"personne principale",father:"p\xE8re",mother:"m\xE8re"},hu:{self:"kiindul\xF3 szem\xE9ly",father:"apa",mother:"anya"},it:{self:"persona principale",father:"padre",mother:"madre"},nl:{self:"hoofdpersoon",father:"vader",mother:"moeder"},pl:{self:"osoba g\u0142\xF3wna",father:"ojciec",mother:"matka"},pt:{self:"pessoa principal",father:"pai",mother:"m\xE3e"},ru:{self:"\u043E\u0441\u043D\u043E\u0432\u043D\u0430\u044F \u043F\u0435\u0440\u0441\u043E\u043D\u0430",father:"\u043E\u0442\u0435\u0446",mother:"\u043C\u0430\u0442\u044C"},sv:{self:"huvudperson",father:"far",mother:"mor"},uk:{self:"\u0433\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430",father:"\u0431\u0430\u0442\u044C\u043A\u043E",mother:"\u043C\u0430\u0442\u0438"}};function ge(e,t="en"){let n=Y(t),d=Ge[n],m=e.toString(2).slice(1);if(m.length===0)return d.self;let c=[...m].map(h=>h==="0"?d.father:d.mother);return n==="en"?c.join("'s "):c.join(" \u2192 ")}var We={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "};function be(e){return(e??"").replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(t,n)=>We[n]??t).replace(/&#(\d+);/g,(t,n)=>String.fromCharCode(Number(n))).trim()}function ye(e){let t=e.trim().split(/\s+/).filter(n=>/^\p{L}/u.test(n));return t.length===0?"?":t.length===1?t[0].slice(0,2).toUpperCase():`${t[0][0]}${t[t.length-1][0]}`.toUpperCase()}function S(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ke(e){return e==="dark"?`
      :root {
        color-scheme: dark;
        --fta-paper: #0f172a;
        --fta-paper-deep: #1e293b;
        --fta-surface: #1e293b;
        --fta-ink: #f1f5f9;
        --fta-ink-soft: #94a3b8;
        --fta-sea: #5aa3c7;
        --fta-sea-bg: rgba(90, 163, 199, 0.18);
        --fta-heather: #a48cc9;
        --fta-heather-bg: rgba(164, 140, 201, 0.18);
        --fta-kelp: #d9ac52;
        --fta-kelp-bg: rgba(217, 172, 82, 0.18);
        --fta-rule: #334155;
        --fta-font-serif: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
        --fta-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      }
    `:`
    :root {
      color-scheme: light;
      --fta-paper: #ffffff;
      --fta-paper-deep: #f8fafc;
      --fta-surface: #ffffff;
      --fta-ink: #0f172a;
      --fta-ink-soft: #475569;
      --fta-sea: #2f6a86;
      --fta-sea-bg: rgba(47, 106, 134, 0.11);
      --fta-heather: #6b5a86;
      --fta-heather-bg: rgba(107, 90, 134, 0.11);
      --fta-kelp: #7a5a1e;
      --fta-kelp-bg: rgba(122, 90, 30, 0.11);
      --fta-rule: #e2e8f0;
      --fta-font-serif: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
      --fta-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }
  `}function ve(){let e=new Map,t=new Map,n=new Set;return{get(d){let m=t.get(d);return m?e.get(m)??null:null},async preload(d,m,c=64,h){let b=[];for(let k of m)if(k.primaryMediaId&&(t.set(k.id,k.primaryMediaId),!e.has(k.primaryMediaId)&&!n.has(k.primaryMediaId)&&(b.push({personId:k.id,mediaId:k.primaryMediaId}),b.length>=c)))break;if(b.length===0||h?.aborted)return!1;let v=!1,u=6,y=0,M=async()=>{for(;y<b.length&&!h?.aborted;){let k=b[y++];if(!(n.has(k.mediaId)||e.has(k.mediaId))){n.add(k.mediaId);try{let E=await d.getMediaObjectUrl(k.mediaId,{maxWidth:180,maxHeight:180,signal:h});if(h?.aborted){if(E&&E.startsWith("blob:"))try{URL.revokeObjectURL(E)}catch{}return}e.set(k.mediaId,E),v=!0}catch{h?.aborted||e.set(k.mediaId,null)}finally{n.delete(k.mediaId)}}}};return await Promise.all(Array.from({length:Math.min(u,b.length)},()=>M())),v&&!h?.aborted},clear(){for(let d of e.values())if(d&&d.startsWith("blob:"))try{URL.revokeObjectURL(d)}catch{}e.clear(),t.clear(),n.clear()}}}function we(e,t,n,d){let m=e%10,c=e%100;return m===1&&c!==11?t:m>=2&&m<=4&&(c<12||c>14)?n:d}var B=e=>e?`${e} \xB7 `:"",He={bg:{title:"\u0412\u0440\u0435\u043C\u0435\u0432\u0430 \u043B\u0438\u043D\u0438\u044F \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435",chartAriaLabel:"\u0412\u0440\u0435\u043C\u0435\u0432\u0430 \u043B\u0438\u043D\u0438\u044F \u043D\u0430 \u043F\u0440\u043E\u0434\u044A\u043B\u0436\u0438\u0442\u0435\u043B\u043D\u043E\u0441\u0442\u0442\u0430 \u043D\u0430 \u0436\u0438\u0432\u043E\u0442\u0430 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"\u0447\u043E\u0432\u0435\u043A":"\u0434\u0443\u0448\u0438"} \xB7 \u0434\u043E ${n} ${n===1?"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435":"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F"}`,paternal:"\u0411\u0430\u0449\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",maternal:"\u041C\u0430\u0439\u0447\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",estimated:"\u041F\u0440\u0438\u0431\u043B\u0438\u0437\u0438\u0442\u0435\u043B\u043D\u043E",present:"\u0434\u043D\u0435\u0441",hoverHint:"\u041F\u043E\u0441\u043E\u0447\u0435\u0442\u0435 \u0438\u043B\u0438 \u0449\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0432\u044A\u0440\u0445\u0443 \u043B\u0435\u043D\u0442\u0430, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438. \u0429\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0434\u0432\u0443\u043A\u0440\u0430\u0442\u043D\u043E, \u0437\u0430 \u0434\u0430 \u043F\u043E\u043A\u0430\u0436\u0435\u0442\u0435 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0437\u0438 \u043F\u0440\u0435\u0434\u044A\u043A.",genLabel:e=>e===0?"\u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435":`\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435 ${e}`,focusRoot:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",empty:"\u041D\u044F\u043C\u0430 \u043F\u0440\u0435\u043A\u0438 \u043F\u0440\u0435\u0434\u0446\u0438 \u0441\u044A\u0441 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u0438 \u0434\u0430\u0442\u0438 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u0438\u043B\u0438 \u0441\u043C\u044A\u0440\u0442.",noRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435 \u0432 \u0440\u043E\u0434\u043E\u0441\u043B\u043E\u0432\u043D\u043E\u0442\u043E \u0434\u044A\u0440\u0432\u043E, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0432\u0440\u0435\u043C\u0435\u0432\u0430\u0442\u0430 \u043B\u0438\u043D\u0438\u044F \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u043C\u0443.",loadError:"\u0414\u0430\u043D\u043D\u0438\u0442\u0435 \u0437\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438 \u043E\u0442 \u0442\u0435\u043A\u0443\u0449\u0438\u044F \u0438\u0437\u0442\u043E\u0447\u043D\u0438\u043A.",secDisplay:"\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043D\u0430 \u0432\u0440\u0435\u043C\u0435\u0432\u0430\u0442\u0430 \u043B\u0438\u043D\u0438\u044F",fGens:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",fMarkers:"\u0418\u0441\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u0438 \u043C\u0430\u0440\u043A\u0435\u0440\u0438",fSort:"\u041F\u043E\u0434\u0440\u0435\u0434\u0431\u0430 \u043D\u0430 \u0440\u0435\u0434\u043E\u0432\u0435\u0442\u0435",optWorld:"\u0421\u0432\u044F\u0442 (\u043E\u0431\u0449\u0438)",optUk:"\u0412\u0435\u043B\u0438\u043A\u043E\u0431\u0440\u0438\u0442\u0430\u043D\u0438\u044F \u0438 \u0418\u0440\u043B\u0430\u043D\u0434\u0438\u044F (\u043F\u0440\u0435\u0431\u0440\u043E\u044F\u0432\u0430\u043D\u0438\u044F)",optPoland:"\u041F\u043E\u043B\u0448\u0430 \u0438 \u0426\u0435\u043D\u0442\u0440\u0430\u043B\u043D\u0430 \u0415\u0432\u0440\u043E\u043F\u0430",optUs:"\u0421\u044A\u0435\u0434\u0438\u043D\u0435\u043D\u0438 \u0449\u0430\u0442\u0438",optNone:"\u0411\u0435\u0437 \u043C\u0430\u0440\u043A\u0435\u0440\u0438",sortGen:"\u041F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F (\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B)",sortChrono:"\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0438\u0447\u043D\u043E (\u0433\u043E\u0434\u0438\u043D\u0430 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435)",markers:{census1841:"\u041F\u0440\u0435\u0431\u0440. 1841",irishFamine:"\u0418\u0440\u043B. \u0433\u043B\u0430\u0434",ww1:"\u041F\u0421\u0412",ww2:"\u0412\u0421\u0412",thirdPartition:"III \u0434\u0435\u043B\u0431\u0430",novUprising:"\u041D\u043E\u0435\u043C\u0432\u0440. \u0432\u044A\u0441\u0442.",janUprising:"\u042F\u043D\u0443\u0430\u0440. \u0432\u044A\u0441\u0442.",independence:"\u041D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442",usIndependence:"1776",census1850:"\u041F\u0440\u0435\u0431\u0440. 1850",civilWar:"\u0413\u0440\u0430\u0436\u0434. \u0432\u043E\u0439\u043D\u0430",depression:"\u0413\u043E\u043B. \u0434\u0435\u043F\u0440\u0435\u0441\u0438\u044F",frenchRev:"\u0424\u0440\u0435\u043D\u0441\u043A\u0430 \u0440\u0435\u0432.",rev1848:"1848",apollo11:"\u0410\u043F\u043E\u043B\u043E 11"}},cs:{title:"\u010Casov\xE1 osa \u017Eivot\u016F p\u0159edk\u016F",chartAriaLabel:"\u010Casov\xE1 osa d\xE9lek \u017Eivota p\u0159edk\u016F",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"osoba":t>=2&&t<=4?"osoby":"osob"} \xB7 a\u017E ${n} ${n===1||n>=2&&n<=4?"generace":"generac\xED"}`,paternal:"Otcova linie",maternal:"Mat\u010Dina linie",estimated:"Odhadnuto",present:"sou\u010Dasnost",hoverHint:"Naje\u010Fte nebo klikn\u011Bte na pruh pro zobrazen\xED podrobnost\xED. Dvojklikem zobraz\xEDte graf pro tohoto p\u0159edka.",genLabel:e=>e===0?"v\xFDchoz\xED osoba":`generace ${e}`,focusRoot:"Zobrazit graf pro tuto osobu",empty:"\u017D\xE1dn\xED p\u0159\xEDm\xED p\u0159edci se zaznamenan\xFDm datem narozen\xED nebo \xFAmrt\xED.",noRoot:"Vyberte osobu v rodokmenu pro zobrazen\xED \u010Dasov\xE9 osy \u017Eivot\u016F jej\xEDch p\u0159edk\u016F.",loadError:"Nepoda\u0159ilo se na\u010D\xEDst \xFAdaje o p\u0159edc\xEDch z aktu\xE1ln\xEDho zdroje.",secDisplay:"Mo\u017Enosti \u010Dasov\xE9 osy",fGens:"Generace",fMarkers:"Historick\xE9 zna\u010Dky",fSort:"\u0158azen\xED \u0159\xE1dk\u016F",optWorld:"Sv\u011Bt (obecn\xE9)",optUk:"Brit\xE1nie a Irsko (s\u010D\xEDt\xE1n\xED)",optPoland:"Polsko a st\u0159edn\xED Evropa",optUs:"Spojen\xE9 st\xE1ty",optNone:"\u017D\xE1dn\xE9",sortGen:"Podle generac\xED (Ahnentafel)",sortChrono:"Chronologicky (rok narozen\xED)",markers:{census1841:"S\u010D\xEDt\xE1n\xED 1841",irishFamine:"Irsk\xFD hladomor",ww1:"1. sv\u011Bt. v.",ww2:"2. sv\u011Bt. v.",thirdPartition:"3. d\u011Blen\xED",novUprising:"Listop. povst.",janUprising:"Ledn. povst.",independence:"Nez\xE1vislost",usIndependence:"1776",census1850:"S\u010D\xEDt\xE1n\xED 1850",civilWar:"Ob\u010Dansk\xE1 v\xE1lka",depression:"Velk\xE1 krize",frenchRev:"Franc. rev.",rev1848:"1848",apollo11:"Apollo 11"}},de:{title:"Zeitstrahl der Vorfahren",chartAriaLabel:"Zeitstrahl der Lebensspannen der Vorfahren",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"Person":"Personen"} \xB7 bis zu ${n} ${n===1?"Generation":"Generationen"}`,paternal:"V\xE4terlicherseits",maternal:"M\xFCtterlicherseits",estimated:"Gesch\xE4tzt",present:"heute",hoverHint:"Fahren Sie \xFCber einen Balken oder klicken Sie darauf, um Details anzuzeigen. Doppelklick zeigt das Diagramm f\xFCr diesen Vorfahren.",genLabel:e=>e===0?"Ausgangsperson":`Generation ${e}`,focusRoot:"Diagramm f\xFCr diese Person zeigen",empty:"Keine direkten Vorfahren mit erfassten Geburts- oder Sterbedaten.",noRoot:"W\xE4hlen Sie eine Person im Stammbaum, um den Zeitstrahl ihrer Vorfahren anzuzeigen.",loadError:"Vorfahrendaten konnten aus der aktuellen Quelle nicht geladen werden.",secDisplay:"Zeitstrahl-Optionen",fGens:"Generationen",fMarkers:"Historische Markierungen",fSort:"Zeilenreihenfolge",optWorld:"Welt (Allgemein)",optUk:"Britisch & Irisch (Volksz\xE4hlungen)",optPoland:"Polen & Mitteleuropa",optUs:"Vereinigte Staaten",optNone:"Keine",sortGen:"Nach Generation (Ahnentafel)",sortChrono:"Chronologisch (Geburtsjahr)",markers:{census1841:"Zensus 1841",irishFamine:"Ir. Hungersnot",ww1:"1. WK",ww2:"2. WK",thirdPartition:"3. Teilung",novUprising:"Nov.-Aufstand",janUprising:"Jan.-Aufstand",independence:"Unabh\xE4ngigkeit",usIndependence:"1776",census1850:"Zensus 1850",civilWar:"B\xFCrgerkrieg",depression:"Gro\xDFe Depression",frenchRev:"Franz. Rev.",rev1848:"1848",apollo11:"Apollo 11"}},en:{title:"Ancestor Lives Timeline",chartAriaLabel:"Ancestor lives timeline",summary:(e,t,n)=>`${e?`${e} \xB7 `:""}${t} ${t===1?"life":"lives"} \xB7 up to ${n} generations`,paternal:"Father's side",maternal:"Mother's side",estimated:"Estimated",present:"present",hoverHint:"Hover or click any lifespan bar to inspect details. Double-click to show the chart for that ancestor.",genLabel:e=>e===0?"root person":`generation ${e}`,focusRoot:"Show chart for this person",empty:"No direct ancestors with recorded birth or death dates.",noRoot:"Select a person in your family tree to view their ancestor lives timeline.",loadError:"Could not load ancestor data from the current source.",secDisplay:"Timeline Options",fGens:"Generations",fMarkers:"Historical markers",fSort:"Row order",optWorld:"World (General)",optUk:"British & Irish (Censuses)",optPoland:"Polish & Central European",optUs:"United States",optNone:"None",sortGen:"By generation (Ahnentafel)",sortChrono:"Chronological (birth year)",markers:{census1841:"1841 census",irishFamine:"Irish Famine",ww1:"WWI",ww2:"WWII",thirdPartition:"3rd Partition",novUprising:"Nov. Uprising",janUprising:"Jan. Uprising",independence:"Independence",usIndependence:"1776",census1850:"1850 census",civilWar:"Civil War",depression:"Depression",frenchRev:"French Rev.",rev1848:"1848",apollo11:"Apollo 11"}},es:{title:"L\xEDnea temporal de ancestros",chartAriaLabel:"L\xEDnea temporal de la vida de los ancestros",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"vida":"vidas"} \xB7 hasta ${n} ${n===1?"generaci\xF3n":"generaciones"}`,paternal:"L\xEDnea paterna",maternal:"L\xEDnea materna",estimated:"Estimado",present:"presente",hoverHint:"Pase el cursor o haga clic en una barra para ver detalles. Haga doble clic para mostrar el gr\xE1fico de ese ancestro.",genLabel:e=>e===0?"persona principal":`generaci\xF3n ${e}`,focusRoot:"Mostrar gr\xE1fico de esta persona",empty:"No hay ancestros directos con fechas de nacimiento o defunci\xF3n registradas.",noRoot:"Seleccione una persona en su \xE1rbol familiar para ver la l\xEDnea temporal de sus ancestros.",loadError:"No se pudieron cargar los datos de ancestros desde la fuente actual.",secDisplay:"Opciones de la l\xEDnea temporal",fGens:"Generaciones",fMarkers:"Marcadores hist\xF3ricos",fSort:"Orden de filas",optWorld:"Mundial (general)",optUk:"Brit\xE1nico e irland\xE9s (censos)",optPoland:"Polaco y centroeuropeo",optUs:"Estados Unidos",optNone:"Ninguno",sortGen:"Por generaci\xF3n (Ahnentafel)",sortChrono:"Cronol\xF3gico (a\xF1o de nacimiento)",markers:{census1841:"Censo 1841",irishFamine:"Hambruna irl.",ww1:"1.\xAA GM",ww2:"2.\xAA GM",thirdPartition:"3.\xAA partici\xF3n",novUprising:"Levant. nov.",janUprising:"Levant. ene.",independence:"Independencia",usIndependence:"1776",census1850:"Censo 1850",civilWar:"Guerra Civil",depression:"Gran Depresi\xF3n",frenchRev:"Rev. francesa",rev1848:"1848",apollo11:"Apolo 11"}},fi:{title:"Esivanhempien aikajana",chartAriaLabel:"Esivanhempien elinaikojen aikajana",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"henkil\xF6":"henkil\xF6\xE4"} \xB7 enint\xE4\xE4n ${n} ${n===1?"sukupolvi":"sukupolvea"}`,paternal:"Is\xE4n puoli",maternal:"\xC4idin puoli",estimated:"Arvioitu",present:"nykyhetki",hoverHint:"Vie osoitin palkin p\xE4\xE4lle tai napsauta sit\xE4 n\xE4hd\xE4ksesi tiedot. Kaksoisnapsauta n\xE4ytt\xE4\xE4ksesi kaavion kyseiselle esivanhemmalle.",genLabel:e=>e===0?"p\xE4\xE4henkil\xF6":`sukupolvi ${e}`,focusRoot:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle",empty:"Ei suoria esivanhempia, joilla on kirjattu syntym\xE4- tai kuolinaika.",noRoot:"Valitse henkil\xF6 sukupuusta n\xE4hd\xE4ksesi h\xE4nen esivanhempiensa aikajanan.",loadError:"Esivanhempien tietoja ei voitu ladata nykyisest\xE4 l\xE4hteest\xE4.",secDisplay:"Aikajanan asetukset",fGens:"Sukupolvet",fMarkers:"Historialliset merkinn\xE4t",fSort:"Rivien j\xE4rjestys",optWorld:"Maailma (yleinen)",optUk:"Britannia ja Irlanti (v\xE4est\xF6nlaskennat)",optPoland:"Puola ja Keski-Eurooppa",optUs:"Yhdysvallat",optNone:"Ei mit\xE4\xE4n",sortGen:"Sukupolven mukaan (Ahnentafel)",sortChrono:"Aikaj\xE4rjestyksess\xE4 (syntym\xE4vuosi)",markers:{census1841:"Laskenta 1841",irishFamine:"Irl. n\xE4l\xE4nh\xE4t\xE4",ww1:"1. ms",ww2:"2. ms",thirdPartition:"3. jako",novUprising:"Marrask. kapina",janUprising:"Tammik. kapina",independence:"Itsen\xE4isyys",usIndependence:"1776",census1850:"Laskenta 1850",civilWar:"Sis\xE4llissota",depression:"Suuri lama",frenchRev:"Ranskan vallank.",rev1848:"1848",apollo11:"Apollo 11"}},fr:{title:"Chronologie des anc\xEAtres",chartAriaLabel:"Chronologie des dur\xE9es de vie des anc\xEAtres",summary:(e,t,n)=>`${B(e)}${t} ${t<=1?"vie":"vies"} \xB7 jusqu\u2019\xE0 ${n} ${n<=1?"g\xE9n\xE9ration":"g\xE9n\xE9rations"}`,paternal:"C\xF4t\xE9 paternel",maternal:"C\xF4t\xE9 maternel",estimated:"Estim\xE9",present:"pr\xE9sent",hoverHint:"Survolez ou cliquez sur une barre pour voir les d\xE9tails. Double-cliquez pour afficher le graphique de cet anc\xEAtre.",genLabel:e=>e===0?"personne principale":`g\xE9n\xE9ration ${e}`,focusRoot:"Afficher le graphique pour cette personne",empty:"Aucun anc\xEAtre direct avec une date de naissance ou de d\xE9c\xE8s enregistr\xE9e.",noRoot:"S\xE9lectionnez une personne dans votre arbre pour afficher la chronologie de ses anc\xEAtres.",loadError:"Impossible de charger les donn\xE9es des anc\xEAtres depuis la source actuelle.",secDisplay:"Options de chronologie",fGens:"G\xE9n\xE9rations",fMarkers:"Rep\xE8res historiques",fSort:"Ordre des lignes",optWorld:"Monde (g\xE9n\xE9ral)",optUk:"Royaume-Uni et Irlande (recensements)",optPoland:"Pologne et Europe centrale",optUs:"\xC9tats-Unis",optNone:"Aucun",sortGen:"Par g\xE9n\xE9ration (Ahnentafel)",sortChrono:"Chronologique (ann\xE9e de naissance)",markers:{census1841:"Recens. 1841",irishFamine:"Famine irl.",ww1:"1re GM",ww2:"2e GM",thirdPartition:"3e partage",novUprising:"Insurr. nov.",janUprising:"Insurr. janv.",independence:"Ind\xE9pendance",usIndependence:"1776",census1850:"Recens. 1850",civilWar:"Guerre s\xE9cess.",depression:"Grande D\xE9pr.",frenchRev:"R\xE9v. fran\xE7aise",rev1848:"1848",apollo11:"Apollo 11"}},hu:{title:"\u0150s\xF6k \xE9lettartam-id\u0151vonala",chartAriaLabel:"\u0150s\xF6k \xE9lettartam\xE1nak id\u0151vonala",summary:(e,t,n)=>`${B(e)}${t} szem\xE9ly \xB7 legfeljebb ${n} gener\xE1ci\xF3`,paternal:"Apai \xE1g",maternal:"Anyai \xE1g",estimated:"Becs\xFClt",present:"jelenleg",hoverHint:"Vigye az egeret egy s\xE1v f\xF6l\xE9 vagy kattintson r\xE1 a r\xE9szletek\xE9rt. Dupla kattint\xE1ssal megjelen\xEDti ennek az \u0151snek a diagramj\xE1t.",genLabel:e=>e===0?"kiindul\xF3 szem\xE9ly":`${e}. gener\xE1ci\xF3`,focusRoot:"Diagram mutat\xE1sa ehhez a szem\xE9lyhez",empty:"Nincs r\xF6gz\xEDtett sz\xFClet\xE9si vagy hal\xE1loz\xE1si d\xE1tummal rendelkez\u0151 egyenes \xE1gi \u0151s.",noRoot:"V\xE1lasszon egy szem\xE9lyt a csal\xE1df\xE1b\xF3l az \u0151sei id\u0151vonal\xE1nak megtekint\xE9s\xE9hez.",loadError:"Nem siker\xFClt bet\xF6lteni az \u0151s\xF6k adatait az aktu\xE1lis forr\xE1sb\xF3l.",secDisplay:"Id\u0151vonal be\xE1ll\xEDt\xE1sai",fGens:"Gener\xE1ci\xF3k",fMarkers:"T\xF6rt\xE9nelmi jel\xF6l\u0151k",fSort:"Sorrend",optWorld:"Vil\xE1g (\xE1ltal\xE1nos)",optUk:"Brit \xE9s \xEDr (n\xE9psz\xE1ml\xE1l\xE1sok)",optPoland:"Lengyel \xE9s k\xF6z\xE9p-eur\xF3pai",optUs:"Egyes\xFClt \xC1llamok",optNone:"Nincs",sortGen:"Gener\xE1ci\xF3 szerint (Ahnentafel)",sortChrono:"Id\u0151rendben (sz\xFClet\xE9si \xE9v)",markers:{census1841:"N\xE9psz\xE1ml. 1841",irishFamine:"\xCDr \xE9h\xEDns\xE9g",ww1:"I. vh.",ww2:"II. vh.",thirdPartition:"3. feloszt\xE1s",novUprising:"Nov. felkel\xE9s",janUprising:"Jan. felkel\xE9s",independence:"F\xFCggetlens\xE9g",usIndependence:"1776",census1850:"N\xE9psz\xE1ml. 1850",civilWar:"Polg\xE1rh\xE1bor\xFA",depression:"Nagy v\xE1ls\xE1g",frenchRev:"Francia forr.",rev1848:"1848",apollo11:"Apollo 11"}},it:{title:"Cronologia delle vite degli antenati",chartAriaLabel:"Cronologia della durata di vita degli antenati",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"vita":"vite"} \xB7 fino a ${n} ${n===1?"generazione":"generazioni"}`,paternal:"Linea paterna",maternal:"Linea materna",estimated:"Stimato",present:"presente",hoverHint:"Passa il mouse o fai clic su una barra per vedere i dettagli. Fai doppio clic per mostrare il grafico di quell\u2019antenato.",genLabel:e=>e===0?"persona principale":`generazione ${e}`,focusRoot:"Mostra grafico per questa persona",empty:"Nessun antenato diretto con date di nascita o morte registrate.",noRoot:"Seleziona una persona nell\u2019albero genealogico per vedere la cronologia dei suoi antenati.",loadError:"Impossibile caricare i dati degli antenati dalla fonte corrente.",secDisplay:"Opzioni cronologia",fGens:"Generazioni",fMarkers:"Marcatori storici",fSort:"Ordine delle righe",optWorld:"Mondo (generale)",optUk:"Britannico e irlandese (censimenti)",optPoland:"Polacco e centroeuropeo",optUs:"Stati Uniti",optNone:"Nessuno",sortGen:"Per generazione (Ahnentafel)",sortChrono:"Cronologico (anno di nascita)",markers:{census1841:"Cens. 1841",irishFamine:"Carestia irl.",ww1:"1\xAA GM",ww2:"2\xAA GM",thirdPartition:"3\xAA spartizione",novUprising:"Rivolta nov.",janUprising:"Rivolta gen.",independence:"Indipendenza",usIndependence:"1776",census1850:"Cens. 1850",civilWar:"Guerra civile",depression:"Grande Depr.",frenchRev:"Riv. francese",rev1848:"1848",apollo11:"Apollo 11"}},nl:{title:"Tijdlijn van voorouders",chartAriaLabel:"Tijdlijn van de levensduur van voorouders",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"persoon":"personen"} \xB7 tot ${n} ${n===1?"generatie":"generaties"}`,paternal:"Vaderskant",maternal:"Moederskant",estimated:"Geschat",present:"heden",hoverHint:"Beweeg over een balk of klik erop om details te bekijken. Dubbelklik om het overzicht voor die voorouder te tonen.",genLabel:e=>e===0?"hoofdpersoon":`generatie ${e}`,focusRoot:"Overzicht voor deze persoon tonen",empty:"Geen directe voorouders met vastgelegde geboorte- of overlijdensdata.",noRoot:"Selecteer een persoon in uw stamboom om de tijdlijn van diens voorouders te bekijken.",loadError:"Kan vooroudergegevens niet laden uit de huidige bron.",secDisplay:"Tijdlijnopties",fGens:"Generaties",fMarkers:"Historische markeringen",fSort:"Rijvolgorde",optWorld:"Wereld (algemeen)",optUk:"Brits & Iers (volkstellingen)",optPoland:"Pools & Centraal-Europees",optUs:"Verenigde Staten",optNone:"Geen",sortGen:"Per generatie (Ahnentafel)",sortChrono:"Chronologisch (geboortejaar)",markers:{census1841:"Telling 1841",irishFamine:"Ierse hongersn.",ww1:"WO I",ww2:"WO II",thirdPartition:"3e deling",novUprising:"Nov.-opstand",janUprising:"Jan.-opstand",independence:"Onafhankelijkh.",usIndependence:"1776",census1850:"Telling 1850",civilWar:"Burgeroorlog",depression:"Grote Depressie",frenchRev:"Franse Rev.",rev1848:"1848",apollo11:"Apollo 11"}},pl:{title:"O\u015B czasu \u017Cycia przodk\xF3w",chartAriaLabel:"O\u015B czasu d\u0142ugo\u015Bci \u017Cycia przodk\xF3w",summary:(e,t,n)=>`${e?`${e} \xB7 `:""}${t} os\xF3b \xB7 do ${n} pokole\u0144`,paternal:"Linia ojca",maternal:"Linia matki",estimated:"Szacowane",present:"obecnie",hoverHint:"Najed\u017A na pasek lub kliknij osob\u0119, aby zobaczy\u0107 szczeg\xF3\u0142y. Podw\xF3jne klikni\u0119cie ustawia osob\u0119 jako g\u0142\xF3wn\u0105.",genLabel:e=>e===0?"osoba g\u0142\xF3wna":`pokolenie ${e}`,focusRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",empty:"Brak bezpo\u015Brednich przodk\xF3w z zapisanymi datami urodzenia lub \u015Bmierci.",noRoot:"Wybierz osob\u0119 w drzewie, aby wy\u015Bwietli\u0107 o\u015B czasu \u017Cycia przodk\xF3w.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 danych przodk\xF3w z bie\u017C\u0105cego \u017Ar\xF3d\u0142a.",secDisplay:"Wy\u015Bwietlanie osi czasu",fGens:"Liczba pokole\u0144",fMarkers:"Znaczniki historyczne",fSort:"Kolejno\u015B\u0107 pask\xF3w",optWorld:"\u015Awiat (og\xF3lne)",optUk:"Wielka Brytania i Irlandia (spisy)",optPoland:"Polska i Europa \u015Arodkowa",optUs:"Stany Zjednoczone",optNone:"Brak znacznik\xF3w",sortGen:"Wed\u0142ug pokole\u0144 (Ahnentafel)",sortChrono:"Chronologicznie (rok urodzenia)",markers:{census1841:"Spis 1841",irishFamine:"G\u0142\xF3d w Irlandii",ww1:"I wojna \u015Bw.",ww2:"II wojna \u015Bw.",thirdPartition:"III rozbi\xF3r",novUprising:"Powst. listop.",janUprising:"Powst. styczn.",independence:"Niepodleg\u0142o\u015B\u0107",usIndependence:"Niepodleg\u0142o\u015B\u0107 USA",census1850:"Spis 1850",civilWar:"Wojna secesyjna",depression:"Wielki kryzys",frenchRev:"Rew. francuska",rev1848:"Wiosna Lud\xF3w",apollo11:"Ksi\u0119\u017Cyc"}},pt:{title:"Linha do tempo dos ancestrais",chartAriaLabel:"Linha do tempo da vida dos ancestrais",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"vida":"vidas"} \xB7 at\xE9 ${n} ${n===1?"gera\xE7\xE3o":"gera\xE7\xF5es"}`,paternal:"Lado paterno",maternal:"Lado materno",estimated:"Estimado",present:"presente",hoverHint:"Passe o cursor ou clique em uma barra para ver detalhes. Clique duas vezes para exibir o gr\xE1fico desse ancestral.",genLabel:e=>e===0?"pessoa principal":`gera\xE7\xE3o ${e}`,focusRoot:"Mostrar gr\xE1fico desta pessoa",empty:"Nenhum ancestral direto com datas de nascimento ou falecimento registradas.",noRoot:"Selecione uma pessoa na \xE1rvore geneal\xF3gica para ver a linha do tempo dos seus ancestrais.",loadError:"N\xE3o foi poss\xEDvel carregar os dados dos ancestrais da fonte atual.",secDisplay:"Op\xE7\xF5es da linha do tempo",fGens:"Gera\xE7\xF5es",fMarkers:"Marcadores hist\xF3ricos",fSort:"Ordem das linhas",optWorld:"Mundo (geral)",optUk:"Brit\xE2nico e irland\xEAs (censos)",optPoland:"Polon\xEAs e Europa Central",optUs:"Estados Unidos",optNone:"Nenhum",sortGen:"Por gera\xE7\xE3o (Ahnentafel)",sortChrono:"Cronol\xF3gica (ano de nascimento)",markers:{census1841:"Censo 1841",irishFamine:"Fome irlandesa",ww1:"1.\xAA GM",ww2:"2.\xAA GM",thirdPartition:"3.\xAA partilha",novUprising:"Levante nov.",janUprising:"Levante jan.",independence:"Independ\xEAncia",usIndependence:"1776",census1850:"Censo 1850",civilWar:"Guerra Civil",depression:"Grande Depress\xE3o",frenchRev:"Rev. Francesa",rev1848:"1848",apollo11:"Apollo 11"}},ru:{title:"\u0428\u043A\u0430\u043B\u0430 \u0436\u0438\u0437\u043D\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432",chartAriaLabel:"\u0428\u043A\u0430\u043B\u0430 \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438 \u0436\u0438\u0437\u043D\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432",summary:(e,t,n)=>`${B(e)}${t} ${we(t,"\u0447\u0435\u043B\u043E\u0432\u0435\u043A","\u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430","\u0447\u0435\u043B\u043E\u0432\u0435\u043A")} \xB7 \u0434\u043E ${n} ${n%10===1&&n%100!==11?"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F":"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439"}`,paternal:"\u041B\u0438\u043D\u0438\u044F \u043E\u0442\u0446\u0430",maternal:"\u041B\u0438\u043D\u0438\u044F \u043C\u0430\u0442\u0435\u0440\u0438",estimated:"\u041F\u0440\u0438\u0431\u043B\u0438\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u043E",present:"\u043D\u0430\u0441\u0442. \u0432\u0440\u0435\u043C\u044F",hoverHint:"\u041D\u0430\u0432\u0435\u0434\u0438\u0442\u0435 \u043A\u0443\u0440\u0441\u043E\u0440 \u0438\u043B\u0438 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u043F\u043E\u043B\u043E\u0441\u0443, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438. \u0414\u0432\u043E\u0439\u043D\u043E\u0439 \u0449\u0435\u043B\u0447\u043E\u043A \u043E\u0442\u043A\u0440\u043E\u0435\u0442 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u0430.",genLabel:e=>e===0?"\u043E\u0441\u043D\u043E\u0432\u043D\u0430\u044F \u043F\u0435\u0440\u0441\u043E\u043D\u0430":`\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435 ${e}`,focusRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0439 \u043F\u0435\u0440\u0441\u043E\u043D\u044B",empty:"\u041D\u0435\u0442 \u043F\u0440\u044F\u043C\u044B\u0445 \u043F\u0440\u0435\u0434\u043A\u043E\u0432 \u0441 \u0443\u043A\u0430\u0437\u0430\u043D\u043D\u044B\u043C\u0438 \u0434\u0430\u0442\u0430\u043C\u0438 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u0438\u043B\u0438 \u0441\u043C\u0435\u0440\u0442\u0438.",noRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u0432 \u0441\u0435\u043C\u0435\u0439\u043D\u043E\u043C \u0434\u0440\u0435\u0432\u0435, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0448\u043A\u0430\u043B\u0443 \u0436\u0438\u0437\u043D\u0438 \u0435\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u043E\u0432.",loadError:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0434\u0430\u043D\u043D\u044B\u0435 \u043E \u043F\u0440\u0435\u0434\u043A\u0430\u0445 \u0438\u0437 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430.",secDisplay:"\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u0448\u043A\u0430\u043B\u044B \u0432\u0440\u0435\u043C\u0435\u043D\u0438",fGens:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",fMarkers:"\u0418\u0441\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0432\u0435\u0445\u0438",fSort:"\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0441\u0442\u0440\u043E\u043A",optWorld:"\u041C\u0438\u0440 (\u043E\u0431\u0449\u0438\u0435)",optUk:"\u0411\u0440\u0438\u0442\u0430\u043D\u0438\u044F \u0438 \u0418\u0440\u043B\u0430\u043D\u0434\u0438\u044F (\u043F\u0435\u0440\u0435\u043F\u0438\u0441\u0438)",optPoland:"\u041F\u043E\u043B\u044C\u0448\u0430 \u0438 \u0426\u0435\u043D\u0442\u0440\u0430\u043B\u044C\u043D\u0430\u044F \u0415\u0432\u0440\u043E\u043F\u0430",optUs:"\u0421\u0428\u0410",optNone:"\u041D\u0435\u0442",sortGen:"\u041F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u043C (\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C)",sortChrono:"\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438 (\u0433\u043E\u0434 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F)",markers:{census1841:"\u041F\u0435\u0440\u0435\u043F. 1841",irishFamine:"\u0413\u043E\u043B\u043E\u0434 \u0432 \u0418\u0440\u043B.",ww1:"\u041F\u041C\u0412",ww2:"\u0412\u041C\u0412",thirdPartition:"III \u0440\u0430\u0437\u0434\u0435\u043B",novUprising:"\u041D\u043E\u044F\u0431\u0440. \u0432\u043E\u0441\u0441\u0442.",janUprising:"\u042F\u043D\u0432\u0430\u0440. \u0432\u043E\u0441\u0441\u0442.",independence:"\u041D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u044C",usIndependence:"1776",census1850:"\u041F\u0435\u0440\u0435\u043F. 1850",civilWar:"\u0413\u0440\u0430\u0436\u0434. \u0432\u043E\u0439\u043D\u0430",depression:"\u0412\u0435\u043B. \u0434\u0435\u043F\u0440\u0435\u0441\u0441\u0438\u044F",frenchRev:"\u0424\u0440\u0430\u043D\u0446. \u0440\u0435\u0432.",rev1848:"1848",apollo11:"\u0410\u043F\u043E\u043B\u043B\u043E\u043D-11"}},sv:{title:"Tidslinje \xF6ver f\xF6rf\xE4der",chartAriaLabel:"Tidslinje \xF6ver f\xF6rf\xE4ders livsl\xE4ngder",summary:(e,t,n)=>`${B(e)}${t} ${t===1?"person":"personer"} \xB7 upp till ${n} ${n===1?"generation":"generationer"}`,paternal:"Faderns sida",maternal:"Moderns sida",estimated:"Uppskattat",present:"nutid",hoverHint:"Hovra eller klicka p\xE5 en stapel f\xF6r att visa detaljer. Dubbelklicka f\xF6r att visa diagrammet f\xF6r den f\xF6rfadern.",genLabel:e=>e===0?"huvudperson":`generation ${e}`,focusRoot:"Visa diagram f\xF6r denna person",empty:"Inga direkta f\xF6rf\xE4der med registrerade f\xF6delse- eller d\xF6dsdatum.",noRoot:"V\xE4lj en person i sl\xE4kttr\xE4det f\xF6r att visa tidslinjen \xF6ver deras f\xF6rf\xE4der.",loadError:"Kunde inte l\xE4sa in f\xF6rf\xE4dersdata fr\xE5n den aktuella k\xE4llan.",secDisplay:"Tidslinjealternativ",fGens:"Generationer",fMarkers:"Historiska mark\xF6rer",fSort:"Radordning",optWorld:"V\xE4rlden (allm\xE4nt)",optUk:"Brittiskt och irl\xE4ndskt (folkr\xE4kningar)",optPoland:"Polen och Centraleuropa",optUs:"USA",optNone:"Inga",sortGen:"Per generation (Ahnentafel)",sortChrono:"Kronologiskt (f\xF6delse\xE5r)",markers:{census1841:"Folkr. 1841",irishFamine:"Irl. sv\xE4lten",ww1:"1:a vk",ww2:"2:a vk",thirdPartition:"3:e delningen",novUprising:"Nov.-upproret",janUprising:"Jan.-upproret",independence:"Sj\xE4lvst\xE4ndighet",usIndependence:"1776",census1850:"Folkr. 1850",civilWar:"Inb\xF6rdeskriget",depression:"Depressionen",frenchRev:"Franska rev.",rev1848:"1848",apollo11:"Apollo 11"}},uk:{title:"\u0428\u043A\u0430\u043B\u0430 \u0436\u0438\u0442\u0442\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",chartAriaLabel:"\u0428\u043A\u0430\u043B\u0430 \u0442\u0440\u0438\u0432\u0430\u043B\u043E\u0441\u0442\u0456 \u0436\u0438\u0442\u0442\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",summary:(e,t,n)=>`${B(e)}${t} ${we(t,"\u043E\u0441\u043E\u0431\u0430","\u043E\u0441\u043E\u0431\u0438","\u043E\u0441\u0456\u0431")} \xB7 \u0434\u043E ${n} ${n%10===1&&n%100!==11?"\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F":"\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C"}`,paternal:"\u041B\u0456\u043D\u0456\u044F \u0431\u0430\u0442\u044C\u043A\u0430",maternal:"\u041B\u0456\u043D\u0456\u044F \u043C\u0430\u0442\u0435\u0440\u0456",estimated:"\u041F\u0440\u0438\u0431\u043B\u0438\u0437\u043D\u043E",present:"\u0434\u043E\u0442\u0435\u043F\u0435\u0440",hoverHint:"\u041D\u0430\u0432\u0435\u0434\u0456\u0442\u044C \u043A\u0443\u0440\u0441\u043E\u0440 \u0430\u0431\u043E \u043D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u043D\u0430 \u0441\u043C\u0443\u0433\u0443, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0434\u0435\u0442\u0430\u043B\u0456. \u041F\u043E\u0434\u0432\u0456\u0439\u043D\u0435 \u043A\u043B\u0430\u0446\u0430\u043D\u043D\u044F \u043F\u043E\u043A\u0430\u0436\u0435 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u044C\u043E\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u0430.",genLabel:e=>e===0?"\u0433\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430":`\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F ${e}`,focusRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",empty:"\u041D\u0435\u043C\u0430\u0454 \u043F\u0440\u044F\u043C\u0438\u0445 \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0456\u0437 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u043C\u0438 \u0434\u0430\u0442\u0430\u043C\u0438 \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F \u0447\u0438 \u0441\u043C\u0435\u0440\u0442\u0456.",noRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443 \u0432 \u0440\u043E\u0434\u0438\u043D\u043D\u043E\u043C\u0443 \u0434\u0435\u0440\u0435\u0432\u0456, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0448\u043A\u0430\u043B\u0443 \u0436\u0438\u0442\u0442\u044F \u0457\u0457 \u043F\u0440\u0435\u0434\u043A\u0456\u0432.",loadError:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0430\u043D\u0456 \u043F\u0440\u043E \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0456\u0437 \u043F\u043E\u0442\u043E\u0447\u043D\u043E\u0433\u043E \u0434\u0436\u0435\u0440\u0435\u043B\u0430.",secDisplay:"\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u0438 \u0448\u043A\u0430\u043B\u0438 \u0447\u0430\u0441\u0443",fGens:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",fMarkers:"\u0406\u0441\u0442\u043E\u0440\u0438\u0447\u043D\u0456 \u043F\u043E\u0437\u043D\u0430\u0447\u043A\u0438",fSort:"\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0440\u044F\u0434\u043A\u0456\u0432",optWorld:"\u0421\u0432\u0456\u0442 (\u0437\u0430\u0433\u0430\u043B\u044C\u043D\u0456)",optUk:"\u0411\u0440\u0438\u0442\u0430\u043D\u0456\u044F \u0442\u0430 \u0406\u0440\u043B\u0430\u043D\u0434\u0456\u044F (\u043F\u0435\u0440\u0435\u043F\u0438\u0441\u0438)",optPoland:"\u041F\u043E\u043B\u044C\u0449\u0430 \u0442\u0430 \u0426\u0435\u043D\u0442\u0440\u0430\u043B\u044C\u043D\u0430 \u0404\u0432\u0440\u043E\u043F\u0430",optUs:"\u0421\u0428\u0410",optNone:"\u041D\u0435\u043C\u0430\u0454",sortGen:"\u0417\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438 (\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C)",sortChrono:"\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u043E (\u0440\u0456\u043A \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F)",markers:{census1841:"\u041F\u0435\u0440\u0435\u043F. 1841",irishFamine:"\u0413\u043E\u043B\u043E\u0434 \u0432 \u0406\u0440\u043B.",ww1:"\u041F\u0421\u0412",ww2:"\u0414\u0421\u0412",thirdPartition:"III \u043F\u043E\u0434\u0456\u043B",novUprising:"\u041B\u0438\u0441\u0442\u043E\u043F. \u043F\u043E\u0432\u0441\u0442.",janUprising:"\u0421\u0456\u0447\u043D. \u043F\u043E\u0432\u0441\u0442.",independence:"\u041D\u0435\u0437\u0430\u043B\u0435\u0436\u043D\u0456\u0441\u0442\u044C",usIndependence:"1776",census1850:"\u041F\u0435\u0440\u0435\u043F. 1850",civilWar:"\u0413\u0440\u043E\u043C. \u0432\u0456\u0439\u043D\u0430",depression:"\u0412\u0435\u043B. \u0434\u0435\u043F\u0440\u0435\u0441\u0456\u044F",frenchRev:"\u0424\u0440\u0430\u043D\u0446. \u0440\u0435\u0432.",rev1848:"1848",apollo11:"\u0410\u043F\u043E\u043B\u043B\u043E\u043D-11"}}};function O(e){return He[Y(e)]}function ee(e){let t=e==="dark";return{bg:t?"#0f172a":"#ffffff",ink:t?"#f1f5f9":"#0f172a",inkSoft:t?"#94a3b8":"#475569",rootFill:t?"#e2e8f0":"#1e293b",rootText:t?"#0f172a":"#ffffff",rule:t?"#334155":"#cbd5e1",grid:t?"#1e293b":"#e2e8f0",sea:t?"#5aa3c7":"#2f6a86",heather:t?"#a48cc9":"#6b5a86",war:t?"#f87171":"#b91c1c",event:t?"#fbbf24":"#92400e",census:t?"#94a3b8":"#64748b",highlight:t?"#f8fafc":"#0f172a"}}function Ke(e,t="en"){let n=O(t).markers;switch(e){case"none":return[];case"uk":return[{year:1841,label:n.census1841,kind:"census"},{year:1847,label:n.irishFamine,kind:"event"},{year:1861,label:"1861",kind:"census"},{year:1881,label:"1881",kind:"census"},{year:1901,label:"1901",kind:"census"},{year:1914,label:n.ww1,kind:"war"},{year:1921,label:"1921",kind:"census"},{year:1939,label:n.ww2,kind:"war"}];case"poland":return[{year:1795,label:n.thirdPartition,kind:"event"},{year:1830,label:n.novUprising,kind:"war"},{year:1863,label:n.janUprising,kind:"war"},{year:1914,label:n.ww1,kind:"war"},{year:1918,label:n.independence,kind:"event"},{year:1939,label:n.ww2,kind:"war"},{year:1945,label:"1945",kind:"event"},{year:1989,label:"1989",kind:"event"}];case"us":return[{year:1776,label:n.usIndependence,kind:"event"},{year:1850,label:n.census1850,kind:"census"},{year:1861,label:n.civilWar,kind:"war"},{year:1880,label:"1880",kind:"census"},{year:1900,label:"1900",kind:"census"},{year:1917,label:n.ww1,kind:"war"},{year:1929,label:n.depression,kind:"event"},{year:1941,label:n.ww2,kind:"war"}];case"world":default:return[{year:1789,label:n.frenchRev,kind:"event"},{year:1848,label:n.rev1848,kind:"event"},{year:1914,label:n.ww1,kind:"war"},{year:1918,label:"1918",kind:"event"},{year:1939,label:n.ww2,kind:"war"},{year:1945,label:"1945",kind:"event"},{year:1969,label:n.apollo11,kind:"event"},{year:1989,label:"1989",kind:"event"}]}}function xe(e,t,n,d="generation"){let m=pe(e,t,n),c=new Date().getFullYear(),h=[];for(let[b,v]of m){let u=v.birth?.date?.year??null,y=v.death?.date?.year??null;if(u===null&&y===null)continue;let M=u??(y!==null?y-70:null),k=y??(v.living?c:u!==null?Math.min(u+75,c):null);if(M===null||k===null)continue;let E=Math.max(k,M+1);h.push({id:v.id,n:b,gen:me(b),paternal:he(b),name:v.name,start:M,end:E,estimatedStart:u===null,estimatedEnd:y===null&&!v.living,living:v.living&&y===null,place:be(v.birth?.place)||null})}return d==="chronological"?h.sort((b,v)=>b.start-v.start||b.gen-v.gen||b.n-v.n):h.sort((b,v)=>b.gen-v.gen||b.n-v.n),h}function Z(e){let{lives:t,markerSet:n,locale:d,theme:m,selectedId:c,hoveredN:h,includeHeader:b,exportSubtitle:v}=e,u=ee(m),y=O(d);if(t.length===0)return{width:960,height:160,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 160" width="960" height="160" role="img" aria-label="${S(y.chartAriaLabel)}"><rect x="0" y="0" width="960" height="160" fill="${u.bg}" /><text x="480" y="84" font-size="14" fill="${u.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${S(y.empty)}</text></svg>`};let M=Math.min(...t.map(g=>g.start)),k=Math.max(...t.map(g=>g.end)),E=Math.floor(M/10)*10,j=Math.ceil((k+2)/10)*10,z=Math.max(20,j-E),$=980,R=24,N=24,P=t.length>48?16:t.length>26?20:24,T=Math.max(10,P-6),U=b?56:0,i=U+46,r=32,o=i+t.length*P+r,s=$-R-N,l=g=>R+(g-E)/z*s,w=z>260?50:z>140?20:10,a=[];if(a.push(`<svg class="lt-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${$} ${o}" width="${$}" height="${o}" role="img" aria-label="${S(y.chartAriaLabel)}">`),a.push(`<rect x="0" y="0" width="${$}" height="${o}" fill="${u.bg}" />`),b){a.push(`<text x="${R}" y="26" font-size="18" font-weight="600" fill="${u.ink}" font-family="Georgia, 'Times New Roman', serif">${S(y.title)}</text>`),v&&a.push(`<text x="${R}" y="44" font-size="11.5" fill="${u.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${S(v)}</text>`);let g=[{label:y.paternal,fill:u.sea,opacity:1},{label:y.maternal,fill:u.heather,opacity:1},{label:y.estimated,fill:u.sea,opacity:.45}],p=$-N;for(let C=g.length-1;C>=0;C--){let L=g[C],F=L.label.length*6.5;p-=F,a.push(`<text x="${p.toFixed(1)}" y="27" font-size="11" fill="${u.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${S(L.label)}</text>`),p-=18,a.push(`<rect x="${p.toFixed(1)}" y="18.5" width="12" height="9" rx="2" fill="${L.fill}" opacity="${L.opacity}" />`),p-=14}}for(let g=Math.ceil(E/w)*w;g<=j;g+=w){let p=l(g);a.push(`<line x1="${p.toFixed(1)}" y1="${i-6}" x2="${p.toFixed(1)}" y2="${o-r+4}" stroke="${u.grid}" stroke-width="1" />`),a.push(`<text x="${p.toFixed(1)}" y="${o-10}" font-size="11" fill="${u.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${g}</text>`)}let f=Ke(n,d).filter(g=>g.year>=E&&g.year<=j),x=-999,A=!1;for(let g of f){let p=l(g.year),C=g.kind==="war"?u.war:g.kind==="event"?u.event:u.census,L=g.kind==="census"?"2 3":"4 3";p-x<58?A=!A:A=!1,x=p;let F=U+(A?29:14),G=Math.max(20,g.label.length*3.2),W=Math.min($-N-G,Math.max(R+G,p));a.push(`<line x1="${p.toFixed(1)}" y1="${i-10}" x2="${p.toFixed(1)}" y2="${o-r+2}" stroke="${C}" stroke-width="${g.kind==="war"?1.25:1}" stroke-dasharray="${L}" opacity="0.72" />`),a.push(`<text x="${W.toFixed(1)}" y="${F}" font-size="10.5" fill="${C}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="${g.kind==="war"?"600":"400"}">${S(g.label)}</text>`)}a.push(`<line x1="${R}" y1="${i-6}" x2="${$-N}" y2="${i-6}" stroke="${u.rule}" stroke-width="1" />`);for(let g=0;g<t.length;g++){let p=t[g],C=i+g*P,L=l(p.start),F=l(p.end),G=Math.max(6,F-L),W=p.n===1,K=W?u.rootFill:p.paternal?u.sea:u.heather,I=W?u.rootText:"#ffffff",H=p.estimatedStart||p.estimatedEnd,q=h===p.n||c!==null&&c===p.id,V=H?.52:.88,Ce=q?1:V;g>0&&t[g-1].gen!==p.gen&&a.push(`<line x1="${R}" y1="${(C-2).toFixed(1)}" x2="${$-N}" y2="${(C-2).toFixed(1)}" stroke="${u.rule}" stroke-width="0.6" opacity="0.45" />`);let Ae=G>=72||p.gen<=2||q,Le=G>=Math.min(p.name.length*6.4+14,150),oe=p.name.length>26?`${p.name.slice(0,24)}\u2026`:p.name,ze=p.living?y.present:`${p.estimatedEnd?"~":""}${p.end}`,Pe=`${p.name} (${p.estimatedStart?"~":""}${p.start}\u2013${ze})`;if(a.push(`<g class="lt-bar${q?" is-active":""}" data-person-id="${S(p.id)}" data-n="${p.n}" data-base-opacity="${V}" tabindex="0" role="button" aria-label="${S(Pe)}">`),a.push(`<rect class="lt-bar-rect" x="${L.toFixed(1)}" y="${C.toFixed(1)}" width="${G.toFixed(1)}" height="${T}" rx="3" fill="${K}" opacity="${Ce}"${q?` stroke="${u.highlight}" stroke-width="1.8"`:""} />`),Ae)if(Le&&!H)a.push(`<text x="${(L+6).toFixed(1)}" y="${(C+T-3.5).toFixed(1)}" font-size="${P>=20?11:10}" fill="${I}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${S(oe)}</text>`);else{let ae=F+120>$-N&&L>R+130,Ne=ae?L-6:F+6,Re=ae?"end":"start";a.push(`<text x="${Ne.toFixed(1)}" y="${(C+T-3).toFixed(1)}" font-size="${P>=20?11:10}" fill="${u.ink}" text-anchor="${Re}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${S(oe)}</text>`)}a.push("</g>")}return a.push("</svg>"),{svg:a.join(""),width:$,height:o}}async function qe(e,t,n,d=2){let m=new Blob([e],{type:"image/svg+xml;charset=utf-8"}),c=URL.createObjectURL(m);try{let h=new Image;await new Promise((y,M)=>{h.onload=()=>y(),h.onerror=()=>M(new Error("Failed to render SVG to image")),h.src=c});let b=document.createElement("canvas");b.width=Math.round(t*d),b.height=Math.round(n*d);let v=b.getContext("2d");if(!v)throw new Error("Canvas 2D unavailable");return v.scale(d,d),v.drawImage(h,0,0,t,n),await(await new Promise((y,M)=>{b.toBlob(k=>k?y(k):M(new Error("PNG export failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(c)}}async function $e(e,t,n){let d=O(n.locale),m=d.summary(n.rootName,n.lives.length,n.generations),{svg:c,width:h,height:b}=Z({lives:n.lives,markerSet:n.markerSet,locale:n.locale,theme:e==="print-html"?"light":n.theme,selectedId:null,hoveredN:null,includeHeader:!0,exportSubtitle:m});if(e==="svg")return{mimeType:"image/svg+xml",data:c,filename:"ancestor-lives-timeline.svg"};if(e==="png")return{mimeType:"image/png",data:await qe(c,h,b,t?.scale??2),filename:"ancestor-lives-timeline.png"};if(e==="print-html")return{mimeType:"text/html",data:ce(c,{title:d.title,locale:n.locale,orientation:"landscape"}),filename:"ancestor-lives-timeline.html"};throw new Error(`Unsupported export format: ${e}`)}var _={generations:"6",markers:"world",sortMode:"generation"};function te(e){let t=O(e);return{sections:[{id:"timeline",title:t.secDisplay,fields:[{key:"generations",type:"select",label:t.fGens,options:[{value:"4",label:"4"},{value:"5",label:"5"},{value:"6",label:"6"},{value:"7",label:"7"},{value:"8",label:"8"}],default:_.generations},{key:"markers",type:"select",label:t.fMarkers,options:[{value:"world",label:t.optWorld},{value:"uk",label:t.optUk},{value:"poland",label:t.optPoland},{value:"us",label:t.optUs},{value:"none",label:t.optNone}],default:_.markers},{key:"sortMode",type:"select",label:t.fSort,options:[{value:"generation",label:t.sortGen},{value:"chronological",label:t.sortChrono}],default:_.sortMode}]}]}}function Se(e){let t=Number(e.generations??_.generations);return Number.isFinite(t)?Math.min(8,Math.max(3,Math.round(t))):6}function Me(e){let t=String(e.markers??_.markers);return t==="uk"||t==="poland"||t==="us"||t==="none"?t:"world"}function Ee(e){return e.sortMode==="chronological"?"chronological":"generation"}var Ie=`/* Ancestor Lives Timeline \u2014 OAKS v1 Plugin Styles */

* {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  background: var(--fta-paper);
  color: var(--fta-ink);
  font-family: var(--fta-font-sans);
  font-size: 14px;
  line-height: 1.45;
  overflow: hidden;
}

.lt-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.lt-infobar {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 14px;
  padding: 7px 16px;
  background: var(--fta-paper-deep);
  border-bottom: 1px solid var(--fta-rule);
}

.lt-summary {
  font-size: 12px;
  color: var(--fta-ink-soft);
  min-width: 0;
}

.lt-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
  color: var(--fta-ink-soft);
}

.lt-swatch {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.lt-swatch i {
  display: inline-block;
  width: 12px;
  height: 9px;
  border-radius: 2px;
}

.lt-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: auto;
  padding: 12px 16px 18px;
}

.lt-wrap {
  max-width: 1080px;
  margin: 0 auto;
}

.lt-chart-box {
  width: 100%;
}

.lt-svg {
  display: block;
  width: 100%;
  height: auto;
}

.lt-bar {
  cursor: pointer;
  outline: none;
}

.lt-bar:focus-visible .lt-bar-rect {
  stroke: var(--fta-sea);
  stroke-width: 2.2;
}

.lt-empty {
  padding: 48px 20px;
  text-align: center;
  color: var(--fta-ink-soft);
  font-family: var(--fta-font-serif);
  font-size: 15px;
}

.lt-inspector {
  flex: 0 0 auto;
  border-top: 1px solid var(--fta-rule);
  background: var(--fta-paper-deep);
  padding: 9px 16px;
  min-height: 58px;
  display: flex;
  align-items: center;
}

.lt-inspector-inner {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

.lt-inspector-empty {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  font-size: 12.5px;
  color: var(--fta-ink-soft);
}

.lt-face {
  width: 38px;
  height: 38px;
  border-radius: 5px;
  object-fit: cover;
  border: 1px solid var(--fta-rule);
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--fta-surface);
  color: var(--fta-ink-soft);
  font-size: 12px;
  font-weight: 600;
}

.lt-inspector-text {
  flex: 1;
  min-width: 0;
}

.lt-inspector-main {
  font-size: 13.5px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
}

.lt-years {
  font-variant-numeric: tabular-nums;
  color: var(--fta-ink-soft);
}

.lt-place {
  color: var(--fta-ink-soft);
  font-size: 12.5px;
}

.lt-inspector-meta {
  font-size: 12px;
  color: var(--fta-ink-soft);
  margin-top: 1px;
}

.lt-btn {
  border: 1px solid var(--fta-rule);
  background: var(--fta-surface);
  color: var(--fta-ink);
  padding: 5px 10px;
  border-radius: 5px;
  font-family: var(--fta-font-sans);
  font-size: 12px;
  cursor: pointer;
  flex: none;
  white-space: nowrap;
}

.lt-btn:hover {
  border-color: var(--fta-sea);
  color: var(--fta-sea);
}

.lt-btn:focus-visible {
  outline: 2px solid var(--fta-sea);
  outline-offset: 2px;
}

@media (max-width: 520px) {
  .lt-infobar {
    padding: 6px 10px;
  }

  .lt-scroll {
    padding: 8px 10px 14px;
  }

  .lt-inspector {
    padding: 8px 10px;
  }

  .lt-inspector-inner {
    flex-wrap: wrap;
    gap: 8px;
  }

  .lt-btn {
    width: 100%;
    text-align: center;
  }
}
`;var ne="fta-lives-style";function re(){let e=null,t="en",n="light",d=null,m=null,c=null,h={..._},b=!1,v={people:[],families:[]},u=null,y=[],M=ve(),k=le();function E(){return Se(h)}function j(){return Me(h)}function z(){return Ee(h)}function $(){return u?.byId.get(u.rootId)?.name??""}function R(){return c!==null?y.find(a=>a.n===c)??null:m?y.find(a=>a.id===m)??null:y[0]??null}function N(){if(v.people.length===0){u=null,y=[];return}u=ue(v,d),y=xe(u,u.rootId,E(),z())}async function P(a,f){let x=d??m;if(b=!1,!x)return v={people:[],families:[]},N(),!0;try{let A=await a.getAncestors({personId:x,generations:E()},{signal:f});return f.aborted?!1:(v=A.data,N(),!0)}catch(A){return J(A)||f.aborted?!1:(v={people:[],families:[]},N(),b=!0,!0)}}function T(a){let f=O(t);if(!a)return`<div class="lt-inspector-empty">${S(f.hoverHint)}</div>`;let x=M.get(a.id),A=x?`<img class="lt-face" src="${S(x)}" alt="" />`:`<span class="lt-face lt-face-init" aria-hidden="true">${S(ye(a.name))}</span>`,g=`${a.estimatedStart?"~":""}${a.start}`,p=a.living?f.present:`${a.estimatedEnd?"~":""}${a.end}`,C=a.end-a.start,L=!a.estimatedStart&&!a.estimatedEnd&&C>=0?` (${C})`:"",F=ge(a.n,t);return`
      <div class="lt-inspector-inner">
        ${A}
        <div class="lt-inspector-text">
          <div class="lt-inspector-main">
            <strong>${S(a.name)}</strong>
            <span class="lt-years">${S(g)}\u2013${S(p)}${S(L)}</span>
            ${a.place?`<span class="lt-place">\xB7 ${S(a.place)}</span>`:""}
          </div>
          <div class="lt-inspector-meta">
            ${S(f.genLabel(a.gen))}${a.gen>0?` \xB7 ${S(F)}`:""}
          </div>
        </div>
        ${a.id!==d?`<button type="button" class="lt-btn" id="lt-focus-root" data-root="${S(a.id)}">${S(f.focusRoot)}</button>`:""}
      </div>
    `}function U(){return typeof document>"u"?null:document.getElementById("app")}function i(){let f=U()?.querySelector("#lt-focus-root");f&&(f.onclick=()=>{let x=f.dataset.root;x&&e?.setRootPerson(x)})}function r(){let f=U()?.querySelector("#lt-inspector");f&&(f.innerHTML=T(R()),i())}function o(){let a=U();if(!a)return;let f=ee(n);for(let x of Array.from(a.querySelectorAll(".lt-bar"))){let A=x.dataset.personId??"",g=Number(x.dataset.n),p=x.dataset.baseOpacity??"0.88",C=c===g||m!==null&&m===A;x.classList.toggle("is-active",C);let L=x.querySelector(".lt-bar-rect");L&&(L.setAttribute("opacity",C?"1":p),C?(L.setAttribute("stroke",f.highlight),L.setAttribute("stroke-width","1.8")):(L.removeAttribute("stroke"),L.removeAttribute("stroke-width")))}}function s(){if(typeof document>"u")return;let a=document.getElementById(ne);a||(a=document.createElement("style"),a.id=ne,document.head.appendChild(a)),a.textContent=`${ke(n)}
${Ie}`,document.documentElement.dataset.theme=n}function l(){let a=U();if(!a)return;s();let f=O(t),x=$(),{svg:A}=Z({lives:y,markerSet:j(),locale:t,theme:n,selectedId:m,hoveredN:c}),g=b?f.loadError:!d&&!m?f.noRoot:f.empty;a.innerHTML=`
      <div class="lt-root">
        <div class="lt-infobar">
          <span class="lt-summary">${S(f.summary(x,y.length,E()))}</span>
          <div class="lt-legend">
            <span class="lt-swatch"><i style="background:var(--fta-sea)"></i>${S(f.paternal)}</span>
            <span class="lt-swatch"><i style="background:var(--fta-heather)"></i>${S(f.maternal)}</span>
            <span class="lt-swatch"><i style="background:var(--fta-sea);opacity:0.45"></i>${S(f.estimated)}</span>
          </div>
        </div>
        <div class="lt-scroll">
          <div class="lt-wrap">
            <div class="lt-chart-box">
              ${y.length>0?A:`<div class="lt-empty"${b?' role="alert"':""}>${S(g)}</div>`}
            </div>
          </div>
        </div>
        <footer class="lt-inspector" id="lt-inspector" aria-live="polite">
          ${T(R())}
        </footer>
      </div>
    `,i();for(let p of Array.from(a.querySelectorAll(".lt-bar"))){let C=p.dataset.personId,L=Number(p.dataset.n);p.onmouseenter=()=>{c=L,o(),r()},p.onmouseleave=()=>{c===L&&(c=null),o(),r()},p.onclick=()=>{m=C,o(),r(),e?.selectPerson(C)},p.ondblclick=()=>{e?.setRootPerson(C)},p.onkeydown=F=>{(F.key==="Enter"||F.key===" ")&&(F.preventDefault(),m=C,o(),r(),e?.selectPerson(C))}}}async function w(a,f){if(!u||y.length===0||f.aborted)return;let x=y.map(g=>u.byId.get(g.id)).filter(g=>!!g);await M.preload(a,x,48,f)&&!f.aborted&&r()}return{async onInit(a,f){e=f,t=a.locale,n=a.theme,d=a.rootPersonId,m=a.selectedPersonId,h=Q(_,a.settings);let x=k.begin();return await P(f,x.signal)&&x.isCurrent()&&(l(),w(f,x.signal)),{settingsSchema:te(t),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(a,f){d=a,c=null;let x=k.begin();await P(f,x.signal)&&x.isCurrent()&&(l(),w(f,x.signal))},onSelectedPersonChange(a){m=a,o(),r()},async onSettingsChange(a,f){let x=E();h=Q(_,a);let A=k.begin();if(E()>x||v.people.length===0){if(!await P(f,A.signal)||!A.isCurrent())return}else N();l(),w(f,A.signal)},onLocaleChange(a,f){t=a,f.setSettingsSchema(te(t)),l()},onThemeChange(a){n=a,l()},async onExport(a,f){return $e(a,f,{lives:y,markerSet:j(),locale:t,theme:n,rootName:$(),generations:E()})},onDestroy(){k.cancel(),M.clear(),typeof document<"u"&&document.getElementById(ne)?.remove(),e=null}}}de(re);})();
/*!
 * Adapted from hurricaneworks/family-tree-analysis
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */
/*!
 * Shared locale normalization for family-tree-analysis-oaks plugins
 * Licensed under the MIT License
 */
/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/ancestry.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */
/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/gaps.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */
/*!
 * Adapted from hurricaneworks/family-tree-analysis (src/lib/format.ts)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */
/*!
 * Shared editorial theme CSS variables & portrait cache for OAKS ports of
 * hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell).
 */
/*!
 * Ancestor Lives Timeline — Localization strings
 * Adapted from hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell)
 */
/*!
 * Ancestor Lives Timeline — SVG Gantt chart builder
 * Adapted from hurricaneworks/family-tree-analysis (src/app/lives/Lives.tsx & lives/page.tsx)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */
/*!
 * Ancestor Lives Timeline — Export helpers (SVG, PNG, printable HTML)
 * Adapted from hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell)
 */
/*!
 * Ancestor Lives Timeline — Host settings schema and value parsers
 * Adapted from hurricaneworks/family-tree-analysis (MIT, Copyright (c) 2026 Alastair Campbell)
 */
/*!
 * Ancestor Lives Timeline — OAKS v1 plugin controller
 * Adapted from hurricaneworks/family-tree-analysis (src/app/lives/Lives.tsx & lives/page.tsx)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */
/*!
 * Ancestor Lives Timeline — OAKS v1 Plugin Entry Point
 * Adapted from hurricaneworks/family-tree-analysis (src/app/lives/Lives.tsx & lives/page.tsx)
 * Copyright (c) 2026 Alastair Campbell
 * Licensed under the MIT License
 */

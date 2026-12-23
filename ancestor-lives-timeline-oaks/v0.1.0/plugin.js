"use strict";(()=>{var _=class extends Error{code;retryable;constructor(e){super(e.message),this.name="OaksProtocolError",this.code=e.code,this.retryable=!!e.retryable}},Y=new Map;function oe(t,e){let a=null,c=!1,h=0,d=null,m=new Map,b=new Map,k=new Set,u=null,y=null,E=(n,r)=>{!a||c||(r&&r.length>0?a.postMessage(n,r):a.postMessage(n))},w=n=>E(n),M=(n,r,s)=>{if(c||!a)return Promise.reject(new _({code:"CANCELLED",message:"Plugin session is not active"}));if(s?.aborted)return Promise.reject(new _({code:"CANCELLED",message:"Request aborted"}));let l=`p_${++h}`;return new Promise((x,o)=>{let f;if(s){let v=()=>{m.get(l)&&(m.delete(l),w({kind:"notification",method:"cancelRequest",params:{requestId:l}}),o(new _({code:"CANCELLED",message:"Request cancelled"})))};s.addEventListener("abort",v,{once:!0}),f=()=>s.removeEventListener("abort",v)}m.set(l,{resolve:x,reject:o,cleanupAbort:f}),E({kind:"request",requestId:l,method:n,params:r})})},O=n=>({get init(){return d??n},getPeople:(r,s)=>M("getPeople",r,s?.signal),getAncestors:(r,s)=>M("getAncestors",r,s?.signal),getDescendants:(r,s)=>M("getDescendants",r,s?.signal),getAll:r=>M("getAll",{},r?.signal),getMedia:(r,s)=>M("getMedia",r,s?.signal),async getMediaObjectUrl(r,s){let l=await M("getMedia",{mediaId:r,maxWidth:s?.maxWidth,maxHeight:s?.maxHeight},s?.signal),x=new Blob([l.data],{type:l.mimeType||"application/octet-stream"}),o=URL.createObjectURL(x);return k.add(o),Y.set(o,x),o},revokeMediaObjectUrl(r){if(k.delete(r)){Y.delete(r);try{URL.revokeObjectURL(r)}catch{}}},openPersonLink:(r,s)=>M("openPersonLink",{personId:r,url:s}),selectPerson:r=>w({kind:"notification",method:"selectPerson",params:{personId:r}}),setRootPerson:r=>w({kind:"notification",method:"requestRootPerson",params:{personId:r}}),setPluginState:r=>w({kind:"notification",method:"updatePluginState",params:{pluginState:r}}),setSettingsSchema:r=>w({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:r}}),reportFatalError:(r,s)=>w({kind:"notification",method:"fatalError",params:{message:r,stack:s}})}),P=null,$=!1,T=[],N=Promise.resolve(),z=async n=>{if(!c)try{switch(n.method){case"setRootPerson":{d&&(d={...d,rootPersonId:n.params.personId}),P&&t.onRootPersonChange&&await t.onRootPersonChange(n.params.personId,P);break}case"setSelectedPerson":{d&&(d={...d,selectedPersonId:n.params.personId}),P&&t.onSelectedPersonChange&&await t.onSelectedPersonChange(n.params.personId,P);break}case"setSettings":{d&&(d={...d,settings:n.params.settings}),P&&t.onSettingsChange&&await t.onSettingsChange(n.params.settings,P);break}case"setLocale":{d&&(d={...d,locale:n.params.locale}),P&&t.onLocaleChange&&await t.onLocaleChange(n.params.locale,P);break}case"setTheme":{d&&(d={...d,theme:n.params.theme}),P&&t.onThemeChange&&await t.onThemeChange(n.params.theme,P);break}}}catch(r){let s=r instanceof Error?r.message:String(r),l=r instanceof Error?r.stack:void 0;w({kind:"notification",method:"fatalError",params:{message:s,stack:l}})}},B=n=>{N=N.then(()=>z(n))},R=async n=>{if(c)return;let r=n.data;if(!(!r||typeof r!="object")){if(r.kind==="response"){let s=m.get(r.requestId);if(!s)return;m.delete(r.requestId),s.cleanupAbort?.();let l=r.payload;l.ok?s.resolve(l.result):s.reject(new _(l.error));return}if(r.kind==="request"&&r.method==="export"){if(!P||!t.onExport){E({kind:"response",requestId:r.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${r.params.format}" is not implemented`}}});return}let s=new AbortController;b.set(r.requestId,s);try{let l=await t.onExport(r.params.format,r.params.options,P,s.signal);if(s.signal.aborted){E({kind:"response",requestId:r.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let x=l.data instanceof ArrayBuffer?[l.data]:[];E({kind:"response",requestId:r.requestId,payload:{ok:!0,result:l}},x)}catch(l){if(s.signal.aborted||l instanceof DOMException&&l.name==="AbortError"){E({kind:"response",requestId:r.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let x=l instanceof Error?l.message:String(l),o=l instanceof _?{code:l.code,message:l.message,...l.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:x};E({kind:"response",requestId:r.requestId,payload:{ok:!1,error:o}})}finally{b.get(r.requestId)===s&&b.delete(r.requestId)}return}if(r.kind==="notification"){if(r.method==="cancelRequest"){let s=b.get(r.params.requestId);s&&(s.abort(),b.delete(r.params.requestId));return}if(r.method==="init"){try{d=r.params,P=O(r.params);let s=await t.onInit(r.params,P);if(c)return;w({kind:"notification",method:"ready",params:s}),$=!0;let l=T.splice(0);for(let x of l)B(x)}catch(s){let l=s instanceof Error?s.message:String(s),x=s instanceof Error?s.stack:void 0;w({kind:"notification",method:"fatalError",params:{message:l,stack:x}})}return}$?B(r):T.push(r)}}},i=n=>{a||c||(a=n,a.onmessage=r=>{R(r)},a.start(),w({kind:"notification",method:"booted"}))};if(e?.port)i(e.port);else if(typeof window<"u")if(window.__OAKS_PORT__)i(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(i),u=n=>{if(n.source!==window.parent)return;let r=n.data;!r||r.type!=="oaks:bootstrap"||r.protocolVersion!=="1"||!n.ports?.[0]||(u&&(window.removeEventListener("message",u),u=null),i(n.ports[0]))},window.addEventListener("message",u);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(y=n=>{if(c||!a||n.defaultPrevented)return;let r=n.target;if(r){let f=r.tagName?.toUpperCase();if(f==="INPUT"||f==="TEXTAREA"||f==="SELECT"||r.isContentEditable||r.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let s=n.key==="Escape"&&!n.ctrlKey&&!n.metaKey&&!n.altKey,l=n.key==="/"&&!n.ctrlKey&&!n.metaKey&&!n.altKey,x=(n.key==="k"||n.key==="K")&&(n.metaKey||n.ctrlKey)&&!n.altKey,o=n.altKey&&!n.ctrlKey&&!n.metaKey&&(n.key==="1"||n.key==="2"||n.key==="3"||n.code==="Digit1"||n.code==="Digit2"||n.code==="Digit3");!s&&!l&&!x&&!o||(n.preventDefault(),w({kind:"notification",method:"hostShortcut",params:{key:n.key,...n.code?{code:n.code}:{},...n.ctrlKey?{ctrlKey:!0}:{},...n.metaKey?{metaKey:!0}:{},...n.altKey?{altKey:!0}:{},...n.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",y)),{destroy(){if(!c){if(c=!0,T.length=0,typeof window<"u"&&(u&&(window.removeEventListener("message",u),u=null),y&&(window.removeEventListener("keydown",y),y=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let n=window.__OAKS_PORT_CALLBACKS__.indexOf(i);n!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(n,1)}for(let[,n]of b)n.abort();b.clear();for(let[,n]of m)n.cleanupAbort?.(),n.reject(new _({code:"CANCELLED",message:"Plugin destroyed"}));m.clear();for(let n of k){Y.delete(n);try{URL.revokeObjectURL(n)}catch{}}if(k.clear(),a){try{a.close()}catch{}a=null}t.onDestroy?.()}}}}var ze={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function ae(t){return t.replace(/[&<>"']/g,e=>ze[e]??e)}function X(t){return!!(t instanceof _&&t.code==="CANCELLED"||t&&typeof t=="object"&&("code"in t&&t.code==="CANCELLED"||"name"in t&&t.name==="AbortError"))}function ie(){let t=0,e=null,a=()=>{t+=1,e?.abort(),e=null},c=()=>{e?.abort();let h=++t,d=new AbortController;return e=d,{seq:h,signal:d.signal,isCurrent:()=>h===t&&!d.signal.aborted}};return{begin:c,cancel:a,async run(h){let d=c();try{let m=await h(d);return d.isCurrent()?m:void 0}catch(m){if(!d.isCurrent()||X(m))return;throw m}}}}function Ne(t,e){let a=e.locale?` lang="${ae(e.locale)}"`:"",c=e.orientation==="landscape"?"landscape":"portrait",h=ae(e.title),d=e.css?`
${e.css}`:"";return`<!DOCTYPE html>
<html${a}>
<head>
<meta charset="utf-8">
<title>${h}</title>
<style>
@page { size: ${c}; margin: 12mm; }
html, body { margin: 0; padding: 0; background: #ffffff; color: #0f172a; font-family: system-ui, -apple-system, sans-serif; }${d}
</style>
</head>
<body>
${t}
</body>
</html>`}function se(t,e){return Ne(t,{title:e.title,locale:e.locale,orientation:e.orientation==="portrait"?"portrait":"landscape",css:`body { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 12px; box-sizing: border-box; }
svg { max-width: 100%; max-height: 100%; height: auto; display: block; }`})}function Z(t,e){let a={...t};if(e)for(let[c,h]of Object.entries(e))h!==void 0&&(a[c]=h);return a}function le(t){let e=globalThis;return typeof window>"u"||e.__vitest_worker__||e.process?.env?.VITEST?null:oe(t())}function Te(t){switch(t){case"about":return"ABT";case"before":return"BEF";case"after":return"AFT";case"between":return"BET";case"from_to":return"RANGE";case"calculated":return"CAL";case"estimated":return"EST";default:return null}}function Be(t){if(!t)return null;let e=typeof t.year=="number"&&Number.isFinite(t.year)?t.year:null,a=typeof t.month=="number"&&Number.isFinite(t.month)?t.month:null,c=typeof t.day=="number"&&Number.isFinite(t.day)?t.day:null,h=typeof t.end?.year=="number"&&Number.isFinite(t.end.year)?t.end.year:null;if(e===null&&!t.raw)return null;let d=e!==null&&a!==null&&c!==null?`${String(e).padStart(4,"0")}-${String(a).padStart(2,"0")}-${String(c).padStart(2,"0")}`:null;return{raw:t.raw??(e!==null?String(e):""),year:e,month:a,day:c,iso:d,qualifier:Te(t.qualifier),yearTo:h}}function Re(t){return t==="M"||t==="F"?t:"U"}function Fe(t){let e=t.replace(/\//g," ").replace(/\s+/g," ").trim();if(!e)return{given:null,surname:null};let a=e.split(" ");return a.length===1?{given:a[0],surname:null}:{given:a.slice(0,-1).join(" "),surname:a[a.length-1]}}function ce(t,e){let a=new Map((t.events??[]).map(i=>[i.id,i])),c=new Map((t.places??[]).map(i=>[i.id,i])),h=new Map((t.notes??[]).map(i=>[i.id,i])),d=new Map((t.sources??[]).map(i=>[i.id,i])),m=new Map((t.citations??[]).map(i=>[i.id,i])),b=new Map(t.people.map(i=>[i.id,i])),k=i=>typeof i=="string"?a.get(i):i,u=i=>{let n=i.place??(i.placeId?c.get(i.placeId):void 0);return n?.name?.trim()||n?.title?.trim()||null},y=i=>(typeof i=="string"?h.get(i):i)?.text?.trim()||null,E=i=>{let n=typeof i=="string"?m.get(i):i;if(!n)return null;let r=n.source??(n.sourceId?d.get(n.sourceId):void 0);return{id:n.id,sourceId:n.sourceId??r?.id??null,sourceTitle:r?.title??null,page:n.page??null,text:n.text??null}},w=i=>{let n=[];for(let r of i??[]){let s=k(r);if(!s)continue;let l=(s.notes??[]).map(y).filter(o=>!!o),x=(s.citations??[]).map(E).filter(o=>!!o);n.push({type:s.type,label:s.label??null,date:Be(s.date),place:u(s),value:s.description?.trim()||null,note:l.length?l.join(`
`):null,citations:x})}return n},M=new Map;for(let i of t.sources??[])M.set(i.id,{id:i.id,title:i.title||null,author:i.author??null,publication:i.publication??null});let O=new Date().getFullYear(),P=[],$=new Map;for(let i of t.people){let n=w(i.events);for(let I of i.attributes??[])I.type.split(":")[0]==="OCCU"&&I.value&&(n.some(G=>G.type==="OCCU"&&G.value===I.value)||n.push({type:"OCCU",label:null,date:null,place:null,value:I.value,note:null,citations:[]}));let r=n.find(I=>I.type==="BIRT")??n.find(I=>I.type==="CHR"||I.type==="BAPM")??null,s=n.find(I=>I.type==="DEAT")??n.find(I=>I.type==="BURI"||I.type==="CREM")??null,l=r?{date:r.date,place:r.place}:null,x=s?{date:s.date,place:s.place}:null,o=l?.date?.year??null,v=!!!s&&(o===null||O-o<=100),A=new Set;for(let I of i.citations??[]){let K=E(I);K&&A.add(K.id)}for(let I of n)for(let K of I.citations)A.add(K.id);let g=i.primaryName.full?.trim()||[i.primaryName.given,i.primaryName.surname].filter(Boolean).join(" ").trim()||"Unknown",p=Fe(g),C=i.primaryName.given?.trim()||p.given,L=i.primaryName.surname?.trim()||p.surname,F=(i.alternateNames??[]).map(I=>I.full?.trim()).filter(I=>!!(I&&I!==g)),j=(i.notes??[]).map(y).filter(I=>!!I),W=Array.from(new Set([i.primaryMediaId,...i.mediaIds??[]].filter(I=>!!I))),H={id:i.id,name:g,given:C,surname:L,suffix:i.primaryName.suffix??null,altNames:F,sex:Re(i.sex),birth:l,death:x,living:v,famc:[...i.parentFamilyIds??[]],fams:[...i.spouseFamilyIds??[]],events:n,notes:j,citationCount:A.size,mediaIds:W,primaryMediaId:i.primaryMediaId??W[0]??null,mediaCount:W.length};P.push(H),$.set(H.id,H)}let T=[],N=new Map;for(let i of t.families){let n=i.partner1Id?b.get(i.partner1Id):void 0,r=i.partner2Id?b.get(i.partner2Id):void 0,s=null,l=null;n&&r?n.sex==="M"&&r.sex!=="M"?(s=n.id,l=r.id):n.sex==="F"&&r.sex!=="F"||r.sex==="M"&&n.sex!=="M"?(s=r.id,l=n.id):(s=n.id,l=r.id):n?n.sex==="F"?l=n.id:s=n.id:r&&(r.sex==="M"?s=r.id:l=r.id);let x={key:i.id,husband:s,wife:l,children:[...i.childIds??[]],events:w(i.events)};T.push(x),N.set(x.key,x);for(let o of x.events)o.citations.length>0&&(s&&$.has(s)&&($.get(s).citationCount+=o.citations.length),l&&$.has(l)&&($.get(l).citationCount+=o.citations.length))}let z=(e&&$.has(e)?e:P[0]?.id)??"",B=new Map;if(z&&$.has(z)){B.set(z,0);let i=[z];for(;i.length>0;){let n=i.shift(),r=B.get(n),s=$.get(n);if(s)for(let l of s.famc){let x=N.get(l);if(x)for(let o of[x.husband,x.wife])o&&$.has(o)&&!B.has(o)&&(B.set(o,r+1),i.push(o))}}}let R=new Map;if(z&&$.has(z)){R.set(z,0);let i=[z];for(;i.length>0;){let n=i.shift(),r=R.get(n),s=$.get(n);if(!s)continue;let l=new Set;for(let x of[...s.famc,...s.fams]){let o=N.get(x);if(o){o.husband&&l.add(o.husband),o.wife&&l.add(o.wife);for(let f of o.children)l.add(f)}}for(let x of l)$.has(x)&&!R.has(x)&&(R.set(x,r+1),i.push(x))}}return{rootId:z,people:P,families:T,byId:$,familyByKey:N,sources:M,ancestorGen:B,steps:R}}function de(t,e,a){let c=new Map,h=t.byId.get(e);if(!h)return c;let d=[[1,h]];for(;d.length>0;){let[m,b]=d.shift();if(c.set(m,b),Math.floor(Math.log2(m))>=a)continue;let u=t.familyByKey.get(b.famc[0]??""),y=u?.husband?t.byId.get(u.husband):void 0,E=u?.wife?t.byId.get(u.wife):void 0;y&&!c.has(2*m)&&d.push([2*m,y]),E&&!c.has(2*m+1)&&d.push([2*m+1,E])}return c}var ue=t=>Math.floor(Math.log2(t)),fe=t=>t>=2&&t.toString(2)[1]==="0";function pe(t,e="en"){let a=e.startsWith("pl"),c=t.toString(2).slice(1);return c.length===0?a?"osoba g\u0142\xF3wna":"self":a?[...c].map(h=>h==="0"?"ojciec":"matka").join(" \u2192 "):[...c].map(h=>h==="0"?"father":"mother").join("'s ")}var Oe={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "};function me(t){return(t??"").replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(e,a)=>Oe[a]??e).replace(/&#(\d+);/g,(e,a)=>String.fromCharCode(Number(a))).trim()}function he(t){let e=t.trim().split(/\s+/).filter(a=>/^\p{L}/u.test(a));return e.length===0?"?":e.length===1?e[0].slice(0,2).toUpperCase():`${e[0][0]}${e[e.length-1][0]}`.toUpperCase()}function S(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ge(t){return t==="dark"?`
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
  `}function be(){let t=new Map,e=new Map,a=new Set;return{get(c){let h=e.get(c);return h?t.get(h)??null:null},async preload(c,h,d=64,m){let b=[];for(let w of h)if(w.primaryMediaId&&(e.set(w.id,w.primaryMediaId),!t.has(w.primaryMediaId)&&!a.has(w.primaryMediaId)&&(b.push({personId:w.id,mediaId:w.primaryMediaId}),b.length>=d)))break;if(b.length===0||m?.aborted)return!1;let k=!1,u=6,y=0,E=async()=>{for(;y<b.length&&!m?.aborted;){let w=b[y++];if(!(a.has(w.mediaId)||t.has(w.mediaId))){a.add(w.mediaId);try{let M=await c.getMediaObjectUrl(w.mediaId,{maxWidth:180,maxHeight:180,signal:m});if(m?.aborted){if(M&&M.startsWith("blob:"))try{URL.revokeObjectURL(M)}catch{}return}t.set(w.mediaId,M),k=!0}catch{m?.aborted||t.set(w.mediaId,null)}finally{a.delete(w.mediaId)}}}};return await Promise.all(Array.from({length:Math.min(u,b.length)},()=>E())),k&&!m?.aborted},clear(){for(let c of t.values())if(c&&c.startsWith("blob:"))try{URL.revokeObjectURL(c)}catch{}t.clear(),e.clear(),a.clear()}}}function D(t){return t.startsWith("pl")?{title:"O\u015B czasu \u017Cycia przodk\xF3w",chartAriaLabel:"O\u015B czasu d\u0142ugo\u015Bci \u017Cycia przodk\xF3w",summary:(e,a,c)=>`${e?`${e} \xB7 `:""}${a} os\xF3b \xB7 do ${c} pokole\u0144`,paternal:"Linia ojca",maternal:"Linia matki",estimated:"Szacowane",present:"obecnie",hoverHint:"Najed\u017A na pasek lub kliknij osob\u0119, aby zobaczy\u0107 szczeg\xF3\u0142y. Podw\xF3jne klikni\u0119cie ustawia osob\u0119 jako g\u0142\xF3wn\u0105.",genLabel:e=>e===0?"osoba g\u0142\xF3wna":`pokolenie ${e}`,focusRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",empty:"Brak bezpo\u015Brednich przodk\xF3w z zapisanymi datami urodzenia lub \u015Bmierci.",noRoot:"Wybierz osob\u0119 w drzewie, aby wy\u015Bwietli\u0107 o\u015B czasu \u017Cycia przodk\xF3w.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 danych przodk\xF3w z bie\u017C\u0105cego \u017Ar\xF3d\u0142a.",secDisplay:"Wy\u015Bwietlanie osi czasu",fGens:"Liczba pokole\u0144",fMarkers:"Znaczniki historyczne",fSort:"Kolejno\u015B\u0107 pask\xF3w",optWorld:"\u015Awiat (og\xF3lne)",optUk:"Wielka Brytania i Irlandia (spisy)",optPoland:"Polska i Europa \u015Arodkowa",optUs:"Stany Zjednoczone",optNone:"Brak znacznik\xF3w",sortGen:"Wed\u0142ug pokole\u0144 (Ahnentafel)",sortChrono:"Chronologicznie (rok urodzenia)"}:{title:"Ancestor Lives Timeline",chartAriaLabel:"Ancestor lives timeline",summary:(e,a,c)=>`${e?`${e} \xB7 `:""}${a} ${a===1?"life":"lives"} \xB7 up to ${c} generations`,paternal:"Father's side",maternal:"Mother's side",estimated:"Estimated",present:"present",hoverHint:"Hover or click any lifespan bar to inspect details. Double-click to show the chart for that ancestor.",genLabel:e=>e===0?"root person":`generation ${e}`,focusRoot:"Show chart for this person",empty:"No direct ancestors with recorded birth or death dates.",noRoot:"Select a person in your family tree to view their ancestor lives timeline.",loadError:"Could not load ancestor data from the current source.",secDisplay:"Timeline Options",fGens:"Generations",fMarkers:"Historical markers",fSort:"Row order",optWorld:"World (General)",optUk:"British & Irish (Censuses)",optPoland:"Polish & Central European",optUs:"United States",optNone:"None",sortGen:"By generation (Ahnentafel)",sortChrono:"Chronological (birth year)"}}function J(t){let e=t==="dark";return{bg:e?"#0f172a":"#ffffff",ink:e?"#f1f5f9":"#0f172a",inkSoft:e?"#94a3b8":"#475569",rootFill:e?"#e2e8f0":"#1e293b",rootText:e?"#0f172a":"#ffffff",rule:e?"#334155":"#cbd5e1",grid:e?"#1e293b":"#e2e8f0",sea:e?"#5aa3c7":"#2f6a86",heather:e?"#a48cc9":"#6b5a86",war:e?"#f87171":"#b91c1c",event:e?"#fbbf24":"#92400e",census:e?"#94a3b8":"#64748b",highlight:e?"#f8fafc":"#0f172a"}}function _e(t,e="en"){let a=e.startsWith("pl");switch(t){case"none":return[];case"uk":return[{year:1841,label:a?"Spis 1841":"1841 census",kind:"census"},{year:1847,label:a?"G\u0142\xF3d w Irlandii":"Irish Famine",kind:"event"},{year:1861,label:"1861",kind:"census"},{year:1881,label:"1881",kind:"census"},{year:1901,label:"1901",kind:"census"},{year:1914,label:a?"I wojna \u015Bw.":"WWI",kind:"war"},{year:1921,label:"1921",kind:"census"},{year:1939,label:a?"II wojna \u015Bw.":"WWII",kind:"war"}];case"poland":return[{year:1795,label:a?"III rozbi\xF3r":"3rd Partition",kind:"event"},{year:1830,label:a?"Powst. listop.":"Nov. Uprising",kind:"war"},{year:1863,label:a?"Powst. styczn.":"Jan. Uprising",kind:"war"},{year:1914,label:a?"I wojna \u015Bw.":"WWI",kind:"war"},{year:1918,label:a?"Niepodleg\u0142o\u015B\u0107":"Independence",kind:"event"},{year:1939,label:a?"II wojna \u015Bw.":"WWII",kind:"war"},{year:1945,label:"1945",kind:"event"},{year:1989,label:"1989",kind:"event"}];case"us":return[{year:1776,label:a?"Niepodleg\u0142o\u015B\u0107 USA":"1776",kind:"event"},{year:1850,label:a?"Spis 1850":"1850 census",kind:"census"},{year:1861,label:a?"Wojna secesyjna":"Civil War",kind:"war"},{year:1880,label:"1880",kind:"census"},{year:1900,label:"1900",kind:"census"},{year:1917,label:a?"I wojna \u015Bw.":"WWI",kind:"war"},{year:1929,label:a?"Wielki kryzys":"Depression",kind:"event"},{year:1941,label:a?"II wojna \u015Bw.":"WWII",kind:"war"}];case"world":default:return[{year:1789,label:a?"Rew. francuska":"French Rev.",kind:"event"},{year:1848,label:a?"Wiosna Lud\xF3w":"1848",kind:"event"},{year:1914,label:a?"I wojna \u015Bw.":"WWI",kind:"war"},{year:1918,label:"1918",kind:"event"},{year:1939,label:a?"II wojna \u015Bw.":"WWII",kind:"war"},{year:1945,label:"1945",kind:"event"},{year:1969,label:a?"Ksi\u0119\u017Cyc":"Apollo 11",kind:"event"},{year:1989,label:"1989",kind:"event"}]}}function ye(t,e,a,c="generation"){let h=de(t,e,a),d=new Date().getFullYear(),m=[];for(let[b,k]of h){let u=k.birth?.date?.year??null,y=k.death?.date?.year??null;if(u===null&&y===null)continue;let E=u??(y!==null?y-70:null),w=y??(k.living?d:u!==null?Math.min(u+75,d):null);if(E===null||w===null)continue;let M=Math.max(w,E+1);m.push({id:k.id,n:b,gen:ue(b),paternal:fe(b),name:k.name,start:E,end:M,estimatedStart:u===null,estimatedEnd:y===null&&!k.living,living:k.living&&y===null,place:me(k.birth?.place)||null})}return c==="chronological"?m.sort((b,k)=>b.start-k.start||b.gen-k.gen||b.n-k.n):m.sort((b,k)=>b.gen-k.gen||b.n-k.n),m}function V(t){let{lives:e,markerSet:a,locale:c,theme:h,selectedId:d,hoveredN:m,includeHeader:b,exportSubtitle:k}=t,u=J(h),y=D(c);if(e.length===0)return{width:960,height:160,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 160" width="960" height="160" role="img" aria-label="${S(y.chartAriaLabel)}"><rect x="0" y="0" width="960" height="160" fill="${u.bg}" /><text x="480" y="84" font-size="14" fill="${u.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${S(y.empty)}</text></svg>`};let E=Math.min(...e.map(g=>g.start)),w=Math.max(...e.map(g=>g.end)),M=Math.floor(E/10)*10,O=Math.ceil((w+2)/10)*10,P=Math.max(20,O-M),$=980,T=24,N=24,z=e.length>48?16:e.length>26?20:24,B=Math.max(10,z-6),R=b?56:0,i=R+46,n=32,r=i+e.length*z+n,s=$-T-N,l=g=>T+(g-M)/P*s,x=P>260?50:P>140?20:10,o=[];if(o.push(`<svg class="lt-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${$} ${r}" width="${$}" height="${r}" role="img" aria-label="${S(y.chartAriaLabel)}">`),o.push(`<rect x="0" y="0" width="${$}" height="${r}" fill="${u.bg}" />`),b){o.push(`<text x="${T}" y="26" font-size="18" font-weight="600" fill="${u.ink}" font-family="Georgia, 'Times New Roman', serif">${S(y.title)}</text>`),k&&o.push(`<text x="${T}" y="44" font-size="11.5" fill="${u.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${S(k)}</text>`);let g=[{label:y.paternal,fill:u.sea,opacity:1},{label:y.maternal,fill:u.heather,opacity:1},{label:y.estimated,fill:u.sea,opacity:.45}],p=$-N;for(let C=g.length-1;C>=0;C--){let L=g[C],F=L.label.length*6.5;p-=F,o.push(`<text x="${p.toFixed(1)}" y="27" font-size="11" fill="${u.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${S(L.label)}</text>`),p-=18,o.push(`<rect x="${p.toFixed(1)}" y="18.5" width="12" height="9" rx="2" fill="${L.fill}" opacity="${L.opacity}" />`),p-=14}}for(let g=Math.ceil(M/x)*x;g<=O;g+=x){let p=l(g);o.push(`<line x1="${p.toFixed(1)}" y1="${i-6}" x2="${p.toFixed(1)}" y2="${r-n+4}" stroke="${u.grid}" stroke-width="1" />`),o.push(`<text x="${p.toFixed(1)}" y="${r-10}" font-size="11" fill="${u.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${g}</text>`)}let f=_e(a,c).filter(g=>g.year>=M&&g.year<=O),v=-999,A=!1;for(let g of f){let p=l(g.year),C=g.kind==="war"?u.war:g.kind==="event"?u.event:u.census,L=g.kind==="census"?"2 3":"4 3";p-v<58?A=!A:A=!1,v=p;let F=R+(A?29:14),j=Math.max(20,g.label.length*3.2),W=Math.min($-N-j,Math.max(T+j,p));o.push(`<line x1="${p.toFixed(1)}" y1="${i-10}" x2="${p.toFixed(1)}" y2="${r-n+2}" stroke="${C}" stroke-width="${g.kind==="war"?1.25:1}" stroke-dasharray="${L}" opacity="0.72" />`),o.push(`<text x="${W.toFixed(1)}" y="${F}" font-size="10.5" fill="${C}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="${g.kind==="war"?"600":"400"}">${S(g.label)}</text>`)}o.push(`<line x1="${T}" y1="${i-6}" x2="${$-N}" y2="${i-6}" stroke="${u.rule}" stroke-width="1" />`);for(let g=0;g<e.length;g++){let p=e[g],C=i+g*z,L=l(p.start),F=l(p.end),j=Math.max(6,F-L),W=p.n===1,H=W?u.rootFill:p.paternal?u.sea:u.heather,I=W?u.rootText:"#ffffff",K=p.estimatedStart||p.estimatedEnd,q=m===p.n||d!==null&&d===p.id,G=K?.52:.88,Se=q?1:G;g>0&&e[g-1].gen!==p.gen&&o.push(`<line x1="${T}" y1="${(C-2).toFixed(1)}" x2="${$-N}" y2="${(C-2).toFixed(1)}" stroke="${u.rule}" stroke-width="0.6" opacity="0.45" />`);let Ee=j>=72||p.gen<=2||q,Me=j>=Math.min(p.name.length*6.4+14,150),ne=p.name.length>26?`${p.name.slice(0,24)}\u2026`:p.name,Ie=p.living?y.present:`${p.estimatedEnd?"~":""}${p.end}`,Ce=`${p.name} (${p.estimatedStart?"~":""}${p.start}\u2013${Ie})`;if(o.push(`<g class="lt-bar${q?" is-active":""}" data-person-id="${S(p.id)}" data-n="${p.n}" data-base-opacity="${G}" tabindex="0" role="button" aria-label="${S(Ce)}">`),o.push(`<rect class="lt-bar-rect" x="${L.toFixed(1)}" y="${C.toFixed(1)}" width="${j.toFixed(1)}" height="${B}" rx="3" fill="${H}" opacity="${Se}"${q?` stroke="${u.highlight}" stroke-width="1.8"`:""} />`),Ee)if(Me&&!K)o.push(`<text x="${(L+6).toFixed(1)}" y="${(C+B-3.5).toFixed(1)}" font-size="${z>=20?11:10}" fill="${I}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${S(ne)}</text>`);else{let re=F+120>$-N&&L>T+130,Ae=re?L-6:F+6,Le=re?"end":"start";o.push(`<text x="${Ae.toFixed(1)}" y="${(C+B-3).toFixed(1)}" font-size="${z>=20?11:10}" fill="${u.ink}" text-anchor="${Le}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${S(ne)}</text>`)}o.push("</g>")}return o.push("</svg>"),{svg:o.join(""),width:$,height:r}}async function De(t,e,a,c=2){let h=new Blob([t],{type:"image/svg+xml;charset=utf-8"}),d=URL.createObjectURL(h);try{let m=new Image;await new Promise((y,E)=>{m.onload=()=>y(),m.onerror=()=>E(new Error("Failed to render SVG to image")),m.src=d});let b=document.createElement("canvas");b.width=Math.round(e*c),b.height=Math.round(a*c);let k=b.getContext("2d");if(!k)throw new Error("Canvas 2D unavailable");return k.scale(c,c),k.drawImage(m,0,0,e,a),await(await new Promise((y,E)=>{b.toBlob(w=>w?y(w):E(new Error("PNG export failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(d)}}async function we(t,e,a){let c=D(a.locale),h=c.summary(a.rootName,a.lives.length,a.generations),{svg:d,width:m,height:b}=V({lives:a.lives,markerSet:a.markerSet,locale:a.locale,theme:t==="print-html"?"light":a.theme,selectedId:null,hoveredN:null,includeHeader:!0,exportSubtitle:h});if(t==="svg")return{mimeType:"image/svg+xml",data:d,filename:"ancestor-lives-timeline.svg"};if(t==="png")return{mimeType:"image/png",data:await De(d,m,b,e?.scale??2),filename:"ancestor-lives-timeline.png"};if(t==="print-html")return{mimeType:"text/html",data:se(d,{title:c.title,locale:a.locale,orientation:"landscape"}),filename:"ancestor-lives-timeline.html"};throw new Error(`Unsupported export format: ${t}`)}var U={generations:"6",markers:"world",sortMode:"generation"};function Q(t){let e=D(t);return{sections:[{id:"timeline",title:e.secDisplay,fields:[{key:"generations",type:"select",label:e.fGens,options:[{value:"4",label:"4"},{value:"5",label:"5"},{value:"6",label:"6"},{value:"7",label:"7"},{value:"8",label:"8"}],default:U.generations},{key:"markers",type:"select",label:e.fMarkers,options:[{value:"world",label:e.optWorld},{value:"uk",label:e.optUk},{value:"poland",label:e.optPoland},{value:"us",label:e.optUs},{value:"none",label:e.optNone}],default:U.markers},{key:"sortMode",type:"select",label:e.fSort,options:[{value:"generation",label:e.sortGen},{value:"chronological",label:e.sortChrono}],default:U.sortMode}]}]}}function ke(t){let e=Number(t.generations??U.generations);return Number.isFinite(e)?Math.min(8,Math.max(3,Math.round(e))):6}function xe(t){let e=String(t.markers??U.markers);return e==="uk"||e==="poland"||e==="us"||e==="none"?e:"world"}function ve(t){return t.sortMode==="chronological"?"chronological":"generation"}var $e=`/* Ancestor Lives Timeline \u2014 OAKS v1 Plugin Styles */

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
`;var ee="fta-lives-style";function te(){let t=null,e="en",a="light",c=null,h=null,d=null,m={...U},b=!1,k={people:[],families:[]},u=null,y=[],E=be(),w=ie();function M(){return ke(m)}function O(){return xe(m)}function P(){return ve(m)}function $(){return u?.byId.get(u.rootId)?.name??""}function T(){return d!==null?y.find(o=>o.n===d)??null:h?y.find(o=>o.id===h)??null:y[0]??null}function N(){if(k.people.length===0){u=null,y=[];return}u=ce(k,c),y=ye(u,u.rootId,M(),P())}async function z(o,f){let v=c??h;if(b=!1,!v)return k={people:[],families:[]},N(),!0;try{let A=await o.getAncestors({personId:v,generations:M()},{signal:f});return f.aborted?!1:(k=A.data,N(),!0)}catch(A){return X(A)||f.aborted?!1:(k={people:[],families:[]},N(),b=!0,!0)}}function B(o){let f=D(e);if(!o)return`<div class="lt-inspector-empty">${S(f.hoverHint)}</div>`;let v=E.get(o.id),A=v?`<img class="lt-face" src="${S(v)}" alt="" />`:`<span class="lt-face lt-face-init" aria-hidden="true">${S(he(o.name))}</span>`,g=`${o.estimatedStart?"~":""}${o.start}`,p=o.living?f.present:`${o.estimatedEnd?"~":""}${o.end}`,C=o.end-o.start,L=!o.estimatedStart&&!o.estimatedEnd&&C>=0?` (${C})`:"",F=pe(o.n,e);return`
      <div class="lt-inspector-inner">
        ${A}
        <div class="lt-inspector-text">
          <div class="lt-inspector-main">
            <strong>${S(o.name)}</strong>
            <span class="lt-years">${S(g)}\u2013${S(p)}${S(L)}</span>
            ${o.place?`<span class="lt-place">\xB7 ${S(o.place)}</span>`:""}
          </div>
          <div class="lt-inspector-meta">
            ${S(f.genLabel(o.gen))}${o.gen>0?` \xB7 ${S(F)}`:""}
          </div>
        </div>
        ${o.id!==c?`<button type="button" class="lt-btn" id="lt-focus-root" data-root="${S(o.id)}">${S(f.focusRoot)}</button>`:""}
      </div>
    `}function R(){return typeof document>"u"?null:document.getElementById("app")}function i(){let f=R()?.querySelector("#lt-focus-root");f&&(f.onclick=()=>{let v=f.dataset.root;v&&t?.setRootPerson(v)})}function n(){let f=R()?.querySelector("#lt-inspector");f&&(f.innerHTML=B(T()),i())}function r(){let o=R();if(!o)return;let f=J(a);for(let v of Array.from(o.querySelectorAll(".lt-bar"))){let A=v.dataset.personId??"",g=Number(v.dataset.n),p=v.dataset.baseOpacity??"0.88",C=d===g||h!==null&&h===A;v.classList.toggle("is-active",C);let L=v.querySelector(".lt-bar-rect");L&&(L.setAttribute("opacity",C?"1":p),C?(L.setAttribute("stroke",f.highlight),L.setAttribute("stroke-width","1.8")):(L.removeAttribute("stroke"),L.removeAttribute("stroke-width")))}}function s(){if(typeof document>"u")return;let o=document.getElementById(ee);o||(o=document.createElement("style"),o.id=ee,document.head.appendChild(o)),o.textContent=`${ge(a)}
${$e}`,document.documentElement.dataset.theme=a}function l(){let o=R();if(!o)return;s();let f=D(e),v=$(),{svg:A}=V({lives:y,markerSet:O(),locale:e,theme:a,selectedId:h,hoveredN:d}),g=b?f.loadError:!c&&!h?f.noRoot:f.empty;o.innerHTML=`
      <div class="lt-root">
        <div class="lt-infobar">
          <span class="lt-summary">${S(f.summary(v,y.length,M()))}</span>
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
          ${B(T())}
        </footer>
      </div>
    `,i();for(let p of Array.from(o.querySelectorAll(".lt-bar"))){let C=p.dataset.personId,L=Number(p.dataset.n);p.onmouseenter=()=>{d=L,r(),n()},p.onmouseleave=()=>{d===L&&(d=null),r(),n()},p.onclick=()=>{h=C,r(),n(),t?.selectPerson(C)},p.ondblclick=()=>{t?.setRootPerson(C)},p.onkeydown=F=>{(F.key==="Enter"||F.key===" ")&&(F.preventDefault(),h=C,r(),n(),t?.selectPerson(C))}}}async function x(o,f){if(!u||y.length===0||f.aborted)return;let v=y.map(g=>u.byId.get(g.id)).filter(g=>!!g);await E.preload(o,v,48,f)&&!f.aborted&&n()}return{async onInit(o,f){t=f,e=o.locale,a=o.theme,c=o.rootPersonId,h=o.selectedPersonId,m=Z(U,o.settings);let v=w.begin();return await z(f,v.signal)&&v.isCurrent()&&(l(),x(f,v.signal)),{settingsSchema:Q(e),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(o,f){c=o,d=null;let v=w.begin();await z(f,v.signal)&&v.isCurrent()&&(l(),x(f,v.signal))},onSelectedPersonChange(o){h=o,r(),n()},async onSettingsChange(o,f){let v=M();m=Z(U,o);let A=w.begin();if(M()>v||k.people.length===0){if(!await z(f,A.signal)||!A.isCurrent())return}else N();l(),x(f,A.signal)},onLocaleChange(o,f){e=o,f.setSettingsSchema(Q(e)),l()},onThemeChange(o){a=o,l()},async onExport(o,f){return we(o,f,{lives:y,markerSet:O(),locale:e,theme:a,rootName:$(),generations:M()})},onDestroy(){w.cancel(),E.clear(),typeof document<"u"&&document.getElementById(ee)?.remove(),t=null}}}le(te);})();
/*!
 * Adapted from hurricaneworks/family-tree-analysis
 * Copyright (c) 2026 Alastair Campbell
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

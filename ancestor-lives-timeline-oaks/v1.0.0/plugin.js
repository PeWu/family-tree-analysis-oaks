"use strict";(()=>{var D=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},Z=new Map;function ie(e,t){let r=null,f=a=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=a)},d=!1,g=0,c=null,y=new Map,w=new Map,h=new Set,b=null,C=null,$=(a,o)=>{!r||d||(o&&o.length>0?r.postMessage(a,o):r.postMessage(a))},E=a=>$(a),N=(a,o,s)=>{if(d||!r)return Promise.reject(new D({code:"CANCELLED",message:"Plugin session is not active"}));if(s?.aborted)return Promise.reject(new D({code:"CANCELLED",message:"Request aborted"}));let n=`p_${++g}`;return new Promise((l,k)=>{let S;if(s){let p=()=>{y.get(n)&&(y.delete(n),E({kind:"notification",method:"cancelRequest",params:{requestId:n}}),k(new D({code:"CANCELLED",message:"Request cancelled"})))};s.addEventListener("abort",p,{once:!0}),S=()=>s.removeEventListener("abort",p)}y.set(n,{resolve:l,reject:k,cleanupAbort:S}),$({kind:"request",requestId:n,method:a,params:o})})},j=a=>({get init(){return c??a},getPeople:(o,s)=>N("getPeople",o,s?.signal),getAncestors:(o,s)=>N("getAncestors",o,s?.signal),getDescendants:(o,s)=>N("getDescendants",o,s?.signal),getAll:o=>N("getAll",{},o?.signal),getMedia:(o,s)=>N("getMedia",o,s?.signal),async getMediaObjectUrl(o,s){let n=await N("getMedia",{mediaId:o,maxWidth:s?.maxWidth,maxHeight:s?.maxHeight},s?.signal),l=new Blob([n.data],{type:n.mimeType||"application/octet-stream"}),k=URL.createObjectURL(l);return h.add(k),Z.set(k,l),k},revokeMediaObjectUrl(o){if(h.delete(o)){Z.delete(o);try{URL.revokeObjectURL(o)}catch{}}},openPersonLink:(o,s,n)=>N("openPersonLink",{personId:o,url:s},n?.signal),selectPerson:o=>E({kind:"notification",method:"selectPerson",params:{personId:o}}),setRootPerson:o=>E({kind:"notification",method:"requestRootPerson",params:{personId:o}}),setPluginState:o=>E({kind:"notification",method:"updatePluginState",params:{pluginState:o}}),setSettingsSchema:o=>E({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:o}}),reportFatalError:(o,s)=>E({kind:"notification",method:"fatalError",params:{message:o,stack:s}})}),x=null,R=!1,z=!1,P=[],T=Promise.resolve(),U=async a=>{if(!d)try{switch(a.method){case"setRootPerson":{c&&(c={...c,rootPersonId:a.params.personId}),x&&e.onRootPersonChange&&await e.onRootPersonChange(a.params.personId,x);break}case"setSelectedPerson":{c&&(c={...c,selectedPersonId:a.params.personId}),x&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(a.params.personId,x);break}case"setSettings":{c&&(c={...c,settings:a.params.settings}),x&&e.onSettingsChange&&await e.onSettingsChange(a.params.settings,x);break}case"setLocale":{f(a.params.locale),c&&(c={...c,locale:a.params.locale}),x&&e.onLocaleChange&&await e.onLocaleChange(a.params.locale,x);break}case"setTheme":{c&&(c={...c,theme:a.params.theme}),x&&e.onThemeChange&&await e.onThemeChange(a.params.theme,x);break}}}catch(o){let s=o instanceof Error?o.message:String(o),n=o instanceof Error?o.stack:void 0;E({kind:"notification",method:"fatalError",params:{message:s,stack:n}})}},i=a=>{T=T.then(()=>U(a))},u=async a=>{if(d)return;let o=a.data;if(!(!o||typeof o!="object")){if(o.kind==="response"){let s=y.get(o.requestId);if(!s)return;y.delete(o.requestId),s.cleanupAbort?.();let n=o.payload;n.ok?s.resolve(n.result):s.reject(new D(n.error));return}if(o.kind==="request"){if(o.method!=="export"){let n=o;typeof n.requestId=="string"&&$({kind:"response",requestId:n.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(n.method)}`}}});return}if(!z||!x){$({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!e.onExport){$({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${o.params.format}" is not implemented`}}});return}let s=new AbortController;w.set(o.requestId,s);try{let n=s.signal;if(await new Promise(S=>{let p=()=>{n.removeEventListener("abort",p),S()};n.addEventListener("abort",p,{once:!0}),T.then(p)}),n.aborted)throw new DOMException("Export cancelled","AbortError");let l=await e.onExport(o.params.format,o.params.options,x,s.signal);if(s.signal.aborted){$({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let k=l.data instanceof ArrayBuffer?[l.data]:[];$({kind:"response",requestId:o.requestId,payload:{ok:!0,result:l}},k)}catch(n){if(s.signal.aborted||n instanceof DOMException&&n.name==="AbortError"){$({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let l=n instanceof Error?n.message:String(n),k=n instanceof D?{code:n.code,message:n.message,...n.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:l};$({kind:"response",requestId:o.requestId,payload:{ok:!1,error:k}})}finally{w.get(o.requestId)===s&&w.delete(o.requestId)}return}if(o.kind==="notification"){if(o.method==="cancelRequest"){let s=w.get(o.params.requestId);s&&(s.abort(),w.delete(o.params.requestId));return}if(o.method==="init"){if(R)return;R=!0;try{f(o.params.locale),c=o.params,x=j(o.params);let s=await e.onInit(o.params,x);if(d)return;z=!0,E({kind:"notification",method:"ready",params:s});let n=P.splice(0);for(let l of n)i(l)}catch(s){let n=s instanceof Error?s.message:String(s),l=s instanceof Error?s.stack:void 0;E({kind:"notification",method:"fatalError",params:{message:n,stack:l}})}return}z?i(o):P.push(o)}}},v=a=>{r||d||(r=a,r.onmessage=o=>{u(o)},r.start(),E({kind:"notification",method:"booted"}))};if(t?.port)v(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)v(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(v),b=a=>{if(a.source!==window.parent)return;let o=a.data;!o||o.type!=="oaks:bootstrap"||o.protocolVersion!=="1"||!a.ports?.[0]||(b&&(window.removeEventListener("message",b),b=null),v(a.ports[0]))},window.addEventListener("message",b);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return t?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(C=a=>{if(d||!r||a.defaultPrevented)return;let o=a.target;if(o){let S=o.tagName?.toUpperCase();if(S==="INPUT"||S==="TEXTAREA"||S==="SELECT"||o.isContentEditable||o.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let s=a.key==="Escape"&&!a.ctrlKey&&!a.metaKey&&!a.altKey,n=a.key==="/"&&!a.ctrlKey&&!a.metaKey&&!a.altKey,l=(a.key==="k"||a.key==="K")&&(a.metaKey||a.ctrlKey)&&!a.altKey,k=a.altKey&&!a.ctrlKey&&!a.metaKey&&(a.key==="1"||a.key==="2"||a.key==="3"||a.code==="Digit1"||a.code==="Digit2"||a.code==="Digit3");!s&&!n&&!l&&!k||(a.preventDefault(),E({kind:"notification",method:"hostShortcut",params:{key:a.key,...a.code?{code:a.code}:{},...a.ctrlKey?{ctrlKey:!0}:{},...a.metaKey?{metaKey:!0}:{},...a.altKey?{altKey:!0}:{},...a.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",C)),{destroy(){if(!d){if(d=!0,P.length=0,typeof window<"u"&&(b&&(window.removeEventListener("message",b),b=null),C&&(window.removeEventListener("keydown",C),C=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let a=window.__OAKS_PORT_CALLBACKS__.indexOf(v);a!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(a,1)}for(let[,a]of w)a.abort();w.clear();for(let[,a]of y)a.cleanupAbort?.(),a.reject(new D({code:"CANCELLED",message:"Plugin destroyed"}));y.clear();for(let a of h){Z.delete(a);try{URL.revokeObjectURL(a)}catch{}}if(h.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}var Ue={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function se(e){return e.replace(/[&<>"']/g,t=>Ue[t]??t)}function X(e){return!!(e instanceof D&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function le(){let e=0,t=null,r=()=>{e+=1,t?.abort(),t=null},f=()=>{t?.abort();let d=++e,g=new AbortController;return t=g,{seq:d,signal:g.signal,isCurrent:()=>d===e&&!g.signal.aborted}};return{begin:f,cancel:r,async run(d){let g=f();try{let c=await d(g);return g.isCurrent()?c:void 0}catch(c){if(!g.isCurrent()||X(c))return;throw c}}}}function Fe(e,t){let r=t.locale?` lang="${se(t.locale)}"`:"",f=t.orientation==="landscape"?"landscape":"portrait",d=se(t.title),g=t.css?`
${t.css}`:"";return`<!DOCTYPE html>
<html${r}>
<head>
<meta charset="utf-8">
<title>${d}</title>
<style>
@page { size: ${f}; margin: 12mm; }
html, body { margin: 0; padding: 0; background: #ffffff; color: #0f172a; font-family: system-ui, -apple-system, sans-serif; }${g}
</style>
</head>
<body>
${e}
</body>
</html>`}function ce(e,t){return Fe(e,{title:t.title,locale:t.locale,orientation:t.orientation==="portrait"?"portrait":"landscape",css:`body { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 12px; box-sizing: border-box; }
svg { max-width: 100%; max-height: 100%; height: auto; display: block; }`})}function Q(e,t){let r={...e};if(t)for(let[f,d]of Object.entries(t))d!==void 0&&(r[f]=d);return r}function de(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:ie(e())}function Be(e){switch(e){case"about":return"ABT";case"before":return"BEF";case"after":return"AFT";case"between":return"BET";case"from_to":return"RANGE";case"calculated":return"CAL";case"estimated":return"EST";default:return null}}function je(e){if(!e)return null;let t=typeof e.year=="number"&&Number.isFinite(e.year)?e.year:null,r=typeof e.month=="number"&&Number.isFinite(e.month)?e.month:null,f=typeof e.day=="number"&&Number.isFinite(e.day)?e.day:null,d=typeof e.end?.year=="number"&&Number.isFinite(e.end.year)?e.end.year:null;if(t===null&&!e.raw)return null;let g=t!==null&&r!==null&&f!==null?`${String(t).padStart(4,"0")}-${String(r).padStart(2,"0")}-${String(f).padStart(2,"0")}`:null;return{raw:e.raw??(t!==null?String(t):""),year:t,month:r,day:f,iso:g,qualifier:Be(e.qualifier),yearTo:d}}function De(e){return e==="M"||e==="F"?e:"U"}function Oe(e){let t=e.replace(/\//g," ").replace(/\s+/g," ").trim();if(!t)return{given:null,surname:null};let r=t.split(" ");return r.length===1?{given:r[0],surname:null}:{given:r.slice(0,-1).join(" "),surname:r[r.length-1]}}function ue(e,t){let r=new Map((e.events??[]).map(i=>[i.id,i])),f=new Map((e.places??[]).map(i=>[i.id,i])),d=new Map((e.notes??[]).map(i=>[i.id,i])),g=new Map((e.sources??[]).map(i=>[i.id,i])),c=new Map((e.citations??[]).map(i=>[i.id,i])),y=new Map(e.people.map(i=>[i.id,i])),w=i=>typeof i=="string"?r.get(i):i,h=i=>{let u=i.place??(i.placeId?f.get(i.placeId):void 0);return u?.name?.trim()||u?.title?.trim()||null},b=i=>(typeof i=="string"?d.get(i):i)?.text?.trim()||null,C=i=>{let u=typeof i=="string"?c.get(i):i;if(!u)return null;let v=u.source??(u.sourceId?g.get(u.sourceId):void 0);return{id:u.id,sourceId:u.sourceId??v?.id??null,sourceTitle:v?.title??null,page:u.page??null,text:u.text??null}},$=i=>{let u=[];for(let v of i??[]){let a=w(v);if(!a)continue;let o=(a.notes??[]).map(b).filter(n=>!!n),s=(a.citations??[]).map(C).filter(n=>!!n);u.push({type:a.type,label:a.label??null,date:je(a.date),place:h(a),value:a.description?.trim()||null,note:o.length?o.join(`
`):null,citations:s})}return u},E=new Map;for(let i of e.sources??[])E.set(i.id,{id:i.id,title:i.title||null,author:i.author??null,publication:i.publication??null});let N=new Date().getFullYear(),j=[],x=new Map;for(let i of e.people){let u=$(i.events);for(let I of i.attributes??[])I.type.split(":")[0]==="OCCU"&&I.value&&(u.some(V=>V.type==="OCCU"&&V.value===I.value)||u.push({type:"OCCU",label:null,date:null,place:null,value:I.value,note:null,citations:[]}));let v=u.find(I=>I.type==="BIRT")??u.find(I=>I.type==="CHR"||I.type==="BAPM")??null,a=u.find(I=>I.type==="DEAT")??u.find(I=>I.type==="BURI"||I.type==="CREM")??null,o=v?{date:v.date,place:v.place}:null,s=a?{date:a.date,place:a.place}:null,n=o?.date?.year??null,k=!!!a&&(n===null||N-n<=100),S=new Set;for(let I of i.citations??[]){let H=C(I);H&&S.add(H.id)}for(let I of u)for(let H of I.citations)S.add(H.id);let p=i.primaryName.full?.trim()||[i.primaryName.given,i.primaryName.surname].filter(Boolean).join(" ").trim()||"Unknown",m=Oe(p),A=i.primaryName.given?.trim()||m.given,L=i.primaryName.surname?.trim()||m.surname,F=(i.alternateNames??[]).map(I=>I.full?.trim()).filter(I=>!!(I&&I!==p)),G=(i.notes??[]).map(b).filter(I=>!!I),W=Array.from(new Set([i.primaryMediaId,...i.mediaIds??[]].filter(I=>!!I))),q={id:i.id,name:p,given:A,surname:L,suffix:i.primaryName.suffix??null,altNames:F,sex:De(i.sex),birth:o,death:s,living:k,famc:[...i.parentFamilyIds??[]],fams:[...i.spouseFamilyIds??[]],events:u,notes:G,citationCount:S.size,mediaIds:W,primaryMediaId:i.primaryMediaId??W[0]??null,mediaCount:W.length};j.push(q),x.set(q.id,q)}let R=[],z=new Map;for(let i of e.families){let u=i.partner1Id?y.get(i.partner1Id):void 0,v=i.partner2Id?y.get(i.partner2Id):void 0,a=null,o=null;u&&v?u.sex==="M"&&v.sex!=="M"?(a=u.id,o=v.id):u.sex==="F"&&v.sex!=="F"||v.sex==="M"&&u.sex!=="M"?(a=v.id,o=u.id):(a=u.id,o=v.id):u?u.sex==="F"?o=u.id:a=u.id:v&&(v.sex==="M"?a=v.id:o=v.id);let s={key:i.id,husband:a,wife:o,children:[...i.childIds??[]],events:$(i.events)};R.push(s),z.set(s.key,s);for(let n of s.events)n.citations.length>0&&(a&&x.has(a)&&(x.get(a).citationCount+=n.citations.length),o&&x.has(o)&&(x.get(o).citationCount+=n.citations.length))}let P=(t&&x.has(t)?t:j[0]?.id)??"",T=new Map;if(P&&x.has(P)){T.set(P,0);let i=[P];for(;i.length>0;){let u=i.shift(),v=T.get(u),a=x.get(u);if(a)for(let o of a.famc){let s=z.get(o);if(s)for(let n of[s.husband,s.wife])n&&x.has(n)&&!T.has(n)&&(T.set(n,v+1),i.push(n))}}}let U=new Map;if(P&&x.has(P)){U.set(P,0);let i=[P];for(;i.length>0;){let u=i.shift(),v=U.get(u),a=x.get(u);if(!a)continue;let o=new Set;for(let s of[...a.famc,...a.fams]){let n=z.get(s);if(n){n.husband&&o.add(n.husband),n.wife&&o.add(n.wife);for(let l of n.children)o.add(l)}}for(let s of o)x.has(s)&&!U.has(s)&&(U.set(s,v+1),i.push(s))}}return{rootId:P,people:j,families:R,byId:x,familyByKey:z,sources:E,ancestorGen:T,steps:U}}var fe=["bg","cs","de","en","es","fi","fr","hu","it","nl","pl","pt","ru","sv","uk"],_e=new Set(fe);function J(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&_e.has(t)?t:"en"}function pe(e,t,r){let f=new Map,d=e.byId.get(t);if(!d)return f;let g=[[1,d]];for(;g.length>0;){let[c,y]=g.shift();if(f.set(c,y),Math.floor(Math.log2(c))>=r)continue;let h=e.familyByKey.get(y.famc[0]??""),b=h?.husband?e.byId.get(h.husband):void 0,C=h?.wife?e.byId.get(h.wife):void 0;b&&!f.has(2*c)&&g.push([2*c,b]),C&&!f.has(2*c+1)&&g.push([2*c+1,C])}return f}var me=e=>Math.floor(Math.log2(e)),he=e=>e>=2&&e.toString(2)[1]==="0",Ge={bg:{self:"\u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435",father:"\u0431\u0430\u0449\u0430",mother:"\u043C\u0430\u0439\u043A\u0430"},cs:{self:"v\xFDchoz\xED osoba",father:"otec",mother:"matka"},de:{self:"Ausgangsperson",father:"Vater",mother:"Mutter"},en:{self:"self",father:"father",mother:"mother"},es:{self:"persona principal",father:"padre",mother:"madre"},fi:{self:"p\xE4\xE4henkil\xF6",father:"is\xE4",mother:"\xE4iti"},fr:{self:"personne principale",father:"p\xE8re",mother:"m\xE8re"},hu:{self:"kiindul\xF3 szem\xE9ly",father:"apa",mother:"anya"},it:{self:"persona principale",father:"padre",mother:"madre"},nl:{self:"hoofdpersoon",father:"vader",mother:"moeder"},pl:{self:"osoba g\u0142\xF3wna",father:"ojciec",mother:"matka"},pt:{self:"pessoa principal",father:"pai",mother:"m\xE3e"},ru:{self:"\u043E\u0441\u043D\u043E\u0432\u043D\u0430\u044F \u043F\u0435\u0440\u0441\u043E\u043D\u0430",father:"\u043E\u0442\u0435\u0446",mother:"\u043C\u0430\u0442\u044C"},sv:{self:"huvudperson",father:"far",mother:"mor"},uk:{self:"\u0433\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430",father:"\u0431\u0430\u0442\u044C\u043A\u043E",mother:"\u043C\u0430\u0442\u0438"}};function ge(e,t="en"){let r=J(t),f=Ge[r],d=e.toString(2).slice(1);if(d.length===0)return f.self;let g=[...d].map(c=>c==="0"?f.father:f.mother);return r==="en"?g.join("'s "):g.join(" \u2192 ")}var We={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "};function be(e){return(e??"").replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(t,r)=>We[r]??t).replace(/&#(\d+);/g,(t,r)=>String.fromCharCode(Number(r))).trim()}function ye(e){let t=e.trim().split(/\s+/).filter(r=>/^\p{L}/u.test(r));return t.length===0?"?":t.length===1?t[0].slice(0,2).toUpperCase():`${t[0][0]}${t[t.length-1][0]}`.toUpperCase()}function M(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ke(e){return e==="dark"?`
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
  `}function we(){let e=new Map,t=new Map,r=new Set;return{get(f){let d=t.get(f);return d?e.get(d)??null:null},async preload(f,d,g=64,c){let y=[];for(let $ of d)if($.primaryMediaId&&(t.set($.id,$.primaryMediaId),!e.has($.primaryMediaId)&&!r.has($.primaryMediaId)&&(y.push({personId:$.id,mediaId:$.primaryMediaId}),y.length>=g)))break;if(y.length===0||c?.aborted)return!1;let w=!1,h=6,b=0,C=async()=>{for(;b<y.length&&!c?.aborted;){let $=y[b++];if(!(r.has($.mediaId)||e.has($.mediaId))){r.add($.mediaId);try{let E=await f.getMediaObjectUrl($.mediaId,{maxWidth:180,maxHeight:180,signal:c});if(c?.aborted){if(E&&E.startsWith("blob:"))try{URL.revokeObjectURL(E)}catch{}return}e.set($.mediaId,E),w=!0}catch{c?.aborted||e.set($.mediaId,null)}finally{r.delete($.mediaId)}}}};return await Promise.all(Array.from({length:Math.min(h,y.length)},()=>C())),w&&!c?.aborted},clear(){for(let f of e.values())if(f&&f.startsWith("blob:"))try{URL.revokeObjectURL(f)}catch{}e.clear(),t.clear(),r.clear()}}}function ve(e,t,r,f){let d=e%10,g=e%100;return d===1&&g!==11?t:d>=2&&d<=4&&(g<12||g>14)?r:f}var B=e=>e?`${e} \xB7 `:"",He={bg:{title:"\u0412\u0440\u0435\u043C\u0435\u0432\u0430 \u043B\u0438\u043D\u0438\u044F \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435",chartAriaLabel:"\u0412\u0440\u0435\u043C\u0435\u0432\u0430 \u043B\u0438\u043D\u0438\u044F \u043D\u0430 \u043F\u0440\u043E\u0434\u044A\u043B\u0436\u0438\u0442\u0435\u043B\u043D\u043E\u0441\u0442\u0442\u0430 \u043D\u0430 \u0436\u0438\u0432\u043E\u0442\u0430 \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"\u0447\u043E\u0432\u0435\u043A":"\u0434\u0443\u0448\u0438"} \xB7 \u0434\u043E ${r} ${r===1?"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435":"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F"}`,paternal:"\u0411\u0430\u0449\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",maternal:"\u041C\u0430\u0439\u0447\u0438\u043D\u0430 \u043B\u0438\u043D\u0438\u044F",estimated:"\u041F\u0440\u0438\u0431\u043B\u0438\u0437\u0438\u0442\u0435\u043B\u043D\u043E",present:"\u0434\u043D\u0435\u0441",hoverHint:"\u041F\u043E\u0441\u043E\u0447\u0435\u0442\u0435 \u0438\u043B\u0438 \u0449\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0432\u044A\u0440\u0445\u0443 \u043B\u0435\u043D\u0442\u0430, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438. \u0429\u0440\u0430\u043A\u043D\u0435\u0442\u0435 \u0434\u0432\u0443\u043A\u0440\u0430\u0442\u043D\u043E, \u0437\u0430 \u0434\u0430 \u043F\u043E\u043A\u0430\u0436\u0435\u0442\u0435 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0437\u0438 \u043F\u0440\u0435\u0434\u044A\u043A.",genLabel:e=>e===0?"\u043E\u0441\u043D\u043E\u0432\u043D\u043E \u043B\u0438\u0446\u0435":`\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435 ${e}`,focusRoot:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u0442\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",empty:"\u041D\u044F\u043C\u0430 \u043F\u0440\u0435\u043A\u0438 \u043F\u0440\u0435\u0434\u0446\u0438 \u0441\u044A\u0441 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u0438 \u0434\u0430\u0442\u0438 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u0438\u043B\u0438 \u0441\u043C\u044A\u0440\u0442.",noRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435 \u0432 \u0440\u043E\u0434\u043E\u0441\u043B\u043E\u0432\u043D\u043E\u0442\u043E \u0434\u044A\u0440\u0432\u043E, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0432\u0440\u0435\u043C\u0435\u0432\u0430\u0442\u0430 \u043B\u0438\u043D\u0438\u044F \u043D\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u043C\u0443.",loadError:"\u0414\u0430\u043D\u043D\u0438\u0442\u0435 \u0437\u0430 \u043F\u0440\u0435\u0434\u0446\u0438\u0442\u0435 \u043D\u0435 \u043C\u043E\u0436\u0430\u0445\u0430 \u0434\u0430 \u0431\u044A\u0434\u0430\u0442 \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438 \u043E\u0442 \u0442\u0435\u043A\u0443\u0449\u0438\u044F \u0438\u0437\u0442\u043E\u0447\u043D\u0438\u043A.",secDisplay:"\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043D\u0430 \u0432\u0440\u0435\u043C\u0435\u0432\u0430\u0442\u0430 \u043B\u0438\u043D\u0438\u044F",fGens:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",fMarkers:"\u0418\u0441\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u0438 \u043C\u0430\u0440\u043A\u0435\u0440\u0438",fSort:"\u041F\u043E\u0434\u0440\u0435\u0434\u0431\u0430 \u043D\u0430 \u0440\u0435\u0434\u043E\u0432\u0435\u0442\u0435",optWorld:"\u0421\u0432\u044F\u0442 (\u043E\u0431\u0449\u0438)",optUk:"\u0412\u0435\u043B\u0438\u043A\u043E\u0431\u0440\u0438\u0442\u0430\u043D\u0438\u044F \u0438 \u0418\u0440\u043B\u0430\u043D\u0434\u0438\u044F (\u043F\u0440\u0435\u0431\u0440\u043E\u044F\u0432\u0430\u043D\u0438\u044F)",optPoland:"\u041F\u043E\u043B\u0448\u0430 \u0438 \u0426\u0435\u043D\u0442\u0440\u0430\u043B\u043D\u0430 \u0415\u0432\u0440\u043E\u043F\u0430",optUs:"\u0421\u044A\u0435\u0434\u0438\u043D\u0435\u043D\u0438 \u0449\u0430\u0442\u0438",optNone:"\u0411\u0435\u0437 \u043C\u0430\u0440\u043A\u0435\u0440\u0438",sortGen:"\u041F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F (\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B)",sortChrono:"\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0438\u0447\u043D\u043E (\u0433\u043E\u0434\u0438\u043D\u0430 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435)",markers:{census1841:"\u041F\u0440\u0435\u0431\u0440. 1841",irishFamine:"\u0418\u0440\u043B. \u0433\u043B\u0430\u0434",ww1:"\u041F\u0421\u0412",ww2:"\u0412\u0421\u0412",thirdPartition:"III \u0434\u0435\u043B\u0431\u0430",novUprising:"\u041D\u043E\u0435\u043C\u0432\u0440. \u0432\u044A\u0441\u0442.",janUprising:"\u042F\u043D\u0443\u0430\u0440. \u0432\u044A\u0441\u0442.",independence:"\u041D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442",usIndependence:"1776",census1850:"\u041F\u0440\u0435\u0431\u0440. 1850",civilWar:"\u0413\u0440\u0430\u0436\u0434. \u0432\u043E\u0439\u043D\u0430",depression:"\u0413\u043E\u043B. \u0434\u0435\u043F\u0440\u0435\u0441\u0438\u044F",frenchRev:"\u0424\u0440\u0435\u043D\u0441\u043A\u0430 \u0440\u0435\u0432.",rev1848:"1848",apollo11:"\u0410\u043F\u043E\u043B\u043E 11"}},cs:{title:"\u010Casov\xE1 osa \u017Eivot\u016F p\u0159edk\u016F",chartAriaLabel:"\u010Casov\xE1 osa d\xE9lek \u017Eivota p\u0159edk\u016F",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"osoba":t>=2&&t<=4?"osoby":"osob"} \xB7 a\u017E ${r} ${r===1||r>=2&&r<=4?"generace":"generac\xED"}`,paternal:"Otcova linie",maternal:"Mat\u010Dina linie",estimated:"Odhadnuto",present:"sou\u010Dasnost",hoverHint:"Naje\u010Fte nebo klikn\u011Bte na pruh pro zobrazen\xED podrobnost\xED. Dvojklikem zobraz\xEDte graf pro tohoto p\u0159edka.",genLabel:e=>e===0?"v\xFDchoz\xED osoba":`generace ${e}`,focusRoot:"Zobrazit graf pro tuto osobu",empty:"\u017D\xE1dn\xED p\u0159\xEDm\xED p\u0159edci se zaznamenan\xFDm datem narozen\xED nebo \xFAmrt\xED.",noRoot:"Vyberte osobu v rodokmenu pro zobrazen\xED \u010Dasov\xE9 osy \u017Eivot\u016F jej\xEDch p\u0159edk\u016F.",loadError:"Nepoda\u0159ilo se na\u010D\xEDst \xFAdaje o p\u0159edc\xEDch z aktu\xE1ln\xEDho zdroje.",secDisplay:"Mo\u017Enosti \u010Dasov\xE9 osy",fGens:"Generace",fMarkers:"Historick\xE9 zna\u010Dky",fSort:"\u0158azen\xED \u0159\xE1dk\u016F",optWorld:"Sv\u011Bt (obecn\xE9)",optUk:"Brit\xE1nie a Irsko (s\u010D\xEDt\xE1n\xED)",optPoland:"Polsko a st\u0159edn\xED Evropa",optUs:"Spojen\xE9 st\xE1ty",optNone:"\u017D\xE1dn\xE9",sortGen:"Podle generac\xED (Ahnentafel)",sortChrono:"Chronologicky (rok narozen\xED)",markers:{census1841:"S\u010D\xEDt\xE1n\xED 1841",irishFamine:"Irsk\xFD hladomor",ww1:"1. sv\u011Bt. v.",ww2:"2. sv\u011Bt. v.",thirdPartition:"3. d\u011Blen\xED",novUprising:"Listop. povst.",janUprising:"Ledn. povst.",independence:"Nez\xE1vislost",usIndependence:"1776",census1850:"S\u010D\xEDt\xE1n\xED 1850",civilWar:"Ob\u010Dansk\xE1 v\xE1lka",depression:"Velk\xE1 krize",frenchRev:"Franc. rev.",rev1848:"1848",apollo11:"Apollo 11"}},de:{title:"Zeitstrahl der Vorfahren",chartAriaLabel:"Zeitstrahl der Lebensspannen der Vorfahren",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"Person":"Personen"} \xB7 bis zu ${r} ${r===1?"Generation":"Generationen"}`,paternal:"V\xE4terlicherseits",maternal:"M\xFCtterlicherseits",estimated:"Gesch\xE4tzt",present:"heute",hoverHint:"Fahren Sie \xFCber einen Balken oder klicken Sie darauf, um Details anzuzeigen. Doppelklick zeigt das Diagramm f\xFCr diesen Vorfahren.",genLabel:e=>e===0?"Ausgangsperson":`Generation ${e}`,focusRoot:"Diagramm f\xFCr diese Person zeigen",empty:"Keine direkten Vorfahren mit erfassten Geburts- oder Sterbedaten.",noRoot:"W\xE4hlen Sie eine Person im Stammbaum, um den Zeitstrahl ihrer Vorfahren anzuzeigen.",loadError:"Vorfahrendaten konnten aus der aktuellen Quelle nicht geladen werden.",secDisplay:"Zeitstrahl-Optionen",fGens:"Generationen",fMarkers:"Historische Markierungen",fSort:"Zeilenreihenfolge",optWorld:"Welt (Allgemein)",optUk:"Britisch & Irisch (Volksz\xE4hlungen)",optPoland:"Polen & Mitteleuropa",optUs:"Vereinigte Staaten",optNone:"Keine",sortGen:"Nach Generation (Ahnentafel)",sortChrono:"Chronologisch (Geburtsjahr)",markers:{census1841:"Zensus 1841",irishFamine:"Ir. Hungersnot",ww1:"1. WK",ww2:"2. WK",thirdPartition:"3. Teilung",novUprising:"Nov.-Aufstand",janUprising:"Jan.-Aufstand",independence:"Unabh\xE4ngigkeit",usIndependence:"1776",census1850:"Zensus 1850",civilWar:"B\xFCrgerkrieg",depression:"Gro\xDFe Depression",frenchRev:"Franz. Rev.",rev1848:"1848",apollo11:"Apollo 11"}},en:{title:"Ancestor Lives Timeline",chartAriaLabel:"Ancestor lives timeline",summary:(e,t,r)=>`${e?`${e} \xB7 `:""}${t} ${t===1?"life":"lives"} \xB7 up to ${r} generations`,paternal:"Father's side",maternal:"Mother's side",estimated:"Estimated",present:"present",hoverHint:"Hover or click any lifespan bar to inspect details. Double-click to show the chart for that ancestor.",genLabel:e=>e===0?"root person":`generation ${e}`,focusRoot:"Show chart for this person",empty:"No direct ancestors with recorded birth or death dates.",noRoot:"Select a person in your family tree to view their ancestor lives timeline.",loadError:"Could not load ancestor data from the current source.",secDisplay:"Timeline Options",fGens:"Generations",fMarkers:"Historical markers",fSort:"Row order",optWorld:"World (General)",optUk:"British & Irish (Censuses)",optPoland:"Polish & Central European",optUs:"United States",optNone:"None",sortGen:"By generation (Ahnentafel)",sortChrono:"Chronological (birth year)",markers:{census1841:"1841 census",irishFamine:"Irish Famine",ww1:"WWI",ww2:"WWII",thirdPartition:"3rd Partition",novUprising:"Nov. Uprising",janUprising:"Jan. Uprising",independence:"Independence",usIndependence:"1776",census1850:"1850 census",civilWar:"Civil War",depression:"Depression",frenchRev:"French Rev.",rev1848:"1848",apollo11:"Apollo 11"}},es:{title:"L\xEDnea temporal de ancestros",chartAriaLabel:"L\xEDnea temporal de la vida de los ancestros",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"vida":"vidas"} \xB7 hasta ${r} ${r===1?"generaci\xF3n":"generaciones"}`,paternal:"L\xEDnea paterna",maternal:"L\xEDnea materna",estimated:"Estimado",present:"presente",hoverHint:"Pase el cursor o haga clic en una barra para ver detalles. Haga doble clic para mostrar el gr\xE1fico de ese ancestro.",genLabel:e=>e===0?"persona principal":`generaci\xF3n ${e}`,focusRoot:"Mostrar gr\xE1fico de esta persona",empty:"No hay ancestros directos con fechas de nacimiento o defunci\xF3n registradas.",noRoot:"Seleccione una persona en su \xE1rbol familiar para ver la l\xEDnea temporal de sus ancestros.",loadError:"No se pudieron cargar los datos de ancestros desde la fuente actual.",secDisplay:"Opciones de la l\xEDnea temporal",fGens:"Generaciones",fMarkers:"Marcadores hist\xF3ricos",fSort:"Orden de filas",optWorld:"Mundial (general)",optUk:"Brit\xE1nico e irland\xE9s (censos)",optPoland:"Polaco y centroeuropeo",optUs:"Estados Unidos",optNone:"Ninguno",sortGen:"Por generaci\xF3n (Ahnentafel)",sortChrono:"Cronol\xF3gico (a\xF1o de nacimiento)",markers:{census1841:"Censo 1841",irishFamine:"Hambruna irl.",ww1:"1.\xAA GM",ww2:"2.\xAA GM",thirdPartition:"3.\xAA partici\xF3n",novUprising:"Levant. nov.",janUprising:"Levant. ene.",independence:"Independencia",usIndependence:"1776",census1850:"Censo 1850",civilWar:"Guerra Civil",depression:"Gran Depresi\xF3n",frenchRev:"Rev. francesa",rev1848:"1848",apollo11:"Apolo 11"}},fi:{title:"Esivanhempien aikajana",chartAriaLabel:"Esivanhempien elinaikojen aikajana",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"henkil\xF6":"henkil\xF6\xE4"} \xB7 enint\xE4\xE4n ${r} ${r===1?"sukupolvi":"sukupolvea"}`,paternal:"Is\xE4n puoli",maternal:"\xC4idin puoli",estimated:"Arvioitu",present:"nykyhetki",hoverHint:"Vie osoitin palkin p\xE4\xE4lle tai napsauta sit\xE4 n\xE4hd\xE4ksesi tiedot. Kaksoisnapsauta n\xE4ytt\xE4\xE4ksesi kaavion kyseiselle esivanhemmalle.",genLabel:e=>e===0?"p\xE4\xE4henkil\xF6":`sukupolvi ${e}`,focusRoot:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle",empty:"Ei suoria esivanhempia, joilla on kirjattu syntym\xE4- tai kuolinaika.",noRoot:"Valitse henkil\xF6 sukupuusta n\xE4hd\xE4ksesi h\xE4nen esivanhempiensa aikajanan.",loadError:"Esivanhempien tietoja ei voitu ladata nykyisest\xE4 l\xE4hteest\xE4.",secDisplay:"Aikajanan asetukset",fGens:"Sukupolvet",fMarkers:"Historialliset merkinn\xE4t",fSort:"Rivien j\xE4rjestys",optWorld:"Maailma (yleinen)",optUk:"Britannia ja Irlanti (v\xE4est\xF6nlaskennat)",optPoland:"Puola ja Keski-Eurooppa",optUs:"Yhdysvallat",optNone:"Ei mit\xE4\xE4n",sortGen:"Sukupolven mukaan (Ahnentafel)",sortChrono:"Aikaj\xE4rjestyksess\xE4 (syntym\xE4vuosi)",markers:{census1841:"Laskenta 1841",irishFamine:"Irl. n\xE4l\xE4nh\xE4t\xE4",ww1:"1. ms",ww2:"2. ms",thirdPartition:"3. jako",novUprising:"Marrask. kapina",janUprising:"Tammik. kapina",independence:"Itsen\xE4isyys",usIndependence:"1776",census1850:"Laskenta 1850",civilWar:"Sis\xE4llissota",depression:"Suuri lama",frenchRev:"Ranskan vallank.",rev1848:"1848",apollo11:"Apollo 11"}},fr:{title:"Chronologie des anc\xEAtres",chartAriaLabel:"Chronologie des dur\xE9es de vie des anc\xEAtres",summary:(e,t,r)=>`${B(e)}${t} ${t<=1?"vie":"vies"} \xB7 jusqu\u2019\xE0 ${r} ${r<=1?"g\xE9n\xE9ration":"g\xE9n\xE9rations"}`,paternal:"C\xF4t\xE9 paternel",maternal:"C\xF4t\xE9 maternel",estimated:"Estim\xE9",present:"pr\xE9sent",hoverHint:"Survolez ou cliquez sur une barre pour voir les d\xE9tails. Double-cliquez pour afficher le graphique de cet anc\xEAtre.",genLabel:e=>e===0?"personne principale":`g\xE9n\xE9ration ${e}`,focusRoot:"Afficher le graphique pour cette personne",empty:"Aucun anc\xEAtre direct avec une date de naissance ou de d\xE9c\xE8s enregistr\xE9e.",noRoot:"S\xE9lectionnez une personne dans votre arbre pour afficher la chronologie de ses anc\xEAtres.",loadError:"Impossible de charger les donn\xE9es des anc\xEAtres depuis la source actuelle.",secDisplay:"Options de chronologie",fGens:"G\xE9n\xE9rations",fMarkers:"Rep\xE8res historiques",fSort:"Ordre des lignes",optWorld:"Monde (g\xE9n\xE9ral)",optUk:"Royaume-Uni et Irlande (recensements)",optPoland:"Pologne et Europe centrale",optUs:"\xC9tats-Unis",optNone:"Aucun",sortGen:"Par g\xE9n\xE9ration (Ahnentafel)",sortChrono:"Chronologique (ann\xE9e de naissance)",markers:{census1841:"Recens. 1841",irishFamine:"Famine irl.",ww1:"1re GM",ww2:"2e GM",thirdPartition:"3e partage",novUprising:"Insurr. nov.",janUprising:"Insurr. janv.",independence:"Ind\xE9pendance",usIndependence:"1776",census1850:"Recens. 1850",civilWar:"Guerre s\xE9cess.",depression:"Grande D\xE9pr.",frenchRev:"R\xE9v. fran\xE7aise",rev1848:"1848",apollo11:"Apollo 11"}},hu:{title:"\u0150s\xF6k \xE9lettartam-id\u0151vonala",chartAriaLabel:"\u0150s\xF6k \xE9lettartam\xE1nak id\u0151vonala",summary:(e,t,r)=>`${B(e)}${t} szem\xE9ly \xB7 legfeljebb ${r} gener\xE1ci\xF3`,paternal:"Apai \xE1g",maternal:"Anyai \xE1g",estimated:"Becs\xFClt",present:"jelenleg",hoverHint:"Vigye az egeret egy s\xE1v f\xF6l\xE9 vagy kattintson r\xE1 a r\xE9szletek\xE9rt. Dupla kattint\xE1ssal megjelen\xEDti ennek az \u0151snek a diagramj\xE1t.",genLabel:e=>e===0?"kiindul\xF3 szem\xE9ly":`${e}. gener\xE1ci\xF3`,focusRoot:"Diagram mutat\xE1sa ehhez a szem\xE9lyhez",empty:"Nincs r\xF6gz\xEDtett sz\xFClet\xE9si vagy hal\xE1loz\xE1si d\xE1tummal rendelkez\u0151 egyenes \xE1gi \u0151s.",noRoot:"V\xE1lasszon egy szem\xE9lyt a csal\xE1df\xE1b\xF3l az \u0151sei id\u0151vonal\xE1nak megtekint\xE9s\xE9hez.",loadError:"Nem siker\xFClt bet\xF6lteni az \u0151s\xF6k adatait az aktu\xE1lis forr\xE1sb\xF3l.",secDisplay:"Id\u0151vonal be\xE1ll\xEDt\xE1sai",fGens:"Gener\xE1ci\xF3k",fMarkers:"T\xF6rt\xE9nelmi jel\xF6l\u0151k",fSort:"Sorrend",optWorld:"Vil\xE1g (\xE1ltal\xE1nos)",optUk:"Brit \xE9s \xEDr (n\xE9psz\xE1ml\xE1l\xE1sok)",optPoland:"Lengyel \xE9s k\xF6z\xE9p-eur\xF3pai",optUs:"Egyes\xFClt \xC1llamok",optNone:"Nincs",sortGen:"Gener\xE1ci\xF3 szerint (Ahnentafel)",sortChrono:"Id\u0151rendben (sz\xFClet\xE9si \xE9v)",markers:{census1841:"N\xE9psz\xE1ml. 1841",irishFamine:"\xCDr \xE9h\xEDns\xE9g",ww1:"I. vh.",ww2:"II. vh.",thirdPartition:"3. feloszt\xE1s",novUprising:"Nov. felkel\xE9s",janUprising:"Jan. felkel\xE9s",independence:"F\xFCggetlens\xE9g",usIndependence:"1776",census1850:"N\xE9psz\xE1ml. 1850",civilWar:"Polg\xE1rh\xE1bor\xFA",depression:"Nagy v\xE1ls\xE1g",frenchRev:"Francia forr.",rev1848:"1848",apollo11:"Apollo 11"}},it:{title:"Cronologia delle vite degli antenati",chartAriaLabel:"Cronologia della durata di vita degli antenati",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"vita":"vite"} \xB7 fino a ${r} ${r===1?"generazione":"generazioni"}`,paternal:"Linea paterna",maternal:"Linea materna",estimated:"Stimato",present:"presente",hoverHint:"Passa il mouse o fai clic su una barra per vedere i dettagli. Fai doppio clic per mostrare il grafico di quell\u2019antenato.",genLabel:e=>e===0?"persona principale":`generazione ${e}`,focusRoot:"Mostra grafico per questa persona",empty:"Nessun antenato diretto con date di nascita o morte registrate.",noRoot:"Seleziona una persona nell\u2019albero genealogico per vedere la cronologia dei suoi antenati.",loadError:"Impossibile caricare i dati degli antenati dalla fonte corrente.",secDisplay:"Opzioni cronologia",fGens:"Generazioni",fMarkers:"Marcatori storici",fSort:"Ordine delle righe",optWorld:"Mondo (generale)",optUk:"Britannico e irlandese (censimenti)",optPoland:"Polacco e centroeuropeo",optUs:"Stati Uniti",optNone:"Nessuno",sortGen:"Per generazione (Ahnentafel)",sortChrono:"Cronologico (anno di nascita)",markers:{census1841:"Cens. 1841",irishFamine:"Carestia irl.",ww1:"1\xAA GM",ww2:"2\xAA GM",thirdPartition:"3\xAA spartizione",novUprising:"Rivolta nov.",janUprising:"Rivolta gen.",independence:"Indipendenza",usIndependence:"1776",census1850:"Cens. 1850",civilWar:"Guerra civile",depression:"Grande Depr.",frenchRev:"Riv. francese",rev1848:"1848",apollo11:"Apollo 11"}},nl:{title:"Tijdlijn van voorouders",chartAriaLabel:"Tijdlijn van de levensduur van voorouders",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"persoon":"personen"} \xB7 tot ${r} ${r===1?"generatie":"generaties"}`,paternal:"Vaderskant",maternal:"Moederskant",estimated:"Geschat",present:"heden",hoverHint:"Beweeg over een balk of klik erop om details te bekijken. Dubbelklik om het overzicht voor die voorouder te tonen.",genLabel:e=>e===0?"hoofdpersoon":`generatie ${e}`,focusRoot:"Overzicht voor deze persoon tonen",empty:"Geen directe voorouders met vastgelegde geboorte- of overlijdensdata.",noRoot:"Selecteer een persoon in uw stamboom om de tijdlijn van diens voorouders te bekijken.",loadError:"Kan vooroudergegevens niet laden uit de huidige bron.",secDisplay:"Tijdlijnopties",fGens:"Generaties",fMarkers:"Historische markeringen",fSort:"Rijvolgorde",optWorld:"Wereld (algemeen)",optUk:"Brits & Iers (volkstellingen)",optPoland:"Pools & Centraal-Europees",optUs:"Verenigde Staten",optNone:"Geen",sortGen:"Per generatie (Ahnentafel)",sortChrono:"Chronologisch (geboortejaar)",markers:{census1841:"Telling 1841",irishFamine:"Ierse hongersn.",ww1:"WO I",ww2:"WO II",thirdPartition:"3e deling",novUprising:"Nov.-opstand",janUprising:"Jan.-opstand",independence:"Onafhankelijkh.",usIndependence:"1776",census1850:"Telling 1850",civilWar:"Burgeroorlog",depression:"Grote Depressie",frenchRev:"Franse Rev.",rev1848:"1848",apollo11:"Apollo 11"}},pl:{title:"O\u015B czasu \u017Cycia przodk\xF3w",chartAriaLabel:"O\u015B czasu d\u0142ugo\u015Bci \u017Cycia przodk\xF3w",summary:(e,t,r)=>`${e?`${e} \xB7 `:""}${t} os\xF3b \xB7 do ${r} pokole\u0144`,paternal:"Linia ojca",maternal:"Linia matki",estimated:"Szacowane",present:"obecnie",hoverHint:"Najed\u017A na pasek lub kliknij osob\u0119, aby zobaczy\u0107 szczeg\xF3\u0142y. Podw\xF3jne klikni\u0119cie ustawia osob\u0119 jako g\u0142\xF3wn\u0105.",genLabel:e=>e===0?"osoba g\u0142\xF3wna":`pokolenie ${e}`,focusRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",empty:"Brak bezpo\u015Brednich przodk\xF3w z zapisanymi datami urodzenia lub \u015Bmierci.",noRoot:"Wybierz osob\u0119 w drzewie, aby wy\u015Bwietli\u0107 o\u015B czasu \u017Cycia przodk\xF3w.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 danych przodk\xF3w z bie\u017C\u0105cego \u017Ar\xF3d\u0142a.",secDisplay:"Wy\u015Bwietlanie osi czasu",fGens:"Liczba pokole\u0144",fMarkers:"Znaczniki historyczne",fSort:"Kolejno\u015B\u0107 pask\xF3w",optWorld:"\u015Awiat (og\xF3lne)",optUk:"Wielka Brytania i Irlandia (spisy)",optPoland:"Polska i Europa \u015Arodkowa",optUs:"Stany Zjednoczone",optNone:"Brak znacznik\xF3w",sortGen:"Wed\u0142ug pokole\u0144 (Ahnentafel)",sortChrono:"Chronologicznie (rok urodzenia)",markers:{census1841:"Spis 1841",irishFamine:"G\u0142\xF3d w Irlandii",ww1:"I wojna \u015Bw.",ww2:"II wojna \u015Bw.",thirdPartition:"III rozbi\xF3r",novUprising:"Powst. listop.",janUprising:"Powst. styczn.",independence:"Niepodleg\u0142o\u015B\u0107",usIndependence:"Niepodleg\u0142o\u015B\u0107 USA",census1850:"Spis 1850",civilWar:"Wojna secesyjna",depression:"Wielki kryzys",frenchRev:"Rew. francuska",rev1848:"Wiosna Lud\xF3w",apollo11:"Ksi\u0119\u017Cyc"}},pt:{title:"Linha do tempo dos ancestrais",chartAriaLabel:"Linha do tempo da vida dos ancestrais",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"vida":"vidas"} \xB7 at\xE9 ${r} ${r===1?"gera\xE7\xE3o":"gera\xE7\xF5es"}`,paternal:"Lado paterno",maternal:"Lado materno",estimated:"Estimado",present:"presente",hoverHint:"Passe o cursor ou clique em uma barra para ver detalhes. Clique duas vezes para exibir o gr\xE1fico desse ancestral.",genLabel:e=>e===0?"pessoa principal":`gera\xE7\xE3o ${e}`,focusRoot:"Mostrar gr\xE1fico desta pessoa",empty:"Nenhum ancestral direto com datas de nascimento ou falecimento registradas.",noRoot:"Selecione uma pessoa na \xE1rvore geneal\xF3gica para ver a linha do tempo dos seus ancestrais.",loadError:"N\xE3o foi poss\xEDvel carregar os dados dos ancestrais da fonte atual.",secDisplay:"Op\xE7\xF5es da linha do tempo",fGens:"Gera\xE7\xF5es",fMarkers:"Marcadores hist\xF3ricos",fSort:"Ordem das linhas",optWorld:"Mundo (geral)",optUk:"Brit\xE2nico e irland\xEAs (censos)",optPoland:"Polon\xEAs e Europa Central",optUs:"Estados Unidos",optNone:"Nenhum",sortGen:"Por gera\xE7\xE3o (Ahnentafel)",sortChrono:"Cronol\xF3gica (ano de nascimento)",markers:{census1841:"Censo 1841",irishFamine:"Fome irlandesa",ww1:"1.\xAA GM",ww2:"2.\xAA GM",thirdPartition:"3.\xAA partilha",novUprising:"Levante nov.",janUprising:"Levante jan.",independence:"Independ\xEAncia",usIndependence:"1776",census1850:"Censo 1850",civilWar:"Guerra Civil",depression:"Grande Depress\xE3o",frenchRev:"Rev. Francesa",rev1848:"1848",apollo11:"Apollo 11"}},ru:{title:"\u0428\u043A\u0430\u043B\u0430 \u0436\u0438\u0437\u043D\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432",chartAriaLabel:"\u0428\u043A\u0430\u043B\u0430 \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438 \u0436\u0438\u0437\u043D\u0438 \u043F\u0440\u0435\u0434\u043A\u043E\u0432",summary:(e,t,r)=>`${B(e)}${t} ${ve(t,"\u0447\u0435\u043B\u043E\u0432\u0435\u043A","\u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430","\u0447\u0435\u043B\u043E\u0432\u0435\u043A")} \xB7 \u0434\u043E ${r} ${r%10===1&&r%100!==11?"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F":"\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0439"}`,paternal:"\u041B\u0438\u043D\u0438\u044F \u043E\u0442\u0446\u0430",maternal:"\u041B\u0438\u043D\u0438\u044F \u043C\u0430\u0442\u0435\u0440\u0438",estimated:"\u041F\u0440\u0438\u0431\u043B\u0438\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u043E",present:"\u043D\u0430\u0441\u0442. \u0432\u0440\u0435\u043C\u044F",hoverHint:"\u041D\u0430\u0432\u0435\u0434\u0438\u0442\u0435 \u043A\u0443\u0440\u0441\u043E\u0440 \u0438\u043B\u0438 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u043F\u043E\u043B\u043E\u0441\u0443, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438. \u0414\u0432\u043E\u0439\u043D\u043E\u0439 \u0449\u0435\u043B\u0447\u043E\u043A \u043E\u0442\u043A\u0440\u043E\u0435\u0442 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u0430.",genLabel:e=>e===0?"\u043E\u0441\u043D\u043E\u0432\u043D\u0430\u044F \u043F\u0435\u0440\u0441\u043E\u043D\u0430":`\u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u0435 ${e}`,focusRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0439 \u043F\u0435\u0440\u0441\u043E\u043D\u044B",empty:"\u041D\u0435\u0442 \u043F\u0440\u044F\u043C\u044B\u0445 \u043F\u0440\u0435\u0434\u043A\u043E\u0432 \u0441 \u0443\u043A\u0430\u0437\u0430\u043D\u043D\u044B\u043C\u0438 \u0434\u0430\u0442\u0430\u043C\u0438 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u0438\u043B\u0438 \u0441\u043C\u0435\u0440\u0442\u0438.",noRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u0432 \u0441\u0435\u043C\u0435\u0439\u043D\u043E\u043C \u0434\u0440\u0435\u0432\u0435, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0448\u043A\u0430\u043B\u0443 \u0436\u0438\u0437\u043D\u0438 \u0435\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u043E\u0432.",loadError:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0434\u0430\u043D\u043D\u044B\u0435 \u043E \u043F\u0440\u0435\u0434\u043A\u0430\u0445 \u0438\u0437 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430.",secDisplay:"\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u0448\u043A\u0430\u043B\u044B \u0432\u0440\u0435\u043C\u0435\u043D\u0438",fGens:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F",fMarkers:"\u0418\u0441\u0442\u043E\u0440\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0432\u0435\u0445\u0438",fSort:"\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0441\u0442\u0440\u043E\u043A",optWorld:"\u041C\u0438\u0440 (\u043E\u0431\u0449\u0438\u0435)",optUk:"\u0411\u0440\u0438\u0442\u0430\u043D\u0438\u044F \u0438 \u0418\u0440\u043B\u0430\u043D\u0434\u0438\u044F (\u043F\u0435\u0440\u0435\u043F\u0438\u0441\u0438)",optPoland:"\u041F\u043E\u043B\u044C\u0448\u0430 \u0438 \u0426\u0435\u043D\u0442\u0440\u0430\u043B\u044C\u043D\u0430\u044F \u0415\u0432\u0440\u043E\u043F\u0430",optUs:"\u0421\u0428\u0410",optNone:"\u041D\u0435\u0442",sortGen:"\u041F\u043E \u043F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F\u043C (\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C)",sortChrono:"\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438 (\u0433\u043E\u0434 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F)",markers:{census1841:"\u041F\u0435\u0440\u0435\u043F. 1841",irishFamine:"\u0413\u043E\u043B\u043E\u0434 \u0432 \u0418\u0440\u043B.",ww1:"\u041F\u041C\u0412",ww2:"\u0412\u041C\u0412",thirdPartition:"III \u0440\u0430\u0437\u0434\u0435\u043B",novUprising:"\u041D\u043E\u044F\u0431\u0440. \u0432\u043E\u0441\u0441\u0442.",janUprising:"\u042F\u043D\u0432\u0430\u0440. \u0432\u043E\u0441\u0441\u0442.",independence:"\u041D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u044C",usIndependence:"1776",census1850:"\u041F\u0435\u0440\u0435\u043F. 1850",civilWar:"\u0413\u0440\u0430\u0436\u0434. \u0432\u043E\u0439\u043D\u0430",depression:"\u0412\u0435\u043B. \u0434\u0435\u043F\u0440\u0435\u0441\u0441\u0438\u044F",frenchRev:"\u0424\u0440\u0430\u043D\u0446. \u0440\u0435\u0432.",rev1848:"1848",apollo11:"\u0410\u043F\u043E\u043B\u043B\u043E\u043D-11"}},sv:{title:"Tidslinje \xF6ver f\xF6rf\xE4der",chartAriaLabel:"Tidslinje \xF6ver f\xF6rf\xE4ders livsl\xE4ngder",summary:(e,t,r)=>`${B(e)}${t} ${t===1?"person":"personer"} \xB7 upp till ${r} ${r===1?"generation":"generationer"}`,paternal:"Faderns sida",maternal:"Moderns sida",estimated:"Uppskattat",present:"nutid",hoverHint:"Hovra eller klicka p\xE5 en stapel f\xF6r att visa detaljer. Dubbelklicka f\xF6r att visa diagrammet f\xF6r den f\xF6rfadern.",genLabel:e=>e===0?"huvudperson":`generation ${e}`,focusRoot:"Visa diagram f\xF6r denna person",empty:"Inga direkta f\xF6rf\xE4der med registrerade f\xF6delse- eller d\xF6dsdatum.",noRoot:"V\xE4lj en person i sl\xE4kttr\xE4det f\xF6r att visa tidslinjen \xF6ver deras f\xF6rf\xE4der.",loadError:"Kunde inte l\xE4sa in f\xF6rf\xE4dersdata fr\xE5n den aktuella k\xE4llan.",secDisplay:"Tidslinjealternativ",fGens:"Generationer",fMarkers:"Historiska mark\xF6rer",fSort:"Radordning",optWorld:"V\xE4rlden (allm\xE4nt)",optUk:"Brittiskt och irl\xE4ndskt (folkr\xE4kningar)",optPoland:"Polen och Centraleuropa",optUs:"USA",optNone:"Inga",sortGen:"Per generation (Ahnentafel)",sortChrono:"Kronologiskt (f\xF6delse\xE5r)",markers:{census1841:"Folkr. 1841",irishFamine:"Irl. sv\xE4lten",ww1:"1:a vk",ww2:"2:a vk",thirdPartition:"3:e delningen",novUprising:"Nov.-upproret",janUprising:"Jan.-upproret",independence:"Sj\xE4lvst\xE4ndighet",usIndependence:"1776",census1850:"Folkr. 1850",civilWar:"Inb\xF6rdeskriget",depression:"Depressionen",frenchRev:"Franska rev.",rev1848:"1848",apollo11:"Apollo 11"}},uk:{title:"\u0428\u043A\u0430\u043B\u0430 \u0436\u0438\u0442\u0442\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",chartAriaLabel:"\u0428\u043A\u0430\u043B\u0430 \u0442\u0440\u0438\u0432\u0430\u043B\u043E\u0441\u0442\u0456 \u0436\u0438\u0442\u0442\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",summary:(e,t,r)=>`${B(e)}${t} ${ve(t,"\u043E\u0441\u043E\u0431\u0430","\u043E\u0441\u043E\u0431\u0438","\u043E\u0441\u0456\u0431")} \xB7 \u0434\u043E ${r} ${r%10===1&&r%100!==11?"\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F":"\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u044C"}`,paternal:"\u041B\u0456\u043D\u0456\u044F \u0431\u0430\u0442\u044C\u043A\u0430",maternal:"\u041B\u0456\u043D\u0456\u044F \u043C\u0430\u0442\u0435\u0440\u0456",estimated:"\u041F\u0440\u0438\u0431\u043B\u0438\u0437\u043D\u043E",present:"\u0434\u043E\u0442\u0435\u043F\u0435\u0440",hoverHint:"\u041D\u0430\u0432\u0435\u0434\u0456\u0442\u044C \u043A\u0443\u0440\u0441\u043E\u0440 \u0430\u0431\u043E \u043D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u043D\u0430 \u0441\u043C\u0443\u0433\u0443, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0434\u0435\u0442\u0430\u043B\u0456. \u041F\u043E\u0434\u0432\u0456\u0439\u043D\u0435 \u043A\u043B\u0430\u0446\u0430\u043D\u043D\u044F \u043F\u043E\u043A\u0430\u0436\u0435 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u044C\u043E\u0433\u043E \u043F\u0440\u0435\u0434\u043A\u0430.",genLabel:e=>e===0?"\u0433\u043E\u043B\u043E\u0432\u043D\u0430 \u043E\u0441\u043E\u0431\u0430":`\u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F ${e}`,focusRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0456\u0430\u0433\u0440\u0430\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",empty:"\u041D\u0435\u043C\u0430\u0454 \u043F\u0440\u044F\u043C\u0438\u0445 \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0456\u0437 \u0437\u0430\u043F\u0438\u0441\u0430\u043D\u0438\u043C\u0438 \u0434\u0430\u0442\u0430\u043C\u0438 \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F \u0447\u0438 \u0441\u043C\u0435\u0440\u0442\u0456.",noRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443 \u0432 \u0440\u043E\u0434\u0438\u043D\u043D\u043E\u043C\u0443 \u0434\u0435\u0440\u0435\u0432\u0456, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0448\u043A\u0430\u043B\u0443 \u0436\u0438\u0442\u0442\u044F \u0457\u0457 \u043F\u0440\u0435\u0434\u043A\u0456\u0432.",loadError:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0434\u0430\u043D\u0456 \u043F\u0440\u043E \u043F\u0440\u0435\u0434\u043A\u0456\u0432 \u0456\u0437 \u043F\u043E\u0442\u043E\u0447\u043D\u043E\u0433\u043E \u0434\u0436\u0435\u0440\u0435\u043B\u0430.",secDisplay:"\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u0438 \u0448\u043A\u0430\u043B\u0438 \u0447\u0430\u0441\u0443",fGens:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F",fMarkers:"\u0406\u0441\u0442\u043E\u0440\u0438\u0447\u043D\u0456 \u043F\u043E\u0437\u043D\u0430\u0447\u043A\u0438",fSort:"\u041F\u043E\u0440\u044F\u0434\u043E\u043A \u0440\u044F\u0434\u043A\u0456\u0432",optWorld:"\u0421\u0432\u0456\u0442 (\u0437\u0430\u0433\u0430\u043B\u044C\u043D\u0456)",optUk:"\u0411\u0440\u0438\u0442\u0430\u043D\u0456\u044F \u0442\u0430 \u0406\u0440\u043B\u0430\u043D\u0434\u0456\u044F (\u043F\u0435\u0440\u0435\u043F\u0438\u0441\u0438)",optPoland:"\u041F\u043E\u043B\u044C\u0449\u0430 \u0442\u0430 \u0426\u0435\u043D\u0442\u0440\u0430\u043B\u044C\u043D\u0430 \u0404\u0432\u0440\u043E\u043F\u0430",optUs:"\u0421\u0428\u0410",optNone:"\u041D\u0435\u043C\u0430\u0454",sortGen:"\u0417\u0430 \u043F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F\u043C\u0438 (\u0410\u043D\u0435\u043D\u0442\u0430\u0444\u0435\u043B\u044C)",sortChrono:"\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u043E (\u0440\u0456\u043A \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F)",markers:{census1841:"\u041F\u0435\u0440\u0435\u043F. 1841",irishFamine:"\u0413\u043E\u043B\u043E\u0434 \u0432 \u0406\u0440\u043B.",ww1:"\u041F\u0421\u0412",ww2:"\u0414\u0421\u0412",thirdPartition:"III \u043F\u043E\u0434\u0456\u043B",novUprising:"\u041B\u0438\u0441\u0442\u043E\u043F. \u043F\u043E\u0432\u0441\u0442.",janUprising:"\u0421\u0456\u0447\u043D. \u043F\u043E\u0432\u0441\u0442.",independence:"\u041D\u0435\u0437\u0430\u043B\u0435\u0436\u043D\u0456\u0441\u0442\u044C",usIndependence:"1776",census1850:"\u041F\u0435\u0440\u0435\u043F. 1850",civilWar:"\u0413\u0440\u043E\u043C. \u0432\u0456\u0439\u043D\u0430",depression:"\u0412\u0435\u043B. \u0434\u0435\u043F\u0440\u0435\u0441\u0456\u044F",frenchRev:"\u0424\u0440\u0430\u043D\u0446. \u0440\u0435\u0432.",rev1848:"1848",apollo11:"\u0410\u043F\u043E\u043B\u043B\u043E\u043D-11"}}};function O(e){return He[J(e)]}function ee(e){let t=e==="dark";return{bg:t?"#0f172a":"#ffffff",ink:t?"#f1f5f9":"#0f172a",inkSoft:t?"#94a3b8":"#475569",rootFill:t?"#e2e8f0":"#1e293b",rootText:t?"#0f172a":"#ffffff",rule:t?"#334155":"#cbd5e1",grid:t?"#1e293b":"#e2e8f0",sea:t?"#5aa3c7":"#2f6a86",heather:t?"#a48cc9":"#6b5a86",war:t?"#f87171":"#b91c1c",event:t?"#fbbf24":"#92400e",census:t?"#94a3b8":"#64748b",highlight:t?"#f8fafc":"#0f172a"}}function qe(e,t="en"){let r=O(t).markers;switch(e){case"none":return[];case"uk":return[{year:1841,label:r.census1841,kind:"census"},{year:1847,label:r.irishFamine,kind:"event"},{year:1861,label:"1861",kind:"census"},{year:1881,label:"1881",kind:"census"},{year:1901,label:"1901",kind:"census"},{year:1914,label:r.ww1,kind:"war"},{year:1921,label:"1921",kind:"census"},{year:1939,label:r.ww2,kind:"war"}];case"poland":return[{year:1795,label:r.thirdPartition,kind:"event"},{year:1830,label:r.novUprising,kind:"war"},{year:1863,label:r.janUprising,kind:"war"},{year:1914,label:r.ww1,kind:"war"},{year:1918,label:r.independence,kind:"event"},{year:1939,label:r.ww2,kind:"war"},{year:1945,label:"1945",kind:"event"},{year:1989,label:"1989",kind:"event"}];case"us":return[{year:1776,label:r.usIndependence,kind:"event"},{year:1850,label:r.census1850,kind:"census"},{year:1861,label:r.civilWar,kind:"war"},{year:1880,label:"1880",kind:"census"},{year:1900,label:"1900",kind:"census"},{year:1917,label:r.ww1,kind:"war"},{year:1929,label:r.depression,kind:"event"},{year:1941,label:r.ww2,kind:"war"}];case"world":default:return[{year:1789,label:r.frenchRev,kind:"event"},{year:1848,label:r.rev1848,kind:"event"},{year:1914,label:r.ww1,kind:"war"},{year:1918,label:"1918",kind:"event"},{year:1939,label:r.ww2,kind:"war"},{year:1945,label:"1945",kind:"event"},{year:1969,label:r.apollo11,kind:"event"},{year:1989,label:"1989",kind:"event"}]}}function xe(e,t,r,f="generation"){let d=pe(e,t,r),g=new Date().getFullYear(),c=[];for(let[y,w]of d){let h=w.birth?.date?.year??null,b=w.death?.date?.year??null;if(h===null&&b===null)continue;let C=h??(b!==null?b-70:null),$=b??(w.living?g:h!==null?Math.min(h+75,g):null);if(C===null||$===null)continue;let E=Math.max($,C+1);c.push({id:w.id,n:y,gen:me(y),paternal:he(y),name:w.name,start:C,end:E,estimatedStart:h===null,estimatedEnd:b===null&&!w.living,living:w.living&&b===null,place:be(w.birth?.place)||null})}return f==="chronological"?c.sort((y,w)=>y.start-w.start||y.gen-w.gen||y.n-w.n):c.sort((y,w)=>y.gen-w.gen||y.n-w.n),c}function Y(e){let{lives:t,markerSet:r,locale:f,theme:d,selectedId:g,hoveredN:c,includeHeader:y,exportSubtitle:w}=e,h=ee(d),b=O(f);if(t.length===0)return{width:960,height:160,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 160" width="960" height="160" role="img" aria-label="${M(b.chartAriaLabel)}"><rect x="0" y="0" width="960" height="160" fill="${h.bg}" /><text x="480" y="84" font-size="14" fill="${h.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${M(b.empty)}</text></svg>`};let C=Math.min(...t.map(p=>p.start)),$=Math.max(...t.map(p=>p.end)),E=Math.floor(C/10)*10,N=Math.ceil(($+2)/10)*10,j=Math.max(20,N-E),x=980,R=24,z=24,P=t.length>48?16:t.length>26?20:24,T=Math.max(10,P-6),U=y?56:0,i=U+46,u=32,v=i+t.length*P+u,a=x-R-z,o=p=>R+(p-E)/j*a,s=j>260?50:j>140?20:10,n=[];if(n.push(`<svg class="lt-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x} ${v}" width="${x}" height="${v}" role="img" aria-label="${M(b.chartAriaLabel)}">`),n.push(`<rect x="0" y="0" width="${x}" height="${v}" fill="${h.bg}" />`),y){n.push(`<text x="${R}" y="26" font-size="18" font-weight="600" fill="${h.ink}" font-family="Georgia, 'Times New Roman', serif">${M(b.title)}</text>`),w&&n.push(`<text x="${R}" y="44" font-size="11.5" fill="${h.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${M(w)}</text>`);let p=[{label:b.paternal,fill:h.sea,opacity:1},{label:b.maternal,fill:h.heather,opacity:1},{label:b.estimated,fill:h.sea,opacity:.45}],m=x-z;for(let A=p.length-1;A>=0;A--){let L=p[A],F=L.label.length*6.5;m-=F,n.push(`<text x="${m.toFixed(1)}" y="27" font-size="11" fill="${h.inkSoft}" font-family="system-ui, -apple-system, sans-serif">${M(L.label)}</text>`),m-=18,n.push(`<rect x="${m.toFixed(1)}" y="18.5" width="12" height="9" rx="2" fill="${L.fill}" opacity="${L.opacity}" />`),m-=14}}for(let p=Math.ceil(E/s)*s;p<=N;p+=s){let m=o(p);n.push(`<line x1="${m.toFixed(1)}" y1="${i-6}" x2="${m.toFixed(1)}" y2="${v-u+4}" stroke="${h.grid}" stroke-width="1" />`),n.push(`<text x="${m.toFixed(1)}" y="${v-10}" font-size="11" fill="${h.inkSoft}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif">${p}</text>`)}let l=qe(r,f).filter(p=>p.year>=E&&p.year<=N),k=-999,S=!1;for(let p of l){let m=o(p.year),A=p.kind==="war"?h.war:p.kind==="event"?h.event:h.census,L=p.kind==="census"?"2 3":"4 3";m-k<58?S=!S:S=!1,k=m;let F=U+(S?29:14),G=Math.max(20,p.label.length*3.2),W=Math.min(x-z-G,Math.max(R+G,m));n.push(`<line x1="${m.toFixed(1)}" y1="${i-10}" x2="${m.toFixed(1)}" y2="${v-u+2}" stroke="${A}" stroke-width="${p.kind==="war"?1.25:1}" stroke-dasharray="${L}" opacity="0.72" />`),n.push(`<text x="${W.toFixed(1)}" y="${F}" font-size="10.5" fill="${A}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="${p.kind==="war"?"600":"400"}">${M(p.label)}</text>`)}n.push(`<line x1="${R}" y1="${i-6}" x2="${x-z}" y2="${i-6}" stroke="${h.rule}" stroke-width="1" />`);for(let p=0;p<t.length;p++){let m=t[p],A=i+p*P,L=o(m.start),F=o(m.end),G=Math.max(6,F-L),W=m.n===1,q=W?h.rootFill:m.paternal?h.sea:h.heather,I=W?h.rootText:"#ffffff",H=m.estimatedStart||m.estimatedEnd,K=c===m.n||g!==null&&g===m.id,V=H?.52:.88,Ce=K?1:V;p>0&&t[p-1].gen!==m.gen&&n.push(`<line x1="${R}" y1="${(A-2).toFixed(1)}" x2="${x-z}" y2="${(A-2).toFixed(1)}" stroke="${h.rule}" stroke-width="0.6" opacity="0.45" />`);let Ae=G>=72||m.gen<=2||K,Le=G>=Math.min(m.name.length*6.4+14,150),oe=m.name.length>26?`${m.name.slice(0,24)}\u2026`:m.name,Pe=m.living?b.present:`${m.estimatedEnd?"~":""}${m.end}`,ze=`${m.name} (${m.estimatedStart?"~":""}${m.start}\u2013${Pe})`;if(n.push(`<g class="lt-bar${K?" is-active":""}" data-person-id="${M(m.id)}" data-n="${m.n}" data-base-opacity="${V}" tabindex="0" role="button" aria-label="${M(ze)}">`),n.push(`<rect class="lt-bar-rect" x="${L.toFixed(1)}" y="${A.toFixed(1)}" width="${G.toFixed(1)}" height="${T}" rx="3" fill="${q}" opacity="${Ce}"${K?` stroke="${h.highlight}" stroke-width="1.8"`:""} />`),Ae)if(Le&&!H)n.push(`<text x="${(L+6).toFixed(1)}" y="${(A+T-3.5).toFixed(1)}" font-size="${P>=20?11:10}" fill="${I}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${M(oe)}</text>`);else{let ae=F+120>x-z&&L>R+130,Re=ae?L-6:F+6,Ne=ae?"end":"start";n.push(`<text x="${Re.toFixed(1)}" y="${(A+T-3).toFixed(1)}" font-size="${P>=20?11:10}" fill="${h.ink}" text-anchor="${Ne}" font-family="system-ui, -apple-system, sans-serif" pointer-events="none">${M(oe)}</text>`)}n.push("</g>")}return n.push("</svg>"),{svg:n.join(""),width:x,height:v}}async function Ke(e,t,r,f=2){let d=new Blob([e],{type:"image/svg+xml;charset=utf-8"}),g=URL.createObjectURL(d);try{let c=new Image;await new Promise((b,C)=>{c.onload=()=>b(),c.onerror=()=>C(new Error("Failed to render SVG to image")),c.src=g});let y=document.createElement("canvas");y.width=Math.round(t*f),y.height=Math.round(r*f);let w=y.getContext("2d");if(!w)throw new Error("Canvas 2D unavailable");return w.scale(f,f),w.drawImage(c,0,0,t,r),await(await new Promise((b,C)=>{y.toBlob($=>$?b($):C(new Error("PNG export failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(g)}}async function $e(e,t,r){let f=O(r.locale),d=f.summary(r.rootName,r.lives.length,r.generations),{svg:g,width:c,height:y}=Y({lives:r.lives,markerSet:r.markerSet,locale:r.locale,theme:e==="print-html"?"light":r.theme,selectedId:null,hoveredN:null,includeHeader:!0,exportSubtitle:d});if(e==="svg")return{mimeType:"image/svg+xml",data:g,filename:"ancestor-lives-timeline.svg"};if(e==="png")return{mimeType:"image/png",data:await Ke(g,c,y,t?.scale??2),filename:"ancestor-lives-timeline.png"};if(e==="print-html")return{mimeType:"text/html",data:ce(g,{title:f.title,locale:r.locale,orientation:"landscape"}),filename:"ancestor-lives-timeline.html"};throw new Error(`Unsupported export format: ${e}`)}var _={generations:"6",markers:"world",sortMode:"generation"};function te(e){let t=O(e);return{sections:[{id:"timeline",title:t.secDisplay,fields:[{key:"generations",type:"select",label:t.fGens,options:[{value:"4",label:"4"},{value:"5",label:"5"},{value:"6",label:"6"},{value:"7",label:"7"},{value:"8",label:"8"}],default:_.generations},{key:"markers",type:"select",label:t.fMarkers,options:[{value:"world",label:t.optWorld},{value:"uk",label:t.optUk},{value:"poland",label:t.optPoland},{value:"us",label:t.optUs},{value:"none",label:t.optNone}],default:_.markers},{key:"sortMode",type:"select",label:t.fSort,options:[{value:"generation",label:t.sortGen},{value:"chronological",label:t.sortChrono}],default:_.sortMode}]}]}}function Se(e){let t=Number(e.generations??_.generations);return Number.isFinite(t)?Math.min(8,Math.max(3,Math.round(t))):6}function Ee(e){let t=String(e.markers??_.markers);return t==="uk"||t==="poland"||t==="us"||t==="none"?t:"world"}function Me(e){return e.sortMode==="chronological"?"chronological":"generation"}var Ie=`/* Ancestor Lives Timeline \u2014 OAKS v1 Plugin Styles */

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
`;var ne="fta-lives-style";function re(){let e=null,t="en",r="light",f=null,d=null,g=null,c={..._},y=!1,w={people:[],families:[]},h=null,b=[],C=we(),$=le();function E(){return Se(c)}function N(){return Ee(c)}function j(){return Me(c)}function x(){return h?.byId.get(h.rootId)?.name??""}function R(){return g!==null?b.find(n=>n.n===g)??null:d?b.find(n=>n.id===d)??null:b[0]??null}function z(){if(w.people.length===0){h=null,b=[];return}h=ue(w,f),b=xe(h,h.rootId,E(),j())}async function P(n,l){let k=f??d;if(y=!1,!k)return w={people:[],families:[]},z(),!0;try{let S=await n.getAncestors({personId:k,generations:E()},{signal:l});return l.aborted?!1:(w=S.data,z(),!0)}catch(S){return X(S)||l.aborted?!1:(w={people:[],families:[]},z(),y=!0,!0)}}function T(n){let l=O(t);if(!n)return`<div class="lt-inspector-empty">${M(l.hoverHint)}</div>`;let k=C.get(n.id),S=k?`<img class="lt-face" src="${M(k)}" alt="" />`:`<span class="lt-face lt-face-init" aria-hidden="true">${M(ye(n.name))}</span>`,p=`${n.estimatedStart?"~":""}${n.start}`,m=n.living?l.present:`${n.estimatedEnd?"~":""}${n.end}`,A=n.end-n.start,L=!n.estimatedStart&&!n.estimatedEnd&&A>=0?` (${A})`:"",F=ge(n.n,t);return`
      <div class="lt-inspector-inner">
        ${S}
        <div class="lt-inspector-text">
          <div class="lt-inspector-main">
            <strong>${M(n.name)}</strong>
            <span class="lt-years">${M(p)}\u2013${M(m)}${M(L)}</span>
            ${n.place?`<span class="lt-place">\xB7 ${M(n.place)}</span>`:""}
          </div>
          <div class="lt-inspector-meta">
            ${M(l.genLabel(n.gen))}${n.gen>0?` \xB7 ${M(F)}`:""}
          </div>
        </div>
        ${n.id!==f?`<button type="button" class="lt-btn" id="lt-focus-root" data-root="${M(n.id)}">${M(l.focusRoot)}</button>`:""}
      </div>
    `}function U(){return typeof document>"u"?null:document.getElementById("app")}function i(){let l=U()?.querySelector("#lt-focus-root");l&&(l.onclick=()=>{let k=l.dataset.root;k&&e?.setRootPerson(k)})}function u(){let l=U()?.querySelector("#lt-inspector");l&&(l.innerHTML=T(R()),i())}function v(){let n=U();if(!n)return;let l=ee(r);for(let k of Array.from(n.querySelectorAll(".lt-bar"))){let S=k.dataset.personId??"",p=Number(k.dataset.n),m=k.dataset.baseOpacity??"0.88",A=g===p||d!==null&&d===S;k.classList.toggle("is-active",A);let L=k.querySelector(".lt-bar-rect");L&&(L.setAttribute("opacity",A?"1":m),A?(L.setAttribute("stroke",l.highlight),L.setAttribute("stroke-width","1.8")):(L.removeAttribute("stroke"),L.removeAttribute("stroke-width")))}}function a(){if(typeof document>"u")return;let n=document.getElementById(ne);n||(n=document.createElement("style"),n.id=ne,document.head.appendChild(n)),n.textContent=`${ke(r)}
${Ie}`,document.documentElement.dataset.theme=r}function o(){let n=U();if(!n)return;a();let l=O(t),k=x(),{svg:S}=Y({lives:b,markerSet:N(),locale:t,theme:r,selectedId:d,hoveredN:g}),p=y?l.loadError:!f&&!d?l.noRoot:l.empty;n.innerHTML=`
      <div class="lt-root">
        <div class="lt-infobar">
          <span class="lt-summary">${M(l.summary(k,b.length,E()))}</span>
          <div class="lt-legend">
            <span class="lt-swatch"><i style="background:var(--fta-sea)"></i>${M(l.paternal)}</span>
            <span class="lt-swatch"><i style="background:var(--fta-heather)"></i>${M(l.maternal)}</span>
            <span class="lt-swatch"><i style="background:var(--fta-sea);opacity:0.45"></i>${M(l.estimated)}</span>
          </div>
        </div>
        <div class="lt-scroll">
          <div class="lt-wrap">
            <div class="lt-chart-box">
              ${b.length>0?S:`<div class="lt-empty"${y?' role="alert"':""}>${M(p)}</div>`}
            </div>
          </div>
        </div>
        <footer class="lt-inspector" id="lt-inspector" aria-live="polite">
          ${T(R())}
        </footer>
      </div>
    `,i();for(let m of Array.from(n.querySelectorAll(".lt-bar"))){let A=m.dataset.personId,L=Number(m.dataset.n);m.onmouseenter=()=>{g=L,v(),u()},m.onmouseleave=()=>{g===L&&(g=null),v(),u()},m.onclick=()=>{d=A,v(),u(),e?.selectPerson(A)},m.ondblclick=()=>{e?.setRootPerson(A)},m.onkeydown=F=>{(F.key==="Enter"||F.key===" ")&&(F.preventDefault(),d=A,v(),u(),e?.selectPerson(A))}}}async function s(n,l){if(!h||b.length===0||l.aborted)return;let k=b.map(p=>h.byId.get(p.id)).filter(p=>!!p);await C.preload(n,k,48,l)&&!l.aborted&&u()}return{async onInit(n,l){e=l,t=n.locale,r=n.theme,f=n.rootPersonId,d=n.selectedPersonId,c=Q(_,n.settings);let k=$.begin();return await P(l,k.signal)&&k.isCurrent()&&(o(),s(l,k.signal)),{settingsSchema:te(t),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(n,l){f=n,g=null;let k=$.begin();await P(l,k.signal)&&k.isCurrent()&&(o(),s(l,k.signal))},onSelectedPersonChange(n){d=n,v(),u()},async onSettingsChange(n,l){let k=E();c=Q(_,n);let S=$.begin();if(E()>k||w.people.length===0){if(!await P(l,S.signal)||!S.isCurrent())return}else z();o(),s(l,S.signal)},onLocaleChange(n,l){t=n,l.setSettingsSchema(te(t)),o()},onThemeChange(n){r=n,o()},async onExport(n,l){return $e(n,l,{lives:b,markerSet:N(),locale:t,theme:r,rootName:x(),generations:E()})},onDestroy(){$.cancel(),C.clear(),typeof document<"u"&&document.getElementById(ne)?.remove(),e=null}}}de(re);})();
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

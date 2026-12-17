/* Portfolio preview only: supplied catalog covers. No remote database writes. */
(()=>{
'use strict';
const covers={"d0a41151-ed57-4453-a21f-938cec96e2fd":"august-asset-official-store.png","ac56f5d6-12a5-4a66-a7e1-b477ec9766fa":"828-realme-festival.png","74f5aebb-9f62-411c-a93e-a78c0cc24fd2":"september-official-store.png","92a26f2b-c8f4-4664-a58e-9eff14c21386":"7-7-urgent-upload.png","b333bb4a-29a4-42e2-a254-6a4657a77fb3":"october-assets.png","fc80017f-5ef4-4bdd-adcb-5d9d3c75dad5":"p4-series.png","9f059597-510f-4d45-aea8-e3c15e0f2703":"realme-16-pro-5g-harry-potter-edition.png"};
const removed=new Set(["fa157726-e348-4e61-a897-d05154fc56f4","55cc4cc5-5169-45ab-afb3-df04ffe1522d","2450bbb5-3353-407d-accd-29f9fb9ea836"]);
const prefix='nando_adf_v40_table_',marker='nando-adf-catalog-v65',checkpoint='nando-adf-before-catalog-v65';
if(localStorage.getItem(marker))return;
const before=new Map(),changes=new Map();
function read(key,fallback){const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value)}
function write(key,value){before.set(key,localStorage.getItem(key));changes.set(key,JSON.stringify(value))}
try{
 const old=read(prefix+'catalogs',[]);
 if(!Array.isArray(old)||!old.length)throw Error('Catalog V43 belum dimuat.');
 const catalogs=old.filter(c=>!removed.has(c.id)).map(c=>{
  const file=covers[c.id];
  if(!file)return c;
  const url='/demos/systemadf/demo-v43/catalog-covers/'+file+'?v=65';
  return {...c,cover_path:url,cover_url:url};
 });
 const sections=read(prefix+'catalog_sections',[]).filter(s=>!removed.has(s.catalog_id));
 const removedSectionIds=new Set(read(prefix+'catalog_sections',[]).filter(s=>removed.has(s.catalog_id)).map(s=>s.id));
 const assets=read(prefix+'catalog_assets',[]).filter(a=>!removed.has(a.catalog_id)&&!removedSectionIds.has(a.section_id));
 const parent=assets.find(a=>a.name==='Payday Banner Shopee Pay');
 if(parent && !assets.some(a=>a.id==='nm5-catalog-live')) assets.push({...parent,id:'nm5-catalog-live',name:'Live Studio cover',type:'Asset',parent_asset_id:null,sort_order:-1,note:'Sample artwork',url:'',is_pinned:false,pinned_at:null});
 write(prefix+'catalogs',catalogs);write(prefix+'catalog_sections',sections);write(prefix+'catalog_assets',assets);
 const order=(a,b)=>Number(a.sort_order||0)-Number(b.sort_order||0)||String(b.created_at||'').localeCompare(String(a.created_at||''));
 const cached=catalogs.slice().sort((a,b)=>Number(Boolean(b.is_pinned))-Number(Boolean(a.is_pinned))||order(a,b)).map(c=>({...c,cover_url:c.cover_path?.startsWith('/demos/systemadf/')?c.cover_path:c.cover_url||'',sections:sections.filter(s=>s.catalog_id===c.id).sort(order).map(s=>({...s,cover:s.cover_path||'',items:assets.filter(a=>a.section_id===s.id).sort(order)}))}));
 const snapshotKey='adf_catalog_snapshot_v1';
 const snapshot=read(snapshotKey,{});
 write(snapshotKey,{...snapshot,catalogs:cached});
 write(marker,{installed_at:new Date().toISOString(),revision:65,covers:catalogs.filter(c=>covers[c.id]).length});
 const hadCheckpoint=localStorage.getItem(checkpoint)!==null;
 if(!hadCheckpoint)localStorage.setItem(checkpoint,JSON.stringify({saved_at:new Date().toISOString(),entries:Object.fromEntries(before)}));
 const written=[];
 try{for(const[k,v]of changes){localStorage.setItem(k,v);written.push(k)}}
 catch(error){for(const k of written.reverse()){const previous=before.get(k);if(previous===null)localStorage.removeItem(k);else localStorage.setItem(k,previous)}if(!hadCheckpoint)localStorage.removeItem(checkpoint);throw error}
 window.NandoADFCatalogV65={covers:catalogs.filter(c=>covers[c.id]).length,removed:old.length-catalogs.length};
}catch(error){console.warn('Catalog cover update V65 skipped:',error.message)}
})();

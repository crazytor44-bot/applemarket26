const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {DOMParser}=require('linkedom');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const models=[...read('sitemap.xml').matchAll(/<loc>https:\/\/applemarket26\.ru\/(iphone-[^/]+|samsung-[^/]+)\/<\/loc>/g)].map(m=>m[1]);
assert.equal(models.length,15);
function dom(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  for(const s of doc.querySelectorAll('select')){
    let value='';
    Object.defineProperty(s,'value',{get:()=>value,set:v=>value=String(v),configurable:true});
    Object.defineProperty(s,'selectedOptions',{get:()=>Array.from(s.options).filter(o=>o.value===value)});
  }
  return doc;
}
function execute(doc,url,files){
 let current=new URL(url),updates=0; const store={};
 const location={get pathname(){return current.pathname;},get search(){return current.search;},get href(){return current.href;},get origin(){return current.origin;}};
 const history={replaceState(_state,_title,result){current=new URL(result,current);updates++;}};
 const window={location,addEventListener(){},alert(){},confirm(){return true;}};
 const localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v};
 const ctx={document:doc,window,history,location,localStorage,URL,URLSearchParams,Intl,encodeURIComponent,setTimeout};
 for(const f of files)vm.runInNewContext(read(f),ctx,{filename:f});
 return {location,store,window,get updates(){return updates;}};
}
const catalog=dom(read('catalog/index.html'));
for(const a of catalog.querySelectorAll('.catalog-item a[href]')){
  const url=new URL(a.getAttribute('href'),'https://applemarket26.ru');
  if(models.includes(url.pathname.slice(1,-1)))assert.equal(url.search,'','Static links must not prefer variants');
}
execute(catalog,'https://applemarket26.ru/catalog/',['catalog/catalog.js']);
for(const m of models){
  const card=catalog.querySelector('.catalog-item[data-id="'+m+'"]');
  assert(card,'Missing catalog card: '+m);
  const a=card.querySelector(m==='samsung-s25'?'.model-detail-link':'a.catalog-buy');
  assert.equal(a.getAttribute('href'),'/'+m+'/');
}
catalog.querySelector('[data-category=samsung]').dispatchEvent(new catalog.defaultView.Event('click'));
assert.match(catalog.querySelector('[data-id=samsung-s25] a.catalog-buy').getAttribute('href'),/^\/choose\/\?variant=/);
catalog.querySelector('[data-category=iphone]').dispatchEvent(new catalog.defaultView.Event('click'));
const mem=catalog.querySelector('#catalog-memory');
mem.value='512';mem.dispatchEvent(new catalog.defaultView.Event('change',{bubbles:true}));
assert.match(catalog.querySelector('[data-id="iphone-17-pro-max"] a.catalog-buy').getAttribute('href'),/^\/iphone-17-pro-max\/\?variant=/);
for(const m of models){
 const base='https://applemarket26.ru/'+m+'/';
 const html=read(m+'/index.html'), doc=dom(html), family=m.split('-')[0];
 const variants=JSON.parse(doc.querySelector('#product-data').textContent).variants;
 const available=variants.filter(v=>v.available!==false&&Number.isFinite(v.price));
 const expected=available.reduce((best,v)=>!best||v.price<best.price?v:best,null)||variants[0];
 const ctx=execute(doc,base,['assets/'+family+'-product.js','assets/cart.js']);
 assert.equal(ctx.updates,0,'Initial selection must keep the original URL: '+m);
 assert.equal(doc.querySelector('#selection').textContent,expected.name);
 assert.equal(Number(doc.querySelector('#price').textContent.replace(/\D/g,'')),expected.price);
 const distinct=variants.find(v=>v.id!==expected.id);
 if(!distinct)continue;
 const old=dom(html);
 const legacy=base+'?utm_source=old&variant='+encodeURIComponent(distinct.id)+'#details';
 const oldCtx=execute(old,legacy,['assets/'+family+'-product.js','assets/cart.js']);
 assert.equal(oldCtx.location.href,legacy);
 assert.equal(old.querySelector('#selection').textContent,distinct.name);
 const add=old.querySelector('.am-add-cart');
 assert(add,'Missing add to cart: '+m);
 add.dispatchEvent(new old.defaultView.Event('click'));
 const entry=JSON.parse(Object.values(oldCtx.store)[0])[0];
 assert.equal(entry.id,distinct.id);
 assert.equal(entry.price,distinct.price);
 assert.match(entry.href,new RegExp('variant='+distinct.id));
 const select=old.querySelector('#product-region');
 select.dispatchEvent(new old.defaultView.Event('change'));
 assert.equal(new URL(oldCtx.location.href).searchParams.get('utm_source'),'old');
 assert.equal(new URL(oldCtx.location.href).hash,'#details');
}
console.log('PASS: 15 canonical model links, legacy URLs, filtered links, default prices and cart');
global.DOMParser=DOMParser;
global.XMLSerializer=class{serializeToString(doc){return doc.toString();}};
const publisher=require('../admin/prices/publisher');
const publishFiles=Object.fromEntries(['index.html','catalog/index.html','iphone-17-pro-max/index.html','yml.xml'].map(f=>[f,read(f)]));
const ymlNames=new Set(Array.from(new DOMParser().parseFromString(publishFiles['yml.xml'],'application/xml').querySelectorAll('offer name'),n=>n.textContent));
const priceEdit=publisher.readProducts(publishFiles['catalog/index.html']).find(v=>v.page==='/iphone-17-pro-max/'&&v.available!==false&&ymlNames.has(v.name));
assert(priceEdit,'Expected a retail variant in catalog and price feed');
const result=publisher.buildFiles({files:publishFiles},[{id:priceEdit.id,oldPrice:priceEdit.price,price:priceEdit.price+100}]);
const rendered=dom(result['catalog/index.html']);
for(const anchor of rendered.querySelectorAll('.catalog-item[data-id="iphone-17-pro-max"] a'))assert.equal(anchor.getAttribute('href'),'/iphone-17-pro-max/');
console.log('PASS: manual price update preserves the canonical model link');

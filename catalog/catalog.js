(() => {
const products=JSON.parse(document.querySelector('#catalog-data').textContent);
products.forEach(p=>{
 const key=p.groupKey||'';
 if(key==='iphone-air'){p.category='iphone';p.model='iPhone Air';}
 if(key==='samsung-watch-ultra'){p.category='samsung';p.model='Samsung Galaxy Watch Ultra 47';}
 if(/^Z Fold 8 Ultra\b/i.test(p.name||'')){p.category='samsung';p.model='Samsung Galaxy Z Fold 8 Ultra';p.groupKey='samsung-z-fold-8-ultra';p.page='/choose/';}
});
function normalizeMacProduct(p){
 if(p.category!=='mac')return;
 const oldKey=p.groupKey||p.id;
 if(p.model==='MacBook Neo 13'){
  p.groupKey='macbook-neo-13';p.page='/choose/';
  if(oldKey!==p.groupKey)p._catalogOldKey=oldKey;
  return;
 }
 if(p.model!=='MacBook Air 15 M5')return;
 p.groupKey='macbook-air-15-m5';p.page='/choose/';
 const normalizedName=(p.name||'').replace(/М/g,'M');
 if(!p.ram){const m=normalizedName.match(/\b(\d+)\/(\d+)(?:GB)?\b/i);if(m)p.ram=Number(m[1]);}
 if(!p.memory){const m=normalizedName.match(/\b\d+\/(\d+)(?:GB)?\b/i);if(m)p.memory=Number(m[1]);}
 if(!p.color){const m=normalizedName.match(/\b(Blue|Midnight|Silver|Starlight)\b/i);if(m)p.color=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();}
 if(!p.chip)p.chip='M5';if(!p.screen)p.screen='15″';if(!p.region&&/🇺🇸/.test(p.name||''))p.region='🇺🇸';
 if(!p.modelCode){const m=normalizedName.match(/\b(MD[A-Z0-9]{3,6})\b/i);if(m)p.modelCode=m[1].toUpperCase();}
 if(oldKey!==p.groupKey)p._catalogOldKey=oldKey;
}
function macVariantIdentity(p){return [p.model,p.ram||'',p.memory||'',(p.color||'').toLowerCase(),(p.modelCode||'').toUpperCase()].join('|');}
products.forEach(normalizeMacProduct);
const accessoryRules=[
 [/^AirTag\s+(.+)$/i,'AirTag','accessories-airtag'],
 [/^Pencil\s+(.+)$/i,'Apple Pencil','accessories-pencil'],
 [/^Magic Mouse 3\s+(.+)$/i,'Magic Mouse 3','accessories-magic-mouse-3'],
 [/^JBL Charge 5\s+(.+)$/i,'JBL Charge 5','accessories-jbl-charge-5'],
 [/^JBL Clip 4\s+(.+)$/i,'JBL Clip 4','accessories-jbl-clip-4'],
 [/^JBL Flip 6\s+(.+)$/i,'JBL Flip 6','accessories-jbl-flip-6'],
 [/^JBL Go 3\s+(.+)$/i,'JBL Go 3','accessories-jbl-go-3'],
 [/^Marshall Major 5\s+(.+)$/i,'Marshall Major 5','accessories-marshall-major-5'],
 [/^Станция Лайт 2 \(без часов\)\s+(.+)$/i,'Станция Лайт 2 (без часов)','accessories-станция-лайт-2-без-часов'],
 [/^Станция Лайт 2\s+(.+)$/i,'Станция Лайт 2','accessories-станция-лайт-2'],
 [/^Станция Макс с Zigbee\s+(.+)$/i,'Станция Макс с Zigbee','accessories-станция-макс-с-zigbee'],
 [/^Станция Миди\s+(.+)$/i,'Станция Миди','accessories-станция-миди'],
 [/^Станция Мини 3\s+(.+)$/i,'Станция Мини 3','accessories-станция-мини-3']
];
function normalizeAccessoryProduct(p){
 const oldKey=p.groupKey||p.id;
 const keyboard11=(p.name||'').match(/^Keyboard iPad Pro 11 M4\/M5\s+(Black|White)$/i);
 if(keyboard11){
  p.category='accessories';p.page='/choose/';p._catalogOldKey=oldKey;
  p.model='Keyboard iPad Pro 11 M4/M5';p.groupKey='accessories-keyboard-ipad-pro-11-m4-m5';
  p.color=keyboard11[1][0].toUpperCase()+keyboard11[1].slice(1).toLowerCase();return;
 }
 const keyboard13=(p.name||'').match(/^Keyboard iPad Pro 13 M4\/M5\s+(Black|White)$/i);
 if(keyboard13){
  p.category='accessories';p.page='/choose/';p._catalogOldKey=oldKey;
  p.model='Keyboard iPad Pro 13 M4/M5';p.groupKey='accessories-keyboard-ipad-pro-13-m4-m5';
  p.color=keyboard13[1][0].toUpperCase()+keyboard13[1].slice(1).toLowerCase();return;
 }
 if(p.category!=='accessories')return;
 p.page='/choose/';
 for(const [re,model,groupKey] of accessoryRules){
  const match=(p.name||'').match(re);
  if(!match)continue;
  p._catalogOldKey=oldKey;p.model=model;p.groupKey=groupKey;p.color=p.color||match[1].trim();return;
 }
 if(p.model==='Fitbit Air')p.color=p.color||(p.name||'').replace(/^Fitbit Air\s*/i,'').trim();
}
products.forEach(normalizeAccessoryProduct);
const staleAccessoryKeys=new Set(products.filter(p=>p._catalogOldKey&&p._catalogOldKey!==p.groupKey).map(p=>p._catalogOldKey));
const form=document.querySelector('#catalog-filters');
const fields={query:document.querySelector('#catalog-query'),model:document.querySelector('#catalog-model'),memory:document.querySelector('#catalog-memory'),min:document.querySelector('#catalog-min'),max:document.querySelector('#catalog-max')};
const categoryLabels={iphone:'iPhone',samsung:'Samsung',xiaomi:'Xiaomi · Poco',honor:'Honor',mac:'Mac',ipad:'iPad',watch:'Apple Watch',airpods:'AirPods',beauty:'Красота',cameras:'Камеры',glasses:'Умные очки',gaming:'PlayStation',accessories:'Аксессуары',collectibles:'Коллекционное'};
const brandLabels={iphone:'Apple',samsung:'Samsung',xiaomi:'Xiaomi',honor:'Honor',mac:'Apple',ipad:'Apple',watch:'Apple',airpods:'Apple',beauty:'Dyson',cameras:'Фото и видео',glasses:'Умные очки',gaming:'PlayStation',accessories:'Аксессуары',collectibles:'Коллекционное'};
const categoryFieldset=document.querySelector('.catalog-categories');
const existingCategories=new Set([...document.querySelectorAll('[data-category]')].map(button=>button.dataset.category));
[...new Set(products.map(product=>product.category))].filter(category=>category!=='collectibles').forEach(category=>{if(!existingCategories.has(category)){const button=document.createElement('button');button.type='button';button.className='choice';button.dataset.category=category;button.setAttribute('aria-pressed','false');button.textContent=categoryLabels[category]||category;categoryFieldset.appendChild(button);}});
const buttons=[...document.querySelectorAll('[data-category]')];
const grid=document.querySelector('#catalog-grid');
const cards=new Map([...document.querySelectorAll('.catalog-item')].map(card=>[card.dataset.id,card]));
staleAccessoryKeys.forEach(key=>{const card=cards.get(key);if(card){card.remove();cards.delete(key);}});
const staleMacKeys=new Set(products.filter(p=>p._catalogOldKey&&p._catalogOldKey!==p.groupKey).map(p=>p._catalogOldKey));
staleMacKeys.forEach(key=>{const card=cards.get(key);if(card){card.remove();cards.delete(key);}});
const grouped=new Map();
products.forEach(p=>{const key=p.groupKey||p.id;if(!grouped.has(key))grouped.set(key,[]);const bucket=grouped.get(key);if(key==='macbook-air-15-m5'){const sig=macVariantIdentity(p),dup=bucket.findIndex(x=>macVariantIdentity(x)===sig);if(dup>=0){bucket[dup]=p;return;}}bucket.push(p);});
function targetUrl(p,exact=false){if(p.groupKey==='iphone-16-pro-max')return '/choose/?variant='+encodeURIComponent(p.id);if(['samsung-s25','collectibles-life','collectibles-labubu-zimomo'].includes(p.groupKey))return '/choose/?variant='+encodeURIComponent(p.id);if(p.page&&/^\/(?:iphone|samsung)-[a-z0-9-]+\/$/.test(p.page)&&!exact)return p.page;if(p.page)return p.page+'?variant='+encodeURIComponent(p.id)+(p.category==='accessories'?'&v=accessories-keyboard-photos-20261003-1':p.category==='mac'?'&v=imac24-green-only-20261002-1':p.category==='ipad'?'&v=ipad-choose-position-restored-20261002-1':p.category==='watch'?'&v=watch-choose-position-restored-20261002-1':'');if(p.category==='xiaomi')return '/choose/?variant='+encodeURIComponent(p.id)+'&v=xiaomi-chooser-20261001-1';if(p.category==='honor')return '/choose/?variant='+encodeURIComponent(p.id)+'&v=honor-chooser-20261001-1';if(p.category==='cameras')return '/choose/?variant='+encodeURIComponent(p.id)+'&v=cameras-white-packshots-20261002-1';if(p.category==='glasses')return '/choose/?variant='+encodeURIComponent(p.id)+'&v=glasses-chooser-20261001-2';if(p.category==='gaming')return '/choose/?variant='+encodeURIComponent(p.id)+'&v=gaming-chooser-20261001-2';if(p.category==='watch')return '/choose/?variant='+encodeURIComponent(p.id)+'&v=watch-choose-position-restored-20261002-1';if(p.category==='airpods'||p.category==='beauty')return '/choose/?variant='+encodeURIComponent(p.id);return p.url;}
function variantLabel(count){const lastTwo=count%100,last=count%10;if(lastTwo>=11&&lastTwo<=14)return count+' вариантов';if(last===1)return count+' вариант';if(last>=2&&last<=4)return count+' варианта';return count+' вариантов';}
const photoMap={"samsung-a17":"https://images.samsung.com/is/image/samsung/p6pim/de/sm-a176bzkdeub/gallery/de-galaxy-a17-5g-sm-a176-sm-a176bzkdeub-548753932?$1164_776_PNG$=","samsung-a37":"https://images.samsung.com/is/image/samsung/p6pim/ru/sm-a376edgdcau/gallery/ru-galaxy-a37-5g-sm-a376-sm-a376edgdcau-551713449?$1164_776_PNG$=","samsung-a57":"https://images.samsung.com/is/image/samsung/p6pim/latin_en/sm-a576bzaggto/gallery/latin-en-galaxy-a57-5g-sm-a576-sm-a576bzaggto-552147802?$1164_776_PNG$","samsung-z-flip-8":"https://images.samsung.com/is/image/samsung/p6pim/us/f2607/gallery/us-galaxy-zflip8-f776-sm-f776uzkaxaa-553843340?wid=700&hei=700&fmt=png","samsung-z-fold-8":"https://images.samsung.com/is/image/samsung/p6pim/us/f2607/gallery/us-galaxy-z-fold8-f971-600257-sm-f971uzkaxaa-553841306?wid=700&hei=700&fmt=png","samsung-z-fold-8-ultra":"https://images.samsung.com/is/image/samsung/p6pim/us/f2607/gallery/us-galaxy-z-fold8-ultra-f976-600251-sm-f976uzkexaa-553838831?wid=700&hei=700&fmt=png","samsung-buds-4":"https://images.samsung.com/is/image/samsung/p6pim/ru/s2602/gallery/ru-galaxy-buds4-r540-sm-r540nzkacis-551008457?$1164_776_PNG$","samsung-buds-4-pro":"https://images.samsung.com/is/image/samsung/p6pim/ru/s2602/gallery/ru-galaxy-buds4-r640-sm-r640nzkacis-550945289?$1164_776_PNG$","samsung-watch-ultra":"https://images.samsung.com/is/image/samsung/p6pim/ru/f2507/gallery/ru-galaxy-watch-ultra-2025-l705-sm-l705fzb1cau-547608533?$1164_776_PNG$=","airpods-5":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/airpods-5-up-compare-202509?wid=1200&hei=1400&fmt=png-alpha&.v=TEZOOWtWUWFyM1lHSllDWXN6NVFpTVhmZ1RxY2ZDcDVFcGpQcDB1WVMzbmd4YU5mRUlFTWdmRnVFeUNUbW9rU0JkRlpCNVhYU3AwTldRQldlSnpRa0pNdGxkMk5nUnNNQWRiN1VBZmR1TnM","airpods-5-wireless":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/airpods-5-up-compare-202509?wid=1200&hei=1400&fmt=png-alpha&.v=TEZOOWtWUWFyM1lHSllDWXN6NVFpTVhmZ1RxY2ZDcDVFcGpQcDB1WVMzbmd4YU5mRUlFTWdmRnVFeUNUbW9rU0JkRlpCNVhYU3AwTldRQldlSnpRa0pNdGxkMk5nUnNNQWRiN1VBZmR1TnM","apple-watch-ultra-3-black-black-alpine-loop-l":"https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/apple-watch-ultra-3-hero.png","iphone-16-pro-max":"https://cdsassets.apple.com/live/7WUAS350/images/iphone/iphone-16-pro-max-colors.png","imac-24-m3":"https://www.apple.com/newsroom/images/2023/10/apple-supercharges-24-inch-imac-with-new-m3-chip/article/Apple-iMac-M3-productivity-231030_big.jpg.large.jpg","macbook-neo-13":"https://www.apple.com/newsroom/images/2026/03/say-hello-to-macbook-neo/article/Apple-MacBook-Neo-citrus-260304_big.jpg.large.jpg","macbook-air-13-m5":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/macbook-air-specs-select-202601-13inch-midnight?wid=1200&hei=1200&fmt=png-alpha","macbook-air-15-m5":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/macbook-air-specs-select-202601-15inch-midnight?wid=1200&hei=1200&fmt=png-alpha","macbook-pro-14-m5":"https://www.apple.com/newsroom/images/2025/10/new-ipad-pro-14-inch-macbook-pro-and-apple-vision-pro-now-available/article/Apple-MacBook-Pro-14-in-space-black_big.jpg.large.jpg","ipad-11-a16":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/refurb-ipad-11inch-11th-gen-wifi-blue-202512?.v=YWtDZmdaY3QyRC90TnNIaC9CQVNBMnRGY2hGV2RCOGNkRzVDeVViYXhpSnBSTFF4OHFHU2FPUUdGM3dnVy9RdldxbXl6Zkx0ZHM3QWNqMHpCbjNibkw2TGhYaGhMVkJpQ2RGWWVURTZNbXdiRlRyYWhSdkg2bmpUemh1NFgzUlA&fmt=jpeg&hei=1144&qlt=90&wid=1144","ipad-air-11-m4":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/ipad-air-finish-select-gallery-202405-11inch-blue-wifi?wid=1800&hei=1013&fmt=p-jpg&qlt=90","ipad-air-13-m4":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/ipad-air-finish-select-gallery-202405-13inch-blue-wifi?wid=1800&hei=1013&fmt=p-jpg&qlt=90","ipad-pro-11-m5":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/ipad-pro-finish-select-202405-11inch-spaceblack-glossy-wifi?wid=1600&hei=1600&fmt=png-alpha","ipad-pro-13-m5":"https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/ipad-pro-finish-select-202405-13inch-silver-glossy-wifi?wid=1600&hei=1600&fmt=png-alpha"};
Object.assign(photoMap,{
 'samsung-s25':'https://images.samsung.com/is/image/samsung/p6pim/us/sm-s931ulbexau/gallery/us-galaxy-s25-s931-551170-551170-sm-s931ulbexau-548476052?wid=700&hei=700&fmt=png',
 'samsung-s25-ultra':'https://images.samsung.com/is/image/samsung/p6pim/us/sm-s938uzkfxaa/gallery/us-galaxy-s25-s938-536276-sm-s938uzkfxaa-548618037?wid=700&hei=700&fmt=png',
 'samsung-s26':'https://images.samsung.com/is/image/samsung/p6pim/us/s2602/gallery/us-galaxy-s26-s942-sm-s942uzkfxau-550995517?wid=700&hei=700&fmt=png',
 'samsung-s26-plus':'https://images.samsung.com/is/image/samsung/p6pim/us/s2602/gallery/us-galaxy-s26-s947-sm-s947uzkexau-550994842?wid=700&hei=700&fmt=png',
 'samsung-s26-ultra':'https://images.samsung.com/is/image/samsung/p6pim/us/s2602/gallery/us-galaxy-s26-ultra-s948-sm-s948uzkfxau-550993692?wid=700&hei=700&fmt=png',
 'collectibles-life':'https://prod-america-res.popmart.com/default/20260123_175743_055710____4_them-1_____1200x1200.JPG?x-oss-process=image%2Fresize%2Cw_1400%2Fquality%2Cq_90%2Fformat%2Cwebp',
 'xiaomi-note-15':'https://i02.appmifile.com/44_operator_sg/17/12/2025/22b1834a956a8ead431b7ea6a5dde37d.png',
 'xiaomi-note-17-pro-5g':'https://i02.appmifile.com/213_operatorx_operatorx_xm/25/08/2026/60f2d40dd431935a40de4da9cfc0fbf3.png?height=1000&width=1000',
 'xiaomi-note-17-pro-max-5g':'https://i02.appmifile.com/910_operatorx_operatorx_xm/25/08/2026/7e2c250c9c742af71c50521d00890e67.png?height=1000&width=1000',
 'xiaomi-poco-f8-ultra':'https://i02.appmifile.com/869_operator_sg/17/11/2025/b0fc8559de0f1379aa5f181792a6c40a.png',
 'xiaomi-poco-f9-pro':'https://i02.appmifile.com/248_operator_sg/15/08/2026/2a9cdef4193cbe5ac983a485492cc7e4.png',
 'xiaomi-poco-f9-ultra':'https://i02.appmifile.com/545_operator_sg/15/08/2026/66a9735335fd7a6b04318ac96e917565.png',
 'xiaomi-poco-x8-pro':'https://i02.appmifile.com/864_operator_sg/25/05/2026/831c2a6a5d280720bf6544a34ce09b17.png',
 'xiaomi-mi-17t':'https://i05.appmifile.com/620_item_es/18/05/2026/737d37037ce78b296e7293e446b4d56f.png?q=85&thumb=1',
 'xiaomi-mi-17t-pro':'https://i05.appmifile.com/7_item_es/18/05/2026/20a49fb53d1df824b5a5e6e9d5f684a2.png?q=85&thumb=1',
 'xiaomi-mi-17-ultra':'https://i03.appmifile.com/174_item_in/18/03/2026/9cd3d90465192956e713ff15e1a5eb0c.png?q=85&thumb=1',
 'honor-honor-600-lite':'https://www-file.honor.com/content/dam/honor/common/product-list/product-series/honor-600-lite/honor-600-lite-id-gold-back.png',
 'honor-honor-600':'https://www-file.honor.com/content/dam/honor/common/product-list/product-series/honor-600/honor-600-id-orange-back.png',
 'honor-honor-600-pro':'https://www-file.honor.com/content/dam/honor/common/product-list/product-series/honor-600-pro/honor-600-pro-id-white-back.png',
 'beauty-dyson-ht01':'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/hero-locale/en_GB/143346-01.png',
 'beauty-dyson-hs08':'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/leap-petite-global/dynamic-media/personal-care/308f/primary/WEB-308F_H-AW-PDP-Primary-SW.png',
 'beauty-dyson-hs09':'https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/264192-01.png',
 'cameras-canon-powershot-g7-x-mark-iii':'https://cdn.media.amplience.net/i/canon/g7_x_mark_iii_bk_frt_d39de1737aa145cfa5ab1c2f2fe7fa49?$flex-product-hero-1by1-jpg$=',
 'cameras-dji-mic-mini-2':'https://se-cdn.djiits.com/tpc/uploads/spu/cover/cc67a84b8908fc97d07e5d607d4679b3@ultra.png?format=webp',
 'cameras-dji-osmo-mobile-8':'https://se-cdn.djiits.com/stormsend/uploads/b9c81723482ae90dd57047ac7f95bae7.png',
 'cameras-dji-osmo-nano':'https://se-cdn.djiits.com/tpc/uploads/spu/cover/b1928694c545425a2ff219d8e267df0d@ultra.png?format=webp',
 'cameras-dji-osmo-pocket-4p':'https://se-cdn.djiits.com/stormsend/uploads/daa50a538127241575b5a8ae4efd8935.png?h=576&thumb=0veBBQAieoGLZGWa94d3fwiXB%2Bh4h4V6aA%3D%3D&w=576',
 'cameras-fujifilm-instax-mini-13':'https://www.instax.com/mini13/assets/images/product_item_main_blue_front.png',
 'cameras-картриджи-instax-mini-photo-sticker-10-shots':'https://www.instax.com/common2/img/film/product_mini01.png',
 'cameras-картриджи-instax-mini-photo-sticker-20-shots':'https://www.instax.com/common2/img/film/product_mini01.png',
 'accessories-keyboard-ipad-pro-11-m4-m5':'/assets/products/keyboard-11-black.jpg',
 'accessories-keyboard-ipad-pro-13-m4-m5':'/assets/products/keyboard-13-black.jpg',
 'accessories-fitbit-air':'https://tsmactive.com/image/cache/catalog/_2026/Fitbit_AIR/google_fitbit_air_Fog_02-1100x1100.png',
 'glasses-starfire-kylie-jenner':'https://assets2.lenscrafters.com/prod-onecp-record-files/pieyewear/04fd31e8-0256-4189-9b97-b45200ea322a/0YM000006__1105A1__P21__shad__qt.png?impolicy=LC_grey',
 'glasses-rw4012':'https://images2.ray-ban.com/prod-onecp-record-files/pieyewear/ef902cf3-771e-450c-a436-b3a0002a78b6/0RW4012__6628MF__P21__shad__al31.png?impolicy=RB_Product_clone&width=1000&bgc=%23f2f2f2',
 'glasses-rw4013':'https://images2.ray-ban.com/prod-onecp-record-files/pieyewear/11a794bd-ac28-4a03-8d90-b3a001677ca4/0RW4013__601_1M__P21__shad__al31.png?impolicy=RB_Product_clone&width=1000&bgc=%23f2f2f2',
 'glasses-ai-glasses':'https://n.cdn.cdek.shopping/images/shopping/445f029b03484955a630e527e42f7ba6.jpg?v=1',
 'collectibles-labubu-zimomo':'https://avol.sg/cdn/shop/files/pop-mart-zimomo-the-monsters-i-found-pre-order-full-payment-177.jpg?v=1758748760&width=1445',
 'gaming-dualsense':'https://gmedia.playstation.com/is/image/SIEPDC/dualsense-controller-image-block-01-ps5-26jun20?$1600px$=',
 'gaming-dualsense-ps5':'https://gmedia.playstation.com/is/image/SIEPDC/dualsense-controller-image-block-01-ps5-26jun20?$1600px$=',
 'gaming-charging-station-dualsense':'https://store.sony.com.au/dw/image/v2/abbc_PRD/on/demandware.static/-/Sites-sony-master-catalog/default/dw1e282a80/images/PS5DSDOCKW/PS5DSDOCKW.png?sh=900&sm=fit&sw=900',
 'gaming-ps5-disc-drive':'https://media.direct.playstation.com/is/image/sierialto/Disc-Drive-PS5-Hero-1?$Background_Large$',
 'gaming-sony-pulse':'https://store.sony.com.au/dw/image/v2/abbc_PRD/on/demandware.static/-/Sites-sony-master-catalog/default/dwc903d3fe/images/PS5ELITEWIRELESSHS/PS5ELITEWIRELESSHS.png?sh=900&sm=fit&sw=900',
 'gaming-ps5-slim-digital':'https://gmedia.playstation.com/is/image/SIEPDC/ps5-slim-digital-edition-right-image-block-01-en-24jun24?$1600px--t$=',
 'gaming-ps5-slim':'https://gmedia.playstation.com/is/image/SIEPDC/ps5-slim-edition-left-image-block-01-en-24jun24?$1600px--t$=',
 'gaming-ps5-slim-ghost-of-yotei-limited-edition-gold':'https://gmedia.playstation.com/is/image/SIEPDC/Ghost-of-Yotei-LE-Gold-image-block-01-02jul25?$1600px--t$=',
 'gaming-ps5-pro':'https://media.direct.playstation.com/is/image/sierialto/ps5-pro-Hero-2-forward-facing',
 'gaming-ps5-pro-2-ревизия':'https://media.direct.playstation.com/is/image/sierialto/ps5-pro-Hero-2-forward-facing'
});
Object.assign(photoMap,{
 'ipad-pro-11-m4':'https://www.apple.com/newsroom/images/2024/05/apple-unveils-stunning-new-ipad-pro-with-m4-chip-and-apple-pencil-pro/article/Apple-iPad-Pro-hero-240507_big.jpg.large.jpg',
 'ipad-pro-13-m4':'https://www.apple.com/newsroom/images/2024/05/apple-unveils-stunning-new-ipad-pro-with-m4-chip-and-apple-pencil-pro/article/Apple-iPad-Pro-hero-240507_big.jpg.large.jpg',
 'watch-se2':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/refurb-40-se-nc-alum-silver-sport-band-denim?wid=600&hei=600&fmt=jpeg&qlt=90',
 'watch-se3':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/refurb-40-se-3-nc-alum-midnight-sport-band-midnight?wid=600&hei=600&fmt=jpeg&qlt=90',
 'watch-series-11':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/refurb-42-s11-alum-jet-sport-band-black?wid=600&hei=600&fmt=jpeg&qlt=90',
 'watch-ultra-3':'https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/apple-watch-ultra-3-hero.png',
 'watch-ultra-4':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/watch-compare-ultra-4-202609_GEO_GB?.v=L2VSQkd4TDVJZ2FsTFA2bmpPOGRLTzdKWTVzRnZrN2pSL05QeEMwOVRubHhiNUllaXorU1hWTlI3WGtzRkQrMHBiTUpDMmpyWHBySGFMQUxSNEhzWlRHM2k5SXhmZDE1QlBCR21GcmhZN1RXcXVqdkEwa1dyZWtYOGQzeVl6SUs&fmt=png-alpha&hei=520&wid=520',
 'watch-series-12':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/watch-compare-series-12-202609_GEO_GB?.v=eEpjZGlsbzI4YmtuR2pKQXNDTzZ5Mno3ZEV3ZHJzWnVtd3FGU21yb1crSEhhc05PcXJVR0s2Q0FiVWp5azkrQ3h3bjN2YnFqM1ZoZ3RIVUtMNGZ3QmFrTUl2d05xczJlWk5mUzFmM0tUVTBBV1BYdGJ1MU55Wk8zeDkvMTBRUDg&fmt=png-alpha&hei=520&wid=520',
 'airpods-airpods-4':'/assets/products/airpods-4.jpg',
 'airpods-airpods-5':'https://www.apple.com/newsroom/images/2026/09/apple-introduces-airpods-5-with-best-in-class-open-ear-active-noise-cancellation/article/Apple-AirPods-5-hero-260909_big.jpg.large.jpg',
 'airpods-airpods-pro-3':'/assets/products/airpods-pro-3.jpg',
 'airpods-airpods-max-2024':'/assets/products/airpods-max-orange.jpg',
 'airpods-airpods-max-2':'/assets/products/airpods-max-blue.jpg',
 'accessories-airtag-1-pack':'/assets/products/airtag-1.jpg',
 'accessories-airtag-4-pack':'/assets/products/airtag-4.jpg',
 'accessories-airtag-2-4-pack':'/assets/products/airtag-2-4.jpg',
 'accessories-airtag':'/assets/products/airtag-1.jpg',
 'accessories-pencil':'/assets/products/pencil-pro.jpg',
 'accessories-magic-trackpad-usbc-white':'/assets/products/trackpad-white.jpg',
 'accessories-magic-mouse-3-black':'/assets/products/mouse-black.jpg',
 'accessories-magic-mouse-3-white':'/assets/products/mouse-white.jpg',
 'accessories-pencil-pro':'/assets/products/pencil-pro.jpg',
 'accessories-pencil-usbc':'/assets/products/pencil-usbc.jpg',
 'accessories-power-adapter-20w-usbc-100-original':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/MD3J4?wid=1144&hei=1144&fmt=jpeg&qlt=90&.v=b2pVNXdDSjF6cEZLclYrd0t4RG5nZ2tuVHYzMERCZURia3c5SzJFOTlPZ0JzRncwa3hCV01oWVZJYmVjbndDL3JkSDVNanA3c0ZNMHh4S2FvRlhnMVE',
 'new18':'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/MQDP3?wid=1144&hei=1144&fmt=jpeg&qlt=90&.v=RzhFeFhNdFZQdVE1RDFjdWRMTC96d2tuVHYzMERCZURia3c5SzJFOTlPaTF5aTFDNjF5S3Z3MmhOdXVZT0NSUXdyVGliWmVrbnUycFNLZXdxTWZsMkE',

 'accessories-magic-mouse-3':'/assets/products/mouse-white.jpg',
 'accessories-fitbit-air':'https://tsmactive.com/image/cache/catalog/_2026/Fitbit_AIR/google_fitbit_air_Fog_02-1100x1100.png',
 'accessories-jbl-charge-5':'https://www.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw8c55b4fe/JBL_CHARGE5_HERO_RED_0029_x2.png?sw=535&sh=535',
 'accessories-jbl-clip-4':'https://www.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw7abef79b/JBL_CLIP4_HERO_STANDARD_BLUE_0741_x1.png?sw=535&sh=535',
 'accessories-jbl-flip-6':'https://www.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dwdd53473b/JBL_FLIP6_SQUAD_HERO_31828_x1.png?sw=535&sh=535',
 'accessories-jbl-go-3':'https://www.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw8b6740f7/JBL_GO_3_HERO_CLOUD_WHITE_0081_1605x1605px.png?sw=535&sh=535',
 'accessories-marshall-major-5':'https://m.media-amazon.com/images/I/51K8eJaYsKL.jpg',
 'accessories-станция-лайт-2':'https://avatars.mds.yandex.net/get-iot/image-1761316455583-ymve0n0va-01.png_0/optimize',
 'accessories-станция-лайт-2-без-часов':'https://avatars.mds.yandex.net/get-iot/image-1761317129683-jjvcmye10-01.png_0/optimize',
 'accessories-станция-макс-с-zigbee':'https://avatars.mds.yandex.net/get-iot/image-1761318074307-ixa00ly96-01.png_0/optimize',
 'accessories-станция-миди':'https://avatars.mds.yandex.net/get-iot/image-1761318271312-21pgt34an-01.png_0/optimize',
 'accessories-станция-мини-3':'https://avatars.mds.yandex.net/get-iot/image-1761316807201-9lk9e40bg-01.png_0/optimize',
 'accessories-jbl-clip-5-squad':'https://www.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dwfcbb770f/JBL_CLIP_5_HERO_CAMO_48148_x5.png?sw=535&sh=535',
 'accessories-станция-стрит-черная':'https://avatars.mds.yandex.net/get-iot/image-1761317581287-ynb8iwo3v-01.png_0/optimize'
});
const categoryPhotos={
 iphone:'/assets/models/iphone-17.png',samsung:photoMap['samsung-a17'],
 xiaomi:'https://i02.appmifile.com/855_operatorx_operatorx_opx/11/01/2024/4fad3c8039e37a4fa97f8be0462e88e5.png?q=85&thumb=1&w=500',
 honor:photoMap['samsung-a17'],mac:photoMap['macbook-air-13-m5'],ipad:photoMap['ipad-11-a16'],
 watch:'/assets/products/watch-se3.png',airpods:'/assets/products/airpods-4.jpg',
 beauty:photoMap['beauty-dyson-ht01'],cameras:'https://www.instax.com/mini_12/assets/images/pic_mini12_purple_01.png',
 glasses:photoMap['glasses-ai-glasses'],
 gaming:photoMap['gaming-ps5-slim'],accessories:'',
 collectibles:'https://prod-america-res.popmart.com/default/20260123_175743_055710____4_them-1_____1200x1200.JPG?x-oss-process=image%2Fresize%2Cw_1400%2Fquality%2Cq_90%2Fformat%2Cwebp'
};
const iphonePhotos=new Set(['iphone-15','iphone-16','iphone-16-pro','iphone-17e','iphone-17','iphone-air','iphone-17-pro','iphone-17-pro-max','iphone-18-pro','iphone-18-pro-max']);
function photoSlug(value){return String(value||'').trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/gi,'-').replace(/^-+|-+$/g,'');}
function modelPhotoKey(p){
 let model=p.model||'';
 if(p.category==='samsung')model=model.replace(/^Samsung Galaxy\s+/i,'');
 if(p.category==='watch')model=model.replace(/^Apple Watch\s+/i,'').replace(/^SE\s+(\d+)$/i,'SE$1');
 const prefixes={mac:'',ipad:'',samsung:'samsung-',xiaomi:'xiaomi-',honor:'honor-',watch:'watch-',airpods:'airpods-',beauty:'beauty-',cameras:'cameras-',glasses:'glasses-',gaming:'gaming-',accessories:'accessories-',collectibles:'collectibles-'};
 if(!(p.category in prefixes))return '';
 const candidate=prefixes[p.category]+photoSlug(model);
 return photoMap[candidate]?candidate:'';
}
function mappedPhoto(p,key){
 if(photoMap[key])return photoMap[key];
 const modelKey=modelPhotoKey(p);
 if(modelKey)return photoMap[modelKey];
 if(iphonePhotos.has(key))return `/assets/models/${key}.png`;
 return '';
}
function placeholderPhoto(p){const label=(categoryLabels[p.category]||p.model||'А Маркет').slice(0,22);return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700" viewBox="0 0 700 700"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8f4f6"/><stop offset="1" stop-color="#e6d9df"/></linearGradient></defs><rect width="700" height="700" rx="38" fill="url(#g)"/><circle cx="350" cy="285" r="118" fill="#8d3651" opacity=".12"/><path d="M270 360h160a28 28 0 0 1 28 28v36H242v-36a28 28 0 0 1 28-28Z" fill="#8d3651" opacity=".2"/><text x="350" y="520" text-anchor="middle" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="#4b303a">${label}</text></svg>`);}
function productPhoto(p,key){return mappedPhoto(p,key)||categoryPhotos[p.category]||placeholderPhoto(p);}
const xiaomiPhotoUp23=new Set(['xiaomi-note-17-pro-5g','xiaomi-note-17-pro-max-5g','xiaomi-mi-17t','xiaomi-mi-17t-pro','xiaomi-mi-17-ultra']);
const honorPhotoUp66=new Set(['honor-honor-600-lite','honor-honor-600','honor-honor-600-pro']);
const macWhiteBackground=new Set(['macbook-neo-13','macbook-air-13-m5','macbook-air-15-m5']);
const samsungCleanPhotoCards=new Set(['samsung-z-flip-8','samsung-z-fold-8','samsung-z-fold-8-ultra','samsung-buds-4','samsung-buds-4-pro']);
const ipadAirLargeCards=new Set(['ipad-air-11-m4','ipad-air-13-m4']);
const ipadProLargeCards=new Set(['ipad-pro-11-m5','ipad-pro-13-m5']);
const ipadUp23Cards=new Set(['ipad-11-a16','ipad-pro-11-m5','ipad-pro-13-m5']);
function fitCardPhoto(card,p,key,replace){
 const photo=card.querySelector('.model-photo'),img=photo&&photo.querySelector('img');if(!img)return;
 const original=img.getAttribute('src');if(replace){const resolved=mappedPhoto(p,key);if(resolved)img.src=resolved;}
 img.alt='Фото '+p.model;img.width=700;img.height=700;img.loading='lazy';img.decoding='async';
 photo.style.cssText+=';background:#fff;display:grid;place-items:center;overflow:hidden;padding:20px;box-sizing:border-box';
 img.style.cssText='width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;object-position:center;display:block';if(ipadAirLargeCards.has(key)){photo.style.padding='0';img.style.transform='scale(1.62)';img.style.transformOrigin='center center';img.style.filter='brightness(1.05) contrast(1.03) saturate(1.02)';}else if(ipadProLargeCards.has(key)){photo.style.padding='0';img.style.transform='translateY(-23%) scale(2.45)';img.style.transformOrigin='center center';img.style.filter='brightness(1.12) contrast(1.08) saturate(1.03)';}else if(macWhiteBackground.has(key))img.style.filter='brightness(1.045) contrast(1.025) saturate(1.03)';else if(samsungCleanPhotoCards.has(key))img.style.filter='brightness(1.075) contrast(1.03) saturate(1.01)';if(key==='airpods-airpods-5')img.style.filter='brightness(1.035)';if(!ipadAirLargeCards.has(key)&&!ipadProLargeCards.has(key)){if(p.category==='beauty'){img.style.transform='translateY(-43%) scale(1.25)';img.style.transformOrigin='center center';}else if(key==='cameras-fujifilm-instax-mini-13')img.style.transform='translateY(-25%)';else if(key==='cameras-картриджи-instax-mini-photo-sticker-10-shots'||key==='cameras-картриджи-instax-mini-photo-sticker-20-shots')img.style.transform='translateY(-5%)';else if(key==='gaming-ps5-pro')img.style.transform='translateY(-15%)';else if(p.category==='cameras')img.style.transform='translateY(-15%)';else if(key==='airpods-airpods-5'){photo.style.padding='0';img.style.objectFit='contain';img.style.objectPosition='center';img.style.transform='translateY(-6%) scale(1.25)';}else if(p.category==='airpods')img.style.transform='translateY(-20%)';else if(key==='watch-ultra-4')img.style.transform='translateY(-25%)';else if(p.category==='watch')img.style.transform='translateY(-18%)';else if(key==='iphone-17e')img.style.transform='translateY(-12%)';else if(key==='ipad-11-a16')img.style.transform='translateY(-23%)';else if(honorPhotoUp66.has(key))img.style.transform='translateY(-66%)';else if(xiaomiPhotoUp23.has(key))img.style.transform='translateY(-23%)';}
 if(replace)img.addEventListener('error',()=>{img.src=key==='imac-24-m3'?'https://www.apple.com/newsroom/images/2023/10/apple-supercharges-24-inch-imac-with-new-m3-chip/article/Apple-iMac-M3-color-matched-accessories-231030_big.jpg.large.jpg':key==='watch-ultra-4'?'https://www.apple.com/newsroom/images/2026/09/apple-unveils-apple-watch-ultra-4/article/Apple-Watch-Ultra-4-Alpine-Loop-Band-burgundy-260909_inline.jpg.large.jpg':key==='airpods-airpods-5'?'https://www.apple.com/v/airpods-5/b/images/overview/bento-gallery/bento_pair__c7i9mu5k2zee_large.jpg':(original||categoryPhotos[p.category]||'/assets/amarket-hero-burgundy.webp');},{once:true});
}
function pickVariant(variants){const available=variants.filter(p=>p.available!==false);const pool=available.length?available:variants;return pool.reduce((a,b)=>a.price<=b.price?a:b);}
function displayModelName(model){if(model==='AirPods Max 2')return 'AirPods Max 2026';if(model==='Apple Watch Watch Ultra 47')return 'Samsung Galaxy Watch Ultra 47';return model;}function addCard(key,variants){
 const p=pickVariant(variants), groupedCard=!!p.groupKey, available=variants.some(v=>v.available!==false);
 const card=document.createElement('article');card.className='catalog-item'+(groupedCard?' model-card':'');card.dataset.id=key;
 const photo=document.createElement('a');photo.className='model-photo';photo.href=targetUrl(p);photo.style.cssText='background:#fff;display:grid;place-items:center;text-decoration:none;overflow:hidden;padding:20px;box-sizing:border-box';
 const img=document.createElement('img');img.src=productPhoto(p,key);img.alt='Фото '+p.model;img.width=700;img.height=700;img.loading='lazy';img.decoding='async';img.style.cssText='width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;object-position:center;display:block';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>{img.src=key==='imac-24-m3'?'https://www.apple.com/newsroom/images/2023/10/apple-supercharges-24-inch-imac-with-new-m3-chip/article/Apple-iMac-M3-color-matched-accessories-231030_big.jpg.large.jpg':key==='watch-ultra-4'?'https://www.apple.com/newsroom/images/2026/09/apple-unveils-apple-watch-ultra-4/article/Apple-Watch-Ultra-4-Alpine-Loop-Band-burgundy-260909_inline.jpg.large.jpg':key==='airpods-airpods-5'?'https://www.apple.com/v/airpods-5/b/images/overview/bento-gallery/bento_pair__c7i9mu5k2zee_large.jpg':(categoryPhotos[p.category]||'/assets/amarket-hero-burgundy.webp');},{once:true});photo.appendChild(img);
 const top=document.createElement('div');top.className='catalog-item-top';const brand=document.createElement('span');brand.textContent=brandLabels[p.category]||'А Маркет';top.appendChild(brand);
 const h=document.createElement('h2');h.textContent=groupedCard?displayModelName(p.model):p.name;
 const meta=document.createElement('p');meta.className='catalog-item-meta';meta.textContent=available?(groupedCard?variantLabel(variants.filter(v=>v.available!==false).length||variants.length)+' · Наличие уточняйте':p.meta):'Нет в наличии';
 const bottom=document.createElement('div');bottom.className='catalog-item-bottom';const strong=document.createElement('strong');const buy=document.createElement('a');buy.className='catalog-buy';buy.href=targetUrl(p);buy.textContent=available?((groupedCard||p.category==='accessories')?'Выбрать вариант ↗':'Уточнить наличие ↗'):'Уточнить поступление ↗';if(/^https?:\/\//.test(buy.href)&&!buy.href.startsWith(location.origin)){buy.target='_blank';buy.rel='noopener noreferrer';}bottom.append(strong,buy);card.classList.toggle('is-unavailable',!available);
 card.append(photo,top,h,meta,bottom);grid.appendChild(card);cards.set(key,card);
}
grouped.forEach((variants,key)=>{
 const existed=cards.has(key);if(!existed)addCard(key,variants);
 const p=pickVariant(variants),card=cards.get(key);if(card){card.classList.toggle('accessory-card',p.category==='accessories');if(p.category!=='accessories'){const title=card.querySelector('h2');if(title)title.textContent=displayModelName(p.model);if(key==='samsung-z-fold-8'||key==='samsung-z-fold-8-ultra'){const meta=card.querySelector('.catalog-item-meta'),n=variants.filter(v=>v.available!==false).length||variants.length;if(meta)meta.textContent=variantLabel(n)+' · Наличие уточняйте';}}}fitCardPhoto(card,p,key,existed&&(!!photoMap[key]||p.category==='accessories'));
 if(card&&key==='samsung-s25'&&!card.querySelector('.model-detail-link')){
  const link=document.createElement('a');link.className='text-link model-detail-link';link.href='/samsung-s25/';link.textContent='Подробнее о Galaxy S25 ↗';card.querySelector('h2')?.after(link);
 }
 if(card&&p.category==='accessories'&&p.page==='/choose/'){
  const href=targetUrl(p),photo=card.querySelector('.model-photo'),buy=card.querySelector('.catalog-buy'),title=card.querySelector('h2'),meta=card.querySelector('.catalog-item-meta');
  if(photo){photo.href=href;photo.removeAttribute('target');photo.removeAttribute('rel');}
  if(buy){buy.href=href;buy.removeAttribute('target');buy.removeAttribute('rel');buy.textContent='Выбрать вариант ↗';}
  if(title)title.textContent=variants.length>1?p.model:(p.name||p.model);
  if(meta)meta.textContent=variantLabel(variants.filter(v=>v.available!==false).length||variants.length)+' · Наличие уточняйте';
 }
});
function syncModelOptions(){
 const selected=fields.model.value;
 const models=[...new Set(products.filter(p=>!category||p.category===category).map(p=>p.model))].sort((a,b)=>a.localeCompare(b,'ru'));
 const options=[document.createElement('option'),...models.map(model=>{const o=document.createElement('option');o.value=model;o.textContent=displayModelName(model);return o;})];
 options[0].value='';options[0].textContent='Все модели';fields.model.replaceChildren(...options);
 if(models.includes(selected))fields.model.value=selected;
}
const iphoneOrder=['iphone-18-pro-max','iphone-18-pro','iphone-17-pro-max','iphone-17-pro','iphone-air','iphone-17','iphone-17e','iphone-16-pro-max','iphone-16-pro','iphone-16','iphone-15'];
const iphoneCards=iphoneOrder.map(id=>cards.get(id)).filter(Boolean);
if(iphoneCards.length){const parent=iphoneCards[0].parentElement;iphoneCards.forEach(card=>parent.appendChild(card));const firstNonIphone=[...parent.children].find(card=>!iphoneOrder.includes(card.dataset.id));if(firstNonIphone)iphoneCards.forEach(card=>parent.insertBefore(card,firstNonIphone));}
const accessoryBottomOrder=['accessories-pencil','accessories-airtag','accessories-power-adapter-20w-usbc-100-original'];
accessoryBottomOrder.map(id=>cards.get(id)).filter(Boolean).forEach(card=>grid.appendChild(card));

const params=new URLSearchParams(location.search);
if(params.get('q'))fields.query.value=params.get('q');
let category=params.get('category')||(params.get('q')?'':'iphone');
if(!buttons.some(b=>b.dataset.category===category))category='';
function matching(p,filters){
const q=filters.query.toLocaleLowerCase('ru').trim();
const hasPrice=filters.min!==''||filters.max!=='';
return (!filters.category||p.category===filters.category)
&& (!filters.model||p.model===filters.model)
&& (!filters.memory||p.memory===Number(filters.memory))
&& (!q||p.name.toLocaleLowerCase('ru').includes(q))
&& (!hasPrice||(p.price!==null&&p.price>=(filters.min===''?0:Number(filters.min))&&p.price<=(filters.max===''?Infinity:Number(filters.max))));
}
function apply(){
syncModelOptions();
buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
const filters=Object.fromEntries(Object.entries(fields).map(([k,input])=>[k,input.value]));filters.category=category;
// Keep selected options when the shopper filters by a variant, but let default links point to the model.
const filteredVariant=Boolean(filters.memory||filters.query.trim()||filters.min!==''||filters.max!=='');
const invalid=filters.min!==''&&filters.max!==''&&Number(filters.min)>Number(filters.max);
document.querySelector('#range-error').hidden=!invalid;
let count=0;const matched=new Map();
products.forEach(p=>{if(!invalid&&matching(p,filters)){count++;const key=p.groupKey||p.id;if(!matched.has(key))matched.set(key,[]);matched.get(key).push(p);}});
cards.forEach((card,key)=>{const variants=matched.get(key);card.hidden=!variants;if(variants){const p=pickVariant(variants),groupedCard=!!p.groupKey,available=variants.some(v=>v.available!==false);card.classList.toggle('is-unavailable',!available);card.querySelector('strong').textContent=available?(groupedCard?'от ':'')+new Intl.NumberFormat('ru-RU').format(p.price)+' ₽':'Нет в наличии';const meta=card.querySelector('.catalog-item-meta');if(meta&&!available)meta.textContent='Нет в наличии';const buy=card.querySelector('.catalog-buy');if(buy)buy.textContent=available?((groupedCard||p.category==='accessories')?'Выбрать вариант ↗':'Уточнить наличие ↗'):'Уточнить поступление ↗';card.querySelectorAll('a.model-photo, a.catalog-buy').forEach(a=>{const href=targetUrl(p,filteredVariant);a.href=href;if(href.startsWith('/')){a.removeAttribute('target');a.removeAttribute('rel');}else{a.target='_blank';a.rel='noopener noreferrer';}});}});
const orderedVisible=[...matched.entries()].map(([key,variants])=>{const availableVariants=variants.filter(v=>v.available!==false),pool=availableVariants.length?availableVariants:variants,priced=pool.filter(v=>Number.isFinite(v.price)),price=priced.length?Math.min(...priced.map(v=>v.price)):-Infinity;return{key,available:availableVariants.length>0,price,label:String((pool[0]&&pool[0].model)||key)};}).sort((a,b)=>Number(b.available)-Number(a.available)||(b.price-a.price)||a.label.localeCompare(b.label,'ru'));
orderedVisible.forEach(({key})=>{const card=cards.get(key);if(card)grid.appendChild(card);});
const availableCount=[...matched.values()].reduce((sum,variants)=>sum+variants.filter(v=>v.available!==false).length,0);document.querySelector('#catalog-count').textContent='Моделей и товаров: '+matched.size+' · Вариантов: '+availableCount;
document.querySelector('#catalog-empty').hidden=count>0||invalid;
}
buttons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;apply();}));
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',apply);form.addEventListener('change',apply);
form.addEventListener('reset',()=>{category='iphone';setTimeout(apply,0);});
document.querySelector('#empty-reset').addEventListener('click',()=>form.reset());
apply();
})();

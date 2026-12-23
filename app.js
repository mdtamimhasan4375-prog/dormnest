/* DormNest — student hostel & dorm booking for Bangladesh.
   Accounts, bookings, favourites and payments stay in this browser (localStorage).
   Passwords are kept only as a salted SHA-256 hash, never in plain text and never sent anywhere. */
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('dn_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('dn_'+k,JSON.stringify(v))}};
const bdt=n=>'৳'+Number(n).toLocaleString('en-IN');
const fmtDate=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------------- catalogue ----------------
   rooms: monthly rent per bed in BDT. null = that room type is not offered. */
const HOSTELS=[
{id:'padma-nest',name:'Padma Nest Student Residence',city:'Dhaka',area:'Mirpur 10',near:'Dhaka University & BUP shuttle point',gender:'Boys',rating:4.8,reviews:412,beds:14,walk:8,img:'images/hero.jpg',deposit:6000,meal:4200,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','CCTV','Common room'],rooms:{single:9500,double:6800,shared:4800},desc:'A calm, well-run residence two lanes from Mirpur 10 metro station, with a silent study floor, home-style dining and a warden who actually knows every resident by name.'},
{id:'shapla-house',name:'Shapla House Girls Hostel',city:'Dhaka',area:'Mohammadpur',near:'Dhaka Residential Model College area',gender:'Girls',rating:4.9,reviews:538,beds:9,walk:6,img:'images/room-double.jpg',deposit:7000,meal:4500,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','CCTV','Common room','Prayer room'],rooms:{single:10500,double:7500,shared:5400},desc:'A secure, women-managed hostel in Mohammadpur with biometric entry, a rooftop garden for evening tea and three fresh meals a day from its own kitchen.'},
{id:'jamuna-coliving',name:'Jamuna Co-Living Hub',city:'Dhaka',area:'Uttara Sector 11',near:'IUBAT & Uttara University',gender:'Boys & Girls',rating:4.7,reviews:366,beds:22,walk:10,img:'images/lounge.jpg',deposit:8000,meal:4800,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','Gym corner','Common room','Rooftop'],rooms:{single:12000,double:8500,shared:5900},desc:'Modern co-living floors in Uttara with separate wings for boys and girls, a shared lounge with board games, and coworking-style study desks on every floor.'},
{id:'buriganga-lodge',name:'Buriganga Student Lodge',city:'Dhaka',area:'Jatrabari',near:'Dhaka College shuttle & Jagannath University route',gender:'Boys',rating:4.5,reviews:289,beds:18,walk:12,img:'images/room-shared.jpg',deposit:4000,meal:3800,amenities:['Wi-Fi','Meals','Laundry','Generator','CCTV'],rooms:{single:7800,double:5600,shared:3900},desc:'Honest, affordable living for students commuting to the old town campuses — big shared rooms, filling meals and rent that leaves room in the budget for books.'},
{id:'meghna-residence',name:'Meghna Residence for Girls',city:'Dhaka',area:'Dhanmondi 27',near:'University of Liberal Arts & Daffodil city campus',gender:'Girls',rating:4.8,reviews:471,beds:7,walk:5,img:'images/bedroom.jpg',deposit:9000,meal:5200,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','CCTV','Common room','AC rooms'],rooms:{single:14500,double:9800,shared:null},desc:'A boutique girls residence on Dhanmondi lake road with air-conditioned rooms, a library corner and strict, parent-approved visiting rules.'},
{id:'karnafuli-nest',name:'Karnafuli Nest Hostel',city:'Chattogram',area:'Chawkbazar',near:'Chattogram College & Govt. City College',gender:'Boys',rating:4.6,reviews:324,beds:16,walk:7,img:'images/apartment.jpg',deposit:5000,meal:4000,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','Common room'],rooms:{single:8500,double:6200,shared:4400},desc:'Right in the student heart of Chawkbazar, Karnafuli Nest pairs bright rooms with a serious study hall that stays open until midnight during exams.'},
{id:'pahartali-house',name:'Pahartali Girls House',city:'Chattogram',area:'Agrabad',near:'Chattogram Medical College',gender:'Girls',rating:4.7,reviews:298,beds:11,walk:9,img:'images/corner.jpg',deposit:6000,meal:4300,amenities:['Wi-Fi','Meals','Study room','Laundry','CCTV','Prayer room'],rooms:{single:9800,double:7100,shared:5000},desc:'A quiet house for medical and nursing students in Agrabad — early breakfast for ward rounds, late dinner for library nights, and a reading room that never closes.'},
{id:'sangu-coliving',name:'Sangu Co-Living',city:'Chattogram',area:'Khulshi',near:'Asian University for Women & Premier University',gender:'Boys & Girls',rating:4.6,reviews:203,beds:19,walk:11,img:'images/common.jpg',deposit:7000,meal:4600,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','Rooftop','Common room'],rooms:{single:11000,double:7900,shared:5500},desc:'Leafy Khulshi living with separate wings, a rooftop adda deck and weekend community cooking nights that make a new city feel like home fast.'},
{id:'padma-view',name:'Padma View Student Home',city:'Rajshahi',area:'Kazla',near:'University of Rajshahi main gate',gender:'Boys',rating:4.7,reviews:356,beds:13,walk:4,img:'images/room-single.jpg',deposit:4500,meal:3700,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','Common room'],rooms:{single:7200,double:5300,shared:3800},desc:'Four minutes on foot from the RU main gate, with mango trees in the courtyard, big desks in every room and the best dal in Kazla, according to residents.'},
{id:'varendra-girls',name:'Varendra Girls Residence',city:'Rajshahi',area:'Laxmipur',near:'Rajshahi Medical College',gender:'Girls',rating:4.8,reviews:274,beds:8,walk:6,img:'images/desk.jpg',deposit:5500,meal:4100,amenities:['Wi-Fi','Meals','Study room','Laundry','CCTV','Prayer room'],rooms:{single:8900,double:6400,shared:4600},desc:'A safe, study-first residence for Rajshahi Medical students — female warden on site, filtered drinking water on every floor and a calm garden courtyard.'},
{id:'rupsha-nest',name:'Rupsha Nest Hostel',city:'Khulna',area:'Sonadanga',near:'Khulna University shuttle & KUET route',gender:'Boys',rating:4.5,reviews:231,beds:15,walk:13,img:'images/kitchen.jpg',deposit:4000,meal:3600,amenities:['Wi-Fi','Meals','Laundry','Generator','Common room'],rooms:{single:6800,double:5000,shared:3500},desc:'Friendly, budget-wise hostel living in Sonadanga with a shared kitchen for weekend cooking and a games corner that hosts fierce carrom leagues.'},
{id:'bhairab-house',name:'Bhairab Girls House',city:'Khulna',area:'Khalishpur',near:'Khulna Medical College',gender:'Girls',rating:4.6,reviews:187,beds:10,walk:8,img:'images/room-double.jpg',deposit:5000,meal:3900,amenities:['Wi-Fi','Meals','Study room','Laundry','CCTV'],rooms:{single:8200,double:5900,shared:4200},desc:'A homely girls house near Khulna Medical with a resident auntie-manager, home-style meals and rooms that catch the river breeze in the evening.'},
{id:'surma-residence',name:'Surma Student Residence',city:'Sylhet',area:'Subid Bazar',near:'Shahjalal University (SUST) bus point',gender:'Boys',rating:4.7,reviews:309,beds:12,walk:9,img:'images/study.jpg',deposit:5000,meal:4000,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','Rooftop'],rooms:{single:8000,double:5800,shared:4100},desc:'Built for SUST and Sylhet MC students — fast fibre Wi-Fi, a rooftop study deck with hill views and shatkora beef on Fridays that residents plan their week around.'},
{id:'haor-girls',name:'Haor Girls Hostel',city:'Sylhet',area:'Zindabazar',near:'MC College & Sylhet Women\u2019s Medical College',gender:'Girls',rating:4.8,reviews:342,beds:6,walk:5,img:'images/bedroom.jpg',deposit:6500,meal:4400,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','CCTV','Common room','Prayer room'],rooms:{single:10200,double:7300,shared:5200},desc:'In the middle of Zindabazar yet wonderfully quiet inside — secure entry, a sunny common room and a manager who treats every resident like her own daughter.'},
{id:'brahmaputra-lodge',name:'Brahmaputra Lodge',city:'Mymensingh',area:'Ganginarpar',near:'Bangladesh Agricultural University route',gender:'Boys',rating:4.5,reviews:176,beds:17,walk:14,img:'images/building.jpg',deposit:3500,meal:3400,amenities:['Wi-Fi','Meals','Laundry','Generator'],rooms:{single:6200,double:4600,shared:3200},desc:'Simple, sturdy and student-priced in Ganginarpar, with big airy rooms, a cycle stand and meals cooked the way Mymensingh homes cook them.'},
{id:'kirtankhola-nest',name:'Kirtankhola Nest',city:'Barishal',area:'Nathullabad',near:'University of Barishal shuttle point',gender:'Boys & Girls',rating:4.6,reviews:158,beds:20,walk:10,img:'images/apartment.jpg',deposit:4000,meal:3500,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','Common room'],rooms:{single:7000,double:5100,shared:3600},desc:'Separate wings around a shared courtyard in Nathullabad — river air, a big study hall and a community that celebrates every festival together.'},
{id:'turag-coliving',name:'Turag Co-Living',city:'Dhaka',area:'Mirpur DOHS edge',near:'MIST & BUBT',gender:'Boys & Girls',rating:4.9,reviews:429,beds:5,walk:7,img:'images/lounge.jpg',deposit:10000,meal:5400,featured:true,amenities:['Wi-Fi','Meals','Study room','Laundry','Generator','CCTV','Gym corner','AC rooms','Rooftop'],rooms:{single:15500,double:10800,shared:7600},desc:'Premium co-living near MIST with hotel-grade housekeeping, a gym corner, soundproof study pods and a chef who takes requests on Sundays.'},
{id:'ichamati-house',name:'Ichamati Student House',city:'Cumilla',area:'Kandirpar',near:'Cumilla Victoria College & Cumilla University route',gender:'Girls',rating:4.6,reviews:214,beds:12,walk:6,img:'images/corner.jpg',deposit:4500,meal:3700,amenities:['Wi-Fi','Meals','Study room','Laundry','CCTV','Common room'],rooms:{single:7600,double:5500,shared:3900},desc:'A warm, well-kept girls house in Kandirpar with a reading veranda, strict security and evening snacks during exam season.'}
];
const CITIES=[...new Set(HOSTELS.map(h=>h.city))];
const AMENITIES=['Wi-Fi','Meals','Study room','Laundry','Generator','CCTV','Common room','Prayer room','AC rooms','Rooftop','Gym corner'];
const ROOM_LABEL={single:'Single room',double:'Double sharing',shared:'Shared dorm (4–6 beds)'};
const ADDONS=[{id:'meals',name:'Full meal plan (3 meals/day)',per:'month',price:null},{id:'laundry',name:'Laundry service (8 kg/month)',per:'month',price:900},{id:'cleaning',name:'Weekly room cleaning',per:'month',price:700},{id:'linen',name:'Fresh linen & bedding set',per:'once',price:1500}];
const PROMOS={NEST10:{off:.10,label:'10% off your first month'},STUDENT500:{flat:500,label:'৳500 off your booking'},SEMESTER:{off:.15,label:'15% off your first month'}};
const REVIEW_POOL=[
{name:'Ariful Islam',course:'CSE, 3rd year',text:'Moved in during admission week and everything was ready — bed made, Wi-Fi working, dinner hot. The study room genuinely saved my semester.'},
{name:'Fatema Akter',course:'MBBS, 2nd year',text:'My parents visited once and stopped worrying. Security is strict, food tastes like home, and the warden checks on us during exams.'},
{name:'Tanvir Hasan',course:'BBA, 4th year',text:'Rent includes everything, so no surprise bills. Generator backup during load-shedding alone is worth it.'},
{name:'Sharmin Sultana',course:'English, 1st year',text:'I came from a small town knowing nobody. Within a month the common room gave me my whole friend circle.'},
{name:'Rakibul Karim',course:'EEE, 3rd year',text:'Fast Wi-Fi, quiet floors after 11 pm, and laundry that comes back folded. Exactly what a student house should be.'},
{name:'Nusrat Jahan',course:'Pharmacy, 2nd year',text:'Clean bathrooms, filtered water, and a manager who listens. I renewed for my second year without thinking twice.'}];
const ROOMMATES=[
{name:'Sakib Rahman',city:'Dhaka',uni:'BUET aspirant — CSE',budget:7000,sleep:'Night owl',study:'Silent study',clean:'Very tidy',social:'Quiet evenings',img:'images/student.jpg'},
{name:'Mahin Chowdhury',city:'Dhaka',uni:'Dhaka University — Economics',budget:5500,sleep:'Early riser',study:'Group study',clean:'Relaxed',social:'Adda lover',img:'images/student.jpg'},
{name:'Ayesha Siddiqua',city:'Dhaka',uni:'Dhaka Medical College',budget:8000,sleep:'Early riser',study:'Silent study',clean:'Very tidy',social:'Quiet evenings',img:'images/desk.jpg'},
{name:'Farhana Islam',city:'Chattogram',uni:'Chattogram Medical College',budget:6500,sleep:'Night owl',study:'Silent study',clean:'Very tidy',social:'Balanced',img:'images/desk.jpg'},
{name:'Imran Hossain',city:'Rajshahi',uni:'University of Rajshahi — Physics',budget:5000,sleep:'Night owl',study:'Group study',clean:'Relaxed',social:'Adda lover',img:'images/student.jpg'},
{name:'Priya Das',city:'Khulna',uni:'Khulna University — Biotechnology',budget:5500,sleep:'Early riser',study:'Group study',clean:'Very tidy',social:'Balanced',img:'images/desk.jpg'},
{name:'Hasibul Alam',city:'Sylhet',uni:'SUST — Software Engineering',budget:6000,sleep:'Night owl',study:'Silent study',clean:'Relaxed',social:'Balanced',img:'images/student.jpg'},
{name:'Ruma Akter',city:'Sylhet',uni:'MC College — Botany',budget:5000,sleep:'Early riser',study:'Silent study',clean:'Very tidy',social:'Quiet evenings',img:'images/desk.jpg'},
{name:'Nayeem Sheikh',city:'Dhaka',uni:'NSU — BBA',budget:9000,sleep:'Night owl',study:'Group study',clean:'Relaxed',social:'Adda lover',img:'images/student.jpg'},
{name:'Tanjila Rahman',city:'Rajshahi',uni:'Rajshahi Medical College',budget:7000,sleep:'Early riser',study:'Silent study',clean:'Very tidy',social:'Balanced',img:'images/desk.jpg'}];
const PLANS=[
{name:'Nest Free',monthly:0,yearly:0,blurb:'Search and book with confidence.',features:['Browse every verified hostel','Book rooms & schedule visits','Roommate matching quiz','Booking reminders by SMS']},
{name:'Nest Plus',monthly:299,yearly:2990,pop:true,blurb:'For students who move smart.',features:['Everything in Nest Free','Zero booking service fee','Priority roommate matches','Free cancellation up to 7 days','Members-only promo codes','Laundry credit ৳200/month']},
{name:'Nest Pro',monthly:599,yearly:5990,blurb:'Settle in without lifting a finger.',features:['Everything in Nest Plus','Dedicated move-in assistant','Airport / station pickup on move-in','Free linen & essentials kit','Guest stay passes (2/month)','Parent update reports']}];
const minPrice=h=>Math.min(...Object.values(h.rooms).filter(v=>v));
const hostelById=id=>HOSTELS.find(h=>h.id===id);

/* ---------------- shared chrome ---------------- */
function toast(msg,err){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=msg;t.className='toast show'+(err?' err':'');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3600)}
async function hashPw(pw,salt){const data=new TextEncoder().encode(salt+':'+pw);if(window.crypto&&crypto.subtle){const buf=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}let h=0;for(const c of salt+pw)h=(h*31+c.charCodeAt(0))>>>0;return 'h'+h}
const currentUser=()=>store.get('session',null);
function requireUser(){if(currentUser())return true;toast('Please log in first — it takes 30 seconds.',true);setTimeout(()=>location.href='login.html',750);return false}
function favs(){return store.get('favs',[])}
function toggleFav(id,btn){let f=favs();const on=f.includes(id);f=on?f.filter(x=>x!==id):[...f,id];store.set('favs',f);if(btn){btn.classList.toggle('on',!on);btn.textContent=!on?'♥':'♡'}toast(on?'Removed from favourites.':'Saved to favourites ♥');return !on}
function compareList(){return store.get('compare',[])}
function toggleCompare(id){let c=compareList();if(c.includes(id)){c=c.filter(x=>x!==id);toast('Removed from compare.')}else{if(c.length>=3){toast('You can compare up to 3 hostels. Remove one first.',true);return}c.push(id);toast('Added to compare ('+c.length+'/3).')}store.set('compare',c);renderCompareTray()}
function renderCompareTray(){let tray=$('#compareTray');if(!tray){tray=document.createElement('div');tray.id='compareTray';document.body.appendChild(tray)}const c=compareList();if(!c.length||document.body.dataset.page==='compare'){tray.className='';return}tray.className='show';tray.innerHTML=`<span>⚖️ ${c.length} hostel${c.length>1?'s':''} to compare</span><a class="btn small teal" href="compare.html">Compare now</a><button class="btn small ghost" id="trayClear">Clear</button>`;$('#trayClear').onclick=()=>{store.set('compare',[]);renderCompareTray();toast('Compare list cleared.')};}
function initChrome(){
  if(store.get('theme','light')==='dark')document.body.classList.add('dark');
  const page=document.body.dataset.page||'';
  $$('nav.links a').forEach(a=>{if(a.dataset.nav===page)a.classList.add('active')});
  const burger=$('#burger');if(burger)burger.onclick=()=>$('nav.links').classList.toggle('open');
  const theme=$('#themeBtn');
  if(theme){theme.textContent=document.body.classList.contains('dark')?'☀️':'🌙';theme.onclick=()=>{const d=document.body.classList.toggle('dark');store.set('theme',d?'dark':'light');theme.textContent=d?'☀️':'🌙';toast(d?'Dark theme on 🌙':'Light theme on ☀️')};}
  const auth=$('#authArea'),u=currentUser();
  if(auth){auth.innerHTML=u?`<a class="btn small ghost" href="dashboard.html">👋 ${esc(u.name.split(' ')[0])}</a><button class="btn small" id="logoutBtn">Log out</button>`:`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small" href="signup.html">Create account</a>`;
    const lo=$('#logoutBtn');if(lo)lo.onclick=()=>{store.set('session',null);toast('Logged out. See you soon!');setTimeout(()=>location.href='index.html',600)};}
  $$('.faq-q').forEach(q=>q.onclick=()=>q.parentElement.classList.toggle('open'));
  const nl=$('#newsletterForm');if(nl)nl.onsubmit=e=>{e.preventDefault();const em=nl.email.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return toast('Please enter a valid email address.',true);const list=store.get('newsletter',[]);if(!list.includes(em))list.push(em);store.set('newsletter',list);nl.reset();toast('Subscribed! New hostel openings land in your inbox every Monday.')};
  renderCompareTray();
}
function stars(r){return '★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r))}
function hostelCard(h){
  const f=favs().includes(h.id);
  return `<article class="card">
    <div class="thumb"><img src="${h.img}" alt="${esc(h.name)}"><span class="chip">${esc(h.gender)}</span>
    <button class="fav-btn ${f?'on':''}" data-fav="${h.id}" aria-label="Save to favourites">${f?'♥':'♡'}</button></div>
    <div class="body">
      <h3 style="margin:0">${esc(h.name)}</h3>
      <div class="meta">📍 ${esc(h.area)}, ${esc(h.city)} · 🚶 ${h.walk} min walk</div>
      <div class="meta">🎓 Near ${esc(h.near)}</div>
      <div><span class="stars">${stars(h.rating)}</span> <b>${h.rating}</b> <span class="meta">(${h.reviews} reviews)</span> · <span class="pill ${h.beds<=8?'warn':'ok'}">${h.beds} beds left</span></div>
      <div class="tags">${h.amenities.slice(0,4).map(a=>`<span class="tag">${a}</span>`).join('')}</div>
      <div class="price">${bdt(minPrice(h))}<small> /month onwards</small></div>
      <div class="actions">
        <button class="btn small" data-view="${h.id}">View &amp; book</button>
        <button class="btn small ghost" data-compare="${h.id}">⚖️ Compare</button>
        <a class="btn small ghost" href="visit.html?hostel=${h.id}">Book a visit</a>
      </div>
    </div></article>`;
}
function bindCards(scope=document){
  $$('[data-fav]',scope).forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav,b));
  $$('[data-view]',scope).forEach(b=>b.onclick=()=>openHostel(b.dataset.view));
  $$('[data-compare]',scope).forEach(b=>b.onclick=()=>toggleCompare(b.dataset.compare));
}

/* ---------------- hostel detail + booking ---------------- */
let bk={};
function openHostel(id){
  const h=hostelById(id);if(!h)return;
  bk={hostel:id,room:Object.keys(h.rooms).find(k=>h.rooms[k]),months:6,addons:new Set(['meals']),promo:null,pay:'bKash'};
  let bg=$('#modalBg');if(!bg){bg=document.createElement('div');bg.id='modalBg';bg.className='modal-bg';document.body.appendChild(bg);bg.onclick=e=>{if(e.target===bg)bg.classList.remove('open')};}
  const gallery=[h.img,'images/common.jpg','images/study.jpg','images/dining.jpg'].filter((v,i,a)=>a.indexOf(v)===i);
  const revs=[0,1,2].map(i=>REVIEW_POOL[(h.name.length+i*2)%REVIEW_POOL.length]);
  bg.innerHTML=`<div class="modal" role="dialog" aria-label="${esc(h.name)}">
    <div class="gallery">${gallery.slice(0,3).map(g=>`<img src="${g}" alt="${esc(h.name)} photo">`).join('')}</div>
    <div class="m-body">
      <button class="btn small ghost close" id="mClose">✕ Close</button>
      <span class="eyebrow">${esc(h.gender)} · ${esc(h.city)}</span>
      <h2>${esc(h.name)}</h2>
      <p class="meta">📍 ${esc(h.area)}, ${esc(h.city)} · 🎓 Near ${esc(h.near)} · 🚶 ${h.walk} min walk to campus point</p>
      <p><span class="stars">${stars(h.rating)}</span> <b>${h.rating}</b> <span class="meta">from ${h.reviews} resident reviews</span> · <span class="pill ${h.beds<=8?'warn':'ok'}">${h.beds} beds available now</span></p>
      <p>${esc(h.desc)}</p>
      <h3>Amenities</h3><div class="tags">${h.amenities.map(a=>`<span class="tag">✓ ${a}</span>`).join('')}</div>
      <h3 style="margin-top:20px">House rules</h3>
      <ul style="margin:6px 0;padding-left:20px;color:var(--muted)">
        <li>Gate closes at 11:00 pm; late entry with warden permission for classes and duties.</li>
        <li>Quiet hours 11 pm – 7 am on sleeping floors; study room stays open all night.</li>
        <li>Guests only in the common room, 4–8 pm, with ID at the desk.</li>
        <li>Smoking and cooking appliances are not allowed inside rooms.</li>
        <li>One month notice before leaving; deposit refunded within 7 days after room check.</li>
      </ul>
      <h3 style="margin-top:20px">What residents say</h3>
      ${revs.map(r=>`<div class="notice"><b>${esc(r.name)}</b> <span class="meta">· ${esc(r.course)}</span><br>“${esc(r.text)}”</div>`).join('')}
      <h3 style="margin-top:24px">Book your bed</h3>
      <div class="three" id="roomOpts">
        ${Object.keys(ROOM_LABEL).map(k=>h.rooms[k]?`<div class="room-opt ${bk.room===k?'sel':''}" data-room="${k}"><b>${ROOM_LABEL[k]}</b><div class="price" style="font-size:1.1rem">${bdt(h.rooms[k])}<small>/month</small></div><span class="meta">${k==='single'?'Your own room, desk & wardrobe':k==='double'?'Share with one roommate':'Bunk beds, lockers, best value'}</span></div>`:`<div class="room-opt" style="opacity:.45"><b>${ROOM_LABEL[k]}</b><div class="meta">Not offered here</div></div>`).join('')}
      </div>
      <div class="two" style="margin-top:16px">
        <div><label for="bkDate">Move-in date</label><input type="date" id="bkDate"></div>
        <div><label for="bkMonths">Stay length</label><select id="bkMonths">${[1,2,3,4,5,6,9,12].map(m=>`<option value="${m}" ${m===6?'selected':''}>${m} month${m>1?'s':''}${m>=6?' — semester friendly':''}</option>`).join('')}</select></div>
      </div>
      <h4 style="margin:18px 0 8px">Add-ons</h4>
      <div class="checks" id="bkAddons">
        ${ADDONS.map(a=>`<label><input type="checkbox" value="${a.id}" ${bk.addons.has(a.id)?'checked':''}> ${a.name} — <b>${bdt(a.id==='meals'?h.meal:a.price)}${a.per==='month'?'/month':' one-time'}</b></label>`).join('')}
      </div>
      <div class="two" style="margin-top:16px">
        <div><label for="bkPromo">Promo code</label><div style="display:flex;gap:8px"><input id="bkPromo" autocomplete="off"><button class="btn small teal" id="promoBtn" type="button">Apply</button></div>
        <span class="meta">Try NEST10 or STUDENT500</span></div>
        <div><label for="bkPay">Pay first month + deposit with</label><select id="bkPay"><option>bKash</option><option>Nagad</option><option>Debit / credit card</option></select></div>
      </div>
      <div id="payFields" style="margin-top:12px"></div>
      <div class="breakdown" id="bkBreak" style="margin-top:16px"></div>
      <p class="err-msg" id="bkErr"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" id="bkConfirm">Confirm booking</button>
        <a class="btn ghost" href="visit.html?hostel=${h.id}">Visit before booking</a>
        <button class="btn ghost" id="bkFav">${favs().includes(h.id)?'♥ Saved':'♡ Save to favourites'}</button>
      </div>
    </div></div>`;
  bg.classList.add('open');bg.scrollTop=0;
  const dateEl=$('#bkDate');const min=new Date();min.setDate(min.getDate()+1);
  dateEl.min=min.toISOString().slice(0,10);dateEl.value=min.toISOString().slice(0,10);
  $('#mClose').onclick=()=>bg.classList.remove('open');
  $('#bkFav').onclick=e=>{const on=toggleFav(h.id);e.target.textContent=on?'♥ Saved':'♡ Save to favourites'};
  $$('#roomOpts .room-opt[data-room]').forEach(el=>el.onclick=()=>{bk.room=el.dataset.room;$$('#roomOpts .room-opt').forEach(x=>x.classList.toggle('sel',x===el));updateBreakdown(h)});
  $('#bkMonths').onchange=e=>{bk.months=+e.target.value;updateBreakdown(h)};
  $$('#bkAddons input').forEach(c=>c.onchange=()=>{c.checked?bk.addons.add(c.value):bk.addons.delete(c.value);updateBreakdown(h)});
  $('#promoBtn').onclick=()=>{const code=$('#bkPromo').value.trim().toUpperCase();if(PROMOS[code]){bk.promo=code;toast('Promo applied: '+PROMOS[code].label)}else{bk.promo=null;toast('That promo code is not valid.',true)}updateBreakdown(h)};
  $('#bkPay').onchange=e=>{bk.pay=e.target.value;renderPayFields()};
  renderPayFields();updateBreakdown(h);
  $('#bkConfirm').onclick=()=>confirmBooking(h);
}
function renderPayFields(){
  const el=$('#payFields');if(!el)return;
  el.innerHTML=bk.pay==='Debit / credit card'
    ?`<div class="three"><div><label for="payCard">Card number</label><input id="payCard" inputmode="numeric" maxlength="19" autocomplete="off"></div>
      <div><label for="payExp">Expiry (MM/YY)</label><input id="payExp" maxlength="5" autocomplete="off"></div>
      <div><label for="payCvv">CVV</label><input id="payCvv" type="password" maxlength="3" autocomplete="off"></div></div>`
    :`<div class="two"><div><label for="payNum">${bk.pay} number</label><input id="payNum" inputmode="tel" maxlength="11" autocomplete="off"></div>
      <div><label for="payPin">${bk.pay} PIN</label><input id="payPin" type="password" maxlength="5" autocomplete="off"></div></div>
      <span class="meta">You will get a confirmation SMS on this number.</span>`;
}
function bookingTotals(h){
  const rent=h.rooms[bk.room];
  let monthly=rent,once=h.deposit;
  const lines=[[`Monthly rent — ${ROOM_LABEL[bk.room]}`,rent+'/month']];
  ADDONS.forEach(a=>{if(bk.addons.has(a.id)){const p=a.id==='meals'?h.meal:a.price;if(a.per==='month'){monthly+=p;lines.push([a.name,bdt(p)+'/month'])}else{once+=p;lines.push([a.name,bdt(p)+' one-time'])}}});
  let discount=0;
  if(bk.promo){const p=PROMOS[bk.promo];discount=p.off?Math.round(rent*p.off):p.flat;lines.push([`Promo ${bk.promo} (${p.label})`,'−'+bdt(discount)])}
  lines.push(['Refundable security deposit',bdt(h.deposit)+' one-time']);
  const dueToday=monthly+once-discount;
  return{rent,monthly,once,discount,dueToday,lines};
}
function updateBreakdown(h){
  const t=bookingTotals(h);
  $('#bkBreak').innerHTML=t.lines.map(l=>`<div class="row"><span>${l[0]}</span><b>${typeof l[1]==='number'?bdt(l[1]):l[1]}</b></div>`).join('')
    +`<div class="row"><span>Monthly total after move-in</span><b>${bdt(t.monthly)}/month</b></div>
      <div class="row total"><span>Due today (first month + deposit)</span><span>${bdt(t.dueToday)}</span></div>
      <div class="meta">Stay: ${bk.months} month${bk.months>1?'s':''} · Estimated full-stay cost ${bdt(t.monthly*bk.months+t.once-t.discount)} including deposit.</div>`;
}
function confirmBooking(h){
  const err=$('#bkErr');err.textContent='';
  if(!requireUser())return;
  const date=$('#bkDate').value;
  if(!date)return err.textContent='Please choose your move-in date.';
  if(bk.pay==='Debit / credit card'){
    const card=$('#payCard').value.replace(/\s/g,''),exp=$('#payExp').value,cvv=$('#payCvv').value;
    if(!/^\d{16}$/.test(card))return err.textContent='Enter the 16-digit card number.';
    if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp))return err.textContent='Enter card expiry as MM/YY.';
    if(!/^\d{3}$/.test(cvv))return err.textContent='Enter the 3-digit CVV.';
  }else{
    const num=$('#payNum').value.trim(),pin=$('#payPin').value;
    if(!/^01[3-9]\d{8}$/.test(num))return err.textContent='Enter a valid 11-digit '+bk.pay+' number (01XXXXXXXXX).';
    if(!/^\d{4,5}$/.test(pin))return err.textContent='Enter your '+bk.pay+' PIN (4–5 digits).';
  }
  const t=bookingTotals(h),u=currentUser();
  const ref='DN-'+Math.random().toString(36).slice(2,8).toUpperCase();
  const bookings=store.get('bookings',[]);
  bookings.unshift({ref,email:u.email,hostel:h.id,hostelName:h.name,city:h.city,room:bk.room,moveIn:date,months:bk.months,addons:[...bk.addons],promo:bk.promo,payMethod:bk.pay,monthly:t.monthly,dueToday:t.dueToday,status:'Confirmed',bookedOn:new Date().toISOString().slice(0,10)});
  store.set('bookings',bookings);
  const notes=store.get('notices',[]);notes.unshift({email:u.email,title:'Booking confirmed — '+h.name,text:'Reference '+ref+'. Move-in '+fmtDate(date)+'. The warden will call you a day before to arrange your key handover.',date:new Date().toISOString().slice(0,10)});store.set('notices',notes);
  $('#modalBg').innerHTML=`<div class="modal"><div class="m-body" style="text-align:center;padding:44px 30px">
    <div style="font-size:3.2rem">🎉</div><h2>Your bed is booked!</h2>
    <p><b>${esc(h.name)}</b>, ${esc(h.area)}, ${esc(h.city)}<br>${ROOM_LABEL[bk.room]} · Move-in ${fmtDate(date)} · ${bk.months} month${bk.months>1?'s':''}</p>
    <p>Booking reference<br><b style="font-size:1.5rem;color:var(--terra);letter-spacing:.06em">${ref}</b></p>
    <p class="meta">Paid today via ${esc(bk.pay)}: <b>${bdt(t.dueToday)}</b> · Then ${bdt(t.monthly)}/month.<br>A confirmation SMS and email are on their way to you.</p>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px">
      <a class="btn" href="dashboard.html">Go to my dashboard</a>
      <button class="btn ghost" onclick="document.querySelector('#modalBg').classList.remove('open')">Keep browsing</button>
    </div></div></div>`;
  toast('Booking confirmed 🎉 Reference '+ref);
}

/* ---------------- pages ---------------- */
function initHome(){
  const feat=$('#featuredGrid');if(feat){feat.innerHTML=HOSTELS.filter(h=>h.featured).slice(0,6).map(hostelCard).join('');bindCards(feat);}
  const cg=$('#cityGrid');
  if(cg){const imgs={'Dhaka':'images/building.jpg','Chattogram':'images/lounge.jpg','Rajshahi':'images/room-single.jpg','Khulna':'images/kitchen.jpg','Sylhet':'images/study.jpg','Mymensingh':'images/apartment.jpg','Barishal':'images/common.jpg','Cumilla':'images/corner.jpg'};
    cg.innerHTML=CITIES.map(c=>`<button class="city-card" data-city="${c}"><img src="${imgs[c]||'images/common.jpg'}" alt="${c} student hostels"><small>${HOSTELS.filter(h=>h.city===c).length} hostels · from ${bdt(Math.min(...HOSTELS.filter(h=>h.city===c).map(minPrice)))}</small><span>${c}</span></button>`).join('');
    $$('[data-city]',cg).forEach(b=>b.onclick=()=>location.href='hostels.html?city='+encodeURIComponent(b.dataset.city));}
  const form=$('#heroSearch');
  if(form){const citySel=$('#hsCity');CITIES.forEach(c=>citySel.insertAdjacentHTML('beforeend',`<option>${c}</option>`));
    form.onsubmit=e=>{e.preventDefault();const p=new URLSearchParams();const q=$('#hsQ').value.trim();if(q)p.set('q',q);if(citySel.value)p.set('city',citySel.value);const g=$('#hsGender').value;if(g)p.set('gender',g);location.href='hostels.html?'+p.toString()};}
  let ri=0;const rev=$('#homeReview');
  function showRev(){if(!rev)return;const r=REVIEW_POOL[ri%REVIEW_POOL.length];rev.innerHTML=`<div class="stars" style="font-size:1.3rem">★★★★★</div><p style="font-size:1.12rem">“${esc(r.text)}”</p><p class="who">${esc(r.name)}</p><p class="meta">${esc(r.course)} · DormNest resident</p>`;}
  showRev();
  const prev=$('#revPrev'),next=$('#revNext');
  if(prev)prev.onclick=()=>{ri=(ri+REVIEW_POOL.length-1)%REVIEW_POOL.length;showRev()};
  if(next)next.onclick=()=>{ri++;showRev()};
  $$('[data-count]').forEach(el=>{const target=+el.dataset.count;let n=0;const step=Math.max(1,Math.round(target/40));const iv=setInterval(()=>{n+=step;if(n>=target){n=target;clearInterval(iv)}el.textContent=n.toLocaleString('en-IN')+(el.dataset.suffix||'')},35)});
}
function initHostels(){
  const grid=$('#hostelGrid');if(!grid)return;
  const params=new URLSearchParams(location.search);
  const citySel=$('#fCity');CITIES.forEach(c=>citySel.insertAdjacentHTML('beforeend',`<option>${c}</option>`));
  if(params.get('city'))citySel.value=params.get('city');
  if(params.get('gender'))$('#fGender').value=params.get('gender');
  if(params.get('q'))$('#fQ').value=params.get('q');
  const budget=$('#fBudget'),budgetOut=$('#budgetOut');
  function apply(){
    const q=$('#fQ').value.trim().toLowerCase(),city=citySel.value,gender=$('#fGender').value,room=$('#fRoom').value,sort=$('#fSort').value,favOnly=$('#fFav').checked;
    const maxB=+budget.value;budgetOut.textContent=bdt(maxB);
    const amens=$$('#fAmen input:checked').map(c=>c.value);
    let list=HOSTELS.filter(h=>
      (!q||(h.name+' '+h.area+' '+h.city+' '+h.near).toLowerCase().includes(q))&&
      (!city||h.city===city)&&(!gender||h.gender===gender)&&
      (!room||h.rooms[room])&&minPrice(h)<=maxB&&
      amens.every(a=>h.amenities.includes(a))&&
      (!favOnly||favs().includes(h.id)));
    if(sort==='priceAsc')list.sort((a,b)=>minPrice(a)-minPrice(b));
    else if(sort==='priceDesc')list.sort((a,b)=>minPrice(b)-minPrice(a));
    else if(sort==='rating')list.sort((a,b)=>b.rating-a.rating);
    else if(sort==='walk')list.sort((a,b)=>a.walk-b.walk);
    else list.sort((a,b)=>(b.featured?1:0)-(a.featured?1:0)||b.rating-a.rating);
    $('#resultCount').textContent=list.length+' hostel'+(list.length===1?'':'s')+' found';
    grid.innerHTML=list.length?list.map(hostelCard).join(''):`<div class="empty" style="grid-column:1/-1"><h3>No hostels match those filters yet</h3><p>Try raising the budget or removing an amenity — new beds open every week.</p><button class="btn small" id="resetFilters">Reset all filters</button></div>`;
    bindCards(grid);
    const rf=$('#resetFilters');if(rf)rf.onclick=()=>{$('#fQ').value='';citySel.value='';$('#fGender').value='';$('#fRoom').value='';budget.value=16000;$('#fFav').checked=false;$$('#fAmen input').forEach(c=>c.checked=false);apply();toast('Filters reset.')};
  }
  ['fQ','fCity','fGender','fRoom','fSort','fFav','fBudget'].forEach(id=>{$('#'+id).addEventListener('input',apply);$('#'+id).addEventListener('change',apply)});
  $$('#fAmen input').forEach(c=>c.addEventListener('change',apply));
  apply();
}
function initCompare(){
  const wrapEl=$('#compareWrap');if(!wrapEl)return;
  function render(){
    const list=compareList().map(hostelById).filter(Boolean);
    if(!list.length){wrapEl.innerHTML=`<div class="empty"><h3>Nothing to compare yet</h3><p>Tap “⚖️ Compare” on any hostel card and it will appear here, side by side.</p><a class="btn" href="hostels.html">Browse hostels</a></div>`;return;}
    const rows=[
      ['City & area',h=>h.area+', '+h.city],['For',h=>h.gender],['Near',h=>h.near],['Walk to campus point',h=>h.walk+' min'],
      ['Rating',h=>h.rating+' ★ ('+h.reviews+' reviews)'],['Beds available',h=>h.beds],
      ['Single room',h=>h.rooms.single?bdt(h.rooms.single)+'/month':'—'],['Double sharing',h=>h.rooms.double?bdt(h.rooms.double)+'/month':'—'],
      ['Shared dorm',h=>h.rooms.shared?bdt(h.rooms.shared)+'/month':'—'],['Security deposit',h=>bdt(h.deposit)],
      ['Meal plan',h=>bdt(h.meal)+'/month'],['Amenities',h=>h.amenities.join(', ')]];
    wrapEl.innerHTML=`<div class="table-scroll"><table>
      <tr><th style="width:190px"></th>${list.map(h=>`<th><img src="${h.img}" alt="${esc(h.name)}" style="width:100%;height:130px;object-fit:cover;border-radius:12px"><div style="margin-top:8px">${esc(h.name)}</div></th>`).join('')}</tr>
      ${rows.map(r=>`<tr><th>${r[0]}</th>${list.map(h=>`<td>${esc(String(r[1](h)))}</td>`).join('')}</tr>`).join('')}
      <tr><th></th>${list.map(h=>`<td><button class="btn small" data-view="${h.id}">View &amp; book</button> <button class="btn small ghost" data-remove="${h.id}">Remove</button></td>`).join('')}</tr>
    </table></div>
    <p style="margin-top:16px"><a class="btn ghost" href="hostels.html">＋ Add another hostel</a></p>`;
    bindCards(wrapEl);
    $$('[data-remove]',wrapEl).forEach(b=>b.onclick=()=>{store.set('compare',compareList().filter(x=>x!==b.dataset.remove));render();toast('Removed from compare.')});
  }
  render();
}
function initRoommate(){
  const form=$('#quizForm');if(!form)return;
  const citySel=$('#qCity');CITIES.forEach(c=>citySel.insertAdjacentHTML('beforeend',`<option>${c}</option>`));
  form.onsubmit=e=>{
    e.preventDefault();
    const pref={city:citySel.value,budget:+$('#qBudget').value,sleep:$('#qSleep').value,study:$('#qStudy').value,clean:$('#qClean').value,social:$('#qSocial').value};
    const scored=ROOMMATES.map(r=>{
      let s=0;const why=[];
      if(r.city===pref.city){s+=30;why.push('Same city — '+r.city)}
      const bd=Math.abs(r.budget-pref.budget);if(bd<=1000){s+=20;why.push('Similar budget ('+bdt(r.budget)+')')}else if(bd<=2500){s+=10;why.push('Budget within reach')}
      if(r.sleep===pref.sleep){s+=15;why.push('Both '+r.sleep.toLowerCase()+'s')}
      if(r.study===pref.study){s+=15;why.push('Same study style')}
      if(r.clean===pref.clean){s+=10;why.push('Same cleanliness standard')}
      if(r.social===pref.social){s+=10;why.push('Same social vibe')}
      return{r,s,why};
    }).sort((a,b)=>b.s-a.s).slice(0,4);
    store.set('roommatePref',pref);
    $('#matchResults').innerHTML=`<h2 style="margin-top:36px">Your best matches</h2><div class="grid">`+scored.map(({r,s,why})=>`
      <article class="card"><div class="body">
        <div class="match-head"><div class="avatar">${esc(r.name.split(' ').map(w=>w[0]).join(''))}</div>
          <div><h3 style="margin:0">${esc(r.name)}</h3><div class="meta">${esc(r.uni)} · ${esc(r.city)}</div></div>
          <div class="score"><b>${s}%</b><div class="meta">match</div></div></div>
        <div class="tags">${why.map(w=>`<span class="tag">✓ ${esc(w)}</span>`).join('')}</div>
        <p class="meta">Budget ${bdt(r.budget)}/month · ${r.sleep} · ${r.study} · ${r.clean} · ${r.social}</p>
        <div class="actions"><button class="btn small" data-intro="${esc(r.name)}">Say hello</button>
        <a class="btn small ghost" href="hostels.html?city=${encodeURIComponent(r.city)}">Hostels in ${esc(r.city)}</a></div>
      </div></article>`).join('')+`</div>`;
    $$('[data-intro]').forEach(b=>b.onclick=()=>{if(!requireUser())return;const intros=store.get('intros',[]);if(!intros.includes(b.dataset.intro)){intros.push(b.dataset.intro);store.set('intros',intros)}toast('Introduction sent to '+b.dataset.intro+' 👋 They usually reply within a day.');b.disabled=true;b.textContent='Introduction sent ✓'});
    $('#matchResults').scrollIntoView({behavior:'smooth'});
    toast('Matches ready — your top match is '+scored[0].s+'% compatible 🎯');
  };
}
function initVisit(){
  const sel=$('#vHostel');if(!sel)return;
  HOSTELS.forEach(h=>sel.insertAdjacentHTML('beforeend',`<option value="${h.id}">${esc(h.name)} — ${esc(h.area)}, ${esc(h.city)}</option>`));
  const pre=new URLSearchParams(location.search).get('hostel');if(pre&&hostelById(pre))sel.value=pre;
  const dateEl=$('#vDate');const min=new Date();min.setDate(min.getDate()+1);
  dateEl.min=min.toISOString().slice(0,10);dateEl.value=min.toISOString().slice(0,10);
  let slot=null;
  function renderSlots(){
    const taken=store.get('tours',[]).filter(t=>t.hostel===sel.value&&t.date===dateEl.value&&t.status==='Booked').map(t=>t.slot);
    const seed=(sel.value.length+dateEl.value.charCodeAt(9))%3;
    const slots=['10:00 am','11:30 am','1:00 pm','3:00 pm','4:30 pm','6:00 pm'];
    $('#slotGrid').innerHTML=slots.map((s,i)=>{const full=taken.includes(s)||i===seed;return `<button type="button" class="slot ${slot===s?'sel':''}" data-slot="${s}" ${full?'disabled':''}>${s}${full?' · full':''}</button>`}).join('');
    $$('#slotGrid .slot:not(:disabled)').forEach(b=>b.onclick=()=>{slot=b.dataset.slot;renderSlots()});
  }
  sel.onchange=()=>{slot=null;renderSlots()};dateEl.onchange=()=>{slot=null;renderSlots()};renderSlots();
  $('#visitForm').onsubmit=e=>{
    e.preventDefault();
    const name=$('#vName').value.trim(),phone=$('#vPhone').value.trim(),mode=$('#vMode').value;
    if(name.length<3)return toast('Please enter your full name.',true);
    if(!/^01[3-9]\d{8}$/.test(phone))return toast('Enter a valid 11-digit mobile number.',true);
    if(!slot)return toast('Please pick a time slot.',true);
    const h=hostelById(sel.value);
    const tours=store.get('tours',[]);
    tours.unshift({hostel:h.id,hostelName:h.name,date:dateEl.value,slot,mode,name,phone,email:currentUser()?.email||'',status:'Booked'});
    store.set('tours',tours);
    $('#visitDone').innerHTML=`<div class="notice" style="border-color:var(--teal)"><b>Visit booked ✓</b><br>${esc(h.name)} · ${fmtDate(dateEl.value)} at ${slot} · ${esc(mode)}<br><span class="meta">We will SMS ${esc(phone)} a reminder with the exact address and warden's number.</span></div>`;
    toast('Visit booked for '+fmtDate(dateEl.value)+' at '+slot+' 🏠');
    slot=null;renderSlots();
  };
}
function initPlans(){
  const grid=$('#planGrid');if(!grid)return;
  let yearly=false;
  function render(){
    const mine=store.get('membership',null);
    grid.innerHTML=PLANS.map(p=>`<div class="plan ${p.pop?'pop':''}">${p.pop?'<span class="pop-tag">Most popular</span>':''}
      <h3>${p.name}</h3><p class="meta">${p.blurb}</p>
      <div class="price" style="font-size:2rem">${bdt(yearly?p.yearly:p.monthly)}<small>/${yearly?'year':'month'}</small></div>
      ${yearly&&p.monthly?`<p class="meta">That is ${bdt(Math.round(p.yearly/12))}/month — two months free.</p>`:''}
      <ul>${p.features.map(f=>`<li>${f}</li>`).join('')}</ul>
      <button class="btn ${p.pop?'':'teal'}" data-plan="${p.name}" ${mine&&mine.plan===p.name?'disabled':''} style="width:100%">${mine&&mine.plan===p.name?'Your current plan ✓':p.monthly===0?'Start free':'Choose '+p.name}</button>
    </div>`).join('');
    $$('[data-plan]',grid).forEach(b=>b.onclick=()=>{
      if(!requireUser())return;
      const p=PLANS.find(x=>x.name===b.dataset.plan);
      store.set('membership',{plan:p.name,cycle:yearly?'yearly':'monthly',price:yearly?p.yearly:p.monthly,since:new Date().toISOString().slice(0,10),email:currentUser().email});
      toast(p.name+' activated 🎉 Benefits apply to your next booking.');
      render();
    });
  }
  const tgl=$('#billingToggle');
  if(tgl)tgl.onchange=()=>{yearly=tgl.checked;$('#billingLabel').textContent=yearly?'Yearly (2 months free)':'Monthly';render()};
  render();
}

/* ---------------- auth ---------------- */
function users(){return store.get('users',[])}
function initSignup(){
  const form=$('#signupForm');if(!form)return;
  form.onsubmit=async e=>{
    e.preventDefault();
    const name=$('#suName').value.trim(),email=$('#suEmail').value.trim().toLowerCase(),phone=$('#suPhone').value.trim(),uni=$('#suUni').value.trim(),pw=$('#suPw').value,pw2=$('#suPw2').value,err=$('#suErr');
    err.textContent='';
    if(name.length<3)return err.textContent='Please enter your full name.';
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err.textContent='Please enter a valid email address.';
    if(!/^01[3-9]\d{8}$/.test(phone))return err.textContent='Enter a valid 11-digit mobile number.';
    if(pw.length<8)return err.textContent='Password must be at least 8 characters.';
    if(pw!==pw2)return err.textContent='Passwords do not match.';
    if(!$('#suAgree').checked)return err.textContent='Please agree to the house rules and terms.';
    const list=users();
    if(list.some(u=>u.email===email))return err.textContent='An account with this email already exists — please log in.';
    const salt=Math.random().toString(36).slice(2,12);
    const user={name,email,phone,uni,salt,hash:await hashPw(pw,salt),joined:new Date().toISOString().slice(0,10)};
    list.push(user);store.set('users',list);
    store.set('session',{name,email});
    const notes=store.get('notices',[]);notes.unshift({email,title:'Welcome to DormNest, '+name.split(' ')[0]+'! 🏠',text:'Use promo NEST10 for 10% off your first month. Book a free visit before you decide — chai is on us.',date:user.joined});store.set('notices',notes);
    toast('Welcome to DormNest, '+name.split(' ')[0]+'! 🎉');
    setTimeout(()=>location.href='dashboard.html',700);
  };
}
function initLogin(){
  const form=$('#loginForm');if(!form)return;
  form.onsubmit=async e=>{
    e.preventDefault();
    const email=$('#liEmail').value.trim().toLowerCase(),pw=$('#liPw').value,err=$('#liErr');
    err.textContent='';
    const user=users().find(u=>u.email===email);
    if(!user)return err.textContent='No account found for this email. Create one in 30 seconds.';
    if(await hashPw(pw,user.salt)!==user.hash)return err.textContent='Wrong password. Try again or reset it below.';
    store.set('session',{name:user.name,email:user.email});
    toast('Welcome back, '+user.name.split(' ')[0]+'! 👋');
    setTimeout(()=>location.href='dashboard.html',650);
  };
}
function initForgot(){
  const form=$('#forgotForm');if(!form)return;
  form.onsubmit=async e=>{
    e.preventDefault();
    const email=$('#fpEmail').value.trim().toLowerCase(),phone=$('#fpPhone').value.trim(),pw=$('#fpPw').value,pw2=$('#fpPw2').value,err=$('#fpErr');
    err.textContent='';
    const list=users();const user=list.find(u=>u.email===email);
    if(!user)return err.textContent='No account found for this email.';
    if(user.phone!==phone)return err.textContent='That mobile number does not match this account.';
    if(pw.length<8)return err.textContent='New password must be at least 8 characters.';
    if(pw!==pw2)return err.textContent='Passwords do not match.';
    user.salt=Math.random().toString(36).slice(2,12);user.hash=await hashPw(pw,user.salt);
    store.set('users',list);
    toast('Password reset ✓ Log in with your new password.');
    setTimeout(()=>location.href='login.html',800);
  };
}

/* ---------------- dashboard ---------------- */
function initDashboard(){
  const root=$('#dashRoot');if(!root)return;
  const u=currentUser();
  if(!u){const t=$('#dashTabs');if(t)t.style.display='none';root.innerHTML=`<div class="empty" style="margin:50px 0"><h2>Log in to see your nest</h2><p>Your bookings, favourites, visits and payments live here.</p><a class="btn" href="login.html">Log in</a> <a class="btn ghost" href="signup.html">Create account</a></div>`;return;}
  const me=users().find(x=>x.email===u.email)||{name:u.name,email:u.email,phone:'',uni:''};
  $('#dashHello').textContent='Assalamu alaikum, '+me.name.split(' ')[0]+' 👋';
  const tabs=$$('#dashTabs button');
  function show(tab){
    tabs.forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    const bookings=store.get('bookings',[]).filter(b=>b.email===u.email);
    if(tab==='bookings'){
      root.innerHTML=bookings.length?bookings.map((b,i)=>`<div class="card" style="margin-bottom:16px"><div class="body">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><h3 style="margin:0">${esc(b.hostelName)}</h3>
        <span class="pill ${b.status==='Confirmed'?'ok':'bad'}">${b.status}</span></div>
        <p class="meta" style="margin:2px 0">Reference <b>${b.ref}</b> · ${esc(b.city)} · ${ROOM_LABEL[b.room]} · Move-in ${fmtDate(b.moveIn)} · ${b.months} month${b.months>1?'s':''}</p>
        <p style="margin:2px 0">${bdt(b.monthly)}/month · Paid at booking ${bdt(b.dueToday)} via ${esc(b.payMethod)}${b.promo?' · Promo '+b.promo:''}</p>
        ${b.status==='Confirmed'?`<div class="actions"><button class="btn small ghost" data-cancel="${b.ref}">Cancel booking</button><a class="btn small teal" href="visit.html?hostel=${b.hostel}">Book a visit</a></div>`:'<p class="meta">Refund of deposit and unused rent is processed within 7 working days.</p>'}
      </div></div>`).join('')
      :`<div class="empty"><h3>No bookings yet</h3><p>Your first nest is waiting — 18 verified hostels across Bangladesh.</p><a class="btn" href="hostels.html">Find my hostel</a></div>`;
      $$('[data-cancel]',root).forEach(btn=>btn.onclick=()=>{
        if(!confirm('Cancel this booking? Your deposit and unused rent will be refunded within 7 working days.'))return;
        const all=store.get('bookings',[]);const bk2=all.find(x=>x.ref===btn.dataset.cancel);if(bk2)bk2.status='Cancelled';store.set('bookings',all);
        toast('Booking cancelled. Refund is on its way.');show('bookings');
      });
    }
    else if(tab==='favourites'){
      const list=favs().map(hostelById).filter(Boolean);
      root.innerHTML=list.length?`<div class="grid">${list.map(hostelCard).join('')}</div>`:`<div class="empty"><h3>No favourites yet</h3><p>Tap the heart on any hostel to keep it here.</p><a class="btn" href="hostels.html">Browse hostels</a></div>`;
      bindCards(root);
    }
    else if(tab==='visits'){
      const tours=store.get('tours',[]).filter(t=>t.email===u.email||t.phone===me.phone);
      root.innerHTML=tours.length?`<div class="table-scroll"><table><tr><th>Hostel</th><th>Date</th><th>Time</th><th>Mode</th><th>Status</th><th></th></tr>
        ${tours.map((t,i)=>`<tr><td><b>${esc(t.hostelName)}</b></td><td>${fmtDate(t.date)}</td><td>${t.slot}</td><td>${esc(t.mode)}</td><td><span class="pill ${t.status==='Booked'?'ok':'bad'}">${t.status}</span></td>
        <td>${t.status==='Booked'?`<button class="btn small ghost" data-tour-cancel="${i}">Cancel</button>`:''}</td></tr>`).join('')}</table></div>`
        :`<div class="empty"><h3>No visits scheduled</h3><p>See the room, taste the food, meet the warden — visits are free.</p><a class="btn" href="visit.html">Book a visit</a></div>`;
      $$('[data-tour-cancel]',root).forEach(btn=>btn.onclick=()=>{
        const all=store.get('tours',[]);const mine=all.filter(t=>t.email===u.email||t.phone===me.phone);
        const target=mine[+btn.dataset.tourCancel];if(target)target.status='Cancelled';store.set('tours',all);
        toast('Visit cancelled.');show('visits');
      });
    }
    else if(tab==='payments'){
      const rows=bookings.map(b=>({date:b.bookedOn,label:'Booking '+b.ref+' — '+b.hostelName,method:b.payMethod,amount:b.dueToday,status:b.status==='Confirmed'?'Paid':'Refunding'}));
      const mem=store.get('membership',null);
      if(mem&&mem.price>0)rows.unshift({date:mem.since,label:mem.plan+' membership ('+mem.cycle+')',method:'bKash',amount:mem.price,status:'Paid'});
      root.innerHTML=rows.length?`<div class="table-scroll"><table><tr><th>Date</th><th>For</th><th>Method</th><th>Amount</th><th>Status</th></tr>
        ${rows.map(r=>`<tr><td>${fmtDate(r.date)}</td><td>${esc(r.label)}</td><td>${esc(r.method)}</td><td><b>${bdt(r.amount)}</b></td><td><span class="pill ${r.status==='Paid'?'ok':'warn'}">${r.status}</span></td></tr>`).join('')}
        </table></div><p class="meta" style="margin-top:12px">Monthly rent after move-in is collected by the hostel office or auto-debit, as you prefer.</p>`
        :`<div class="empty"><h3>No payments yet</h3><p>Payments for bookings and membership will appear here with receipts.</p></div>`;
    }
    else if(tab==='notices'){
      const notes=store.get('notices',[]).filter(n=>n.email===u.email);
      const seed=[{title:'Exam-season study rooms open 24/7 📚',text:'From this week, study rooms at all DormNest partner hostels stay open all night with free tea after midnight.',date:new Date().toISOString().slice(0,10)}];
      root.innerHTML=[...notes,...seed].map(n=>`<div class="notice"><b>${esc(n.title)}</b> <span class="meta">· ${fmtDate(n.date)}</span><br>${esc(n.text)}</div>`).join('');
    }
    else if(tab==='profile'){
      const mem=store.get('membership',null);
      root.innerHTML=`<div class="two">
        <form id="profileForm" class="card"><div class="body">
          <h3>Your profile</h3>
          <div><label for="pfName">Full name</label><input id="pfName" value="${esc(me.name)}"></div>
          <div><label for="pfPhone">Mobile number</label><input id="pfPhone" value="${esc(me.phone||'')}"></div>
          <div><label for="pfUni">University / college</label><input id="pfUni" value="${esc(me.uni||'')}"></div>
          <div><label>Email</label><input value="${esc(me.email)}" disabled></div>
          <p class="err-msg" id="pfErr"></p>
          <button class="btn" type="submit">Save changes</button>
        </div></form>
        <div class="card"><div class="body">
          <h3>Membership</h3>
          ${mem?`<p><span class="pill ok">${esc(mem.plan)}</span></p><p class="meta">${esc(mem.cycle)} plan · ${bdt(mem.price)} · since ${fmtDate(mem.since)}</p>`
               :'<p class="meta">You are on Nest Free. Plus removes booking fees and unlocks priority roommate matches.</p>'}
          <a class="btn teal" href="plans.html">${mem?'Change plan':'See membership plans'}</a>
          <h3 style="margin-top:22px">Quick links</h3>
          <p><a href="hostels.html">Browse hostels</a><br><a href="roommate.html">Find a roommate</a><br><a href="compare.html">Compare hostels</a><br><a href="visit.html">Book a visit</a></p>
        </div></div></div>`;
      $('#profileForm').onsubmit=e=>{
        e.preventDefault();
        const name=$('#pfName').value.trim(),phone=$('#pfPhone').value.trim(),uni=$('#pfUni').value.trim();
        if(name.length<3)return $('#pfErr').textContent='Please enter your full name.';
        if(!/^01[3-9]\d{8}$/.test(phone))return $('#pfErr').textContent='Enter a valid 11-digit mobile number.';
        const list=users();const rec=list.find(x=>x.email===u.email);
        if(rec){rec.name=name;rec.phone=phone;rec.uni=uni;store.set('users',list);}
        store.set('session',{name,email:u.email});
        $('#dashHello').textContent='Assalamu alaikum, '+name.split(' ')[0]+' 👋';
        toast('Profile saved ✓');
      };
    }
  }
  tabs.forEach(b=>b.onclick=()=>show(b.dataset.tab));
  show('bookings');
}
function initContact(){
  const form=$('#contactForm');if(!form)return;
  form.onsubmit=e=>{
    e.preventDefault();
    const name=$('#ctName').value.trim(),email=$('#ctEmail').value.trim(),topic=$('#ctTopic').value,msg=$('#ctMsg').value.trim(),err=$('#ctErr');
    err.textContent='';
    if(name.length<3)return err.textContent='Please enter your name.';
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return err.textContent='Please enter a valid email address.';
    if(msg.length<10)return err.textContent='Please write a little more so we can help properly.';
    const list=store.get('messages',[]);list.unshift({name,email,topic,msg,date:new Date().toISOString().slice(0,10)});store.set('messages',list);
    form.reset();
    toast('Message sent ✓ We reply within one working day.');
  };
}
document.addEventListener('DOMContentLoaded',()=>{
  initChrome();initHome();initHostels();initCompare();initRoommate();initVisit();initPlans();
  initSignup();initLogin();initForgot();initDashboard();initContact();
});

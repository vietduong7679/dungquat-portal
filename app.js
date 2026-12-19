(function(){
const SHEET_ID='1PydwyzZZCu3zss6lhMKCA8XDsH6cZAdmU_f7Y8TtKCc',GID='1365551017';
const LIVE=`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${GID}`;
const $=id=>document.getElementById(id);
const COLORS=['#0b5cff','#00b3a4','#f59e0b','#8b5cf6','#ef4444','#14b8a6','#ec4899','#64748b','#84cc16','#0ea5e9'];
let ALL=[],view=[],page=1,sort={k:'capital',d:-1};const PER=15;

function parseCSV(t){const rows=[];let r=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==',')(r.push(f),f='');
  else if(c=='\n'){r.push(f);rows.push(r);r=[];f=''}else if(c!='\r')f+=c}
 if(f||r.length){r.push(f);rows.push(r)}return rows}
function num(s){if(s==null)return null;let t=String(s).replace(/\s/g,'');if(!t||t=='-'||t=='x')return null;
 t=t.replace(/\./g,'').replace(',','.');const n=parseFloat(t);return isNaN(n)?null:n}
const T=s=>(s||'').trim();

function build(rows){const out=[];let prev='';
 for(const r of rows){const stt=T(r[0]);if(!/^\d+$/.test(stt))continue;
  let name=T(r[1]);if(!name)name=prev;else prev=name;
  const l=[num(r[30]),num(r[27]),num(r[24]),num(r[23])].find(v=>v!=null)??null;
  const origin=T(r[6]);
  out.push({stt:+stt,name,investor:T(r[2]),project:T(r[3]),business:T(r[4]),tax:T(r[5]),origin,
   foreign:origin&&!/^việt nam/i.test(origin),type:T(r[7]),licensed:num(r[8]),started:num(r[9]),goal:T(r[10]),
   scale:T(r[11]),director:T(r[12]),contact:T(r[13]),location:T(r[15]),zone:T(r[16])||'Khác',
   capital:num(r[17]),realized:num(r[18]),area:num(r[20]),group:T(r[21])||'Chưa phân loại',field:T(r[22]),
   labor:l,foreignLabor:num(r[25]),status:T(r[33])||'Chưa cập nhật',notes:T(r[34])});
 }return out}

const fmt=(n,d=0)=>n==null?'—':n.toLocaleString('vi-VN',{maximumFractionDigits:d});
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const count=(a,f)=>{const m={};a.forEach(x=>{const k=f(x);m[k]=(m[k]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};

function statusTag(s){const l=s.toLowerCase();let c='';
 if(/bình thường/.test(l))c='';else if(/ngừng|giải thể|thu hồi|chấm dứt/.test(l))c='bad';else if(/chưa|xây dựng|chậm|tạm/.test(l))c='warn';else c='gray';
 return `<span class="tag ${c}">${esc(s)}</span>`}

function kpis(){const a=ALL,cap=a.reduce((s,x)=>s+(x.capital||0),0),lab=a.reduce((s,x)=>s+(x.labor||0),0),ar=a.reduce((s,x)=>s+(x.area||0),0);
 const fr=a.filter(x=>x.foreign).length,ok=a.filter(x=>/bình thường/i.test(x.status)).length;
 const K=[['Dự án / doanh nghiệp',fmt(a.length),`${fmt(new Set(a.map(x=>x.name)).size)} doanh nghiệp`],
 ['Tổng vốn đầu tư',fmt(cap),'tỷ đồng'],['Lao động',fmt(lab),'người (số liệu mới nhất)'],
 ['Diện tích',fmt(ar),'ha'],['Có vốn nước ngoài',fmt(fr),`${fmt(fr/a.length*100,1)}% số dự án`],['Hoạt động bình thường',fmt(ok),`${fmt(ok/a.length*100,1)}% số dự án`]];
 $('kpis').innerHTML=K.map(k=>`<div class="kpi"><small>${k[0]}</small><b>${k[1]}</b><span>${k[2]}</span></div>`).join('')}

function bars(el,data,unit=''){const m=Math.max(...data.map(d=>d[1]),1);
 $(el).innerHTML=data.map(d=>`<div class="hb"><span class="l" title="${esc(d[0])}">${esc(d[0])}</span><span class="t"><i style="width:${d[1]/m*100}%"></i></span><span class="v">${fmt(d[1])}${unit}</span></div>`).join('')}
function donut(el,data){const tot=data.reduce((s,d)=>s+d[1],0);let a=0;const R=70,C=2*Math.PI*R;
 const seg=data.map((d,i)=>{const len=d[1]/tot*C,s=`<circle r="${R}" cx="85" cy="85" fill="none" stroke="${COLORS[i%10]}" stroke-width="28" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-a}" transform="rotate(-90 85 85)"/>`;a+=len;return s}).join('');
 $(el).innerHTML=`<svg viewBox="0 0 170 170">${seg}<text x="85" y="82" text-anchor="middle" font-size="26" font-weight="800" fill="#16213a">${fmt(tot)}</text><text x="85" y="102" text-anchor="middle" font-size="11" fill="#667189">dự án</text></svg>
 <div class="legend">${data.map((d,i)=>`<div><i style="background:${COLORS[i%10]}"></i>${esc(d[0])}<b>${fmt(d[1])} · ${fmt(d[1]/tot*100,1)}%</b></div>`).join('')}</div>`}

function charts(){
 bars('chZone',count(ALL,x=>x.zone).slice(0,10));
 const g=count(ALL,x=>x.group);donut('chGroup',g.length>8?[...g.slice(0,7),['Khác',g.slice(7).reduce((s,x)=>s+x[1],0)]]:g);
 donut('chOrigin',count(ALL,x=>x.foreign?'Nước ngoài':'Trong nước'));
 bars('chStatus',count(ALL,x=>x.status).slice(0,8));
 const top=[...ALL].filter(x=>x.capital).sort((a,b)=>b.capital-a.capital).slice(0,10).map(x=>[(x.project||x.name).slice(0,60),Math.round(x.capital)]);bars('chTop',top);
 const y=count(ALL.filter(x=>x.licensed&&x.licensed>1990),x=>x.licensed).sort((a,b)=>a[0]-b[0]),m=Math.max(...y.map(d=>d[1]),1);
 $('chYear').innerHTML=y.map(d=>`<div class="col"><b>${d[1]}</b><i style="height:${d[1]/m*80}%"></i>${String(d[0]).slice(2)}</div>`).join('')}

function fillSel(id,label,vals){$(id).innerHTML=`<option value="">${label}</option>`+vals.map(v=>`<option>${esc(v)}</option>`).join('')}
function filters(){
 fillSel('fZone','Tất cả KCN',count(ALL,x=>x.zone).map(x=>x[0]));fillSel('fGroup','Tất cả nhóm ngành',count(ALL,x=>x.group).map(x=>x[0]));
 fillSel('fOrigin','Trong/ngoài nước',['Trong nước','Nước ngoài']);fillSel('fStatus','Mọi tình trạng',count(ALL,x=>x.status).map(x=>x[0]))}

function apply(){
 const q=$('q').value.toLowerCase().trim(),z=$('fZone').value,g=$('fGroup').value,o=$('fOrigin').value,s=$('fStatus').value;
 view=ALL.filter(x=>(!z||x.zone==z)&&(!g||x.group==g)&&(!s||x.status==s)&&(!o||(x.foreign?'Nước ngoài':'Trong nước')==o)&&
  (!q||(x.name+' '+x.investor+' '+x.project+' '+x.tax+' '+x.field+' '+x.business).toLowerCase().includes(q)));
 const k=sort.k;view.sort((a,b)=>{let A=a[k],B=b[k];if(A==null)return 1;if(B==null)return -1;return (typeof A=='number'?A-B:String(A).localeCompare(String(B),'vi'))*sort.d});
 page=1;render()}
function render(){
 const pages=Math.max(1,Math.ceil(view.length/PER));page=Math.min(page,pages);
 $('count').textContent=`(${fmt(view.length)} kết quả)`;
 const rows=view.slice((page-1)*PER,page*PER);
 $('tbody').innerHTML=rows.length?rows.map(x=>`<tr data-i="${ALL.indexOf(x)}"><td class="nm"><div class="n">${esc(x.name)}</div><div class="sub">${esc(x.investor)}</div></td><td data-l="Dự án">${esc(x.project)}</td><td data-l="KCN">${esc(x.zone)}</td><td data-l="Nhóm ngành">${esc(x.group)}</td><td class="r" data-l="Vốn ĐT (tỷ đồng)">${fmt(x.capital,1)}</td><td class="r" data-l="Lao động">${fmt(x.labor)}</td><td data-l="Tình trạng">${statusTag(x.status)}</td></tr>`).join(''):`<tr><td colspan="7" class="empty">Không tìm thấy kết quả phù hợp</td></tr>`;
 $('pg').textContent=`Trang ${page} / ${pages}`;$('prev').disabled=page<=1;$('next').disabled=page>=pages;
 document.querySelectorAll('th').forEach(th=>th.className=(th.className.replace(/s-\w+/,'')+(th.dataset.k==sort.k?(sort.d>0?' s-asc':' s-desc'):'')).trim())}

function detail(x){
 const R=[['Nhà đầu tư',x.investor],['Dự án',x.project],['Mã số thuế',x.tax],['Nguồn vốn',x.origin],['Loại hình',x.type],['Năm cấp phép',x.licensed],['Năm hoạt động',x.started],
 ['Địa điểm',x.location],['Khu công nghiệp',x.zone],['Nhóm ngành',x.group],['Lĩnh vực',x.field],['Ngành nghề',x.business],['Mục tiêu dự án',x.goal],['Quy mô, công suất',x.scale],
 ['Vốn đầu tư (tỷ đồng)',x.capital!=null?fmt(x.capital,2):''],['Vốn thực hiện (tỷ đồng)',x.realized!=null?fmt(x.realized,2):''],['Diện tích (ha)',x.area!=null?fmt(x.area,2):''],
 ['Lao động',x.labor!=null?fmt(x.labor):''],['Lao động nước ngoài',x.foreignLabor!=null?fmt(x.foreignLabor):''],['Người đại diện',x.director],['Liên hệ',x.contact],['Nội dung theo dõi',x.notes]].filter(r=>r[1]!==''&&r[1]!=null);
 $('detail').innerHTML=`<h2>${esc(x.name)}</h2>${statusTag(x.status)}<dl class="dl">${R.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>`;$('modal').hidden=false}

function load(csv,label){ALL=build(parseCSV(csv));kpis();charts();filters();apply();$('src').textContent=label}
async function init(live){
 try{if(!live)throw 0;const r=await fetch(LIVE);if(!r.ok)throw 0;load(await r.text(),'● Dữ liệu trực tuyến từ Google Sheets · cập nhật '+new Date().toLocaleString('vi-VN'))}
 catch(e){load(window.SNAPSHOT_CSV,'Dữ liệu bản chụp ngày 19/12/2026 (không kết nối được Google Sheets trực tuyến)')}}

['q','fZone','fGroup','fOrigin','fStatus'].forEach(i=>$(i).addEventListener('input',apply));
$('heroq').addEventListener('input',e=>{$('q').value=e.target.value;apply()});
$('heroq').addEventListener('keydown',e=>{if(e.key=='Enter')$('danhsach').scrollIntoView({behavior:'smooth'})});
$('reset').onclick=()=>{['q','heroq','fZone','fGroup','fOrigin','fStatus'].forEach(i=>$(i).value='');apply()};
$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};
document.querySelectorAll('th').forEach(th=>th.onclick=()=>{const k=th.dataset.k;sort=sort.k==k?{k,d:-sort.d}:{k,d:/capital|labor/.test(k)?-1:1};apply()});
$('tbody').onclick=e=>{const tr=e.target.closest('tr');if(tr&&tr.dataset.i)detail(ALL[tr.dataset.i])};
$('close').onclick=()=>$('modal').hidden=true;$('modal').onclick=e=>{if(e.target.id=='modal')$('modal').hidden=true};
document.addEventListener('keydown',e=>{if(e.key=='Escape')$('modal').hidden=true});
$('export').onclick=()=>{const h=['Doanh nghiệp','Nhà đầu tư','Dự án','KCN','Nhóm ngành','Vốn đầu tư (tỷ đồng)','Lao động','Tình trạng'];
 const c=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const t='\ufeff'+[h.map(c).join(',')].concat(view.map(x=>[x.name,x.investor,x.project,x.zone,x.group,x.capital,x.labor,x.status].map(c).join(','))).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='doanh-nghiep-dung-quat.csv';a.click()};
$('refresh').onclick=()=>init(true);
init(location.protocol.startsWith('http'));
})();

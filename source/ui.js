/* ================= PENILAIAN FISIK (state) ================= */
const FKEY="fisikPraktik_v1";
let FISIK={};if(!window.ONLINE)try{FISIK=JSON.parse(localStorage.getItem(FKEY)||"{}")||{}}catch(e){FISIK={}}
function simpanFisik(){try{localStorage.setItem(FKEY,JSON.stringify(FISIK))}catch(e){}}
const fKey=h=>h.jab+"|"+h.file;
function nItem(k){const m=String(k.jumlah||"").match(/(\d+)\s*item/i);return m?Number(m[1]):3}
function guideKK(kk){const p=normKK(kk).split(".");return[p[0],p.slice(0,2).join("."),p.slice(0,3).join(".")]}
function fisikDefault(h){const KUNCI=kunciJab(h?h.jab:JAKTIF);return{selesai:false,b:KUNCI.map(k=>({g:[1,1,1,1],s:100,t:nItem(k),cat:""}))}}
function fisikGet(h){const KUNCI=kunciJab(h.jab);const f=FISIK[fKey(h)];return f&&f.b&&f.b.length===KUNCI.length?f:fisikDefault(h)}
function fisikSet(h,f){FISIK[fKey(h)]=f;if(window.ONLINE)ONL.simpanFisik(h,f);else simpanFisik()}
function fisikHapus(h){delete FISIK[fKey(h)];if(window.ONLINE)ONL.hapusFisik(h);else simpanFisik()}
function skorFisik(fb,k){const n=nItem(k);const g=fb.g.reduce((a,x)=>a+x,0);
  const R=g>0?g*25:20,S=fb.s,T=fb.t>0?r2(100*Math.min(fb.t,n)/n):20;return{R,S,T,W:(R+S+T)/3}}
function rataFisik(h){const KUNCI=kunciJab(h.jab);const f=FISIK[fKey(h)];if(!f||!f.selesai||!f.b||f.b.length!==KUNCI.length)return null;return f.b.reduce((a,fb,i)=>a+skorFisik(fb,KUNCI[i]).W,0)/KUNCI.length}

/* ================= STATE ================= */
let semua=[],gagal=[],VIEW="muat",JAKTIF="muda",FSEL=null;
const UI={q:"",filter:"semua",rs:{k:"total",d:-1},dq:"",donly:false,ds:{k:null,d:-1}};
// judul kolom yang bisa diklik untuk mengurutkan: klik pertama tertinggi dulu, klik lagi terendah dulu
function thSort(st,key,label,cls){const on=st.k===key;return`<th class="srt ${cls||""} ${on?"on":""}" data-s="${key}" title="Klik untuk mengurutkan">${label}<span class="arr">${on?(st.d<0?" ▼":" ▲"):" ↕"}</span></th>`}
function pasangSort(v,st){v.querySelectorAll("th.srt").forEach(th=>th.onclick=e=>{if(e.target.closest("input,button,select"))return;const k=th.dataset.s;if(st.k===k)st.d=-st.d;else{st.k=k;st.d=k==="nama"?1:-1}render()})}
const r2=v=>Math.round(v*100)/100;
const fmt=v=>v===null||v===undefined?"–":String(r2(v)).replace(".",",");
const esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
const pesertaAktif=()=>semua.filter(h=>h.jab===JAKTIF);
const CEK_COLS=["Y","AC","AD","AE","AH","AI","AJ"];
// berkas yang sebaiknya dicek verifikator: ada nilai di antara 20–100 (otomatis) atau berkas dipadankan lewat uraian
function cekBerkas(b){return CEK_COLS.some(c=>{const v=b.kor&&b.kor[c]?b.kor[c].auto:b.S[c];return v!==null&&v!==undefined&&v>20&&v<100})||b.cara!=="kode sama"}
const sisaCek=b=>cekBerkas(b)&&!b.cek;
function perluCek(h){return h.berkas.some(sisaCek)||(h.catatan.length>0&&!h.berkas.every(b=>b.cek))}

/* ================= VERIFIKASI: koreksi nilai & tanda sudah dicek ================= */
const VKEY="verifikasiPraktik_v1";
var VER={};if(!window.ONLINE)try{VER=JSON.parse(localStorage.getItem(VKEY)||"{}")||{}}catch(e){VER={}}
const siapa=()=>window.ONLINE&&ONL.email?String(ONL.email).replace(/@penilai\.local$/,""):"penilai";
function verGet(h){return VER[fKey(h)]||(VER[fKey(h)]={kor:{},cek:{}})}
function verSimpan(h){const k=fKey(h);if(window.ONLINE)ONL.simpanVer(h,VER[k]);else try{localStorage.setItem(VKEY,JSON.stringify(VER))}catch(e){}
  const i=semua.findIndex(x=>fKey(x)===k);if(i>=0)semua[i]=nilaiParsed(semua[i].parsed,semua[i].file,semua[i].jab)}
// verifikasi akhir per peserta: VER[key].final = {oleh,t}; dibuka lagi bila koreksi berubah / tanda cek dicabut
function verFinal(h){const V=VER[fKey(h)];return V&&V.final||null}
function setFinal(h,on){const V=verGet(h);if(on)V.final={oleh:siapa(),t:new Date().toISOString()};else delete V.final;verSimpan(h)}
function bukaFinal(V,h){if(V.final){delete V.final;setTimeout(()=>toast(`Verifikasi ${h.nama} dibuka kembali karena nilai/tanda cek berubah`),50)}}
const namaOrang=e=>{if(!e)return"";const m=(window.ONLINE&&ONL.timMap)||{};return m[e]||m[String(e).toLowerCase()]||String(e).replace(/@penilai\.local$/,"")};
function infoPenilai(h){const k=fKey(h),ff=FISIK[k],V=VER[k]||{},ver=new Set();
  Object.values(V.kor||{}).forEach(o=>Object.values(o||{}).forEach(x=>x&&x.oleh&&ver.add(namaOrang(x.oleh))));
  Object.values(V.cek||{}).forEach(c=>c&&c.oleh&&ver.add(namaOrang(c.oleh)));
  const dp=h.parsed&&h.parsed.dipilih;if(dp&&dp.oleh)ver.add(namaOrang(dp.oleh));const fin=V.final;
  return{unggah:namaOrang(h.parsed&&h.parsed.oleh),fisik:ff&&ff.oleh?namaOrang(ff.oleh):"",fin:fin?namaOrang(fin.oleh):"",finT:fin?fmtT(fin.t):"",terlibat:[...ver].join(", "),status:fin?"Terverifikasi":"Belum diverifikasi"}}
async function tombolFinal(h){const f=verFinal(h);
  if(f){if(!await konfirmasi({judul:`Batalkan verifikasi <em>${esc(h.nama)}</em>?`,pesan:`Diverifikasi oleh <b>${esc(namaOrang(f.oleh))}</b> · ${esc(fmtT(f.t))}. Status kembali menjadi belum diverifikasi.`,ok:"Ya, batalkan",jenis:"info"}))return;setFinal(h,false);render();toast("Verifikasi "+h.nama+" dibatalkan");return}
  const sisa=h.berkas.filter(sisaCek).length,rf=rataFisik(h);
  if(!await konfirmasi({judul:`Verifikasi nilai <em>${esc(h.nama)}</em>?`,pesan:`Nilai DA <b>${fmt(h.rata)}</b>${rf===null?" · nilai fisik <b>belum diisi</b>":` · fisik <b>${fmt(rf)}</b> · total <b>${fmt((rf+h.rata)/2)}</b>`}. Nama kamu (<b>${esc(namaOrang(siapa()))}</b>) dicatat sebagai verifikator.`,
    catatan:sisa||rf===null?[sisa?`Masih ada ${sisa} berkas yang perlu dicek.`:"",rf===null?"Nilai fisik belum diisi.":""].filter(Boolean).join(" ")+" Tetap verifikasi?":"",ok:"Ya, verifikasi",jenis:"info"}))return;
  setFinal(h,true);render();toast(h.nama+" diverifikasi")}
function setKoreksi(h,no,c,o){const V=verGet(h);bukaFinal(V,h);V.kor[no]=V.kor[no]||{};if(o)V.kor[no][c]=o;else{delete V.kor[no][c];if(!Object.keys(V.kor[no]).length)delete V.kor[no]}verSimpan(h)}
function setCek(h,no,on){const V=verGet(h);if(!on)bukaFinal(V,h);if(on)V.cek[no]={oleh:siapa(),t:new Date().toISOString()};else delete V.cek[no];verSimpan(h)}
const fmtT=t=>{try{return new Date(t).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}catch(e){return""}};
function dialogKoreksi(h,b,c){
  const k=kunciJab(h.jab)[b.no-1]||{},kor=b.kor[c],auto=kor?kor.auto:b.S[c],jw=JAWAB[c]?String(b.jaw[JAWAB[c]]||""):c==="Y"?b.jaw.uraian:"";
  const kunciTeks={X:k.kk,Y:k.uraian,Z:k.jumlah,AB:k.skka,AC:k.aktif,AD:k.inaktif,AE:k.nasib}[c]||"";
  const el=document.createElement("div");el.className="modal";
  el.innerHTML=`<div class="mbox sm" role="dialog" aria-modal="true"><div class="eyebrow">Koreksi nilai · ${esc(c)} ${esc(KOMP[c])}</div>
    <h2>${esc(h.nama)}</h2><p class="sub" style="font-size:13.5px;margin:0 0 14px">Berkas ${b.no} · ${esc(b.kkKunci)} · nilai otomatis <b>${fmt(auto)}</b> (${esc(kor?kor.autoD:b.D[c])})</p>
    ${kunciTeks||jw?`<div class="kv2">${kunciTeks?`<div><span>Kunci</span>${esc(kunciTeks)}</div>`:""}${jw?`<div><span>Jawaban peserta</span>${esc(jw)}</div>`:""}</div>`:""}
    <label class="mfield" style="max-width:none">Nilai<div class="qv">${[100,90,80,70,60,50,33,20].map(n=>`<button class="btn sm" data-q="${n}">${n}</button>`).join("")}<input id="kV" type="number" min="0" max="100" step="0.01" value="${kor?kor.v:auto}"></div></label>
    <label class="mfield" style="max-width:none">Alasan koreksi<input id="kA" value="${esc(kor?kor.alasan||"":"")}" placeholder="mis. sinonim yang diterima tim, salah ketik wajar"></label>
    ${kor?`<p class="sub" style="margin:-6px 0 0">Dikoreksi ${esc(kor.oleh||"")} · ${esc(fmtT(kor.t))}</p>`:""}
    <div class="mbar">${kor?`<button class="btn ghost" data-t="hapus">Kembalikan ke otomatis</button>`:""}<span style="flex:1"></span><button class="btn" data-t="batal">Batal</button><button class="btn pri" data-t="ok">Simpan koreksi</button></div></div>`;
  document.body.appendChild(el);
  const tutup=()=>{el.remove();document.removeEventListener("keydown",kd)},kd=e=>{if(e.key==="Escape")tutup();if(e.key==="Enter"&&e.target.tagName==="INPUT")el.querySelector("[data-t=ok]").click()};document.addEventListener("keydown",kd);
  el.onclick=e=>{if(e.target===el)tutup()};
  el.querySelectorAll("[data-q]").forEach(x=>x.onclick=()=>{el.querySelector("#kV").value=x.dataset.q;el.querySelector("#kA").focus()});
  el.querySelector("[data-t=batal]").onclick=tutup;
  const hp=el.querySelector("[data-t=hapus]");if(hp)hp.onclick=()=>{setKoreksi(h,b.no,c,null);tutup();render();toast("Nilai "+c+" berkas "+b.no+" kembali ke otomatis")};
  el.querySelector("[data-t=ok]").onclick=()=>{const v=Number(el.querySelector("#kV").value),a=el.querySelector("#kA").value.trim();
    if(!(v>=0&&v<=100)){el.querySelector("#kV").focus();return}if(!a){el.querySelector("#kA").focus();el.querySelector("#kA").placeholder="Alasan wajib diisi";return}
    setKoreksi(h,b.no,c,{v,alasan:a,oleh:siapa(),t:new Date().toISOString()});setCek(h,b.no,true);tutup();render();toast(`${h.nama}: ${c} berkas ${b.no} dikoreksi ${fmt(auto)} → ${fmt(v)}`)};
  setTimeout(()=>{const i=el.querySelector("#kV");i.focus();i.select()},0);
}
function cls(v){return v===null||v===undefined?"":v>=100?"s100":v<=20?"s20":"smid"}
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove("show"),3800)}

/* ================= LOAD ================= */
// Tebak jabatan peserta dari nama file, lalu dari isi file (sheet usul → Muda; kolom retensi/nasib terisi → Penyelia/Pertama)
function tebakJabatan(nama,p){
  const n=String(nama).toLowerCase().replace(/[_\-.]+/g," ");
  if(/\bahli\s*muda\b|\bmuda\b/.test(n))return{j:"muda",dasar:"nama file"};
  if(/\bahli\s*pertama\b|\bpertama\b|\bpenyelia\b/.test(n))return{j:"penyelia",dasar:"nama file"};
  if(/\bterampil\b|\bmahir\b|\bpelaksana\b/.test(n))return{j:"terampil",dasar:"nama file"};
  if(p.usul&&Object.values(p.usul).some(u=>u&&Object.keys(u).length))return{j:"muda",dasar:"ada daftar usul pindah/musnah/serah"};
  if((p.db||[]).some(r=>r.aktif||r.inaktif||r.nasib))return{j:"penyelia",dasar:"kolom retensi/nasib akhir terisi",lemah:true};
  if((p.db||[]).length)return{j:"terampil",dasar:"hanya sampai SKKA",lemah:true};
  return null;
}
function dialogJabatan(beda){
  return new Promise(res=>{
    const el=document.createElement("div");el.className="modal";
    el.innerHTML=`<div class="mbox" role="dialog" aria-modal="true"><div class="eyebrow">Periksa jabatan</div><h2>${beda.length} file sepertinya <em>bukan ${esc(JAB[JAKTIF].label)}</em>.</h2>
      <p class="sub" style="font-size:13.5px;margin:0 0 14px">Kunci dan pembagi nilai berbeda per jabatan. Pilih jabatan tiap file sebelum dinilai.</p>
      <div class="tw" style="max-height:52vh"><table><thead><tr><th>File</th><th>Terdeteksi</th><th>Nilai sebagai</th></tr></thead><tbody>${beda.map((x,i)=>`<tr><td><b>${esc(x.f.name)}</b></td><td>${esc(JAB[x.t.j].label)}<div class="sub">dari ${esc(x.t.dasar)}</div></td>
        <td><select data-i="${i}" style="min-width:200px">${Object.keys(JAB).map(j=>`<option value="${j}" ${j===x.t.j?"selected":""}>${JAB[j].label}${j===JAKTIF?" (tab aktif)":""}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>
      <div class="mbar"><button class="btn ghost" data-t="tetap">Semua tetap ${esc(JAB[JAKTIF].label)}</button><span style="flex:1"></span><button class="btn" data-t="batal">Batal</button><button class="btn pri" data-t="ok">Lanjutkan</button></div></div>`;
    document.body.appendChild(el);
    const tutup=v=>{el.remove();res(v)};
    el.querySelector("[data-t=batal]").onclick=()=>tutup(null);
    el.querySelector("[data-t=tetap]").onclick=()=>tutup(beda.map(()=>JAKTIF));
    el.querySelector("[data-t=ok]").onclick=()=>tutup([...el.querySelectorAll("select[data-i]")].map(s=>s.value));
    el.querySelector("[data-t=ok]").focus();
  });
}
// ---------- file ganda: ambil versi terbaru ----------
// "Nama.xlsx", "Nama (1).xlsx", "Nama - Copy.xlsx", "Nama - Salinan (2).xlsx" dianggap file yang sama
const POLA_SALINAN=/(\s*[-_]?\s*(\(\d+\)|\bcopy\b|\bsalinan\b|\bkopi\b))+\s*$/i;
function dasarFile(n){return String(n).replace(/\.[^.]+$/,"").replace(POLA_SALINAN,"").replace(/[_\s]+/g," ").trim().toLowerCase()}
function noSalinan(n){const b=String(n).replace(/\.[^.]+$/,"").trim();const m=b.match(/\((\d+)\)\s*$/);return m?+m[1]:/(copy|salinan|kopi)\s*$/i.test(b)?1:0}
// a lebih baru dari b? pakai tanggal ubah file; bila sama/tidak ada, pakai nomor salinan; seri → a (yang baru diunggah) menang
function versiLebihBaru(a,b){if(a.tgl&&b.tgl&&a.tgl!==b.tgl)return a.tgl>b.tgl;return noSalinan(a.file)>=noSalinan(b.file)}
// Versi lain disimpan di parsed.versiLain [{file,tgl,diunggah,oleh,p}]; parsed.dipilih = {oleh,t,file} bila verifikator sudah memilih
const versiBersih=p=>{const o={...(p||{})};delete o.versiLain;delete o.dipilih;delete o.adaBaru;return o};
function isiSama(p,q){const t=o=>JSON.stringify({...versiBersih(o),tgl:0,identitas:0,diunggah:0,oleh:0});return t(p)===t(q)}
function versiDari(file,p){const b=versiBersih(p);return{file,tgl:b.tgl||0,diunggah:b.diunggah||0,oleh:b.oleh||"",p:b}}
// tambah versi ke p; dilewati bila isinya sama persis dengan versi yang dipakai atau versi lain yang sudah ada
function tambahVersi(p,v){if(isiSama(p,v.p))return false;const L=p.versiLain=p.versiLain||[];if(L.some(u=>isiSama(u.p,v.p)))return false;L.push(v);return true}
function semuaVersi(file,p){return[versiDari(file,p),...(p.versiLain||[])]}
let VSIMPAN=0;
function saringGanda(list,kunciDari){const grup=new Map(),keluar=new Set();
  list.forEach(x=>{const k=kunciDari(x);if(!k)return;if(!grup.has(k))grup.set(k,[]);grup.get(k).push(x)});
  grup.forEach(g=>{if(g.length<2)return;const v=x=>({file:x.f.name,tgl:x.p.tgl});
    let top=g[0];g.forEach(x=>{if(x!==top&&versiLebihBaru(v(x),v(top))&&!(noSalinan(x.f.name)===noSalinan(top.f.name)&&x.p.tgl===top.p.tgl))top=x});
    g.forEach(x=>{if(x===top)return;keluar.add(x);
      const n=semuaVersi(x.f.name,x.p).filter(u=>tambahVersi(top.p,u)).length;
      if(n){VSIMPAN++;gagal.push([x.f.name,`File ganda — dipakai versi terbaru ${top.f.name}; file ini disimpan sebagai versi lain dan bisa dipilih verifikator`])}
      else gagal.push([x.f.name,`Isi sama persis dengan ${top.f.name} — dilewati`])})});
  return list.filter(x=>!keluar.has(x))}
// ---------- pilih versi (verifikator) ----------
async function simpanPesertaBaru(lama,p,file){
  const ko=fKey(lama),kn=lama.jab+"|"+file,sama=isiSama(lama.parsed,p);
  if(ko!==kn){if(FISIK[ko]&&!FISIK[kn])FISIK[kn]=FISIK[ko];if(sama&&VER[ko]&&!VER[kn])VER[kn]=VER[ko]}
  else if(!sama)delete VER[kn];
  const h2=nilaiParsed(p,file,lama.jab),d=typeof pesertaDari==="function"?pesertaDari(lama):null;
  semua=semua.map(o=>o===lama?h2:o);
  if(window.ONLINE){await ONL.simpanPeserta(h2);if(ko!==kn){if(FISIK[kn])ONL.simpanFisik(h2,FISIK[kn]);if(VER[kn])ONL.simpanVer(h2,VER[kn]);await ONL.hapusSatu(lama)}else if(!sama)ONL.simpanVer(h2,{kor:{},cek:{}})}
  if(ko!==kn){delete VER[ko];delete FISIK[ko];if(FSEL===ko)FSEL=kn}
  if(!window.ONLINE){try{localStorage.setItem(VKEY,JSON.stringify(VER))}catch(e){}simpanFisik()}
  if(d&&ko!==kn)hubungkan(d,file,lama.jab);
  return{h2,sama}}
async function pakaiVersi(h,i){const L=h.parsed.versiLain||[],v=L[i];if(!v)return;
  const p={...v.p,versiLain:[...L.filter((_,j)=>j!==i),versiDari(h.file,h.parsed)],dipilih:{oleh:siapa(),t:new Date().toISOString(),file:v.file}};
  const r=await simpanPesertaBaru(h,p,v.file);render();toast(`${r.h2.nama}: dipakai versi ${v.file} (rata DA ${fmt(r.h2.rata)})`+(r.sama?"":" · koreksi versi sebelumnya tidak dibawa"));return r.h2}
async function tetapkanVersi(h,on){const p={...h.parsed};if(on)p.dipilih={oleh:siapa(),t:new Date().toISOString(),file:h.file};else delete p.dipilih;delete p.adaBaru;
  const h2=nilaiParsed(p,h.file,h.jab);semua=semua.map(o=>o===h?h2:o);if(window.ONLINE)await ONL.simpanPeserta(h2);render();toast(on?`${h.nama}: versi ${h.file} ditetapkan`:`${h.nama}: pilihan versi dibatalkan`);return h2}
async function hapusVersi(h,i){const L=(h.parsed.versiLain||[]).slice(),v=L[i];if(!v)return;
  if(!await konfirmasi({judul:`Hapus versi <em>${esc(v.file)}</em>?`,pesan:`Versi ini dibuang dari ${esc(h.nama)}. Versi yang sedang dipakai tidak berubah.`,ok:"Ya, hapus versi"}))return h;
  L.splice(i,1);const p={...h.parsed,versiLain:L};if(!L.length)delete p.adaBaru;const h2=nilaiParsed(p,h.file,h.jab);semua=semua.map(o=>o===h?h2:o);if(window.ONLINE)await ONL.simpanPeserta(h2);render();toast("Versi "+v.file+" dihapus");return h2}
const fmtTgl=t=>t?new Date(t).toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"–";
function dialogVersi(h){
  const el=document.createElement("div");el.className="modal";document.body.appendChild(el);
  const tutup=()=>{el.remove();document.removeEventListener("keydown",kd)},kd=e=>{if(e.key==="Escape")tutup()};document.addEventListener("keydown",kd);
  el.onclick=e=>{if(e.target===el)tutup()};
  const gambar=()=>{const L=h.parsed.versiLain||[],dp=h.parsed.dipilih,K=kunciJab(h.jab),d=typeof pesertaDari==="function"?pesertaDari(h):null;
    const baris=[{h,i:-1,v:versiDari(h.file,h.parsed)},...L.map((v,i)=>({h:nilaiParsed(v.p,v.file,h.jab),i,v}))];
    const top=Math.max(...baris.map(b=>b.h.rata));
    el.innerHTML=`<div class="mbox" role="dialog" aria-modal="true" style="max-width:980px"><div class="eyebrow">Versi file jawaban · ${esc(JAB[h.jab].label)}</div>
      <h2>${esc(d?d.nama:h.nama)}</h2>
      <p class="sub" style="font-size:13.5px;margin:0 0 12px">${dp?`Versi dipakai <b>ditetapkan</b> oleh ${esc(String(dp.oleh).split("@")[0])} · ${esc(fmtT(dp.t))}.`:`Versi dipakai dipilih otomatis (file terbaru). Pilih versi lain bila perlu, atau tetapkan versi ini.`}${h.parsed.adaBaru?` <span class="pill warn">ada versi baru setelah ditetapkan</span>`:""}</p>
      <div class="tw"><table><thead><tr><th>File</th><th>Tanggal file</th><th>Diunggah</th>${K.map(k=>`<th class="n">DA ${k.no}<div class="sub">${esc(k.kk)}</div></th>`).join("")}<th class="n">Rata DA</th><th></th></tr></thead><tbody>
      ${baris.map(b=>`<tr${b.i<0?' style="background:var(--green-bg)"':""}><td><b>${esc(b.v.file)}</b>${b.i<0?' <span class="pill ok">dipakai</span>':""}${b.h.rata===top&&baris.length>1?' <span class="pill no">tertinggi</span>':""}${b.v.oleh?`<div class="sub">diunggah ${esc(String(b.v.oleh).split("@")[0])}</div>`:""}</td>
        <td class="sub">${esc(fmtTgl(b.v.tgl))}</td><td class="sub">${esc(fmtTgl(b.v.diunggah))}</td>
        ${b.h.berkas.map(x=>`<td class="n"><span class="sc ${cls(x.da)}">${fmt(x.da)}</span></td>`).join("")}<td class="n big">${fmt(b.h.rata)}</td>
        <td style="white-space:nowrap">${b.i<0?(dp?`<button class="btn sm ghost" data-a="lepas">Batalkan penetapan</button>`:`<button class="btn sm" data-a="tetap">Tetapkan versi ini</button>`):`<button class="btn sm pri" data-a="pakai" data-i="${b.i}">Pakai versi ini</button> <button class="hpb" data-a="hapus" data-i="${b.i}" title="Buang versi ini">Hapus</button>`}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="cnote info" style="margin-top:12px">Memilih versi lain akan menetapkannya sebagai versi dipakai, sehingga unggahan berikutnya tidak menggantinya otomatis. Nilai fisik ikut pindah; koreksi penilai ikut pindah hanya bila isi jawabannya sama.</div>
      <div class="mbar"><span style="flex:1"></span><button class="btn" data-a="tutup">Tutup</button></div></div>`;
    el.querySelectorAll("[data-a]").forEach(x=>x.onclick=async()=>{const a=x.dataset.a,i=+x.dataset.i;
      if(a==="tutup")return tutup();
      if(a==="pakai")h=await pakaiVersi(h,i)||h;
      if(a==="tetap"||a==="lepas")h=await tetapkanVersi(h,a==="tetap");
      if(a==="hapus")h=await hapusVersi(h,i);
      if(!h.parsed.versiLain||!h.parsed.versiLain.length&&a==="hapus")return tutup();
      gambar()})};
  gambar()}
async function muat(list){
  if(!kunciJab(JAKTIF).length){toast("Upload kunci jawaban (file master) dulu.");return}
  const files=[...list].filter(f=>/\.xls[xm]?$/i.test(f.name)&&!f.name.startsWith("~$"));
  if(!files.length){toast("Tidak ada file Excel yang dipilih.");return}
  VIEW="muat";render();const pg=$("prog"),bar=pg&&pg.querySelector("i"),lbl=$("progl");
  if(pg)pg.style.display="block";
  let baca=[];let skip=0;VSIMPAN=0;
  for(let i=0;i<files.length;i++){const f=files[i];
    try{const wb=XLSX.read(await f.arrayBuffer(),{type:"array"});
      if(wb.SheetNames.some(n=>/^MasterPraktik/i.test(n))){gagal.push([f.name,"File master/kunci, dilewati. Pakai tombol Upload kunci jawaban."]);skip++;continue}
      const p=parseWb(wb);
      // bukan file jawaban ujian praktik (tidak ada sheet DAFTAR BERKAS dengan kolom kode klasifikasi) → dilewati
      if(!p.db.length&&p.catatan.some(c=>/DAFTAR BERKAS tidak ditemukan/.test(c))){gagal.push([f.name,"Bukan file jawaban ujian praktik (tidak ada sheet DAFTAR BERKAS dengan kolom Kode Klasifikasi) — dilewati"]);skip++;continue}
      p.identitas=bacaIdentitas(wb);p.tgl=f.lastModified||0;p.diunggah=Date.now();p.oleh=siapa();baca.push({f,p,t:tebakJabatan(f.name,p)});
    }catch(e){gagal.push([f.name,e.message]);skip++}
    if(bar){bar.style.width=(100*(i+1)/files.length)+"%";lbl.textContent=`Membaca ${i+1} dari ${files.length} file…`}
    if(i%5===4)await new Promise(r=>setTimeout(r,0));
  }
  // file ganda dalam satu unggahan (mis. "Nama.xlsx" dan "Nama (1).xlsx") → ambil versi terbaru
  {const n0=baca.length;baca=saringGanda(baca,x=>dasarFile(x.f.name));skip+=n0-baca.length-VSIMPAN}
  let jabOf,pesertaOf=()=>null;
  if(DAFTAR.length){
    // ada daftar peserta: cocokkan tiap file ke daftar; jabatan ikut tujuan jabatan di daftar
    baca.forEach(x=>{x.m=cocokkanFile(x.f.name,x.p)});
    // dua file berbeda nama yang cocok ke peserta yang sama → ambil versi terbaru
    {const n0=baca.length,v0=VSIMPAN;baca=saringGanda(baca,x=>x.m.d);skip+=n0-baca.length-(VSIMPAN-v0)}
    let hasil=baca.map(x=>({d:x.m.d,jab:x.m.d&&x.m.d.jab?x.m.d.jab:(x.t?x.t.j:JAKTIF)}));
    if(baca.some(x=>!x.m.d||!x.m.d.jab)){hasil=await dialogCocok(baca);if(!hasil){VIEW="muat";render();toast("Upload dibatalkan");return}}
    jabOf=x=>hasil[baca.indexOf(x)].jab;pesertaOf=x=>hasil[baca.indexOf(x)].d;
  }else{
  // tanpa daftar: tebak jabatan (deteksi lemah dari isi kolom hanya dipakai bila Muda/Penyelia diunggah di tab Terampil, atau Terampil di tab Muda)
  const beda=baca.filter(x=>x.t&&x.t.j!==JAKTIF&&(!x.t.lemah||JAKTIF==="terampil"||x.t.j==="terampil"&&JAKTIF==="muda"));
  let pilih=beda.map(()=>JAKTIF);
  if(beda.length){pilih=await dialogJabatan(beda);if(!pilih){VIEW="muat";render();toast("Upload dibatalkan");return}}
  jabOf=x=>{const i=beda.indexOf(x);return i>=0?pilih[i]:JAKTIF};
  }
  const per={};let ok=0,ganti=0;
  for(const x of baca){const jab=jabOf(x),nf=x.f.name,dk=dasarFile(nf);let d=pesertaOf(x);
    if(!kunciJab(jab).length){gagal.push([nf,"Kunci "+JAB[jab].label+" belum ada"]);skip++;continue}
    // file peserta yang sama yang sudah dimuat sebelumnya (nama sama, salinan "(1)", atau file peserta daftar yang sama)
    const lama=semua.filter(h=>h.file===nf||dasarFile(h.file)===dk||(d&&d.file&&h.file===d.file));
    const baruV={file:nf,tgl:x.p.tgl},dikunci=lama.find(h=>h.parsed&&h.parsed.dipilih),lebihBaru=lama.find(h=>!versiLebihBaru(baruV,{file:h.file,tgl:h.parsed&&h.parsed.tgl}));
    const tetap=dikunci||lebihBaru;
    if(tetap){ // versi yang dipakai tetap; file ini disimpan sebagai versi lain supaya bisa dipilih verifikator
      const n=semuaVersi(nf,x.p).filter(u=>tambahVersi(tetap.parsed,u)).length;
      if(!n){gagal.push([nf,`Isi sama persis dengan ${tetap.file} yang sudah dimuat — dilewati`]);skip++;continue}
      if(dikunci)tetap.parsed.adaBaru=true;
      const h2=nilaiParsed(tetap.parsed,tetap.file,tetap.jab);semua=semua.map(o=>o===tetap?h2:o);if(window.ONLINE)await ONL.simpanPeserta(h2);VSIMPAN++;
      gagal.push([nf,dikunci?`Disimpan sebagai versi lain dari ${tetap.file} — versi yang dipilih verifikator tetap dipakai`:`Lebih lama dari ${tetap.file} — disimpan sebagai versi lain, bisa dipilih verifikator`]);continue}
    const kn=jab+"|"+nf,pindah=[];
    for(const o of lama){const ko=fKey(o);semuaVersi(o.file,o.parsed).forEach(u=>tambahVersi(x.p,u));if(ko===kn)continue;
      if(!d){const d0=DAFTAR.find(z=>z.file===o.file);if(d0)d=d0}
      // nilai fisik ikut pindah (berkas fisiknya sama); koreksi ikut pindah hanya bila isi jawaban tidak berubah
      if(FISIK[ko]&&o.jab===jab&&!FISIK[kn])FISIK[kn]=FISIK[ko];
      const sama=isiSama(o.parsed,x.p);if(sama&&VER[ko]&&!VER[kn])VER[kn]=VER[ko];
      if(!sama&&VER[ko]&&Object.values(VER[ko].kor||{}).some(v=>Object.keys(v||{}).length))gagal.push([nf,`Menggantikan ${o.file}. Isi jawaban berubah, jadi koreksi penilai pada file lama tidak dibawa — cek ulang.`]);
      pindah.push(o)}
    const h=nilaiParsed(x.p,nf,jab);
    semua=semua.filter(o=>!pindah.includes(o)&&fKey(o)!==kn);semua.push(h);ok++;per[jab]=(per[jab]||0)+1;
    if(window.ONLINE){await ONL.simpanPeserta(h);if(pindah.length){if(FISIK[kn])ONL.simpanFisik(h,FISIK[kn]);if(VER[kn])ONL.simpanVer(h,VER[kn])}}
    for(const o of pindah){const ko=fKey(o);if(window.ONLINE)await ONL.hapusSatu(o);delete VER[ko];delete FISIK[ko];if(FSEL===ko)FSEL=kn;ganti++}
    if(pindah.length&&!window.ONLINE){try{localStorage.setItem(VKEY,JSON.stringify(VER))}catch(e){}simpanFisik()}
    if(d)hubungkan(d,nf,jab);
  }
  if(ganti)lepasYangHilang();
  const ke=Object.entries(per).map(([j,n])=>n+" ke "+JAB[j].label).join(", ");
  if(per[JAKTIF]===undefined&&Object.keys(per).length===1)JAKTIF=Object.keys(per)[0];
  toast((ok||!VSIMPAN?`${ok} peserta dimuat${ke?" ("+ke+")":""}`:"Tidak ada peserta baru")+(ganti?` · ${ganti} file lama diganti versi terbaru (yang lama tetap tersimpan sebagai versi lain)`:"")+(VSIMPAN?` · ${VSIMPAN} file disimpan sebagai versi lain`:"")+(skip?` · ${skip} file dilewati (lihat Catatan)`:""));
  VIEW="rekap";render();
}
// Kunci per jabatan: tiap jabatan dari sheet MasterPraktik…-nya sendiri (4 berkas, kolom A–N) + notes (comment) sel di sheet itu.
var KUNCI_SHEET="",KUNCI_NOTES=[];
function sinkronJabatan(){KUNCI=kunciJab(JAKTIF);const m=KJ_META[JAKTIF]||{};KUNCI_SHEET=m.sheet||"";KUNCI_NOTES=m.notes||[]}
// Kolom kunci dicari dari teks judul (baris judul bisa 1–2 baris); kalau judul tidak dikenali, pakai posisi baku A–P.
const KOLPOLA=[["uPembeda",/pembeda/i],["uKegiatan",/unsur.*kegiatan|^kegiatan\b/i],["uObjek",/unsur.*objek|^objek\b/i],["uSubjek",/unsur.*subjek|^subjek\b/i],["unsurO",/unsur.*(kegiatan|inti)|kegiatan\s*\/\s*inti/i],["unsurP",/unsur.*subjek|subjek\s*wajib/i],["item",/item/i],["skka",/skka|keamanan/i],["kk",/kode\s*klasifikasi|\bkka\b/i],["indeks",/^indeks/i],["uraian",/uraian/i],["kurun",/kurun/i],["jumlah",/^jumlah/i],["inaktif",/in\s*-?\s*aktif/i],["aktif",/aktif/i],["nasib",/nasib|status\s*akhir|keterangan\s*akhir/i],["pindah",/pindah/i],["musnah",/musnah/i],["serah",/serah/i],["no",/^no\.?$/i]];
const KOL_BAKU={no:0,kk:1,indeks:2,uraian:3,kurun:4,jumlah:5,skka:6,aktif:7,inaktif:8,nasib:9,pindah:10,musnah:11,serah:12,item:13,uPembeda:14,uKegiatan:15,uObjek:16,uSubjek:17};
function petaKolom(g){
  const isNo=v=>/^\d+$/.test(String(v??"").trim());
  for(let r=0;r<Math.min(g.length,12);r++){
    const a=g[r]||[],nx=g[r+1]||[],dua=!isNo(nx[0]);
    const w=Math.max(a.length,dua?nx.length:0);
    const labels=Array.from({length:w},(_,c)=>(String(a[c]??"")+" "+(dua?String(nx[c]??""):"")).replace(/\s+/g," ").trim());
    const pendek=l=>l&&l.length<=45;
    if(!labels.some(l=>pendek(l)&&/kode\s*klasifikasi|\bkka\b/i.test(l))||!labels.some(l=>pendek(l)&&/uraian/i.test(l)))continue;
    const col={},used=new Set();
    KOLPOLA.forEach(([f,re])=>{const c=labels.findIndex((l,i)=>!used.has(i)&&pendek(l)&&re.test(l));if(c>=0){col[f]=c;used.add(c)}});
    if(Object.keys(col).length<4)continue;
    if(col.no===undefined)col.no=0;
    return{col,mulai:r+(dua?2:1),judul:true};
  }
  return{col:KOL_BAKU,mulai:4,judul:false};
}
function bacaSheetKunci(ws){
  const g=grid(ws),k=[],cacat=[],P=petaKolom(g),C=P.col;
  const s=(r,f)=>C[f]===undefined?"":String((g[r]||[])[C[f]]??"").trim();
  for(let r=P.mulai;r<g.length;r++){
    const no=Number(s(r,"no")),adaIsi=["kk","indeks","uraian","kurun","jumlah","skka","aktif","inaktif","nasib"].some(f=>s(r,f));
    if(!no){continue}
    if(!s(r,"kk")||!s(r,"uraian")){if(adaIsi)cacat.push({baris:r+1,no,msg:"baris "+(r+1)+": "+(!s(r,"kk")?"kode klasifikasi":"uraian")+" kosong, berkas ini dilewati"});continue}
    if(k.some(x=>x.no===no)){cacat.push({baris:r+1,no,msg:"baris "+(r+1)+": nomor berkas "+no+" dobel"});continue}
    const o={no,kk:s(r,"kk"),indeks:s(r,"indeks"),uraian:s(r,"uraian").replace(/\s+/g," "),kurun:s(r,"kurun"),jumlah:s(r,"jumlah"),skka:s(r,"skka").replace(/\s+/g," "),aktif:s(r,"aktif").replace(/\s+/g," "),inaktif:s(r,"inaktif").replace(/\s+/g," "),nasib:s(r,"nasib").replace(/\s+/g," "),pindah:s(r,"pindah"),musnah:s(r,"musnah"),serah:s(r,"serah"),itemKunci:s(r,"item"),baris:r+1};
    const L=[["pembeda",s(r,"uPembeda")],["kegiatan",s(r,"uKegiatan")],["objek",s(r,"uObjek")],["subjek",s(r,"uSubjek")]].filter(x=>x[1]);
    const uO=s(r,"unsurO"),uP=s(r,"unsurP");
    if(L.length){o.unsurSimpan=L.map(([l,v])=>l+": "+v.replace(/\n+/g," | ").replace(/\s*[;,]\s*/g," | ").toLowerCase()).join("\n");o.unsurTemplate=true}
    else if(uO){o.unsurSimpan="kegiatan: "+uO.replace(/\n+/g," | ")+(uP?"\nsubjek: "+uP.replace(/\n+/g," | "):"");o.unsurTemplate=true}
    k.push(o);
  }
  const notes=[];
  Object.keys(ws).filter(a=>a[0]!=="!"&&ws[a]&&ws[a].c&&ws[a].c.length).forEach(a=>{const d=XLSX.utils.decode_cell(a);let judul="";for(let r=Math.min(d.r,6);r>=0;r--){const v=g[r]&&String(g[r][d.c]||"").trim();if(v){judul=v;break}}
    notes.push({sel:a,kol:XLSX.utils.encode_col(d.c),judul,teks:ws[a].c.map(x=>String(x.t||"").replace(/^[^:\n]{1,40}:\s*\n/,"").trim()).join("\n")})});
  notes.sort((x,y)=>XLSX.utils.decode_cell(x.sel).c-XLSX.utils.decode_cell(y.sel).c||XLSX.utils.decode_cell(x.sel).r-XLSX.utils.decode_cell(y.sel).r);
  return{k,notes,cacat,kolom:P.judul?Object.fromEntries(Object.entries(C).map(([f,c])=>[f,XLSX.utils.encode_col(c)])):null};
}
// Baca kunci tiap jabatan dari sheet masing-masing → {jab:{terampil:{k,sheet,notes,pinjam,cacat},…}, warn:[…]}
function bacaKunciMaster(wb){
  const names=wb.SheetNames;
  if(!names.some(n=>/^MasterPraktik/i.test(n)))throw new Error("file ini bukan master/template kunci (tidak ada sheet MasterPraktik…). Kemungkinan ini file jawaban peserta. Unduh template kunci bila perlu.");
  const cari=j=>{for(const re of JAB_SHEET[j].re){const n=names.find(x=>/^MasterPraktik/i.test(x)&&re.test(x))||names.find(x=>/praktik/i.test(x)&&re.test(x));if(n)return n}return null};
  const jab={},kosong=[];
  Object.keys(JAB_SHEET).forEach(j=>{const sn=cari(j);if(!sn)return;const r=bacaSheetKunci(wb.Sheets[sn]);if(r.k.length)jab[j]={k:r.k,sheet:sn,notes:r.notes,cacat:r.cacat,kolom:r.kolom};else kosong.push({j,sn,cacat:r.cacat})});
  if(!Object.keys(jab).length)throw new Error("tidak ada berkas kunci yang terisi (kode klasifikasi + uraian) di sheet MasterPraktik mana pun");
  const cad=jab.terampil||jab.penyelia||jab.muda;
  Object.keys(JAB_SHEET).forEach(j=>{if(!jab[j]){const ks=kosong.find(x=>x.j===j);jab[j]={k:JSON.parse(JSON.stringify(cad.k)),sheet:cad.sheet,notes:cad.notes,pinjam:true,cacat:ks?ks.cacat:[],sheetKosong:ks?ks.sn:null}}});
  return{jab,warn:[]};
}
// Validasi isi kunci per jabatan. error = kunci ditolak; peringatan = boleh dipakai setelah dicek.
const YA_RE=/^(ya|y|v|√|✓|x|1|true)$/i,TIDAK_RE=/^(tidak|t|n|no|-|0|false)$/i;
function validasiKunci(m){
  const out={};
  Object.keys(JAB_SHEET).forEach(j=>{
    const x=m.jab[j],E=[],W=[];out[j]={E,W};
    (x.cacat||[]).forEach(c=>E.push(c.msg));
    if(x.pinjam){W.push(x.sheetKosong?"Sheet "+x.sheetKosong+" kosong":"Sheet "+JAB_SHEET[j].label+" tidak ada");W.push("Sementara memakai kunci dari "+x.sheet+". Isi sheet jabatan ini bila kuncinya berbeda.");return}
    if(x.k.length!==4)W.push("Berisi "+x.k.length+" berkas (biasanya 4). Nilai DA dibagi "+x.k.length+".");
    const kkSeen={};
    x.k.forEach(k=>{
      const t="Berkas "+k.no+" ("+(k.kk||"–")+"): ",kk=normKK(k.kk);
      if(!/^[A-Z]{2}(\.\d{2}){1,3}$/.test(kk))E.push(t+"kode klasifikasi \""+k.kk+"\" tidak berformat XX.00.00");
      if(kkSeen[kk])E.push(t+"kode klasifikasi sama dengan berkas "+kkSeen[kk]+" — berkas peserta dicocokkan lewat kode ini");kkSeen[kk]=k.no;
      if(k.uraian.length<12)W.push(t+"uraian sangat pendek (\""+k.uraian+"\")");
      if(!k.indeks&&!k.unsurSimpan)W.push(t+"indeks kosong — unsur uraian disusun dari uraian, cek di menu Kunci & rules");
      if(!/\d{4}/.test(k.kurun))W.push(t+"kurun waktu \""+(k.kurun||"kosong")+"\" tidak memuat tahun (dipakai untuk usul)");
      if(!pasangJumlah(k.jumlah).length)E.push(t+"jumlah \""+(k.jumlah||"kosong")+"\" tidak terbaca. Contoh: 3 item/1 Folder/1 Berkas");
      else if(!/\d+\s*item/i.test(k.jumlah))W.push(t+"jumlah tidak memuat 'item' — penilaian fisik T memakai 3 item");
      if(!tingkatSKKA(k.skka))E.push(t+"SKKA \""+(k.skka||"kosong")+"\" tidak dikenali (Biasa/Terbuka, Terbatas, Rahasia, Sangat Rahasia)");
      if(j!=="terampil"){
        [["aktif",k.aktif],["inaktif",k.inaktif]].forEach(([n,v])=>{
          if(!String(v||"").trim())E.push(t+"retensi "+n+" kosong");
          else if(!jangka(v)&&/\d/.test(String(v)))E.push(t+"retensi "+n+" \""+v+"\" tidak memuat angka + tahun/bulan yang terbaca");
          else if(retKondisi(v))W.push(t+"retensi "+n+" berupa kondisi (\""+String(v).trim()+"\") — jawaban benar bila menyebut kondisi yang sama tanpa angka (mis. selama/sampai … berlaku); jawaban berangka dinilai 20");});
        if(!jenisNasib(k.nasib))E.push(t+"nasib akhir \""+(k.nasib||"kosong")+"\" tidak dikenali (Musnah / Permanen / Dinilai kembali)");
      }
      if(j==="muda")["pindah","musnah","serah"].forEach(u=>{const v=String(k[u]||"").trim();if(v&&!YA_RE.test(v)&&!TIDAK_RE.test(v))E.push(t+"usul "+u+" \""+v+"\" harus Ya/Tidak atau kosong")});
      if(k.unsurTemplate&&!parseUnsur(k.unsurSimpan).length)E.push(t+"unsur uraian (kolom O) tidak terbaca");
    });
  });
  return out;
}
// Dialog pratinjau + hasil validasi sebelum kunci dipakai
function dialogKunci(m,fname){
  return new Promise(res=>{
    const V=validasiKunci(m),nE=Object.values(V).reduce((a,v)=>a+v.E.length,0),nW=Object.values(V).reduce((a,v)=>a+v.W.length,0);
    const a=String(fname).match(/angkatan[_\s-]*([ivxlc]+|\d+)/i);
    const el=document.createElement("div");el.className="modal";
    el.innerHTML=`<div class="mbox" role="dialog" aria-modal="true"><div class="eyebrow">Periksa kunci jawaban</div>
      <h2>${nE?`Kunci <em>belum valid</em>.`:`Kunci <em>siap dipakai</em>.`}</h2>
      <p class="sub" style="font-size:13.5px;margin:0 0 14px">${esc(fname)} · ${nE?`<b style="color:var(--red)">${nE} kesalahan</b> harus diperbaiki di Excel lalu unggah ulang`:"tidak ada kesalahan format"}${nW?` · <b style="color:var(--amber)">${nW} peringatan</b> perlu dicek`:""}</p>
      ${window.ONLINE&&!nE?(()=>{const kini=ONL.angkatanKini(),saran=a?"Angkatan "+a[1].toUpperCase():"";return`<div class="mmode">
        <label class="mopt"><input type="radio" name="mMode" value="baru" ${kini&&ONL.kunciKosong()?"":"checked"}><span><b>Angkatan baru</b><span class="sub">Kunci ini membuka angkatan baru dengan daftar peserta, nilai, dan verifikasi sendiri. Angkatan lain tidak berubah.</span>
          <span class="mfield" style="margin:8px 0 0">Nama angkatan<input id="mAng" value="${esc(saran)}" placeholder="mis. Kejaksaan Angkatan IV"></span></span></label>
        ${kini?`<label class="mopt"><input type="radio" name="mMode" value="perbarui" ${ONL.kunciKosong()?"checked":""}><span><b>${ONL.kunciKosong()?`Pakai untuk “${esc(kini)}”`:`Perbarui kunci “${esc(kini)}”`}</b><span class="sub">Untuk memperbaiki kunci angkatan yang sedang dibuka. Peserta, nilai fisik, koreksi, dan verifikasi tetap; nilai daftar arsip dihitung ulang dengan kunci baru.</span></span></label>`:""}</div>`})():""}
      <div class="mjab">${Object.keys(JAB_SHEET).map(j=>{const x=m.jab[j],v=V[j];return`<div class="mj ${v.E.length?"bad":v.W.length?"warn":"ok"}">
        <div class="mjh"><b>${esc(JAB[j].label)}</b><span class="pill ${v.E.length?"bad":v.W.length?"warn":"ok"}">${v.E.length?v.E.length+" kesalahan":v.W.length?v.W.length+" peringatan":"valid"}</span></div>
        <div class="sub">sheet ${esc(x.pinjam?(x.sheetKosong||JAB_SHEET[j].label+" (tidak ada)"):x.sheet)}${x.kolom&&!x.pinjam?` · kolom terbaca: KKA ${x.kolom.kk}, indeks ${x.kolom.indeks||"–"}, uraian ${x.kolom.uraian}, jumlah ${x.kolom.jumlah||"–"}, SKKA ${x.kolom.skka||"–"}${j!=="terampil"?`, retensi ${x.kolom.aktif||"–"}/${x.kolom.inaktif||"–"}, nasib ${x.kolom.nasib||"–"}`:""}`:""}</div>
        ${x.pinjam?"":`<table class="mt"><tbody>${x.k.map(k=>`<tr><td><b>${k.no}</b></td><td><b>${esc(k.kk)}</b></td><td>${esc(k.uraian)}<div class="unsurp">${unsurChip(k.unsurSimpan||unsurBawaan(k))}<span class="sub">${k.unsurTemplate?"dari template":"disusun otomatis"}</span></div></td><td>${esc(k.jumlah)}</td><td>${esc(k.skka)}</td>${j!=="terampil"?`<td>${esc(k.aktif)} / ${esc(k.inaktif)}</td><td>${esc(k.nasib)}</td>`:""}${j==="muda"?(()=>{const u=statusUsul(k,usulEksplisit(x.k));return`<td class="sub" style="white-space:nowrap">usul: ${["pindah","musnah","serah"].filter(z=>u[z]).join(", ")||"–"}<br>(${u.sumber==="master"?"dari kolom usul master":"diturunkan dari nasib akhir"})</td>`})():""}</tr>`).join("")}</tbody></table>`}
        ${v.E.length?`<ul class="ml bad">${v.E.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
        ${v.W.length?`<ul class="ml warn">${v.W.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}</div>`}).join("")}</div>
      <div class="mbar"><button class="btn ghost" data-t="tpl">Unduh template kunci</button><span style="flex:1"></span><button class="btn" data-t="batal">${nE?"Tutup":"Batal"}</button>${nE?"":`<button class="btn pri" data-t="ok">Pakai kunci ini</button>`}</div></div>`;
    document.body.appendChild(el);
    const tutup=v=>{el.remove();document.removeEventListener("keydown",esc_);res(v)};
    const esc_=e=>{if(e.key==="Escape")tutup(null)};document.addEventListener("keydown",esc_);
    el.querySelector("[data-t=tpl]").onclick=unduhTemplate;
    el.querySelector("[data-t=batal]").onclick=()=>tutup(null);
    const ok=el.querySelector("[data-t=ok]");if(ok){ok.onclick=()=>{const i=el.querySelector("#mAng"),md=(el.querySelector("[name=mMode]:checked")||{}).value||"baru";
        if(md==="baru"&&i&&!i.value.trim()){i.focus();return}
        if(md==="baru"&&i&&window.ONLINE&&ONL.kunciList.some(k=>k.angkatan.trim().toLowerCase()===i.value.trim().toLowerCase())){toast("Nama angkatan itu sudah ada. Pakai nama lain, atau pilih Perbarui kunci.");i.focus();return}
        tutup({mode:md,angkatan:i?i.value.trim():""})};ok.focus()
      el.querySelectorAll("[name=mMode]").forEach(r=>r.onchange=()=>{const i=el.querySelector("#mAng");if(i)i.disabled=r.value!=="baru"&&r.checked;ok.textContent=(el.querySelector("[name=mMode]:checked")||{}).value==="perbarui"?"Perbarui kunci":"Buat angkatan baru"});
      if(window.ONLINE){const md=(el.querySelector("[name=mMode]:checked")||{}).value;ok.textContent=md==="perbarui"?"Pakai kunci ini":"Buat angkatan baru";const i=el.querySelector("#mAng");if(i)i.disabled=md==="perbarui"}}
    el.onclick=e=>{if(e.target===el)tutup(null)};
  });
}
const TEMPLATE_KUNCI="/*TEMPLATE*/";
function unduhTemplate(){const a=document.createElement("a");a.href="data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,"+TEMPLATE_KUNCI;a.download="Template_Kunci_Jawaban.xlsx";document.body.appendChild(a);a.click();a.remove();toast("Template kunci diunduh — isi tiga sheet jabatan lalu unggah lewat Upload kunci jawaban")}
function unsurChip(t){return parseUnsurTeks(t).map(([l,v])=>`<span class="uc ${l}"><i>${esc(l)}</i>${esc(v)}</span>`).join("")}
function parseUnsurTeks(t){return String(t||"").split(/\n+/).map(x=>x.match(/^([^:]+):(.*)$/)).filter(Boolean).map(m=>[m[1].trim().toLowerCase(),m[2].trim()])}
function pasangKunciJab(jab){KJ={};KJ_META={};Object.keys(jab).forEach(j=>{KJ[j]=jab[j].k;KJ_META[j]={sheet:jab[j].sheet,notes:jab[j].notes||[],pinjam:!!jab[j].pinjam}});sinkronJabatan()}
async function muatKunci(f){
  try{
    const wb=XLSX.read(await f.arrayBuffer(),{type:"array"});
    const m=bacaKunciMaster(wb);
    const ok=await dialogKunci(m,f.name);if(!ok)return;
    if(window.ONLINE){if(ok.mode==="perbarui")await ONL.perbaruiKunci(m,f.name);else await ONL.simpanKunciBaru(m,f.name,ok.angkatan);return}
    Object.values(m.jab).forEach(x=>x.k.forEach(k=>{if(k.unsurTemplate){k.unsur=k.unsurSimpan;HOOK.unsur(k)}}));
    pasangKunciJab(m.jab);KUNCI_SRC=f.name;muatKataWajib();nilaiUlang();VIEW="kunci";render();
    toast("Kunci dimuat per jabatan — "+Object.keys(m.jab).map(j=>JAB[j].label+": "+(m.jab[j].pinjam?"pakai "+m.jab[j].sheet:m.jab[j].sheet)).join(" · "));
  }catch(e){toast("Gagal membaca kunci: "+e.message)}
}
function nilaiUlang(){semua=semua.map(h=>nilaiParsed(h.parsed,h.file,h.jab))}

/* ================= RENDER ================= */
const VIEWS=[["muat","Muat data"],["daftar","Daftar peserta"],["rekap","Rekap peserta"],["fisik","Penilaian fisik"],["detail","Rincian per berkas"],["kunci","Kunci & rules"],["cat","Catatan"]].concat(window.ONLINE?[["tim","Tim verifikator"]]:[]);
if(window.ONLINE)VIEWS.unshift(["angkatan","Angkatan"]);
const HEAD={
  muat:["Muat jawaban <em>peserta</em>.","Pilih jabatan di menu atas, pastikan kunci jawaban sudah sesuai angkatan, lalu muat folder berisi file Excel jawaban peserta. Semua diproses di laptop ini — tanpa internet, tanpa unggah ke mana pun."],
  rekap:["Rekap nilai <em>peserta</em>.","Nilai daftar arsip dihitung otomatis; nilai fisik diisi verifikator. Setelah berkas dicek dan nilai fisik lengkap, klik <b>Verifikasi</b> di baris peserta — nama verifikator tercatat di sini dan di Excel."],
  fisik:["Penilaian fisik <em>berkas</em>.","Semua bagian bawaan benar. Cocokkan folder di tangan dengan kunci di tiap kartu, klik hanya yang salah, lalu tekan Enter untuk lanjut ke peserta berikutnya."],
  detail:["Rincian nilai <em>per berkas</em>.","Setiap nilai disertai alasan dan jawaban asli peserta. Tiga langkah: <b>cek</b> berkasnya (tandai sudah dicek), <b>koreksi</b> nilainya bila perlu (klik ✎ di nilai), lalu <b>verifikasi</b> pesertanya di menu Rekap."],
  kunci:["Kunci jawaban & <em>rules</em>.","Kunci dibaca dari file master angkatan. Unsur uraian menentukan seberapa ketat penilaian uraian informasi — sesuaikan bila angkatan berganti."],
  cat:["Catatan & <em>masalah file</em>.","File yang gagal dibaca, sheet yang tidak ditemukan, atau berkas yang tidak bisa dicocokkan dengan kunci."],
  daftar:["Daftar <em>peserta</em>.","Upload daftar resmi peserta (nama, jenis sertifikasi, tujuan jabatan). File jawaban otomatis dicocokkan ke daftar ini dan dinilai sesuai tujuan jabatannya, dan peserta yang belum mengumpulkan langsung terlihat."],
  angkatan:["Semua <em>angkatan</em>.","Setiap angkatan punya kunci, daftar peserta, nilai, koreksi, dan verifikasinya sendiri. Buka angkatan untuk bekerja; angkatan lama tetap tersimpan dan bisa dibuka kapan saja."],
  tim:["Tim <em>verifikator</em>.","Hanya akun yang terdaftar di sini yang bisa membuka data penilaian. Verifikator mengecek berkas, mengoreksi nilai, menilai fisik, dan memverifikasi peserta; admin juga mengelola akun, kunci, dan daftar peserta."]
};
function render(){
  sinkronJabatan();const hasil=pesertaAktif(),JA=JAB[JAKTIF];
  $("jnav").innerHTML=Object.entries(JAB).map(([k,v])=>`<button class="${k===JAKTIF?"on":""}" data-j="${k}">${v.label}<span class="cnt">${semua.filter(h=>h.jab===k).length}</span></button>`).join("");
  $("jnav").querySelectorAll("button").forEach(b=>b.onclick=()=>{JAKTIF=b.dataset.j;FSEL=null;if(!pesertaAktif().length&&VIEW!=="kunci")VIEW="muat";render()});
  const nFis=hasil.filter(h=>rataFisik(h)!==null).length,nCek=hasil.filter(perluCek).length,nCat=hasil.reduce((a,h)=>a+h.catatan.length,0)+gagal.length;
  const badge={angkatan:window.ONLINE?ONL.kunciList.length||"":"",muat:"",rekap:hasil.length,fisik:hasil.length?`${nFis}/${hasil.length}`:"",detail:nCek?nCek:"",kunci:KUNCI.length,cat:nCat||"",tim:"",daftar:DAFTAR.length?`${DAFTAR.filter(d=>d.file&&semua.some(h=>h.file===d.file)).length}/${DAFTAR.length}`:""};
  $("snav").innerHTML=VIEWS.map(([k,l])=>`<button class="${k===VIEW?"on":""}" data-v="${k}"><span class="dot"></span>${l}${badge[k]!==""?`<span class="badge ${(k==="cat"&&nCat)||(k==="detail"&&nCek)?"warn":""}">${badge[k]}</span>`:""}</button>`).join("");
  $("snav").querySelectorAll("button").forEach(b=>b.onclick=()=>{VIEW=b.dataset.v;render();window.scrollTo({top:0})});
  $("kcard").innerHTML=(window.ONLINE?ONL.kartuKunci():"")+`<div class="kname">${esc(KUNCI_SRC)}</div><div class="ksub">Kunci ${esc(JA.label)}: ${KUNCI.length} berkas · sheet ${esc(KUNCI_SHEET||"–")}</div>${(KJ_META[JAKTIF]||{}).pinjam?`<div class="ksub" style="color:var(--amber)">Belum ada sheet khusus jabatan ini — sementara memakai kunci TerampilMahirPA.</div>`:""}<div class="kk">${KUNCI.map(k=>`<span class="tag">${esc(k.kk)}</span>`).join("")}</div><button class="btn sm" id="kUp"><span class="plus">+</span> Upload kunci jawaban</button><button class="btn sm ghost" id="kTpl" style="margin-top:6px">Unduh template kunci</button>`;
  $("kUp").onclick=()=>$("fKunci").click();
  $("kTpl").onclick=unduhTemplate;
  if(window.ONLINE&&!ONL.admin)$("kUp").style.display="none";
  if(window.ONLINE)ONL.pasangKartu();
  $("dl").disabled=!hasil.length;

  const [title,lead]=HEAD[VIEW];
  const da=hasil.length?hasil.reduce((a,h)=>a+h.rata,0)/hasil.length:null;
  const ringkas=VIEW==="rekap"||VIEW==="detail",compact=ringkas||["fisik","kunci","cat","tim","daftar","angkatan"].includes(VIEW);
  const tombolMuat=`<button class="btn sm" data-act="folder"><span class="plus">+</span> Muat folder</button><button class="btn sm" data-act="files"><span class="plus">+</span> Muat file</button>`;
  let out=ringkas?`<div class="hrow"><div><div class="eyebrow">${judulAngkatan()}${esc(JA.label)}</div><h1 class="sm">${title}</h1></div><div class="hact">${tombolMuat}</div></div><p class="lead xs">${lead}</p>${stripProgres(hasil,JA,da)}`
  :`<div class="eyebrow">${judulAngkatan()}${VIEW==="angkatan"||VIEW==="tim"?"Semua jabatan":esc(JA.label)}</div><h1 class="${compact?"sm":""}">${title}</h1><p class="lead ${compact?"sm":""}">${lead}</p>
  ${compact?"":`<div class="actions"><button class="btn" data-act="folder"><span class="plus">+</span> Muat folder jawaban</button><button class="btn" data-act="files"><span class="plus">+</span> Muat file</button><button class="btn" data-act="kunci"><span class="plus">+</span> Upload kunci jawaban</button></div>
  <div class="rule"></div>${stripProgres(hasil,JA,da)}`}`;
  out=(window.ONLINE?`<div id="angTop"></div>`:"")+out+`<div id="view"></div>`;
  $("main").innerHTML=out;if(window.ONLINE)ONL.pemilihAtas();
  $("main").querySelectorAll("[data-ang]").forEach(b=>b.onclick=()=>{VIEW="angkatan";render()});
  $("main").querySelectorAll("[data-pf]").forEach(b=>b.onclick=()=>{const[vw,f]=b.dataset.pf.split(":");VIEW=vw;if(vw==="rekap")UI.filter=f;else if(vw==="detail")UI.donly=f;render()});
  $("main").querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>({folder:()=>$("fDir").click(),files:()=>$("fFiles").click(),kunci:()=>$("fKunci").click()})[b.dataset.act]());
  const v=$("view");
  ({muat:vMuat,daftar:vDaftar,rekap:vRekap,fisik:vFisik,detail:vDetail,kunci:vKunci,cat:vCat,tim:(v)=>ONL.vTim(v),angkatan:(v)=>ONL.vAngkatan(v)})[VIEW](v,hasil,JA);
}

function judulAngkatan(){const n=window.ONLINE?ONL.angkatanKini():"";return n?`<button class="angb" data-ang title="Lihat semua angkatan">${esc(n)}</button> · `:"Ujian praktik sertifikasi · "}
// Strip progres: alur unggah → cek berkas → nilai fisik → verifikasi (jabatan aktif; baris kecil = semua jabatan). Klik = filter.
function stripProgres(hasil,JA,da){
  const N=hasil.length,dft=DAFTAR.filter(d=>d.jab===JAKTIF).length,target=dft||N;
  const cekAll=hasil.flatMap(h=>h.berkas.filter(cekBerkas)),cekD=cekAll.filter(b=>b.cek).length;
  const nF=hasil.filter(h=>rataFisik(h)!==null).length,nV=hasil.filter(verFinal).length;
  const S=semua,sF=S.filter(h=>rataFisik(h)!==null).length,sV=S.filter(verFinal).length,sT=DAFTAR.length||S.length;
  const sCek=S.flatMap(h=>h.berkas.filter(cekBerkas)),sCekD=sCek.filter(b=>b.cek).length;
  const langkah=[
    ["File masuk",N,target,dft?`dari ${dft} di daftar`:"file jawaban",`${S.length}/${sT}`,"rekap:semua","var(--navy)"],
    ["Berkas dicek",cekD,cekAll.length,cekAll.length?`dari ${cekAll.length} yang perlu dicek`:"tidak ada yang perlu dicek",`${sCekD}/${sCek.length}`,"detail:perlu","var(--amber)"],
    ["Fisik dinilai",nF,N,`dari ${N} peserta`,`${sF}/${S.length}`,"rekap:fbelum","var(--gold)"],
    ["Terverifikasi",nV,N,`dari ${N} peserta`,`${sV}/${S.length}`,"rekap:vbelum2","var(--green)"]];
  return`<div class="pstrip">${langkah.map(([l,a,b,ks,all,pf,warna],i)=>{const pc=b?Math.min(100,Math.round(100*a/b)):(i===1?100:0);
    return`<button class="pst" data-pf="${pf}" title="Klik untuk menampilkan yang belum"><span class="pl"><span class="pn">${i+1}</span>${l}</span><span class="pv">${a}<small>/${b}</small></span><span class="pbar"><i style="width:${pc}%;background:${warna}"></i></span><span class="pk">${ks} · semua jabatan ${all}</span></button>`}).join("")}
    <div class="pst info"><span class="pl">Rata-rata DA</span><span class="pv">${fmt(da)}</span><span class="pk">${esc(JA.label)} · DA ÷ ${JA.div}</span></div></div>`}
function emptyState(v){
  v.innerHTML=`<div class="panel"><div class="empty"><h3>Belum ada peserta di ${esc(JAB[JAKTIF].label)}</h3><div>Muat folder jawaban peserta untuk mulai menilai.</div>
  <div style="margin-top:16px"><button class="btn pri" onclick="document.getElementById('fDir').click()"><span class="plus">+</span> Muat folder jawaban</button></div></div></div>`;
}

function vMuat(v,hasil,JA){
  v.innerHTML=`<div class="drop" id="drop"><h3>Tarik &amp; lepas file jawaban di sini</h3>
    <div class="sub">File akan dinilai sebagai <b>${esc(JA.label)}</b> dengan kunci <b>${esc(KUNCI_SRC)}</b>.</div>
    <div class="actions" style="justify-content:center;margin:16px 0 0"><button class="btn pri" onclick="document.getElementById('fDir').click()"><span class="plus">+</span> Pilih folder</button><button class="btn" onclick="document.getElementById('fFiles').click()">Pilih file</button>${hasil.length&&(!window.ONLINE||ONL.admin)?`<button class="btn danger" id="rst">Hapus semua peserta ${esc(JA.label)}</button>`:""}</div>
    <div class="prog" id="prog"><i></i></div><div class="sub" id="progl" style="margin-top:6px"></div></div>
  <div class="steps"><div class="step"><span class="no">1</span><b>Pilih jabatan</b><span class="sub">Menu atas: Ahli Muda, Penyelia/Pertama, atau Terampil/Mahir. Komponen nilai mengikuti jabatan.</span></div>
  <div class="step"><span class="no">2</span><b>Cek kunci angkatan</b><span class="sub">Lihat kartu “Kunci jawaban aktif” di samping. Upload master angkatan bila berbeda.</span></div>
  <div class="step"><span class="no">3</span><b>Muat folder jawaban</b><span class="sub">Ratusan file sekaligus. Hasil langsung tampil di Rekap peserta.</span></div></div>`;
  const d=$("drop");
  ["dragover","dragenter"].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.add("over")}));
  ["dragleave","drop"].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.remove("over")}));
  d.addEventListener("drop",ev=>muat(ev.dataTransfer.files));
  const r=$("rst");if(r)r.onclick=kosongkanJabatan;
}

const ICON_SEARCH=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
function menuBaris(anchor,items){document.querySelectorAll(".rmenu").forEach(x=>x.remove());
  const m=document.createElement("div");m.className="rmenu";m.setAttribute("role","menu");
  m.innerHTML=items.map(([l,,c],i)=>`${c==="danger"?'<div class="rsep"></div>':""}<button role="menuitem" class="${c||""}" data-i="${i}">${esc(l)}</button>`).join("");
  document.body.appendChild(m);const r=anchor.getBoundingClientRect();m.style.top=(window.scrollY+r.bottom+4)+"px";m.style.left=Math.max(8,window.scrollX+r.right-m.offsetWidth)+"px";
  const tutup=()=>{m.remove();document.removeEventListener("click",tutup);document.removeEventListener("keydown",kd)},kd=e=>{if(e.key==="Escape")tutup()};
  m.querySelectorAll("button").forEach(b=>b.onclick=e=>{e.stopPropagation();tutup();items[+b.dataset.i][1]()});
  setTimeout(()=>{document.addEventListener("click",tutup);document.addEventListener("keydown",kd)},0);const f=m.querySelector("button");if(f)f.focus()}
const nVersi=h=>((h.parsed||{}).versiLain||[]).length;
function vRekap(v,hasil){
  if(!hasil.length)return emptyState(v);
  const q=UI.q.toLowerCase();
  let rows=hasil.map(h=>({h,rf:rataFisik(h)})).map(o=>({...o,tot:o.rf===null?null:(o.rf+o.h.rata)/2}));
  rows.forEach(o=>o.d=pesertaDari(o.h));
  rows=rows.filter(o=>!q||o.h.nama.toLowerCase().includes(q)||o.h.file.toLowerCase().includes(q)||(o.d&&(o.d.nama+" "+o.d.instansi).toLowerCase().includes(q)));
  const JENIS=[...new Set(DAFTAR.map(d=>d.jenis).filter(Boolean))];if(UI.fjenis&&UI.fjenis!=="semua")rows=rows.filter(o=>UI.fjenis==="—"?!o.d:o.d&&o.d.jenis===UI.fjenis);
  rows=rows.filter(o=>UI.filter==="semua"||(UI.filter==="fbelum"&&o.rf===null)||(UI.filter==="fsudah"&&o.rf!==null)||(UI.filter==="cek"&&perluCek(o.h))||(UI.filter==="vsudah"&&verFinal(o.h))||(UI.filter==="vbelum2"&&!verFinal(o.h))||(UI.filter==="versi"&&nVersi(o.h))||(UI.filter==="vbelum"&&nVersi(o.h)&&(!o.h.parsed.dipilih||o.h.parsed.adaBaru)));
  const R=UI.rs,val=o=>R.k==="total"?(o.tot??-1):R.k==="da"?o.h.rata:R.k==="fisik"?(o.rf??-1):/^b\d$/.test(R.k)?(o.h.berkas[+R.k[1]]||{}).da??-1:0;
  rows.sort((a,b)=>R.k==="nama"?R.d*a.h.nama.localeCompare(b.h.nama):(R.d*(val(a)-val(b))||a.h.nama.localeCompare(b.h.nama)));
  const OPS=[["total:-1","Nilai total tertinggi"],["total:1","Nilai total terendah"],["da:-1","Nilai DA tertinggi"],["da:1","Nilai DA terendah"],["nama:1","Nama A–Z"],["nama:-1","Nama Z–A"]],cur=R.k+":"+R.d;
  v.innerHTML=`<div class="panel"><div class="toolbar">
    <div class="search">${ICON_SEARCH}<input id="q" placeholder="Cari nama peserta…" value="${esc(UI.q)}"></div>
    ${JENIS.length?`<div class="field"><label>Jenis sertifikasi</label><select id="fjn">${[["semua","Semua jenis"],...JENIS.map(j=>[j,j]),["—","Tidak ada di daftar"]].map(([k,l])=>`<option value="${esc(k)}" ${(UI.fjenis||"semua")===k?"selected":""}>${esc(l)}</option>`).join("")}</select></div>`:""}
    <div class="field"><label>Status</label><select id="flt">${[["semua","Semua peserta"],["fbelum","Fisik belum dinilai"],["fsudah","Fisik selesai"],["cek","Perlu dicek"],["vbelum2","Belum diverifikasi"],["vsudah","Sudah diverifikasi"],["versi","Punya beberapa versi file"],["vbelum","Versi belum dipilih verifikator"]].map(([k,l])=>`<option value="${k}" ${UI.filter===k?"selected":""}>${l}</option>`).join("")}</select></div>
    <div class="field"><label>Urutkan</label><select id="srt">${OPS.some(o=>o[0]===cur)?"":`<option selected>Sesuai kolom yang diklik</option>`}${OPS.map(([k,l])=>`<option value="${k}" ${cur===k?"selected":""}>${l}</option>`).join("")}</select></div>
    <button class="btn" id="dlKorR" title="Unduh semua koreksi nilai dan status cek (semua jabatan) ke Excel">Unduh hasil koreksi</button>
  </div>
  <div class="tw"><table><thead><tr><th class="n">No</th>${thSort(R,"nama","Peserta")}${KUNCI.map((k,i)=>thSort(R,"b"+i,`DA ${k.no}<div class="sub">${esc(k.kk)}</div>`,"n")).join("")}${thSort(R,"da","Rata DA","n")}${thSort(R,"fisik","Fisik","n")}${thSort(R,"total","Total","n")}<th>Status</th><th></th></tr></thead><tbody>
  ${rows.map((o,i)=>`<tr><td class="n sub">${i+1}</td><td><span class="nm" data-k="${esc(fKey(o.h))}">${esc(o.d?o.d.nama:o.h.nama)}</span>${nVersi(o.h)?` <button class="pill ${o.h.parsed.adaBaru?"warn":o.h.parsed.dipilih?"ok":"bad"} pbtn" data-ver="${esc(fKey(o.h))}" title="Ada beberapa versi file — klik untuk membandingkan dan memilih">${nVersi(o.h)+1} versi${o.h.parsed.adaBaru?" · ada baru":o.h.parsed.dipilih?" · ditetapkan":" · belum dipilih"}</button>`:""}${o.d?`<div class="sub">${esc([o.d.jenis,o.d.instansi].filter(Boolean).join(" · "))}${o.d.nama!==o.h.nama?` · file: ${esc(o.h.file)}`:""}</div>`:DAFTAR.length?`<div class="sub" style="color:var(--amber)">tidak ada di daftar peserta</div>`:""}${o.h.catatan.length?`<div class="sub" style="color:var(--red)">${esc(o.h.catatan[0])}${o.h.catatan.length>1?` (+${o.h.catatan.length-1})`:""}</div>`:""}</td>
    ${o.h.berkas.map(b=>`<td class="n"><span class="sc ${cls(b.da)}">${fmt(b.da)}</span></td>`).join("")}
    <td class="n big">${fmt(o.h.rata)}</td><td class="n">${o.rf===null?`<button class="btn sm ghost" data-f="${esc(fKey(o.h))}">Nilai fisik</button>`:fmt(o.rf)}</td><td class="n big">${fmt(o.tot)}</td>
    <td>${o.rf===null?'<span class="pill no">Fisik belum</span>':'<span class="pill ok">Lengkap</span>'} ${perluCek(o.h)?'<span class="pill warn">Perlu dicek</span>':""}${(f=>f?` <button class="pill ok pbtn" data-fin="${esc(fKey(o.h))}" title="Diverifikasi ${esc(fmtT(f.t))} — klik untuk membatalkan">✓ Diverifikasi ${esc(namaOrang(f.oleh))}</button>`:` <button class="btn sm ghost" data-fin="${esc(fKey(o.h))}" title="Tandai nilai peserta ini sudah diverifikasi">Verifikasi</button>`)(verFinal(o.h))}</td><td class="n"><button class="rowm" data-menu="${esc(fKey(o.h))}" title="Tindakan lain" aria-label="Tindakan lain untuk ${esc(o.h.nama)}">⋯</button></td></tr>`).join("")}
  </tbody></table>${rows.length?"":`<div class="empty">Tidak ada peserta yang cocok dengan filter.</div>`}</div>
  <div class="pfoot"><span class="sub">${rows.length} dari ${hasil.length} peserta · klik nama untuk melihat rincian</span>${!window.ONLINE||ONL.admin?`<button class="lnk danger" id="rstR" title="Hapus semua peserta ${esc(JAB[JAKTIF].label)} beserta nilai fisik, koreksi, dan tanda cek">Hapus semua peserta ${esc(JAB[JAKTIF].label)}…</button>`:""}</div></div>`;
  const fjn=$("fjn");if(fjn)fjn.onchange=e=>{UI.fjenis=e.target.value;render()};
  const qi=$("q");qi.oninput=()=>{UI.q=qi.value;const p=qi.selectionStart;render();const n=$("q");n.focus();n.setSelectionRange(p,p)};
  $("flt").onchange=e=>{UI.filter=e.target.value;render()};$("srt").onchange=e=>{const[k,d]=e.target.value.split(":");if(d){UI.rs={k,d:+d};render()}};pasangSort(v,UI.rs);const rr=$("rstR");if(rr)rr.onclick=kosongkanJabatan;$("dlKorR").onclick=unduhKoreksi;
  v.querySelectorAll(".nm").forEach(el=>el.onclick=()=>{const h=hasil.find(x=>fKey(x)===el.dataset.k);UI.dq=h?h.nama:"";UI.donly=false;VIEW="detail";render();window.scrollTo({top:0})});
  v.querySelectorAll("[data-f]").forEach(el=>el.onclick=()=>{FSEL=el.dataset.f;VIEW="fisik";render();window.scrollTo({top:0})});
  v.querySelectorAll("[data-menu]").forEach(el=>el.onclick=e=>{e.stopPropagation();const h=hasil.find(x=>fKey(x)===el.dataset.menu);if(!h)return;
    menuBaris(el,[["Lihat rincian berkas",()=>{UI.dq=h.nama;UI.donly=false;VIEW="detail";render();window.scrollTo({top:0})}],["Nilai fisik",()=>{FSEL=fKey(h);VIEW="fisik";render();window.scrollTo({top:0})}],
      ...(nVersi(h)?[["Bandingkan versi file",()=>dialogVersi(h)]]:[]),...(!window.ONLINE||ONL.admin?[["Hapus peserta…",()=>hapusPesertaSatu(h),"danger"]]:[])])});
  v.querySelectorAll("[data-ver]").forEach(el=>el.onclick=()=>{const h=hasil.find(x=>fKey(x)===el.dataset.ver);if(h)dialogVersi(h)});
  v.querySelectorAll("[data-fin]").forEach(el=>el.onclick=()=>{const h=hasil.find(x=>fKey(x)===el.dataset.fin);if(h)tombolFinal(h)});
}

function vDetail(v,hasil,JA){
  if(!hasil.length)return emptyState(v);
  const q=UI.dq.toLowerCase();
  const D=UI.ds;
  let rows=hasil.slice().sort((a,b)=>a.nama.localeCompare(b.nama)*(D.k==="nama"?D.d:1)).filter(h=>!q||h.nama.toLowerCase().includes(q)).flatMap(h=>h.berkas.map(b=>({h,b}))).filter(o=>UI.donly===false||UI.donly==="semua"||(UI.donly===true||UI.donly==="perlu"?sisaCek(o.b):UI.donly==="sudah"?!!o.b.cek:UI.donly==="kor"?Object.keys(o.b.kor||{}).length>0:true));
  const urutNilai=D.k&&D.k!=="nama";
  if(urutNilai){const val=o=>D.k==="da"?o.b.da:D.k==="berkas"?o.b.no:o.b.S[D.k];rows=rows.map((o,i)=>[o,i]).sort((x,y)=>{const a=val(x[0]),b=val(y[0]);if(a===null||a===undefined)return 1;if(b===null||b===undefined)return -1;return D.d*(a-b)||x[1]-y[1]}).map(x=>x[0])}
  const lim=rows.slice(0,400);
  v.innerHTML=`<div class="panel"><div class="toolbar">
    <div class="search">${ICON_SEARCH}<input id="dq" placeholder="Cari nama peserta…" value="${esc(UI.dq)}"></div>
    <div class="field"><label>Tampilkan</label><select id="donly">${[["semua","Semua berkas"],["perlu","Perlu dicek (belum)"],["sudah","Sudah dicek"],["kor","Nilai dikoreksi"]].map(([k,l])=>`<option value="${k}" ${String(UI.donly===true?"perlu":UI.donly===false?"semua":UI.donly)===k?"selected":""}>${l}</option>`).join("")}</select></div>
    <button class="btn" id="dlKor" title="Unduh semua koreksi nilai dan status cek (semua jabatan) ke Excel">Unduh hasil koreksi</button>
  </div>
  <div class="tw"><table class="dt"><thead><tr>${thSort(D,"nama","Peserta")}${thSort(D,"berkas","Berkas")}${JA.cols.map(c=>thSort(D,c,`${c}<div class="sub">${KOMP[c]}</div>`,"k")).join("")}${thSort(D,"da","Nilai DA","n")}<th>Uraian jawaban</th></tr></thead><tbody>
  ${lim.map(({h,b},i)=>{const baru=urutNilai||i===0||lim[i-1].h!==h;return`<tr class="${baru&&i&&!urutNilai?"grp":""}"><td>${baru?`<b>${esc(h.nama)}</b>`:`<span class="sub">${esc(h.nama)}</span>`}</td><td><b>${b.no} · ${esc(b.kkKunci)}</b><div class="sub">${esc(b.jaw.kk||"–")} · ${esc(b.cara)}</div>${b.cek?`<button class="cekb on" data-cek="${i}" title="Dicek ${esc(b.cek.oleh)} · ${esc(fmtT(b.cek.t))} — klik untuk membatalkan">✓ Sudah dicek</button>`:`<button class="cekb ${cekBerkas(b)?"perlu":""}" data-cek="${i}">${cekBerkas(b)?"Tandai sudah dicek":"Tandai dicek"}</button>`}</td>
    ${JA.cols.map(c=>{const v=b.S[c],jw=JAWAB[c]?String(b.jaw[JAWAB[c]]||""):"";const kr=b.kor&&b.kor[c];return`<td class="cell ${kr?"kor":v!==null&&v<=20?"low":v!==null&&v<100?"mid":""}"><span class="sc ${cls(v)}">${fmt(v)}</span>${kr?`<span class="korb" title="Otomatis ${fmt(kr.auto)} · dikoreksi ${esc(kr.oleh||"")} ${esc(fmtT(kr.t))}">dikoreksi · ${fmt(kr.auto)}→${fmt(v)}<button class="korx" data-undo="${i}|${c}" title="Hapus koreksi, kembali ke ${fmt(kr.auto)}">✕</button></span>`:""}<button class="edb" data-kor="${i}|${c}" title="Koreksi nilai">✎</button><div class="why">${esc(b.D[c])}</div>${jw?`<div class="ans" title="${esc(jw)}">“${esc(jw)}”</div>`:""}</td>`}).join("")}
    <td class="n big">${fmt(b.da)}</td><td class="ura">${esc(b.jaw.uraian)}${b.kurang&&b.kurang.length?`<div class="why" style="max-width:none">kurang: ${esc(b.kurang.join(", "))}</div>`:""}</td></tr>`}).join("")}
  </tbody></table>${rows.length?"":`<div class="empty">Tidak ada berkas yang cocok.</div>`}</div>
  <div class="pfoot"><span class="sub">${rows.length} baris${rows.length>400?" · menampilkan 400 pertama, persempit dengan pencarian":""}</span><button class="lnk danger" id="hpsV" title="Hapus koreksi nilai dan tanda sudah dicek pada baris yang sedang tampil">Hapus koreksi &amp; tanda cek di baris yang tampil…</button></div></div>`;
  const qi=$("dq");qi.oninput=()=>{UI.dq=qi.value;const p=qi.selectionStart;render();const n=$("dq");n.focus();n.setSelectionRange(p,p)};
  $("donly").onchange=e=>{UI.donly=e.target.value;render()};
  $("hpsV").onclick=()=>hapusVerifikasi(rows);
  $("dlKor").onclick=unduhKoreksi;
  v.querySelectorAll("[data-undo]").forEach(el=>el.onclick=e=>{e.stopPropagation();const[i,c]=el.dataset.undo.split("|");const o=lim[+i],kr=o.b.kor[c];setKoreksi(o.h,o.b.no,c,null);render();toast(`Koreksi ${c} berkas ${o.b.no} dihapus · kembali ke ${fmt(kr.auto)}`)});
  v.querySelectorAll("[data-kor]").forEach(el=>el.onclick=()=>{const[i,c]=el.dataset.kor.split("|");const o=lim[+i];dialogKoreksi(o.h,o.b,c)});
  v.querySelectorAll("[data-cek]").forEach(el=>el.onclick=()=>{const o=lim[+el.dataset.cek];const on=!o.b.cek;setCek(o.h,o.b.no,on);render();toast(on?`${o.h.nama} berkas ${o.b.no} ditandai sudah dicek`:"Tanda dicek dihapus")});pasangSort(v,UI.ds);
}

const GL=["Guide primer","Guide sekunder","Guide tersier","Folder"];
function vFisik(v,hasil){
  if(!hasil.length)return emptyState(v);
  const urut=hasil.slice().sort((a,b)=>a.nama.localeCompare(b.nama));
  if(!FSEL||!urut.some(h=>fKey(h)===FSEL))FSEL=fKey(urut.find(h=>rataFisik(h)===null)||urut[0]);
  const h=urut.find(x=>fKey(x)===FSEL),f=JSON.parse(JSON.stringify(fisikGet(h)));
  const sc=f.b.map((fb,i)=>skorFisik(fb,KUNCI[i])),rf=sc.reduce((a,s)=>a+s.W,0)/KUNCI.length;
  const nDone=urut.filter(x=>rataFisik(x)!==null).length;
  v.innerHTML=`<div class="panel"><div class="fx">
   <div><div class="field" style="margin-bottom:10px"><label>Peserta · ${nDone}/${urut.length} selesai</label></div>
    <div class="plist" id="plist">${urut.map(x=>{const r=rataFisik(x);return`<div class="pi ${fKey(x)===FSEL?"on":""}" data-k="${esc(fKey(x))}"><span>${esc(x.nama)}</span>${r===null?(FISIK[fKey(x)]&&FISIK[fKey(x)].oleh?`<span class="sub">dibuka ${esc(String(FISIK[fKey(x)].oleh).split("@")[0])}</span>`:'<span class="sub">belum</span>'):`<span class="pill ok" title="${esc(FISIK[fKey(x)].oleh||"")}">${fmt(r)}</span>`}</div>`}).join("")}</div></div>
   <div>
    <div class="fhead"><div><h2>${esc(h.nama)}</h2><div class="sub">${esc(h.file)}</div></div>
     <div class="mini"><div><span>Fisik${f.selesai?"":" (sementara)"}</span><b>${fmt(rf)}</b></div><div><span>Daftar arsip</span><b>${fmt(h.rata)}</b></div><div><span>Total${f.selesai?"":" (sementara)"}</span><b>${fmt((rf+h.rata)/2)}</b></div></div></div>
    ${f.selesai?'<div class="pill ok" style="margin-bottom:12px">✓ Sudah ditandai selesai — perubahan tersimpan otomatis</div>':'<div class="pill no" style="margin-bottom:12px">Belum ditandai selesai</div>'}
    <div class="bgrid">${KUNCI.map((k,i)=>{const fb=f.b[i],s=sc[i],n=nItem(k),gd=guideKK(k.kk);return`<div class="bc ${f.selesai?"done":""}">
      <div class="bct"><h4>Berkas ${k.no} · ${esc(k.kk)}</h4><span class="w">${fmt(s.W)}</span></div>
      <div class="keyline">Kunci: guide <code>${esc(gd[0])}</code> → <code>${esc(gd[1])}</code> → <code>${esc(gd[2])}</code> · isi <code>${n} item</code></div>
      <div class="keyline">Indeks: <b style="color:var(--ink2)">${esc(k.indeks)}</b></div>
      <div class="asp"><div class="asph"><span>R · Guide &amp; folder <span class="faint">(benar 25 · kurang tepat 12,5 · tidak ada 0)</span></span><b>${fmt(s.R)}</b></div>
        <div class="grow">${GL.map((l,j)=>`<span>${l}${j<3?` <code style="font-size:11px;color:var(--muted)">${esc(gd[j])}</code>`:""}</span><div class="seg">${[[1,"Benar",""],[0.5,"Kurang","half"],[0,"Tidak ada","zero"]].map(([val,lab,c])=>`<button class="${c} ${fb.g[j]===val?"on":""}" data-a="g" data-i="${i}" data-j="${j}" data-v="${val}">${lab}</button>`).join("")}</div>`).join("")}</div></div>
      <div class="asp"><div class="asph"><span>S · Indeks / folder</span><b>${fmt(s.S)}</b></div>
        <div class="seg">${[[100,"Benar",""],[60,"Kurang lengkap","half"],[20,"Salah / tidak ada","zero"]].map(([val,lab,c])=>`<button class="${c} ${fb.s===val?"on":""}" data-a="s" data-i="${i}" data-v="${val}">${lab}</button>`).join("")}</div></div>
      <div class="asp"><div class="asph"><span>T · Item benar di dalam folder</span><b>${fmt(s.T)}</b></div>
        <div class="seg">${Array.from({length:n+1},(_,x)=>n-x).map(val=>`<button class="${val===n?"":val===0?"zero":"half"} ${fb.t===val?"on":""}" data-a="t" data-i="${i}" data-v="${val}">${val} dari ${n}</button>`).join("")}</div></div>
      <input type="text" data-a="c" data-i="${i}" placeholder="Catatan (opsional), mis. guide tersier salah kode" value="${esc(fb.cat)}">
    </div>`}).join("")}</div>
    <div class="fbar"><button class="btn pri" id="fDone">${f.selesai?"Simpan & berikutnya":"Tandai selesai & berikutnya"}</button><button class="btn" id="fPrev">← Sebelumnya</button><button class="btn ghost" id="fReset">Reset peserta ini</button>
     <span class="sub" style="margin-left:auto"><span class="kbd">Enter</span> selesai &amp; lanjut · <span class="kbd">↑</span> <span class="kbd">↓</span> pindah peserta</span></div>
   </div></div></div>`;
  const save=()=>fisikSet(h,f);
  v.querySelectorAll(".pi").forEach(el=>el.onclick=()=>{FSEL=el.dataset.k;render()});
  v.querySelectorAll(".seg button").forEach(el=>el.onclick=()=>{const i=+el.dataset.i,fb=f.b[i],val=+el.dataset.v;
    if(el.dataset.a==="g")fb.g[+el.dataset.j]=val;else if(el.dataset.a==="s")fb.s=val;else fb.t=val;save();render()});
  v.querySelectorAll("input[data-a=c]").forEach(el=>el.onchange=()=>{f.b[+el.dataset.i].cat=el.value;save()});
  $("fDone").onclick=()=>{v.querySelectorAll("input[data-a=c]").forEach(el=>f.b[+el.dataset.i].cat=el.value);f.selesai=true;fisikSet(h,f);
    const ix=urut.findIndex(x=>fKey(x)===FSEL);const nb=urut.slice(ix+1).find(x=>rataFisik(x)===null)||urut.find(x=>rataFisik(x)===null);
    toast(`Fisik ${h.nama}: ${fmt(rf)}`);if(nb)FSEL=fKey(nb);else toast("Semua peserta "+JAB[JAKTIF].label+" sudah dinilai fisiknya.");render()};
  $("fPrev").onclick=()=>{const ix=urut.findIndex(x=>fKey(x)===FSEL);FSEL=fKey(urut[Math.max(0,ix-1)]);render()};
  $("fReset").onclick=()=>{fisikHapus(h);render();toast("Nilai fisik "+h.nama+" direset")};
  const pl=$("plist"),on=pl.querySelector(".on");if(on){const t=on.offsetTop-pl.offsetTop;if(t<pl.scrollTop||t>pl.scrollTop+pl.clientHeight-on.offsetHeight)pl.scrollTop=t-pl.clientHeight/3}
}
document.addEventListener("keydown",e=>{if(VIEW!=="fisik"||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(e.key==="Enter"){const b=$("fDone");if(b){e.preventDefault();b.click()}}
  else if(e.key==="ArrowDown"||e.key==="ArrowUp"){const u=pesertaAktif().sort((a,b)=>a.nama.localeCompare(b.nama));const i=u.findIndex(x=>fKey(x)===FSEL);const j=Math.min(u.length-1,Math.max(0,i+(e.key==="ArrowDown"?1:-1)));if(u[j]){e.preventDefault();FSEL=fKey(u[j]);render()}}});

function vKunci(v){
  if(!KUNCI.length){v.innerHTML=`<div class="panel"><div class="empty"><h3>Belum ada kunci jawaban</h3><div>${window.ONLINE&&!ONL.admin?"Minta admin mengunggah file master angkatan.":"Upload file master angkatan atau template kunci yang sudah diisi."}</div><div style="margin-top:16px"><button class="btn" onclick="unduhTemplate()">Unduh template kunci</button></div></div></div>`;return}
  v.innerHTML=`<div class="panel"><p class="sub" style="margin:0 0 12px">Kunci <b>${esc(JAB[JAKTIF].label)}</b> · sumber <b>${esc(KUNCI_SRC)}</b> · sheet <b>${esc(KUNCI_SHEET||"–")}</b> · baris kunci ${KUNCI.map(k=>k.baris||"").filter(Boolean).join(", ")||"5, 8, 11, 14"} · kolom A–N. Parameter jumlah diambil dari kolom F: peserta boleh menulis satu atau beberapa satuan yang ada di kunci.</p><div class="tw kt" style="max-height:none"><table><thead><tr><th>No</th><th>KKA</th><th>Uraian informasi berkas</th><th>Unsur uraian <div class="sub">pembeda = kata inti (tidak ada → 20) · kegiatan/objek −10 · subjek −10/−20 · sinonim pakai |</div></th><th>Jumlah <div class="sub">parameter diterima</div></th><th>SKKA</th><th>Retensi aktif / inaktif</th><th>Nasib akhir</th><th>Usul</th></tr></thead><tbody>
  ${KUNCI.map((k,i)=>{const s=statusUsul(k,usulEksplisit(KUNCI));return`<tr><td class="sub">${k.no}</td><td><b>${esc(k.kk)}</b><div class="sub">${nItem(k)} item</div></td><td style="min-width:200px">${esc(k.uraian)}<div class="sub">Indeks: ${esc(k.indeks)}</div></td>
   <td style="min-width:300px"><textarea class="kw" data-i="${i}" rows="3" ${window.ONLINE&&!ONL.admin?"disabled":""}>${esc(k.unsur)}</textarea>${window.ONLINE&&!ONL.admin?"":`<button class="btn sm ghost kwr" data-i="${i}">Kembalikan otomatis</button>`}</td>
   <td style="min-width:150px">${esc(k.jumlah)}<div style="margin-top:4px">${pasangJumlah(k.jumlah).map(p=>`<span class="tag" style="margin:1px">${esc(p)}</span>`).join(" ")||'<span class="pill bad">tidak terbaca</span>'}</div></td>
   <td>${esc(k.skka)}</td><td>${esc(k.aktif)}<div class="sub">${esc(k.inaktif)}</div></td><td style="min-width:160px">${esc(k.nasib)}</td>
   <td>${["pindah","musnah","serah"].filter(u=>s[u]).map(u=>`<span class="pill no" style="margin:1px">${u}</span>`).join(" ")||"–"}</td></tr>`}).join("")}
  </tbody></table></div>
  <h2 style="font-family:var(--serif);font-weight:500;font-size:24px;margin:26px 0 0">Rules penilaian</h2>
  <ul class="rules">${RULES_TXT.map(r=>`<li>${r}</li>`).join("")}</ul>
  ${KUNCI_NOTES.length?`<h2 style="font-family:var(--serif);font-weight:500;font-size:24px;margin:26px 0 0">Notes di sheet master</h2><p class="sub" style="margin:4px 0 0">Comment sel di sheet ${esc(KUNCI_SHEET)}, dibaca langsung dari file master — dasar rules di atas.</p>
  <ul class="rules">${KUNCI_NOTES.map(n=>`<li><b>${esc(n.sel)}</b>${n.judul?` · ${esc(n.judul)}`:""}<div style="white-space:pre-wrap;margin-top:4px">${esc(n.teks)}</div></li>`).join("")}</ul>`:""}</div>`;
  v.querySelectorAll(".kw").forEach(t=>t.onchange=()=>{const k=KUNCI[+t.dataset.i];k.unsur=t.value.trim()||unsurBawaan(k);simpanKataWajib(k);nilaiUlang();render();toast("Unsur berkas "+k.no+" disimpan, nilai dihitung ulang")});
  v.querySelectorAll(".kwr").forEach(t=>t.onclick=()=>{const k=KUNCI[+t.dataset.i];k.unsur=unsurBawaan(k);delete k.unsurSimpan;HOOK.unsurHapus(k);nilaiUlang();render()});
}
function vCat(v,hasil){
  const rows=hasil.flatMap(h=>h.catatan.map(c=>[h.nama,c])).concat(gagal);
  v.innerHTML=`<div class="panel">${rows.length?`<div class="tw"><table><thead><tr><th>Peserta / file</th><th>Catatan</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><h3>Tidak ada catatan</h3>Semua file terbaca dan semua berkas cocok dengan kunci.</div>`}</div>`;
}

/* ================= EXPORT EXCEL ================= */
/* ================= EKSPOR HASIL KOREKSI (semua jabatan) ================= */
function unduhKoreksi(){
  const urut=Object.keys(JAB),orang=semua.slice().sort((a,b)=>urut.indexOf(a.jab)-urut.indexOf(b.jab)||a.nama.localeCompare(b.nama));
  const nm=h=>{const d=typeof pesertaDari==="function"?pesertaDari(h):null;return d?d.nama:h.nama},nip=h=>{const d=typeof pesertaDari==="function"?pesertaDari(h):null;return d?d.nip||"":""};
  const kunciTeks=(k,c)=>({X:k.kk,Y:k.uraian,Z:k.jumlah,AB:k.skka,AC:k.aktif,AD:k.inaktif,AE:k.nasib,AH:"usul pindah",AI:"usul musnah",AJ:"usul serah"})[c]||"";
  const jawab=(b,c)=>JAWAB[c]?String(b.jaw[JAWAB[c]]??""):c==="Y"?String(b.jaw.uraian??""):"";
  // nilai DA tanpa koreksi: hitung ulang tanpa data verifikasi peserta itu
  const tanpaKoreksi=h=>{const k=fKey(h),simpan=VER[k];delete VER[k];const a=nilaiParsed(h.parsed,h.file,h.jab);if(simpan)VER[k]=simpan;return a};
  const D=[["No","Nama Peserta","NIP","Jabatan","File","Berkas","KKA Kunci","Komponen","Kunci","Jawaban Peserta","Nilai Otomatis","Alasan Otomatis","Nilai Koreksi","Selisih","Alasan Koreksi","Dikoreksi Oleh","Waktu Koreksi"]];
  const R=[["No","Nama Peserta","NIP","Jabatan","File","Jumlah Koreksi","Rata DA Otomatis","Rata DA Setelah Koreksi","Selisih","Berkas Perlu Dicek","Berkas Sudah Dicek","Sisa Belum Dicek","Nilai Fisik","Nilai Total (setelah koreksi)","Diunggah Oleh","Nilai Fisik Oleh","Status Verifikasi","Diverifikasi Oleh","Waktu Verifikasi","Koreksi/Cek Oleh"]];
  const C=[["No","Nama Peserta","Jabatan","Berkas","KKA Kunci","Cara Dipadankan","Perlu Dicek","Sudah Dicek","Dicek Oleh","Waktu Cek"]];
  const VS=[["No","Nama Peserta","NIP","Jabatan","Status","File","Tanggal File","Diunggah","Diunggah Oleh","Rata DA","Status Pilihan","Dipilih Oleh","Waktu Dipilih"]];let nv=0;
  orang.filter(h=>nVersi(h)).forEach(h=>{const dp=h.parsed.dipilih,no=++nv;
    semuaVersi(h.file,h.parsed).forEach((v,i)=>{const r=i?nilaiParsed(v.p,v.file,h.jab).rata:h.rata;
      VS.push([i?"":no,i?"":nm(h),i?"":nip(h),i?"":JAB[h.jab].label,i?"versi lain":"DIPAKAI",v.file,v.tgl?fmtTgl(v.tgl):"",v.diunggah?fmtTgl(v.diunggah):"",v.oleh||"",Math.round(r*100)/100,i?"":dp?(h.parsed.adaBaru?"ditetapkan (ada versi baru)":"ditetapkan verifikator"):"otomatis (terbaru) — belum dipilih",i?"":dp?dp.oleh:"",i?"":dp?fmtT(dp.t):""])})});
  let n=0,nr=0,nc=0;
  orang.forEach(h=>{
    const KJh=kunciJab(h.jab),kor=h.berkas.flatMap(b=>Object.entries(b.kor||{}).map(([c,o])=>({b,c,o}))),cekB=h.berkas.filter(cekBerkas),sudah=h.berkas.filter(b=>b.cek);
    kor.forEach(({b,c,o})=>D.push([++n,nm(h),nip(h),JAB[h.jab].label,h.file,b.no,b.kkKunci,c+" "+KOMP[c],kunciTeks(KJh[b.no-1]||{},c),jawab(b,c),o.auto,o.autoD||"",o.v,Math.round((o.v-o.auto)*100)/100,o.alasan||"",o.oleh||"",o.t?fmtT(o.t):""]));
    h.berkas.forEach(b=>{if(cekBerkas(b)||b.cek)C.push([++nc,nm(h),JAB[h.jab].label,b.no,b.kkKunci,b.cara,cekBerkas(b)?"Ya":"Tidak",b.cek?"Ya":"Belum",b.cek?b.cek.oleh:"",b.cek?fmtT(b.cek.t):""])});
    if(!kor.length&&!sudah.length&&!cekB.length&&!verFinal(h))return;
    const auto=kor.length?tanpaKoreksi(h).rata:h.rata,rf=rataFisik(h),pen=[...new Set(kor.map(x=>x.o.oleh).concat(sudah.map(b=>b.cek.oleh)).filter(Boolean))].join(", ");
    R.push([++nr,nm(h),nip(h),JAB[h.jab].label,h.file,kor.length,Math.round(auto*100)/100,Math.round(h.rata*100)/100,Math.round((h.rata-auto)*100)/100,cekB.length,sudah.length,cekB.filter(b=>!b.cek).length,rf===null?"belum":Math.round(rf*100)/100,rf===null?"":Math.round((rf+h.rata)/2*100)/100,...(p=>[p.unggah,p.fisik,p.status,p.fin,p.finT,p.terlibat])(infoPenilai(h))]);
  });
  if(n===0&&nc===0&&nv===0&&nr===0){toast("Belum ada koreksi, berkas yang perlu dicek, atau file berversi");return}
  const wb=XLSX.utils.book_new();
  const lebar=(ws,w)=>{ws["!cols"]=w.map(x=>({wch:x}));ws["!autofilter"]={ref:ws["!ref"]};ws["!freeze"]={xSplit:2,ySplit:1}};
  const w1=XLSX.utils.aoa_to_sheet(R);lebar(w1,[5,30,20,22,30,9,12,14,9,10,10,10,10,14,18,18,16,22,16,30]);XLSX.utils.book_append_sheet(wb,w1,"Ringkasan");
  const w2=XLSX.utils.aoa_to_sheet(D);lebar(w2,[5,30,20,20,28,7,11,26,40,40,10,34,10,8,36,26,16]);XLSX.utils.book_append_sheet(wb,w2,"Detail Koreksi");
  const w3=XLSX.utils.aoa_to_sheet(C);lebar(w3,[5,30,20,7,11,34,9,10,26,16]);XLSX.utils.book_append_sheet(wb,w3,"Status Cek");
  if(nv){const w5=XLSX.utils.aoa_to_sheet(VS);lebar(w5,[5,30,20,20,11,34,18,18,24,9,30,26,16]);XLSX.utils.book_append_sheet(wb,w5,"Versi File")}
  const info=[["Hasil koreksi penilaian ujian praktik"],["Kunci",KUNCI_SRC],["Diunduh",new Date().toLocaleString("id-ID")],["Oleh",siapa()],[""],
    ["Jumlah koreksi nilai",n],["Peserta dengan koreksi/cek",nr],["Berkas perlu dicek",C.slice(1).filter(r=>r[6]==="Ya").length],["Berkas sudah dicek",C.slice(1).filter(r=>r[7]==="Ya").length],["Peserta terverifikasi",orang.filter(verFinal).length+" dari "+orang.length],["Peserta dengan beberapa versi file",nv],["Versi belum dipilih verifikator",orang.filter(h=>nVersi(h)&&(!h.parsed.dipilih||h.parsed.adaBaru)).length],[""],
    ["Catatan","Nilai Otomatis = hasil hitung tool; Nilai Koreksi = nilai yang ditetapkan penilai. Rata DA Setelah Koreksi dipakai di rekap dan Excel penilaian."]];
  const w4=XLSX.utils.aoa_to_sheet(info);w4["!cols"]=[{wch:28},{wch:70}];XLSX.utils.book_append_sheet(wb,w4,"Info");
  const tgl=new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb,"Hasil_Koreksi_"+String(KUNCI_SRC.split(" · ")[0]||"Penilaian").replace(/[^A-Za-z0-9]+/g,"_")+"_"+tgl+".xlsx");
  toast(`Hasil koreksi diunduh: ${n} koreksi nilai, ${nr} peserta`);
}

function unduh(){
  const JA=JAB[JAKTIF],C=JA.cols,hasil=pesertaAktif();
  if(!hasil.length){toast("Belum ada peserta di "+JA.label);return}
  const L=n=>XLSX.utils.encode_col(n);
  const cK1=L(9),cKn=L(8+C.length),cDiv=L(9+C.length),cAK=L(10+C.length);
  const P=[["Nama","File","Jabatan","No Berkas","KK Kunci","R Guide+Folder","S Indeks","T Jumlah Arsip","W Nilai Fisik",
    ...C.map(c=>c+" "+KOMP[c]),"Pembagi","AK Nilai DA",
    "KK Jawaban","Pencocokan","Uraian Jawaban","Kata Kurang","Jumlah Jawaban","Item Isi Berkas","SKKA Jawaban","Aktif Jawaban","Inaktif Jawaban","Nasib Akhir Jawaban",
    ...C.map(c=>"Ket "+c),"Catatan Fisik","Koreksi Penilai","Dicek Oleh"]];
  let r=1;
  hasil.forEach(h=>h.berkas.forEach((b,bi)=>{r++;const J=JAB[h.jab];
    const ff=FISIK[fKey(h)],fs=ff&&ff.selesai?skorFisik(ff.b[bi],KUNCI[bi]):null;
    P.push([h.nama,h.file,J.label,b.no,b.kkKunci,fs?fs.R:"",fs?fs.S:"",fs?fs.T:"",{t:"n",v:fs?r2(fs.W):0,f:`SUM(F${r}:H${r})/3`},
      ...C.map(c=>b.S[c]),J.div,{t:"n",v:r2(b.da),f:`SUM(${cK1}${r}:${cKn}${r})/${cDiv}${r}`},
      b.jaw.kk,b.cara,b.jaw.uraian,(b.kurang||[]).join(", "),b.jaw.jumlah,b.item,b.jaw.skka,b.jaw.aktif,b.jaw.inaktif,b.jaw.nasib,
      ...C.map(c=>b.D[c]),ff&&ff.selesai?ff.b[bi].cat:"",Object.entries(b.kor||{}).map(([c,k])=>`${c}: ${k.auto}→${k.v} (${k.alasan}; ${k.oleh})`).join(" | "),b.cek?b.cek.oleh+" "+fmtT(b.cek.t):""]);
  }));
  const nB=KUNCI.length;
  const R=[["No","Nama","File","Jabatan","Rata-rata Fisik Berkas","Rata-rata Daftar Arsip","NILAI TOTAL","Status Fisik","Catatan","Nama (daftar)","NIP","Instansi","Jabatan Saat Ini","Tujuan Sertifikasi","Kategori","Jenis Sertifikasi","Diunggah Oleh","Nilai Fisik Oleh","Status Verifikasi","Diverifikasi Oleh","Waktu Verifikasi","Koreksi/Cek Oleh"]];
  hasil.slice().sort((a,b)=>b.rata-a.rata).forEach((h,i)=>{const x=i+2,rf=rataFisik(h);
    R.push([i+1,h.nama,h.file,JAB[h.jab].label,
      {t:"n",v:r2(rf||0),f:`SUMIFS(Penilaian!$I:$I,Penilaian!$B:$B,C${x})/${nB}`},
      {t:"n",v:r2(h.rata),f:`SUMIFS(Penilaian!$${cAK}:$${cAK},Penilaian!$B:$B,C${x})/${nB}`},
      {t:"n",v:r2(((rf||0)+h.rata)/2),f:`(E${x}+F${x})/2`},
      {t:"s",v:rf===null?"Fisik belum lengkap":"Lengkap",f:`IF(COUNTIFS(Penilaian!$B:$B,C${x},Penilaian!$F:$F,"<>")+COUNTIFS(Penilaian!$B:$B,C${x},Penilaian!$G:$G,"<>")+COUNTIFS(Penilaian!$B:$B,C${x},Penilaian!$H:$H,"<>")<${nB*3},"Fisik belum lengkap","Lengkap")`},
      h.catatan.join("; "),...(d=>d?[d.nama,d.nip,d.instansi,d.jabatanKini||"",d.tujuan,kategoriTujuan(d.tujuan),d.jenis]:["(tidak ada di daftar)","","","","","",""])(pesertaDari(h)),...(p=>[p.unggah,p.fisik,p.status,p.fin,p.finT,p.terlibat])(infoPenilai(h))]);
  });
  const K=[["No","KK","Indeks","Uraian Informasi Berkas","Unsur Uraian (penilaian Y)","Kurun","Jumlah","SKKA","Aktif","Inaktif","Nasib Akhir","Usul Pindah","Usul Musnah","Usul Serah"],
    ...KUNCI.map(k=>{const s=statusUsul(k,usulEksplisit(KUNCI));return[k.no,k.kk,k.indeks,k.uraian,k.unsur,k.kurun,k.jumlah,k.skka,k.aktif,k.inaktif,k.nasib,s.pindah?"Ya":"Tidak",s.musnah?"Ya":"Tidak",s.serah?"Ya":"Tidak"]})];
  const RU=[["Rules"],...RULES_TXT.map(t=>[t.replace(/<[^>]+>/g,"")]),[""],["Kunci: "+KUNCI_SRC+" · sheet "+KUNCI_SHEET],...KUNCI_NOTES.map(n=>["Notes "+n.sel+(n.judul?" ("+n.judul+")":"")+": "+n.teks])];
  const wb=XLSX.utils.book_new();
  const ws1=XLSX.utils.aoa_to_sheet(R);ws1["!cols"]=[{wch:5},{wch:40},{wch:40},{wch:22},{wch:14},{wch:14},{wch:12},{wch:18},{wch:60}];
  const ws2=XLSX.utils.aoa_to_sheet(P);ws2["!cols"]=[{wch:34},{wch:30},{wch:16},{wch:6},{wch:10},{wch:9},{wch:9},{wch:9},{wch:9},...C.map(()=>({wch:9})),{wch:8},{wch:9},{wch:10},{wch:14},{wch:50},{wch:30},{wch:10},{wch:8},{wch:14},{wch:20},{wch:12},{wch:30},...C.map(()=>({wch:24})),{wch:30}];
  ws2["!autofilter"]={ref:`A1:${cAK}${r}`};
  const ws3=XLSX.utils.aoa_to_sheet(K);ws3["!cols"]=[{wch:5},{wch:10},{wch:30},{wch:50},{wch:40},{wch:8},{wch:20},{wch:14},{wch:24},{wch:12},{wch:40},{wch:10},{wch:10},{wch:10}];
  const ws4=XLSX.utils.aoa_to_sheet(RU);ws4["!cols"]=[{wch:150}];
  XLSX.utils.book_append_sheet(wb,ws1,"Rekap");XLSX.utils.book_append_sheet(wb,ws2,"Penilaian");
  XLSX.utils.book_append_sheet(wb,ws3,"Kunci");XLSX.utils.book_append_sheet(wb,ws4,"Rules");
  if(gagal.length)XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([["File","Masalah"],...gagal]),"Gagal");
  if(DAFTAR.length){const bm=DAFTAR.filter(d=>(d.jab===JAKTIF||!d.jab)&&!(d.file&&semua.some(h=>h.file===d.file)));
    const ws5=XLSX.utils.aoa_to_sheet([["No","Nama","NIP","Instansi","Jabatan Saat Ini","Tujuan Sertifikasi","Kategori","Jenis Sertifikasi"],...bm.map(d=>[d.no,d.nama,d.nip,d.instansi,d.jabatanKini||"",d.tujuan,kategoriTujuan(d.tujuan),d.jenis])]);ws5["!cols"]=[{wch:5},{wch:36},{wch:22},{wch:36},{wch:26},{wch:24}];
    XLSX.utils.book_append_sheet(wb,ws5,"Belum Mengumpulkan")}
  XLSX.writeFile(wb,"Penilaian_"+String(KUNCI_SRC.split(" · ")[0]||"Ujian_Praktik").replace(/\.xlsx$/i,"").replace(/[^A-Za-z0-9]+/g,"_")+"_"+JA.label.replace(/[^A-Za-z]+/g,"_")+".xlsx");
  toast("Excel "+JA.label+" diunduh");
}

/* ================= EVENTS ================= */
$("fFiles").onchange=e=>{muat(e.target.files);e.target.value=""};
$("fDir").onchange=e=>{muat(e.target.files);e.target.value=""};
$("fKunci").onchange=e=>{if(e.target.files[0])muatKunci(e.target.files[0]);e.target.value=""};
$("fDaftar").onchange=e=>{if(e.target.files[0])muatDaftar(e.target.files[0]);e.target.value=""};
$("dl").onclick=unduh;
$("fBak").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({versi:1,kunci:KUNCI_SRC,fisik:FISIK},null,1)],{type:"application/json"}));a.download="cadangan_nilai_fisik_"+new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")+".json";a.click();toast("Cadangan nilai fisik diunduh")};
$("fRes").onchange=async e=>{const fl=e.target.files[0];e.target.value="";if(!fl)return;try{const d=JSON.parse(await fl.text());const n=Object.keys(d.fisik||{}).length;Object.assign(FISIK,d.fisik||{});simpanFisik();render();toast(n+" nilai fisik dipulihkan dari cadangan")}catch(err){toast("Cadangan tidak terbaca: "+err.message)}};
async function kosongkanJabatan(){const JA=JAB[JAKTIF];if(!await confirmKosong(JA))return;if(window.ONLINE)await ONL.hapusPeserta(JAKTIF);
  Object.keys(VER).filter(k=>k.startsWith(JAKTIF+"|")).forEach(k=>delete VER[k]);Object.keys(FISIK).filter(k=>k.startsWith(JAKTIF+"|")).forEach(k=>delete FISIK[k]);
  if(!window.ONLINE){try{localStorage.setItem(VKEY,JSON.stringify(VER))}catch(e){}simpanFisik()}
  semua=semua.filter(h=>h.jab!==JAKTIF);FSEL=null;lepasYangHilang();render();toast("Semua peserta "+JA.label+" dihapus (termasuk nilai fisik, koreksi, dan tanda cek)")}
// Jendela konfirmasi bergaya tool (pengganti confirm() bawaan browser). Hasil: Promise<boolean>
const IKON={hapus:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/><path d="M10 11v6M14 11v6"/></svg>',
  tanya:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>'};
function konfirmasi({judul,pesan,stat,catatan,ok="Ya, hapus",batal="Batal",jenis="hapus",ekstra,isian,ketik}){
  return new Promise(res=>{
    const el=document.createElement("div");el.className="modal cf";
    el.innerHTML=`<div class="cbox ${jenis}" role="alertdialog" aria-modal="true" aria-labelledby="cfJ">
      <div class="cic">${IKON[jenis==="hapus"?"hapus":"tanya"]}</div>
      <div class="eyebrow">${jenis==="hapus"?"Konfirmasi hapus":"Konfirmasi"}</div>
      <h2 id="cfJ">${judul}</h2>${pesan?`<p class="cmsg">${pesan}</p>`:""}
      ${stat&&stat.length?`<div class="cstat">${stat.map(([n,l])=>`<div><b>${n}</b><span>${esc(l)}</span></div>`).join("")}</div>`:""}
      ${catatan?`<div class="cnote">${catatan}</div>`:""}
      ${isian?`<label class="mfield" style="margin-top:12px">${isian.label}<input id="cfIn" value="${esc(isian.value||"")}" placeholder="${esc(isian.placeholder||"")}"></label>`:""}
      ${ketik?`<div class="ketik"><div>Untuk melanjutkan, ketik <b>${esc(ketik)}</b></div><input id="cfKt" autocomplete="off" spellcheck="false" aria-label="Ketik ${esc(ketik)}"></div>`:""}
      <div class="cbar">${ekstra?`<button class="btn ghost sm" data-t="x">${ekstra.label}</button>`:""}<span style="flex:1"></span><button class="btn" data-t="batal">${batal}</button><button class="btn ${jenis==="hapus"?"dangerf":"pri"}" data-t="ok">${ok}</button></div></div>`;
    document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
    const tutup=v=>{document.removeEventListener("keydown",kd);el.classList.remove("in");setTimeout(()=>el.remove(),140);res(v)};
    const kd=e=>{if(e.key==="Escape")tutup(false)};document.addEventListener("keydown",kd);
    el.onclick=e=>{if(e.target===el)tutup(false)};
    el.querySelector("[data-t=batal]").onclick=()=>tutup(false);
    const okB=el.querySelector("[data-t=ok]"),inp=el.querySelector("#cfIn"),kt=el.querySelector("#cfKt");
    okB.onclick=()=>{if(inp){const v=inp.value.trim();if(!v){inp.focus();return}tutup(v)}else tutup(true)};
    if(kt){okB.disabled=true;kt.oninput=()=>{okB.disabled=kt.value.trim()!==ketik};kt.onkeydown=e=>{if(e.key==="Enter"&&!okB.disabled)okB.click()}}
    if(inp)inp.onkeydown=e=>{if(e.key==="Enter")okB.click()};
    const x=el.querySelector("[data-t=x]");if(x)x.onclick=()=>ekstra.fn();
    (inp||kt||el.querySelector(jenis==="hapus"?"[data-t=batal]":"[data-t=ok]")).focus();
  });
}
function confirmKosong(JA){
  const hs=semua.filter(h=>h.jab===JAKTIF),nF=hs.filter(h=>rataFisik(h)!==null).length,nK=hs.reduce((a,h)=>a+h.berkas.reduce((b,x)=>b+Object.keys(x.kor||{}).length,0),0),nC=hs.reduce((a,h)=>a+h.berkas.filter(x=>x.cek).length,0);
  return konfirmasi({judul:`Hapus semua peserta <em>${esc(JA.label)}</em>?`,
    pesan:`Semua file jawaban ${esc(JA.label)}${window.ONLINE?" pada kunci <b>"+esc(KUNCI_SRC)+"</b> dihapus dari server, untuk semua penilai":" dihapus dari tool ini"}.`,
    stat:[[hs.length,"peserta"],[nF,"nilai fisik selesai"],[nK,"koreksi nilai"],[nC,"tanda sudah dicek"]],
    catatan:"Tindakan ini tidak bisa dibatalkan. Unduh Excel lebih dulu bila hasilnya perlu diarsipkan.",
    ok:"Ya, hapus semua",ekstra:hs.length?{label:"Unduh Excel dulu",fn:unduh}:null});
}
// hapus satu peserta (mis. salah upload) beserta nilai fisik, koreksi, dan tanda ceknya
async function hapusPesertaSatu(h){
  const d=typeof pesertaDari==="function"?pesertaDari(h):null;
  if(!await konfirmasi({judul:`Hapus <em>${esc(d?d.nama:h.nama)}</em>?`,pesan:`File <b>${esc(h.file)}</b> dihapus dari ${esc(JAB[h.jab].label)}${d?" dan dilepas dari daftar peserta":""}. Pakai ini bila file salah unggah.`,
    stat:[[fmt(h.rata),"nilai DA"],[rataFisik(h)===null?"–":fmt(rataFisik(h)),"nilai fisik"],[h.berkas.reduce((b,x)=>b+Object.keys(x.kor||{}).length,0),"koreksi"],[h.berkas.filter(x=>x.cek).length,"tanda cek"]],
    catatan:"Tindakan ini tidak bisa dibatalkan.",ok:"Ya, hapus peserta"}))return;
  const k=fKey(h);if(window.ONLINE)await ONL.hapusSatu(h);
  delete VER[k];delete FISIK[k];if(!window.ONLINE){try{localStorage.setItem(VKEY,JSON.stringify(VER))}catch(e){}simpanFisik()}
  semua=semua.filter(x=>fKey(x)!==k);if(FSEL===k)FSEL=null;lepasYangHilang();render();toast(h.nama+" dihapus")}
function lepasYangHilang(){DAFTAR.filter(d=>d.file&&!semua.some(h=>h.file===d.file)).forEach(lepas)}
// hapus koreksi & tanda cek untuk baris yang sedang tampil (ikut filter/pencarian)
async function hapusVerifikasi(rows){
  const target=rows.filter(o=>o.b.cek||Object.keys(o.b.kor||{}).length);
  if(!target.length){toast("Tidak ada koreksi atau tanda cek di baris yang tampil");return}
  const nK=target.reduce((a,o)=>a+Object.keys(o.b.kor||{}).length,0),nC=target.filter(o=>o.b.cek).length,orang=new Set(target.map(o=>fKey(o.h)));
  if(!await konfirmasi({judul:"Hapus koreksi &amp; <em>tanda cek</em>?",pesan:"Yang dihapus hanya baris yang sedang tampil (mengikuti filter dan pencarian). Nilai kembali ke hasil hitung otomatis.",
    stat:[[nK,"koreksi nilai"],[nC,"tanda sudah dicek"],[orang.size,"peserta"]],ok:"Ya, hapus"}))return;
  const per={};target.forEach(o=>{(per[fKey(o.h)]=per[fKey(o.h)]||{h:o.h,no:[]}).no.push(o.b.no)});
  Object.values(per).forEach(({h,no})=>{const V=verGet(h);no.forEach(n=>{delete V.kor[n];delete V.cek[n]});verSimpan(h)});
  render();toast(`${nK} koreksi dan ${nC} tanda cek dihapus`)}
if(window.ONLINE){ONL.mulai()}else{muatKataWajib();render();}

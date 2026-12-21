const content = document.getElementById("appContent");
const title = document.getElementById("pageTitle");
let currentPage = "dashboard";
const statusNames = { scheduled:"Terjadwal", arrived:"Sudah hadir", examining:"Sedang diperiksa", completed:"Selesai", cancelled:"Batal" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const fmtDate = d => d ? new Date(d+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}) : "-";
function toast(msg, type="success") {
  const area = document.getElementById("toastArea");
  area.innerHTML = `<div class="toast show text-bg-${type} border-0"><div class="d-flex"><div class="toast-body">${esc(msg)}</div><button class="btn-close btn-close-white me-2 m-auto" aria-label="Tutup" onclick="this.closest('.toast').remove()"></button></div></div>`;
  setTimeout(() => { area.innerHTML = ""; }, 2800);
}
function setPage(page) {
  currentPage = page;
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  title.textContent = ({dashboard:"Dashboard",patients:"Data Pasien",appointments:"Jadwal Kunjungan",history:"Riwayat Kunjungan",medical:"Riwayat Medis"})[page] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open"); render();
}
document.querySelectorAll(".nav-link").forEach(b => b.addEventListener("click", () => setPage(b.dataset.page)));
document.getElementById("menuToggle").onclick = () => document.getElementById("sidebar").classList.toggle("open");
function render() { ({dashboard:renderDashboard,patients:renderPatients,appointments:renderAppointments,history:renderHistory,medical:renderMedicalRecords})[currentPage](); }
function statusBadge(s) { return `<span class="status status-${esc(s)}">${esc(statusNames[s] || s)}</span>`; }
function appointmentTable(items, actions=false) {
  if (!items.length) return `<div class="empty"><div class="empty-icon">▣</div>Belum ada jadwal kunjungan pada filter ini.</div>`;
  return `<div class="table-wrap"><table class="table mb-0"><thead><tr><th>No. RM</th><th>Nama Pasien</th><th>Tanggal</th><th>Jam</th><th>Poliklinik</th><th>Dokter</th><th>Status</th>${actions?"<th>Aksi</th>":""}</tr></thead><tbody>${items.map(a=>`<tr><td class="rm">${esc(a.rm)}</td><td><b>${esc(a.patientName || "Pasien dihapus")}</b></td><td>${fmtDate(a.date)}</td><td>${esc(a.time)}</td><td>${esc(a.clinic)}</td><td>${esc(a.doctor||"-")}</td><td>${statusBadge(a.status)}</td>${actions?`<td class="text-nowrap"><button class="action-btn" onclick="editAppointment('${esc(a.id)}')">Edit</button> <button class="action-btn danger-action" onclick="removeAppointment('${esc(a.id)}')">Hapus</button></td>`:""}</tr>`).join("")}</tbody></table></div>`;
}
function renderDashboard() {
  const ps = Store.patients(), all = Store.appointments();
  const todays = all.filter(a => a.date === today());
  const future = all.filter(a => a.date >= today() && a.status === "scheduled");
  const completed = all.filter(a => a.status === "completed");
  content.innerHTML = `<div class="welcome-row"><div><div class="muted small">RINGKASAN OPERASIONAL</div><h2 class="welcome-title">Selamat datang di Klink Amalia Harapan</h2><div class="muted">Pantau data pasien dan aktivitas kunjungan klinik.</div></div><button class="btn btn-primary btn-sm" onclick="patientForm()">＋ Registrasi Pasien</button></div>
  <div class="row g-3 mb-4">
    <div class="col-sm-6 col-xl-3"><div class="card-panel stat-card"><div><div class="stat-label">Total Pasien Terdaftar</div><div class="stat-value">${ps.length}</div><div class="stat-foot">Seluruh pasien</div></div><div class="stat-icon">♙</div></div></div>
    <div class="col-sm-6 col-xl-3"><div class="card-panel stat-card"><div><div class="stat-label">Kunjungan Hari Ini</div><div class="stat-value">${todays.length}</div><div class="stat-foot">Semua status</div></div><div class="stat-icon">▣</div></div></div>
    <div class="col-sm-6 col-xl-3"><div class="card-panel stat-card"><div><div class="stat-label">Jadwal Mendatang</div><div class="stat-value">${future.length}</div><div class="stat-foot">Status terjadwal</div></div><div class="stat-icon">◷</div></div></div>
    <div class="col-sm-6 col-xl-3"><div class="card-panel stat-card"><div><div class="stat-label">Kunjungan Selesai</div><div class="stat-value">${completed.length}</div><div class="stat-foot">Akumulasi seluruh tanggal</div></div><div class="stat-icon">✓</div></div></div>
  </div>
  <div class="card-panel"><div class="page-head"><div><h2 class="section-title">Kunjungan Pasien</h2><div class="muted small mt-1">Filter jadwal untuk melihat aktivitas pada periode tertentu.</div></div><button class="btn btn-outline-primary btn-sm" onclick="setPage('appointments')">Kelola jadwal →</button></div>
    <div class="row g-2 align-items-end mb-3"><div class="col-sm-4 col-md-3"><label class="form-label">Tanggal kunjungan</label><input id="dashDate" type="date" class="form-control" value="${today()}" onchange="filterDashboard()"></div><div class="col-sm-4 col-md-3"><label class="form-label">Status</label><select id="dashStatus" class="form-select" onchange="filterDashboard()"><option value="">Semua Status</option>${Object.entries(statusNames).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div><div class="col-sm-4 col-md-6"><label class="form-label">Pencarian</label><input id="dashSearch" class="form-control" placeholder="No. RM, nama, poliklinik, dokter..." oninput="filterDashboard()"></div></div>
    <div id="dashboardRows">${appointmentTable(todays.slice().sort((a,b)=>a.time.localeCompare(b.time)))}</div></div>`;
}
function filterDashboard() {
  const date = document.getElementById("dashDate").value, status = document.getElementById("dashStatus").value, q = document.getElementById("dashSearch").value.toLowerCase();
  const rows = Store.appointments().filter(a=>(!date || a.date===date)&&(!status || a.status===status)&&[a.rm,a.patientName,a.clinic,a.doctor].some(v=>String(v||"").toLowerCase().includes(q))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  document.getElementById("dashboardRows").innerHTML = appointmentTable(rows);
}
function renderPatients() {
  const rows = Store.patients().slice().sort((a,b)=>a.rm.localeCompare(b.rm));
  content.innerHTML = `<div class="page-head"><div><h2 class="section-title">Daftar Seluruh Pasien</h2><div class="muted small mt-1">Nomor RM dibuat otomatis dan tidak digunakan kembali setelah data dihapus.</div></div><button class="btn btn-primary btn-sm" onclick="patientForm()">＋ Tambah Pasien</button></div><div class="card-panel"><input id="patientSearch" class="form-control search mb-3" placeholder="Cari No. RM, NIK, atau nama pasien..." oninput="filterPatients()"><div id="patientRows">${patientRows(rows)}</div></div>`;
}
function patientRows(rows) {
  if (!rows.length) return `<div class="empty">Belum ada pasien terdaftar.</div>`;
  return `<div class="table-wrap"><table class="table mb-0"><thead><tr><th>No. RM</th><th>Nama Pasien</th><th>NIK</th><th>Tanggal Lahir</th><th>Jenis Kelamin</th><th>No. HP/WA</th><th>Aksi</th></tr></thead><tbody>${rows.map(p=>`<tr><td class="rm">${esc(p.rm)}</td><td><b>${esc(p.name)}</b><div class="muted tiny">${esc(p.birthPlace||"")}</div></td><td>${esc(p.nik)}</td><td>${fmtDate(p.dob)}</td><td>${esc(p.gender)}</td><td>${esc(p.phone)}</td><td class="text-nowrap"><button class="action-btn" onclick="viewPatient('${esc(p.rm)}')">Profil</button> <button class="action-btn" onclick="editPatient('${esc(p.rm)}')">Edit</button> <button class="action-btn danger-action" onclick="removePatient('${esc(p.rm)}')">Hapus</button></td></tr>`).join("")}</tbody></table></div>`;
}
function filterPatients() {
  const q = document.getElementById("patientSearch").value.toLowerCase();
  document.getElementById("patientRows").innerHTML = patientRows(Store.patients().filter(p=>[p.rm,p.name,p.nik].some(v=>String(v||"").toLowerCase().includes(q))));
}
function patientForm(rm=null) {
  const p = rm ? Store.patients().find(x=>x.rm===rm) : {}; if (rm && !p) { toast("Data pasien tidak ditemukan.","danger"); renderPatients(); return; }
  const editing = !!rm;
  content.innerHTML = `<div class="card-panel form-card"><div class="page-head"><div><div class="muted small">MANAJEMEN DATA PASIEN</div><h2 class="section-title mt-1">${editing?"Edit Data Pasien":"Pendaftaran Pasien Baru"}</h2></div><button class="btn btn-light btn-sm" onclick="renderPatients()">← Kembali</button></div><div class="form-section-title">Identitas Pasien</div><form id="patientForm" class="row g-3">
  <div class="col-md-4"><label class="form-label">Nomor Rekam Medis</label><input class="form-control rm-input" value="${editing?esc(p.rm):"Dibuat otomatis saat disimpan"}" disabled></div>
  <div class="col-md-4"><label class="form-label required">NIK</label><input name="nik" inputmode="numeric" autocomplete="off" class="form-control" maxlength="16" minlength="16" pattern="[0-9]{16}" required value="${esc(p.nik||"")}" placeholder="Masukkan 16 digit NIK"></div>
  <div class="col-md-4"><label class="form-label required">Nama lengkap sesuai KTP</label><input name="name" autocomplete="name" class="form-control" required maxlength="120" value="${esc(p.name||"")}" placeholder="Nama lengkap"></div>
  <div class="col-md-4"><label class="form-label required">Tanggal Lahir</label><input name="dob" type="date" max="${today()}" class="form-control" required value="${esc(p.dob||"")}"></div>
  <div class="col-md-4"><label class="form-label required">Tempat Lahir</label><input name="birthPlace" class="form-control" required maxlength="80" value="${esc(p.birthPlace||"")}" placeholder="Kota / Kabupaten"></div>
  <div class="col-md-4"><label class="form-label required">Jenis Kelamin</label><select name="gender" class="form-select" required><option value="">Pilih jenis kelamin</option>${["Laki-laki","Perempuan"].map(v=>`<option value="${v}" ${p.gender===v?"selected":""}>${v}</option>`).join("")}</select></div>
  <div class="col-md-4"><label class="form-label required">Nomor HP / WhatsApp</label><input name="phone" type="tel" autocomplete="tel" class="form-control" required maxlength="20" value="${esc(p.phone||"")}" placeholder="Contoh: 081234567890"></div>
  <div class="col-md-8"><label class="form-label required">Alamat Lengkap</label><textarea name="address" class="form-control" required maxlength="500" rows="2" placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota">${esc(p.address||"")}</textarea></div>
  <div class="col-12 form-actions"><button type="button" class="btn btn-light" onclick="renderPatients()">Batal</button><button class="btn btn-primary px-4">${editing?"Simpan Perubahan":"Simpan Pasien"}</button></div></form></div>`;
  document.getElementById("patientForm").onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.nik=d.nik.trim(); d.name=d.name.trim(); d.birthPlace=d.birthPlace.trim(); d.phone=d.phone.trim(); d.address=d.address.trim();
    if (!/^\d{16}$/.test(d.nik)) { toast("NIK harus terdiri dari tepat 16 digit angka.","danger"); return; }
    if (new Date(d.dob+"T00:00:00") > new Date(today()+"T00:00:00")) { toast("Tanggal lahir tidak boleh di masa depan.","danger"); return; }
    if (Store.patients().some(x=>x.nik===d.nik&&x.rm!==rm)) { toast("NIK sudah terdaftar pada pasien lain.","danger"); return; }
    const data={...d,rm:editing?rm:Store.nextRM()}; editing?Store.updatePatient(data):Store.savePatient(data);
    toast(editing?"Data pasien berhasil diperbarui":"Pasien berhasil ditambahkan · No. RM "+data.rm); renderPatients();
  };
}
function ageFromDob(dob) {
  if (!dob) return "-";
  const birth = new Date(dob + "T00:00:00"), now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--;
  return `${age} tahun`;
}
function viewPatient(rm) {
  const p = Store.patients().find(x => x.rm === rm);
  if (!p) { toast("Data pasien tidak ditemukan.", "danger"); renderPatients(); return; }
  const visits = Store.appointments().filter(a => a.rm === rm).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  const records = Store.medicalRecords().filter(r => r.rm === rm).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  content.innerHTML = `<div class="page-head"><div><div class="muted small">PROFIL PASIEN</div><h2 class="section-title mt-1">${esc(p.name)}</h2><div class="muted small mt-1">No. RM <span class="rm">${esc(p.rm)}</span></div></div><div class="d-flex gap-2 flex-wrap"><button class="btn btn-outline-primary btn-sm" onclick="medicalRecordForm(null,'${esc(p.rm)}')">＋ Catat Medis</button><button class="btn btn-primary btn-sm" onclick="editPatient('${esc(p.rm)}')">Edit Pasien</button><button class="btn btn-light btn-sm" onclick="setPage('patients')">← Daftar Pasien</button></div></div>
  <div class="row g-3 mb-3"><div class="col-lg-5"><div class="card-panel h-100"><h3 class="section-title mb-3">Identitas Pasien</h3><dl class="profile-grid"><dt>NIK</dt><dd>${esc(p.nik)}</dd><dt>Nama lengkap</dt><dd>${esc(p.name)}</dd><dt>Tempat, tanggal lahir</dt><dd>${esc(p.birthPlace)}, ${fmtDate(p.dob)}</dd><dt>Usia</dt><dd>${ageFromDob(p.dob)}</dd><dt>Jenis kelamin</dt><dd>${esc(p.gender)}</dd><dt>HP / WhatsApp</dt><dd>${esc(p.phone)}</dd><dt>Alamat</dt><dd>${esc(p.address)}</dd></dl></div></div>
  <div class="col-lg-7"><div class="card-panel h-100"><div class="page-head"><h3 class="section-title">Ringkasan Aktivitas</h3><span class="badge-soft rounded-pill px-3 py-2">${visits.length} kunjungan</span></div><div class="row g-3"><div class="col-6"><div class="profile-stat"><div class="muted small">Total kunjungan</div><strong>${visits.length}</strong></div></div><div class="col-6"><div class="profile-stat"><div class="muted small">Catatan medis</div><strong>${records.length}</strong></div></div><div class="col-12 muted small">Terakhir berkunjung: ${visits[0] ? fmtDate(visits[0].date) : "Belum ada kunjungan"}</div></div></div></div></div>
  <div class="card-panel mb-3"><div class="page-head"><div><h3 class="section-title">Riwayat Kunjungan</h3><div class="muted tiny mt-1">Jadwal yang terhubung dengan pasien ini.</div></div><button class="btn btn-outline-primary btn-sm" onclick="appointmentFormForPatient('${esc(p.rm)}')">＋ Jadwalkan</button></div>${appointmentTable(visits,true)}</div>
  <div class="card-panel"><div class="page-head"><div><h3 class="section-title">Riwayat Medis</h3><div class="muted tiny mt-1">Diagnosis, tindakan, resep, dan catatan yang dicatat pada aplikasi.</div></div><button class="btn btn-primary btn-sm" onclick="medicalRecordForm(null,'${esc(p.rm)}')">＋ Tambah Catatan</button></div>${medicalRecordTable(records,true)}</div>`;
}
function appointmentFormForPatient(rm) { appointmentForm(); const form=document.getElementById("appointmentForm"); if(form) form.elements.rm.value=rm; }
function medicalRecordTable(items, actions=false) {
  if (!items.length) return `<div class="empty">Belum ada catatan medis untuk pasien ini.</div>`;
  return `<div class="table-wrap"><table class="table mb-0"><thead><tr><th>Tanggal</th><th>Pasien</th><th>Poliklinik</th><th>Dokter</th><th>Diagnosis</th><th>Tindakan</th>${actions?"<th>Aksi</th>":""}</tr></thead><tbody>${items.map(r=>`<tr><td>${fmtDate(r.date)}</td><td><b>${esc(r.patientName||r.rm)}</b><div class="muted tiny">${esc(r.rm)}</div></td><td>${esc(r.clinic||"-")}</td><td>${esc(r.doctor||"-")}</td><td>${esc(r.diagnosis||"-")}</td><td>${esc(r.treatment||"-")}</td>${actions?`<td class="text-nowrap"><button class="action-btn" onclick="medicalRecordForm('${esc(r.id)}','${esc(r.rm)}')">Edit</button> <button class="action-btn danger-action" onclick="removeMedicalRecord('${esc(r.id)}','${esc(r.rm)}')">Hapus</button></td>`:""}</tr>`).join("")}</tbody></table></div>`;
}
function medicalRecordForm(id=null, rm=null) {
  const existing=id?Store.medicalRecords().find(r=>r.id===id):null;
  const patientRm=rm||(existing&&existing.rm); const patient=Store.patients().find(p=>p.rm===patientRm);
  if (!patient) { toast("Pasien tidak ditemukan.","danger"); setPage("patients"); return; }
  const r=existing||{};
  content.innerHTML=`<div class="card-panel form-card"><div class="page-head"><div><div class="muted small">REKAM MEDIS</div><h2 class="section-title mt-1">${id?"Edit Catatan Medis":"Catat Riwayat Medis"}</h2><div class="muted small mt-1">${esc(patient.rm)} · ${esc(patient.name)}</div></div><button class="btn btn-light btn-sm" onclick="viewPatient('${esc(patient.rm)}')">← Kembali ke Profil</button></div><form id="medicalRecordForm" class="row g-3">
  <div class="col-md-4"><label class="form-label required">Tanggal pemeriksaan</label><input name="date" type="date" max="${today()}" class="form-control" required value="${esc(r.date||today())}"></div>
  <div class="col-md-4"><label class="form-label">Poliklinik</label><input name="clinic" class="form-control" maxlength="100" value="${esc(r.clinic||"")}" placeholder="Contoh: Poli Umum"></div>
  <div class="col-md-4"><label class="form-label">Dokter / Tenaga medis</label><input name="doctor" class="form-control" maxlength="120" value="${esc(r.doctor||"")}" placeholder="Nama dokter"></div>
  <div class="col-12"><label class="form-label">Diagnosis / Assessment</label><textarea name="diagnosis" class="form-control" rows="2" maxlength="2000">${esc(r.diagnosis||"")}</textarea></div>
  <div class="col-md-6"><label class="form-label">Tindakan / Terapi</label><textarea name="treatment" class="form-control" rows="3" maxlength="2000">${esc(r.treatment||"")}</textarea></div>
  <div class="col-md-6"><label class="form-label">Resep / Obat</label><textarea name="prescription" class="form-control" rows="3" maxlength="2000">${esc(r.prescription||"")}</textarea></div>
  <div class="col-12"><label class="form-label">Catatan tambahan</label><textarea name="notes" class="form-control" rows="2" maxlength="3000">${esc(r.notes||"")}</textarea></div>
  <div class="col-12 form-actions"><button type="button" class="btn btn-light" onclick="viewPatient('${esc(patient.rm)}')">Batal</button><button class="btn btn-primary px-4">Simpan Catatan</button></div></form></div>`;
  document.getElementById("medicalRecordForm").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const data={...d,id:id||("RMED-"+Date.now()),rm:patient.rm,patientName:patient.name,createdAt:r.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};id?Store.updateMedicalRecord(data):Store.saveMedicalRecord(data);toast("Catatan medis berhasil disimpan");viewPatient(patient.rm);};
}
function removeMedicalRecord(id,rm) { if(!confirm("Hapus catatan medis ini? Tindakan ini tidak dapat dibatalkan."))return; Store.deleteMedicalRecord(id); toast("Catatan medis dihapus"); viewPatient(rm); }
function renderMedicalRecords() {
  const all=Store.medicalRecords().slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  content.innerHTML=`<div class="page-head"><div><h2 class="section-title">Riwayat Medis</h2><div class="muted small mt-1">Seluruh catatan medis yang tersimpan, dikelompokkan berdasarkan pasien.</div></div></div><div class="card-panel"><input id="medicalSearch" class="form-control search mb-3" placeholder="Cari No. RM, nama pasien, diagnosis..." oninput="filterMedicalRecords()"><div id="medicalRows">${all.length?medicalRecordTable(all.map(r=>({...r,patientName:r.patientName||Store.patients().find(p=>p.rm===r.rm)?.name||"Pasien tidak ditemukan"})),false):'<div class="empty">Belum ada catatan medis.</div>'}</div></div>`;
}
function filterMedicalRecords() { const q=document.getElementById("medicalSearch").value.toLowerCase();const rows=Store.medicalRecords().filter(r=>[r.rm,r.patientName,r.diagnosis,r.clinic,r.doctor].some(v=>String(v||"").toLowerCase().includes(q))).sort((a,b)=>(b.date||"").localeCompare(a.date||""));document.getElementById("medicalRows").innerHTML=medicalRecordTable(rows.map(r=>({...r,patientName:r.patientName||Store.patients().find(p=>p.rm===r.rm)?.name||"Pasien tidak ditemukan"})),false); }

function editPatient(rm) { patientForm(rm); }
function removePatient(rm) { if(!confirm("Hapus pasien "+rm+"? Riwayat/jadwal kunjungan yang sudah dibuat tetap tersimpan."))return; Store.deletePatient(rm); renderPatients(); toast("Data pasien dihapus"); }
function renderAppointments() {
  const items=Store.appointments().slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  content.innerHTML=`<div class="page-head"><div><h2 class="section-title">Jadwal Kunjungan Pasien</h2><div class="muted small mt-1">Setiap jadwal terhubung dengan pasien melalui Nomor Rekam Medis.</div></div><button class="btn btn-primary btn-sm" onclick="appointmentForm()">＋ Tambah Jadwal</button></div><div class="card-panel"><div class="row g-2 mb-3"><div class="col-md-3"><label class="form-label">Tanggal</label><input id="dateFilter" type="date" class="form-control" onchange="filterAppointments()"></div><div class="col-md-3"><label class="form-label">Status</label><select id="statusFilter" class="form-select" onchange="filterAppointments()"><option value="">Semua Status</option>${Object.entries(statusNames).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></div><div class="col-md-6"><label class="form-label">Pencarian</label><input id="appointmentSearch" class="form-control" placeholder="Cari No. RM, nama, poliklinik, dokter..." oninput="filterAppointments()"></div></div><div id="appointmentRows">${appointmentRows(items,true)}</div></div>`;
}
function filterAppointments() {
  const date=document.getElementById("dateFilter").value,status=document.getElementById("statusFilter").value,q=document.getElementById("appointmentSearch").value.toLowerCase();
  const items=Store.appointments().filter(a=>(!date||a.date===date)&&(!status||a.status===status)&&[a.rm,a.patientName,a.clinic,a.doctor].some(v=>String(v||"").toLowerCase().includes(q))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  document.getElementById("appointmentRows").innerHTML=appointmentTable(items,true);
}
function appointmentForm(id=null) {
  const a=id?Store.appointments().find(x=>x.id===id):{}; if(id&&!a){toast("Jadwal tidak ditemukan.","danger");renderAppointments();return;}
  const ps=Store.patients(); if(!ps.length){alert("Daftarkan pasien terlebih dahulu sebelum membuat jadwal.");return;}
  content.innerHTML=`<div class="card-panel form-card"><div class="page-head"><div><div class="muted small">MANAJEMEN KUNJUNGAN</div><h2 class="section-title mt-1">${id?"Edit Jadwal Kunjungan":"Tambah Jadwal Kunjungan"}</h2></div><button class="btn btn-light btn-sm" onclick="renderAppointments()">← Kembali</button></div><form id="appointmentForm" class="row g-3">
  <div class="col-md-6"><label class="form-label required">Pasien / No. RM</label><select name="rm" class="form-select" required><option value="">Pilih pasien</option>${ps.slice().sort((x,y)=>x.rm.localeCompare(y.rm)).map(p=>`<option value="${esc(p.rm)}" ${a.rm===p.rm?"selected":""}>${esc(p.rm)} — ${esc(p.name)}</option>`).join("")}</select></div>
  <div class="col-md-3"><label class="form-label required">Tanggal Kunjungan</label><input name="date" type="date" min="${today()}" class="form-control" required value="${esc(a.date||today())}"></div>
  <div class="col-md-3"><label class="form-label required">Jam Kunjungan</label><input name="time" type="time" class="form-control" required value="${esc(a.time||"09:00")}"></div>
  <div class="col-md-6"><label class="form-label required">Poliklinik</label><select name="clinic" class="form-select" required><option value="">Pilih poliklinik</option>${["Poli Umum","Poli Penyakit Dalam","Poli Anak","Poli Bedah","Poli Kandungan","Poli Gigi","Poli Mata","Poli THT","Poli Saraf","Lainnya"].map(v=>`<option value="${v}" ${a.clinic===v?"selected":""}>${v}</option>`).join("")}</select></div>
  <div class="col-md-6"><label class="form-label">Dokter</label><input name="doctor" class="form-control" maxlength="120" value="${esc(a.doctor||"")}" placeholder="Nama dokter"></div>
  <div class="col-md-6"><label class="form-label">Keluhan / Tujuan Kunjungan</label><textarea name="reason" class="form-control" rows="2" maxlength="1000" placeholder="Tuliskan keluhan atau tujuan kunjungan">${esc(a.reason||"")}</textarea></div>
  <div class="col-md-6"><label class="form-label required">Status Kunjungan</label><select name="status" class="form-select" required>${Object.entries(statusNames).map(([k,v])=>`<option value="${k}" ${(a.status||"scheduled")===k?"selected":""}>${v}</option>`).join("")}</select></div>
  <div class="col-12 form-actions"><button type="button" class="btn btn-light" onclick="renderAppointments()">Batal</button><button class="btn btn-primary px-4">Simpan Jadwal</button></div></form></div>`;
  document.getElementById("appointmentForm").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const patient=ps.find(p=>p.rm===d.rm);if(!patient){toast("Pasien tidak ditemukan.","danger");return;}const data={...d,id:id||("KJ-"+Date.now()),patientName:patient.name};id?Store.updateAppointment(data):Store.saveAppointment(data);toast("Jadwal kunjungan berhasil disimpan");renderAppointments();};
}
function editAppointment(id){appointmentForm(id)}
function removeAppointment(id){if(!confirm("Hapus jadwal kunjungan ini?"))return;Store.deleteAppointment(id);renderAppointments();toast("Jadwal kunjungan dihapus");}
function renderHistory(){const items=Store.appointments().slice().sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));content.innerHTML=`<div class="page-head"><div><h2 class="section-title">Riwayat Kunjungan</h2><div class="muted small mt-1">Seluruh jadwal dan status kunjungan pasien.</div></div></div><div class="card-panel"><input id="historySearch" class="form-control search mb-3" placeholder="Cari No. RM atau nama pasien..." oninput="filterHistory()"><div id="historyRows">${appointmentTable(items,true)}</div></div>`;}
function filterHistory(){const q=document.getElementById("historySearch").value.toLowerCase();document.getElementById("historyRows").innerHTML=appointmentTable(Store.appointments().filter(a=>[a.rm,a.patientName].some(v=>String(v||"").toLowerCase().includes(q))).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)),true);}
render();

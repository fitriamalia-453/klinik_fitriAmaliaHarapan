/* LocalStorage adapter. Key names are retained from v1.2 to preserve existing data. */
const Store = (() => {
  const KEYS = { patients: "Klink Amalia Harapan_patients_v12", appointments: "Klink Amalia Harapan_appointments_v12", counter: "Klink Amalia Harapan_rm_counter_v12", medicalRecords: "Klink Amalia Harapan_medical_records_v14" };
  const read = key => { try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : []; } catch { return []; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const patients = () => read(KEYS.patients);
  const appointments = () => read(KEYS.appointments);
  const medicalRecords = () => read(KEYS.medicalRecords);
  function nextRM() {
    const maxExisting = patients().reduce((max, p) => Math.max(max, Number(p.rm) || 0), 0);
    const storedNext = Number(localStorage.getItem(KEYS.counter)) || 1;
    const next = Math.max(storedNext, maxExisting + 1);
    localStorage.setItem(KEYS.counter, String(next + 1));
    return String(next).padStart(6, "0");
  }
  function savePatient(patient) { const all = patients(); all.push(patient); write(KEYS.patients, all); }
  function updatePatient(patient) {
    write(KEYS.patients, patients().map(p => p.rm === patient.rm ? patient : p));
    // Keep the denormalized patient name on existing appointments in sync.
    write(KEYS.appointments, appointments().map(a => a.rm === patient.rm ? { ...a, patientName: patient.name } : a));
  }
  function deletePatient(rm) { write(KEYS.patients, patients().filter(p => p.rm !== rm)); }
  function saveAppointment(item) { const all = appointments(); all.push(item); write(KEYS.appointments, all); }
  function updateAppointment(item) { write(KEYS.appointments, appointments().map(a => a.id === item.id ? item : a)); }
  function deleteAppointment(id) { write(KEYS.appointments, appointments().filter(a => a.id !== id)); }
  function saveMedicalRecord(record) { const all = medicalRecords(); all.push(record); write(KEYS.medicalRecords, all); }
  function updateMedicalRecord(record) { write(KEYS.medicalRecords, medicalRecords().map(r => r.id === record.id ? record : r)); }
  function deleteMedicalRecord(id) { write(KEYS.medicalRecords, medicalRecords().filter(r => r.id !== id)); }
  return { patients, appointments, medicalRecords, nextRM, savePatient, updatePatient, deletePatient, saveAppointment, updateAppointment, deleteAppointment, saveMedicalRecord, updateMedicalRecord, deleteMedicalRecord };
})();

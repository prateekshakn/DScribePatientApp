import { useEffect, useMemo, useState } from "react";
import {
  Activity, BedDouble, CheckCircle2, ChevronDown, CircleUserRound,
  ClipboardList, LayoutDashboard, Plus, Search, SlidersHorizontal,
  Stethoscope, Users, X, Pencil, Trash2, LogOut, Menu, RefreshCw
} from "lucide-react";
import {
  fetchPatients, createPatient, updatePatient, removePatient, dischargePatient
} from "./api";

const OPTIONS = {
  gender: ["Male", "Female", "Other"],
  ward: ["General Ward", "ICU", "Private Ward", "Emergency Ward"],
  department: ["Cardiology", "Neurology", "Orthopedics", "General Medicine", "Pediatrics", "Dermatology"],
  doctor: ["Dr. Ravi", "Dr. Priya", "Dr. Kumar", "Dr. Ananya"],
  status: ["Admitted", "Discharged"]
};
const emptyForm = {
  name: "", age: "", gender: "", ward: "", department: "",
  doctor: "", admission_date: new Date().toISOString().slice(0, 10), status: "Admitted"
};

function getErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return "Could not connect to the server. Check that Django is running.";
  if (typeof data === "string") return data;
  return Object.entries(data).map(([key, value]) =>
    `${key}: ${Array.isArray(value) ? value.join(", ") : typeof value === "object" ? JSON.stringify(value) : value}`
  ).join(" | ");
}

function PatientModal({ patient, onClose, onSave, saving }) {
  const [form, setForm] = useState(patient ? { ...patient } : { ...emptyForm });
  const [errors, setErrors] = useState({});
  const set = (key, value) => setForm(old => ({ ...old, [key]: value }));

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required.";
    else if (!/^[A-Za-z ]+$/.test(form.name.trim())) next.name = "Use letters and spaces only.";
    if (form.age === "" || !Number.isInteger(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 120) {
      next.age = "Age must be a whole number from 0 to 120.";
    }
    ["gender", "ward", "department", "doctor", "status"].forEach(key => {
      if (!OPTIONS[key].includes(form[key])) next[key] = "Please select a valid option.";
    });
    if (!form.admission_date) next.admission_date = "Admission date is required.";
    else if (form.admission_date > new Date().toISOString().slice(0, 10)) next.admission_date = "Date cannot be in the future.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    await onSave({ ...form, name: form.name.trim(), age: Number(form.age) });
  }

  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal">
        <div className="modal-head">
          <div><span className="eyebrow">{patient ? "UPDATE RECORD" : "NEW REGISTRATION"}</span><h2>{patient ? "Edit patient" : "Add patient"}</h2><p>Enter the patient's admission information below.</p></div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={19}/></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="field span-2">Patient name<input value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Rahul Kumar" />{errors.name && <small className="field-error">{errors.name}</small>}</label>
            <label className="field">Age<input type="number" min="0" max="120" value={form.age} onChange={e => set("age", e.target.value)} placeholder="e.g. 28"/>{errors.age && <small className="field-error">{errors.age}</small>}</label>
            <label className="field">Gender<select value={form.gender} onChange={e => set("gender", e.target.value)}><option value="">Select gender</option>{OPTIONS.gender.map(x => <option key={x}>{x}</option>)}</select>{errors.gender && <small className="field-error">{errors.gender}</small>}</label>
            <label className="field">Ward<select value={form.ward} onChange={e => set("ward", e.target.value)}><option value="">Select ward</option>{OPTIONS.ward.map(x => <option key={x}>{x}</option>)}</select>{errors.ward && <small className="field-error">{errors.ward}</small>}</label>
            <label className="field">Department<select value={form.department} onChange={e => set("department", e.target.value)}><option value="">Select department</option>{OPTIONS.department.map(x => <option key={x}>{x}</option>)}</select>{errors.department && <small className="field-error">{errors.department}</small>}</label>
            <label className="field">Doctor<select value={form.doctor} onChange={e => set("doctor", e.target.value)}><option value="">Select doctor</option>{OPTIONS.doctor.map(x => <option key={x}>{x}</option>)}</select>{errors.doctor && <small className="field-error">{errors.doctor}</small>}</label>
            <label className="field">Admission date<input type="date" max={new Date().toISOString().slice(0, 10)} value={form.admission_date} onChange={e => set("admission_date", e.target.value)}/>{errors.admission_date && <small className="field-error">{errors.admission_date}</small>}</label>
            <label className="field">Status<select value={form.status} onChange={e => set("status", e.target.value)}>{OPTIONS.status.map(x => <option key={x}>{x}</option>)}</select></label>
          </div>
          <div className="modal-actions"><button type="button" className="btn btn-light" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : patient ? "Save changes" : "Add patient"}</button></div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ ward: "", department: "", doctor: "" });
  const [modalPatient, setModalPatient] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  async function loadPatients() {
    setLoading(true);
    setError("");
    try {
      const params = { ...filters };
      if (search.trim()) params.search = search.trim();
      Object.keys(params).forEach(key => !params[key] && delete params[key]);
      const response = await fetchPatients(params);
      setPatients(Array.isArray(response.data) ? response.data : response.data.results || []);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadPatients(); }, [search, filters.ward, filters.department, filters.doctor]);

  const stats = useMemo(() => ({
    total: patients.length,
    admitted: patients.filter(p => p.status === "Admitted").length,
    discharged: patients.filter(p => p.status === "Discharged").length
  }), [patients]);

  async function savePatient(data) {
    setSaving(true);
    try {
      if (modalPatient) await updatePatient(modalPatient.id, data);
      else await createPatient(data);
      setModalOpen(false); setModalPatient(null);
      setNotice(modalPatient ? "Patient record updated." : "Patient added successfully.");
      await loadPatients();
    } catch (err) { alert(getErrorMessage(err)); }
    finally { setSaving(false); }
  }

  async function deletePatient(patient) {
    if (!window.confirm(`Are you sure you want to delete ${patient.name}'s record? This cannot be undone.`)) return;
    try { await removePatient(patient.id); setNotice("Patient record deleted."); await loadPatients(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  async function discharge(patient) {
    if (patient.status === "Discharged") return;
    if (!window.confirm(`Mark ${patient.name} as discharged?`)) return;
    try { await dischargePatient(patient.id); setNotice(`${patient.name} marked as discharged.`); await loadPatients(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  function openAdd() { setModalPatient(null); setModalOpen(true); }
  function openEdit(patient) { setModalPatient(patient); setModalOpen(true); }
  function clearFilters() { setFilters({ ward: "", department: "", doctor: "" }); setSearch(""); }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Activity size={21}/></div><div><strong>CareDesk</strong><span>HOSPITAL MANAGEMENT</span></div></div>
        <div className="nav-label">WORKSPACE</div>
        <button className="nav-item active"><LayoutDashboard size={18}/> Overview</button>
        <button className="nav-item" onClick={() => document.getElementById("patient-list")?.scrollIntoView({ behavior: "smooth" })}><Users size={18}/> Patient records</button>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Stethoscope size={18}/></div><strong>Care starts here.</strong><p>Keep patient admission records clear and up to date.</p></div><div className="profile"><div className="avatar">HS</div><div><strong>Hospital Staff</strong><span>Administrator</span></div><ChevronDown size={16}/></div></div>
      </aside>
      {mobileNav && <div className="nav-scrim" onClick={() => setMobileNav(false)} />}
      <main className="main-content">
        <header className="topbar"><button className="mobile-menu icon-btn" onClick={() => setMobileNav(!mobileNav)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><span className="today-label">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span><div className="top-avatar">HS</div></div></header>
        <div className="page-wrap">
          <section className="welcome-row"><div><span className="eyebrow">PATIENT OPERATIONS</span><h1>Patient overview</h1><p>Monitor admissions and manage patient records in one place.</p></div><button className="btn btn-primary add-top" onClick={openAdd}><Plus size={17}/> Add patient</button></section>
          {notice && <div className="notice"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
          <section className="stats-grid">
            <div className="stat-card"><div className="stat-icon blue"><Users size={19}/></div><span>Total patients</span><strong>{stats.total}</strong><small>Matching current filters</small></div>
            <div className="stat-card"><div className="stat-icon green"><BedDouble size={19}/></div><span>Currently admitted</span><strong>{stats.admitted}</strong><small>Active admission records</small></div>
            <div className="stat-card"><div className="stat-icon violet"><CheckCircle2 size={19}/></div><span>Discharged</span><strong>{stats.discharged}</strong><small>Completed admissions</small></div>
          </section>
          <section className="records-card" id="patient-list">
            <div className="records-heading"><div><h2>Patient records</h2><p>View, search and manage hospital admissions.</p></div><button className="btn btn-outline refresh-btn" onClick={loadPatients}><RefreshCw size={15}/> Refresh</button></div>
            <div className="toolbar">
              <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patient name..."/>{search && <button onClick={() => setSearch("")}><X size={15}/></button>}</div>
              <div className="filters"><span><SlidersHorizontal size={15}/> Filters</span>{["ward", "department", "doctor"].map(key => <select key={key} value={filters[key]} onChange={e => setFilters(old => ({ ...old, [key]: e.target.value }))}><option value="">All {key === "ward" ? "wards" : key === "doctor" ? "doctors" : "departments"}</option>{OPTIONS[key].map(x => <option key={x}>{x}</option>)}</select>)}<button className="clear-btn" onClick={clearFilters}>Clear</button></div>
            </div>
            {error && <div className="error-banner">{error}</div>}
            <div className="table-wrap">
              <table><thead><tr><th>PATIENT</th><th>AGE / GENDER</th><th>WARD & DEPARTMENT</th><th>DOCTOR</th><th>ADMISSION DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan="7" className="empty-state">Loading patient records...</td></tr> :
                    patients.length === 0 ? <tr><td colSpan="7" className="empty-state"><ClipboardList size={28}/><strong>No patient records found</strong><span>Add a patient or adjust your search and filters.</span></td></tr> :
                    patients.map(p => <tr key={p.id}>
                      <td><div className="patient-name"><div className="patient-avatar">{p.name.split(" ").map(x => x[0]).slice(0,2).join("").toUpperCase()}</div><div><strong>{p.name}</strong><span>Patient ID: #{String(p.id).padStart(4,"0")}</span></div></div></td>
                      <td>{p.age} yrs <span className="muted-dot">·</span> {p.gender}</td>
                      <td><strong className="cell-main">{p.ward}</strong><span className="cell-sub">{p.department}</span></td>
                      <td>{p.doctor}</td><td>{new Date(`${p.admission_date}T00:00:00`).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" })}</td>
                      <td><span className={`status ${p.status === "Admitted" ? "status-active" : "status-done"}`}><i/>{p.status}</span></td>
                      <td><div className="actions"><button title="Edit patient" onClick={() => openEdit(p)}><Pencil size={15}/></button>{p.status === "Admitted" && <button title="Mark discharged" onClick={() => discharge(p)}><CheckCircle2 size={15}/></button>}<button className="delete-action" title="Delete patient" onClick={() => deletePatient(p)}><Trash2 size={15}/></button></div></td>
                    </tr>)
                  }
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing <strong>{patients.length}</strong> patient record(s)</span><span>CareDesk · Patient admissions</span></div>
          </section>
          <footer className="footer">© {new Date().getFullYear()} CareDesk Patient Management <span>Designed for better patient care</span></footer>
        </div>
      </main>
      {modalOpen && <PatientModal patient={modalPatient} onClose={() => setModalOpen(false)} onSave={savePatient} saving={saving}/>}
    </div>
  );
}

export default App;

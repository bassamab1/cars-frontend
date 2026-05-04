import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ────────────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_URL;

// ─── API LAYER ─────────────────────────────────────────────────────────────
const api = {
  getAll:    ()         => fetch(`${BASE_URL}`).then(r => r.json()),
  getOne:    (id)       => fetch(`${BASE_URL}/${id}`).then(r => r.json()),
  create:    (data)     => fetch(`${BASE_URL}`, { method:"POST",  headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) }).then(r => r.json()),
  update:    (id, data) => fetch(`${BASE_URL}/${id}`, { method:"PUT",   headers:{"Content-Type":"application/json"}, body:JSON.stringify(data) }).then(r => r.json()),
  remove:    (id)       => fetch(`${BASE_URL}/${id}`, { method:"DELETE" }).then(r => r.json()),
};

// ─── INITIAL FORM STATE ────────────────────────────────────────────────────
const EMPTY_FORM = { make:"", model:"", year:"", price:"" };

// ─── STYLES ────────────────────────────────────────────────────────────────
const S = {
  root: {
    minHeight:"100vh", background:"#0a0a0f",
    fontFamily:"'DM Mono', 'Courier New', monospace",
    color:"#e8e4d9", padding:"0",
  },
  header: {
    background:"linear-gradient(135deg,#0f0f1a 0%,#1a0a2e 100%)",
    borderBottom:"1px solid #2a2040",
    padding:"28px 48px",
    display:"flex", alignItems:"center", justifyContent:"space-between",
    position:"sticky", top:0, zIndex:100,
    backdropFilter:"blur(12px)",
  },
  logo: {
    display:"flex", alignItems:"center", gap:"14px"
  },
  logoIcon: {
    width:42, height:42,
    background:"linear-gradient(135deg,#7c3aed,#c084fc)",
    borderRadius:10,
    display:"flex", alignItems:"center", justifyContent:"center",
    fontSize:20, fontWeight:900
  },
  logoText: {
    fontSize:22, fontWeight:700, letterSpacing:"-0.5px",
    color:"#f0ebff"
  },
  logoSub: {
    fontSize:11, color:"#7c6fa0", letterSpacing:"2px", textTransform:"uppercase"
  },
  addBtn: {
    background:"linear-gradient(135deg,#7c3aed,#9333ea)",
    color:"#fff", border:"none", borderRadius:10,
    padding:"11px 24px", fontFamily:"inherit",
    fontSize:13, fontWeight:600, cursor:"pointer",
    letterSpacing:"0.3px",
    boxShadow:"0 4px 20px rgba(124,58,237,0.4)",
    transition:"all 0.2s",
  },
  body: { padding:"40px 48px", maxWidth:1200, margin:"0 auto" },

  statsRow: {
    display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:36,
  },
  statCard: {
    background:"#12111a", border:"1px solid #22203a",
    borderRadius:14, padding:"22px 28px",
  },
  statLabel: { fontSize:11, color:"#6b6485", letterSpacing:"2px", textTransform:"uppercase", marginBottom:8 },
  statValue: { fontSize:32, fontWeight:700, color:"#c084fc" },
  statSub:   { fontSize:12, color:"#4a4560", marginTop:4 },

  tableWrap: {
    background:"#12111a", border:"1px solid #22203a",
    borderRadius:16, overflow:"hidden",
  },
  tableHead: {
    display:"grid", gridTemplateColumns:"60px 1fr 1fr 90px 110px 120px",
    padding:"14px 24px", background:"#0f0e18",
    borderBottom:"1px solid #22203a",
    fontSize:10, letterSpacing:"2px", textTransform:"uppercase", color:"#5a5275",
  },
  tableRow: {
    display:"grid", gridTemplateColumns:"60px 1fr 1fr 90px 110px 120px",
    padding:"18px 24px", borderBottom:"1px solid #1a1828",
    alignItems:"center", transition:"background 0.15s",
    cursor:"default",
  },
  tableCell: { fontSize:14, color:"#d0caef" },
  idBadge: {
    background:"#1e1b2e", color:"#7c6fa0",
    borderRadius:6, padding:"3px 8px",
    fontSize:12, fontWeight:600, display:"inline-block"
  },
  makeBadge: {
    background:"linear-gradient(135deg,#1e1040,#2d1b60)",
    color:"#c084fc", borderRadius:8,
    padding:"4px 10px", fontSize:13, fontWeight:600,
    border:"1px solid #3d2880",
  },
  price: { fontSize:15, fontWeight:700, color:"#a78bfa" },
  year:  { fontSize:13, color:"#8b82a8" },
  actionsCell: { display:"flex", gap:8 },
  editBtn: {
    background:"#1e1b2e", border:"1px solid #3d3560",
    color:"#c084fc", borderRadius:8, padding:"6px 14px",
    fontSize:12, cursor:"pointer", fontFamily:"inherit",
    transition:"all 0.15s",
  },
  deleteBtn: {
    background:"#1e1020", border:"1px solid #4d2040",
    color:"#f472b6", borderRadius:8, padding:"6px 14px",
    fontSize:12, cursor:"pointer", fontFamily:"inherit",
    transition:"all 0.15s",
  },

  // Modal
  overlay: {
    position:"fixed", inset:0,
    background:"rgba(5,4,12,0.85)", backdropFilter:"blur(6px)",
    display:"flex", alignItems:"center", justifyContent:"center",
    zIndex:1000, padding:24,
  },
  modal: {
    background:"#13111e", border:"1px solid #2a2248",
    borderRadius:20, padding:"40px",
    width:"100%", maxWidth:480,
    boxShadow:"0 24px 80px rgba(0,0,0,0.7)",
  },
  modalTitle: {
    fontSize:22, fontWeight:700, color:"#f0ebff",
    marginBottom:28, letterSpacing:"-0.3px",
  },
  formGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 },
  field: { display:"flex", flexDirection:"column", gap:6 },
  label: { fontSize:11, color:"#7c6fa0", letterSpacing:"1.5px", textTransform:"uppercase" },
  input: {
    background:"#0f0e1a", border:"1px solid #2a2448",
    color:"#e8e4d9", borderRadius:10,
    padding:"11px 14px", fontFamily:"inherit", fontSize:14,
    outline:"none", transition:"border-color 0.2s",
  },
  modalFooter: { display:"flex", gap:12, justifyContent:"flex-end", marginTop:28 },
  cancelBtn: {
    background:"transparent", border:"1px solid #2a2448",
    color:"#7c6fa0", borderRadius:10, padding:"10px 22px",
    fontFamily:"inherit", fontSize:13, cursor:"pointer",
  },
  submitBtn: {
    background:"linear-gradient(135deg,#7c3aed,#9333ea)",
    color:"#fff", border:"none", borderRadius:10,
    padding:"10px 26px", fontFamily:"inherit",
    fontSize:13, fontWeight:600, cursor:"pointer",
    boxShadow:"0 4px 16px rgba(124,58,237,0.4)",
  },

  // Toast
  toast: {
    position:"fixed", bottom:28, right:28,
    background:"#1a1830", border:"1px solid #3d3560",
    borderRadius:12, padding:"14px 20px",
    fontSize:13, color:"#c084fc",
    boxShadow:"0 8px 32px rgba(0,0,0,0.5)",
    zIndex:2000, maxWidth:320,
    animation:"slideUp 0.3s ease",
  },
  empty: {
    textAlign:"center", padding:"80px 40px",
    color:"#3d3560", fontSize:15,
  },
  loadingWrap: {
    textAlign:"center", padding:"80px", color:"#5a5275",
  },
  errorWrap: {
    background:"#1e0f1a", border:"1px solid #4d2040",
    borderRadius:12, padding:"20px 24px", marginBottom:24,
    color:"#f472b6", fontSize:13,
  },
};

// ─── TOAST COMPONENT ───────────────────────────────────────────────────────
function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div style={S.toast}>✦ {message}</div>;
}

// ─── MODAL / FORM ──────────────────────────────────────────────────────────
function CarModal({ mode, initial, onSave, onClose, loading }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div style={S.overlay} onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={S.modalTitle}>
          {mode === "add" ? "⊕ Add New Car" : "✎ Edit Car"}
        </div>
        <div style={S.formGrid}>
          {["make","model","year","price"].map(field => (
            <div style={S.field} key={field}>
              <label style={S.label}>{field}</label>
              <input
                style={S.input}
                value={form[field]}
                onChange={set(field)}
                placeholder={field === "year" ? "2024" : field === "price" ? "29999.99" : field}
                type={field === "year" || field === "price" ? "number" : "text"}
                onFocus={e => e.target.style.borderColor="#7c3aed"}
                onBlur={e => e.target.style.borderColor="#2a2448"}
              />
            </div>
          ))}
        </div>
        <div style={S.modalFooter}>
          <button style={S.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            style={{ ...S.submitBtn, opacity: loading ? 0.6 : 1 }}
            onClick={() => onSave(form)}
            disabled={loading}
          >
            {loading ? "Saving…" : mode === "add" ? "Create Car" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────
export default function CarsDashboard() {
  // ── State ────────────────────────────────────────────────────────────────
  const [cars, setCars]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState(null);
  const [modal, setModal]       = useState(null); // null | { mode:"add"|"edit", car?:object }
  const [toast, setToast]       = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);

  // ── Data Fetching ────────────────────────────────────────────────────────
  const fetchCars = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAll();
      setCars(Array.isArray(data) ? data : []);
    } catch (e) {
      setError("Could not reach the server. Is your backend running on port 3000?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCars(); }, [fetchCars]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const showToast = (msg) => setToast(msg);

  const handleSave = async (form) => {
    if (!form.make || !form.model || !form.year || !form.price) {
      showToast("All fields are required");
      return;
    }
    setSaving(true);
    try {
      if (modal.mode === "add") {
        const result = await api.create(form);
        setCars(prev => [...prev, result.car]);
        showToast("Car added successfully");
      } else {
        const updated = await api.update(modal.car.id, form);
        setCars(prev => prev.map(c => c.id === modal.car.id ? updated : c));
        showToast("Car updated successfully");
      }
      setModal(null);
    } catch {
      showToast("Something went wrong. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this car?")) return;
    try {
      await api.remove(id);
      setCars(prev => prev.filter(c => c.id !== id));
      showToast("Car deleted");
    } catch {
      showToast("Delete failed");
    }
  };

  // ── Derived Stats ─────────────────────────────────────────────────────────
  const totalCars  = cars.length;
  const avgPrice   = totalCars ? (cars.reduce((s, c) => s + Number(c.price), 0) / totalCars).toFixed(0) : 0;
  const newestYear = totalCars ? Math.max(...cars.map(c => c.year)) : "—";

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={S.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; }
        @keyframes slideUp { from { transform: translateY(20px); opacity:0 } to { transform: translateY(0); opacity:1 } }
        tr:hover { background: #16132a !important; }
      `}</style>

      {/* Header */}
      <header style={S.header}>
        <div style={S.logo}>
          <div style={S.logoIcon}>🚗</div>
          <div>
            <div style={{ ...S.logoText, fontFamily:"'Syne',sans-serif" }}>CarFleet</div>
            <div style={S.logoSub}>Admin Dashboard</div>
          </div>
        </div>
        <button
          style={S.addBtn}
          onClick={() => setModal({ mode:"add" })}
          onMouseOver={e => e.target.style.transform="translateY(-1px)"}
          onMouseOut={e => e.target.style.transform="none"}
        >
          + Add Car
        </button>
      </header>

      <div style={S.body}>
        {/* Error Banner */}
        {error && <div style={S.errorWrap}>⚠ {error}</div>}

        {/* Stats */}
        <div style={S.statsRow}>
          <div style={S.statCard}>
            <div style={S.statLabel}>Total Vehicles</div>
            <div style={S.statValue}>{totalCars}</div>
            <div style={S.statSub}>in the database</div>
          </div>
          <div style={S.statCard}>
            <div style={S.statLabel}>Average Price</div>
            <div style={S.statValue}>${Number(avgPrice).toLocaleString()}</div>
            <div style={S.statSub}>across all cars</div>
          </div>
          <div style={S.statCard}>
            <div style={S.statLabel}>Newest Year</div>
            <div style={S.statValue}>{newestYear}</div>
            <div style={S.statSub}>latest model year</div>
          </div>
        </div>

        {/* Table */}
        <div style={S.tableWrap}>
          <div style={S.tableHead}>
            <span>ID</span><span>Make</span><span>Model</span>
            <span>Year</span><span>Price</span><span>Actions</span>
          </div>

          {loading ? (
            <div style={S.loadingWrap}>Loading fleet…</div>
          ) : cars.length === 0 ? (
            <div style={S.empty}>No cars found. Add your first car ↑</div>
          ) : (
            cars.map(car => (
              <div
                key={car.id}
                style={{
                  ...S.tableRow,
                  background: hoveredRow === car.id ? "#16132a" : "transparent"
                }}
                onMouseEnter={() => setHoveredRow(car.id)}
                onMouseLeave={() => setHoveredRow(null)}
              >
                <span style={S.tableCell}><span style={S.idBadge}>#{car.id}</span></span>
                <span style={S.tableCell}><span style={S.makeBadge}>{car.make}</span></span>
                <span style={{ ...S.tableCell, fontWeight:500 }}>{car.model}</span>
                <span style={{ ...S.tableCell, ...S.year }}>{car.year}</span>
                <span style={{ ...S.tableCell, ...S.price }}>${Number(car.price).toLocaleString()}</span>
                <span style={{ ...S.tableCell, ...S.actionsCell }}>
                  <button
                    style={S.editBtn}
                    onClick={() => setModal({ mode:"edit", car })}
                    onMouseOver={e => e.currentTarget.style.background="#2a2448"}
                    onMouseOut={e => e.currentTarget.style.background="#1e1b2e"}
                  >Edit</button>
                  <button
                    style={S.deleteBtn}
                    onClick={() => handleDelete(car.id)}
                    onMouseOver={e => e.currentTarget.style.background="#2d1030"}
                    onMouseOut={e => e.currentTarget.style.background="#1e1020"}
                  >Del</button>
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <CarModal
          mode={modal.mode}
          initial={modal.car ? { make:modal.car.make, model:modal.car.model, year:modal.car.year, price:modal.car.price } : EMPTY_FORM}
          onSave={handleSave}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
/*import { useState, useEffect, useCallback } from "react";

// ─── Constants ───────────────────────────────────────────────────────────────
const PRICE_PER_HOUR = 10;
const MAX_HOURS = 10;
const TIME_SLOTS = ["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00"];
const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const STORAGE_KEY = "kriss-piano-appointments";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function dateLabel(dateStr) {
  const [y, m, d] = dateStr.split("-");
  return `${parseInt(d)} de ${MONTHS[parseInt(m) - 1]} ${y}`;
}

function weekStart() {
  const d = new Date(); d.setDate(d.getDate() - 7); return d;
}
function monthStart() {
  const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1);
}
function yearStart() {
  return new Date(new Date().getFullYear(), 0, 1);
}

// ─── Storage helpers ──────────────────────────────────────────────────────────
async function loadAppointments() {
  try {
    const r = await window.storage.get(STORAGE_KEY);
    return r ? JSON.parse(r.value) : [];
  } catch { return []; }
}
async function saveAppointments(data) {
  try { await window.storage.set(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ─── Anthropic web search helper ─────────────────────────────────────────────
async function searchPianoResources(query) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      system: `Eres un asistente musical especializado en piano. 
Cuando el usuario busque recursos, responde SOLO con un JSON válido (sin markdown, sin texto extra) con este formato:
{"results":[{"title":"...","summary":"...","url":"...","emoji":"🎹"}]}
Máximo 5 resultados relevantes. Usa emojis musicales variados (🎵🎶🎹🎼🎧📖🎤).`,
      messages: [{ role: "user", content: `Busca recursos de piano para: ${query}` }]
    })
  });
  const data = await res.json();
  const text = data.content?.filter(b => b.type === "text").map(b => b.text).join("") || "{}";
  const clean = text.replace(/```json|```/g, "").trim();
  try { return JSON.parse(clean).results || []; } catch { return []; }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Toast({ message, visible }) {
  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
      <div className="bg-pink-600 text-white px-6 py-3 rounded-full shadow-xl text-sm font-semibold">{message}</div>
    </div>
  );
}

function NavButton({ label, page, active, onClick }) {
  return (
    <button
      onClick={() => onClick(page)}
      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${active ? "bg-gradient-to-r from-pink-300 to-pink-500 text-white shadow-md" : "text-pink-700 hover:bg-pink-100"}`}
    >
      {label}
    </button>
  );
}

// ── CALCULATOR ────────────────────────────────────────────────────────────────
function CalculatorPage({ onContinue }) {
  const [hours, setHours] = useState(1);
  const change = (d) => setHours(h => Math.max(1, Math.min(MAX_HOURS, h + d)));

  return (
    <div className="flex justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="glass-card rounded-3xl p-7 shadow-xl ring-1 ring-pink-200 animate-fadein">
          <div className="text-center mb-7">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink-200 to-pink-400 flex items-center justify-center shadow-lg text-4xl">🎵</div>
            <h2 className="text-2xl font-bold text-pink-700">Calculadora</h2>
            <p className="text-pink-400 text-sm mt-1">{PRICE_PER_HOUR}€ por hora de clase</p>
          </div>

          <p className="text-center text-pink-700 font-semibold mb-4">¿Cuántas horas de clase?</p>
          <div className="flex items-center justify-center gap-5 mb-6">
            <button onClick={() => change(-1)} className="w-14 h-14 rounded-full btn-glam text-white text-2xl font-bold shadow-md">−</button>
            <div className="w-24 h-24 rounded-full bg-white shadow-inner border-4 border-pink-200 flex items-center justify-center">
              <span className="text-4xl font-bold text-pink-600">{hours}</span>
            </div>
            <button onClick={() => change(1)} className="w-14 h-14 rounded-full btn-glam text-white text-2xl font-bold shadow-md">+</button>
          </div>

          <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-4 mb-6 space-y-2 text-sm">
            <div className="flex justify-between text-pink-600"><span>Precio/hora</span><span>{PRICE_PER_HOUR}€</span></div>
            <div className="flex justify-between text-pink-600"><span>Horas</span><span>{hours}</span></div>
            <hr className="border-pink-200" />
            <div className="flex justify-between font-bold text-pink-700 text-base">
              <span>Total</span><span>{hours * PRICE_PER_HOUR}€</span>
            </div>
          </div>

          <button onClick={() => onContinue(hours)} className="w-full btn-glam text-white py-4 rounded-2xl font-bold text-base">
            📅 Continuar a la Agenda
          </button>
        </div>
      </div>
    </div>
  );
}

// ── AGENDA ────────────────────────────────────────────────────────────────────
function AgendaPage({ initHours, onBooked, showToast }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [selDate, setSelDate] = useState(null);
  const [selTime, setSelTime] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [hours, setHours] = useState(initHours || 1);
  const [cost, setCost] = useState((initHours || 1) * PRICE_PER_HOUR);
  const [advance, setAdvance] = useState(0);
  const [saving, setSaving] = useState(false);

  const changeMonth = (d) => {
    let m = month + d, y = year;
    if (m > 11) { m = 0; y++; } else if (m < 0) { m = 11; y--; }
    setMonth(m); setYear(y);
  };

  const changeHours = (d) => {
    const h = Math.max(1, Math.min(MAX_HOURS, hours + d));
    setHours(h); setCost(h * PRICE_PER_HOUR);
  };

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const blanks = Array(firstDay).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const dateStr = (d) => `${year}-${String(month + 1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

  async function confirm() {
    if (!name.trim()) { showToast("Ingresa el nombre del cliente"); return; }
    if (!selDate) { showToast("Selecciona una fecha"); return; }
    if (!selTime) { showToast("Selecciona un horario"); return; }
    setSaving(true);
    const apt = {
      id: Date.now().toString(),
      client_name: name.trim(), phone,
      date: selDate, time: selTime,
      hours, cost: parseFloat(cost) || 0,
      advance_payment: parseFloat(advance) || 0,
      status: "pending",
      created_at: new Date().toISOString()
    };
    await onBooked(apt);
    setName(""); setPhone(""); setSelDate(null); setSelTime(null);
    setHours(1); setCost(PRICE_PER_HOUR); setAdvance(0);
    setSaving(false);
    showToast("¡Cita confirmada! ✨");
  }

  return (
    <div className="px-4 py-6">
      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
        {/* Calendar }
        <div className="glass-card rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => changeMonth(-1)} className="w-9 h-9 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-600 font-bold transition-colors">‹</button>
            <h3 className="font-bold text-pink-700">{MONTHS[month]} {year}</h3>
            <button onClick={() => changeMonth(1)} className="w-9 h-9 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-600 font-bold transition-colors">›</button>
          </div>

          <div className="grid grid-cols-7 text-center mb-2 text-xs font-semibold text-pink-400">
            {["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"].map(d => <span key={d}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1 mb-4">
            {blanks.map((_, i) => <div key={"b"+i} />)}
            {days.map(d => {
              const ds = dateStr(d);
              const sel = selDate === ds;
              return (
                <button key={d} onClick={() => setSelDate(ds)}
                  className={`h-9 rounded-lg text-sm font-semibold transition-all ${sel ? "bg-gradient-to-br from-pink-300 to-pink-500 text-white shadow" : "text-pink-700 hover:bg-pink-100"}`}>
                  {d}
                </button>
              );
            })}
          </div>

          <p className="text-sm font-semibold text-pink-700 mb-2">Horario:</p>
          <div className="grid grid-cols-4 gap-2">
            {TIME_SLOTS.map(t => (
              <button key={t} onClick={() => setSelTime(t)}
                className={`py-2 rounded-lg text-xs font-semibold border transition-all ${selTime === t ? "bg-gradient-to-br from-pink-300 to-pink-500 text-white border-transparent shadow" : "text-pink-700 bg-pink-50 border-pink-200 hover:bg-pink-100"}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Form }
        <div className="glass-card rounded-3xl p-5 shadow-xl space-y-4">
          <h3 className="text-xl font-bold text-pink-700 text-center">📝 Datos de la Cita</h3>

          <div>
            <label className="text-pink-600 font-semibold text-sm block mb-1">Nombre del Cliente</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Nombre completo"
              className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none text-sm transition-colors" />
          </div>
          <div>
            <label className="text-pink-600 font-semibold text-sm block mb-1">Teléfono</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="612 345 678" type="tel"
              className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none text-sm transition-colors" />
          </div>

          <div className="rounded-xl bg-pink-50 border-2 border-pink-200 px-4 py-3 text-sm text-pink-600">
            {selDate ? (
              <span className="font-semibold">{dateLabel(selDate)}{selTime ? ` · ${selTime}` : ""}</span>
            ) : "Selecciona fecha y hora"}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-pink-600 font-semibold text-sm block mb-1">Costo (€)</label>
              <input type="number" value={cost} onChange={e => setCost(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none text-sm" />
            </div>
            <div>
              <label className="text-pink-600 font-semibold text-sm block mb-1">Anticipo (€)</label>
              <input type="number" value={advance} onChange={e => setAdvance(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none text-sm" />
            </div>
          </div>

          <div>
            <label className="text-pink-600 font-semibold text-sm block mb-2">Horas de Clase</label>
            <div className="flex items-center gap-3">
              <button onClick={() => changeHours(-1)} className="w-9 h-9 rounded-full bg-pink-200 hover:bg-pink-300 text-pink-700 font-bold transition-colors">−</button>
              <span className="text-xl font-bold text-pink-600 w-6 text-center">{hours}</span>
              <button onClick={() => changeHours(1)} className="w-9 h-9 rounded-full bg-pink-200 hover:bg-pink-300 text-pink-700 font-bold transition-colors">+</button>
            </div>
          </div>

          <button onClick={confirm} disabled={saving}
            className={`w-full btn-glam text-white py-4 rounded-2xl font-bold text-base ${saving ? "opacity-60 cursor-not-allowed" : ""}`}>
            {saving ? "Guardando..." : "✨ Confirmar Cita"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── APPOINTMENTS ──────────────────────────────────────────────────────────────
function AppointmentCard({ apt, onComplete, onDelete }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const isPending = apt.status === "pending";

  return (
    <div className="glass-card rounded-2xl p-5 shadow-lg animate-fadein">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-bold text-pink-700 text-base">{apt.client_name}</h4>
          <p className="text-pink-400 text-sm">📞 {apt.phone || "Sin teléfono"}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isPending ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
          {isPending ? "⏳ Pendiente" : "✅ Completada"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
        {[
          ["📅 Fecha", dateLabel(apt.date)],
          ["🕐 Hora", `${apt.time} (${apt.hours}h)`],
          ["💰 Costo", `${apt.cost}€`],
          ["💳 Anticipo", `${apt.advance_payment}€`],
        ].map(([label, val]) => (
          <div key={label} className="bg-pink-50 rounded-lg p-2">
            <p className="text-pink-400">{label}</p>
            <p className="font-semibold text-pink-700">{val}</p>
          </div>
        ))}
      </div>

      {!confirmDel ? (
        <div className="flex gap-2">
          {isPending && (
            <button onClick={() => onComplete(apt.id)}
              className="flex-1 btn-glam text-white py-2 rounded-xl font-semibold text-sm">
              ✅ Completar
            </button>
          )}
          <button onClick={() => setConfirmDel(true)}
            className="flex-1 bg-pink-100 hover:bg-pink-200 text-pink-700 py-2 rounded-xl font-semibold text-sm transition-colors">
            🗑️ Eliminar
          </button>
        </div>
      ) : (
        <div>
          <p className="text-pink-600 text-sm text-center mb-2">¿Eliminar esta cita?</p>
          <div className="flex gap-2">
            <button onClick={() => onDelete(apt.id)}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-xl text-sm font-semibold transition-colors">
              Sí, eliminar
            </button>
            <button onClick={() => setConfirmDel(false)}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-xl text-sm font-semibold transition-colors">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AppointmentsPage({ appointments, onComplete, onDelete }) {
  const [tab, setTab] = useState("pending");
  const pending = appointments.filter(a => a.status === "pending");
  const completed = appointments.filter(a => a.status === "completed");
  const list = tab === "pending" ? pending : completed;

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto">
      <div className="glass-card rounded-2xl p-2 mb-6 flex gap-2 justify-center">
        {[["pending","📅 Agendadas"],["completed","✅ Realizadas"]].map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all ${tab === t ? "bg-gradient-to-r from-pink-300 to-pink-500 text-white shadow" : "text-pink-700 hover:bg-pink-100"}`}>
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center">
          <span className="text-5xl block mb-4">{tab === "pending" ? "📭" : "🎉"}</span>
          <p className="text-pink-600 font-semibold">
            {tab === "pending" ? "No hay citas agendadas" : "No hay citas realizadas aún"}
          </p>
          <p className="text-pink-400 text-sm mt-1">
            {tab === "pending" ? "Las nuevas citas aparecerán aquí" : "Completa citas para verlas aquí"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map(apt => (
            <AppointmentCard key={apt.id} apt={apt} onComplete={onComplete} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── EARNINGS ──────────────────────────────────────────────────────────────────
function EarningsPage({ appointments }) {
  const completed = appointments.filter(a => a.status === "completed");
  const pending = appointments.filter(a => a.status === "pending");

  let weekly = 0, monthly = 0, yearly = 0, totalHours = 0;
  const students = new Set();
  const ws = weekStart(), ms = monthStart(), ys = yearStart();

  completed.forEach(apt => {
    const d = new Date(apt.date);
    totalHours += apt.hours || 1;
    students.add(apt.client_name);
    if (d >= ws) weekly += apt.cost;
    if (d >= ms) monthly += apt.cost;
    if (d >= ys) yearly += apt.cost;
  });

  const stats = [
    { emoji: "📆", label: "Semanal", value: `${weekly}€`, gradient: "from-pink-100 to-rose-100" },
    { emoji: "🗓️", label: "Mensual", value: `${monthly}€`, gradient: "from-pink-200 to-rose-200" },
    { emoji: "🏆", label: "Anual", value: `${yearly}€`, gradient: "from-pink-300 to-rose-300" },
  ];

  const counts = [
    { label: "Clases Realizadas", value: completed.length },
    { label: "Horas Totales", value: totalHours },
    { label: "Citas Pendientes", value: pending.length },
    { label: "Estudiantes", value: students.size },
  ];

  return (
    <div className="px-4 py-6 max-w-4xl mx-auto space-y-6">
      <div className="glass-card rounded-3xl p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-pink-700 text-center mb-6">💎 Resumen de Ganancias</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {stats.map(s => (
            <div key={s.label} className={`bg-gradient-to-br ${s.gradient} rounded-2xl p-5 text-center`}>
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-white shadow-lg flex items-center justify-center text-2xl">{s.emoji}</div>
              <p className="text-pink-500 font-semibold text-sm">{s.label}</p>
              <p className="text-3xl font-bold text-pink-600 mt-1">{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-pink-700 mb-4">📊 Estadísticas</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {counts.map(c => (
            <div key={c.label} className="bg-pink-50 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-pink-600">{c.value}</p>
              <p className="text-pink-500 text-xs mt-1">{c.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── WEB SEARCH ────────────────────────────────────────────────────────────────
function ResourcesPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const suggestions = [
    "ejercicios para principiantes",
    "piezas fáciles para niños",
    "técnica de escalas piano",
    "repertorio clásico intermedio",
    "canciones pop en piano",
    "teoría musical básica",
  ];

  async function search(q) {
    const term = q || query;
    if (!term.trim()) return;
    setLoading(true); setSearched(true); setError(""); setResults([]);
    try {
      const r = await searchPianoResources(term);
      setResults(r);
      if (r.length === 0) setError("No se encontraron resultados. Intenta con otro término.");
    } catch {
      setError("Error al buscar. Intenta de nuevo.");
    }
    setLoading(false);
  }

  return (
    <div className="px-4 py-6 max-w-3xl mx-auto">
      <div className="glass-card rounded-3xl p-6 shadow-xl mb-6">
        <div className="text-center mb-5">
          <div className="text-4xl mb-2">🔍</div>
          <h2 className="text-2xl font-bold text-pink-700">Recursos Musicales</h2>
          <p className="text-pink-400 text-sm mt-1">Busca materiales, partituras y ejercicios de piano</p>
        </div>

        <div className="flex gap-2 mb-4">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && search()}
            placeholder="Ej: piezas fáciles para niños..."
            className="flex-1 px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none text-sm"
          />
          <button onClick={() => search()} disabled={loading}
            className={`btn-glam text-white px-5 py-3 rounded-xl font-bold text-sm transition-all ${loading ? "opacity-60" : ""}`}>
            {loading ? "⏳" : "Buscar"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestions.map(s => (
            <button key={s} onClick={() => { setQuery(s); search(s); }}
              className="px-3 py-1.5 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-full text-xs font-semibold transition-colors">
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="text-3xl animate-pulse mb-2">🎹</div>
          <p className="text-pink-500 text-sm animate-pulse">Buscando recursos...</p>
        </div>
      )}

      {error && !loading && (
        <div className="glass-card rounded-2xl p-6 text-center">
          <p className="text-pink-500">{error}</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-4 animate-fadein">
          <p className="text-pink-500 text-sm text-center">{results.length} resultado{results.length !== 1 ? "s" : ""} encontrado{results.length !== 1 ? "s" : ""}</p>
          {results.map((r, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 shadow-lg hover:shadow-pink-200 transition-shadow">
              <div className="flex items-start gap-3">
                <span className="text-2xl mt-0.5">{r.emoji || "🎵"}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-pink-700 text-sm mb-1 leading-snug">{r.title}</h4>
                  <p className="text-pink-500 text-xs leading-relaxed mb-3">{r.summary}</p>
                  {r.url && r.url !== "#" && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-800 bg-pink-50 px-3 py-1.5 rounded-lg transition-colors">
                      Ver recurso →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !searched && (
        <div className="glass-card rounded-2xl p-8 text-center text-pink-400">
          <p className="text-4xl mb-3">🎼</p>
          <p className="text-sm">Busca partituras, ejercicios técnicos, teoría musical y más recursos para tus clases.</p>
        </div>
      )}
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("calculator");
  const [initHours, setInitHours] = useState(1);
  const [appointments, setAppointments] = useState([]);
  const [toast, setToast] = useState({ msg: "", visible: false });

  // Load from storage on mount
  useEffect(() => {
    loadAppointments().then(setAppointments);
  }, []);

  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3000);
  }, []);

  const handleContinue = (hours) => {
    setInitHours(hours);
    setPage("agenda");
  };

  const handleBooked = async (apt) => {
    const updated = [...appointments, apt];
    setAppointments(updated);
    await saveAppointments(updated);
  };

  const handleComplete = async (id) => {
    const updated = appointments.map(a => a.id === id ? { ...a, status: "completed" } : a);
    setAppointments(updated);
    await saveAppointments(updated);
    showToast("¡Cita completada! 🎉");
  };

  const handleDelete = async (id) => {
    const updated = appointments.filter(a => a.id !== id);
    setAppointments(updated);
    await saveAppointments(updated);
    showToast("Cita eliminada");
  };

  const navItems = [
    { page: "calculator", label: "💰 Calculadora" },
    { page: "agenda",     label: "📅 Agenda" },
    { page: "appointments", label: "📋 Citas" },
    { page: "earnings",   label: "💎 Ganancias" },
    { page: "resources",  label: "🔍 Recursos" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-rose-100">
      <style>{`
        * { font-family: 'Lora', Georgia, serif; }
        h1, h2, h3, h4 { font-family: 'Libre Baskerville', Georgia, serif; }
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Lora:wght@400;500;600&display=swap');
        .glass-card {
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,182,193,0.3);
        }
        .btn-glam {
          background: linear-gradient(135deg, #FFB6C1 0%, #FF69B4 100%);
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(255,105,180,0.3);
        }
        .btn-glam:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(255,105,180,0.4);
        }
        @keyframes fadein {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadein { animation: fadein 0.35s ease-out forwards; }
      `}</style>

      {/* Header }
      <header className="glass-card sticky top-0 z-40 px-4 py-3 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-pink-300 to-pink-500 flex items-center justify-center shadow-lg text-xl">🎹</div>
          <div>
            <h1 className="text-lg font-bold text-pink-700 leading-tight">Kriss Flores</h1>
            <p className="text-xs text-pink-400">Piano Academy</p>
          </div>
        </div>
      </header>

      {/* Nav }
      <nav className="glass-card mx-4 mt-4 rounded-2xl p-2 shadow-md">
        <div className="flex flex-wrap gap-1.5 justify-center">
          {navItems.map(n => (
            <NavButton key={n.page} label={n.label} page={n.page} active={page === n.page} onClick={setPage} />
          ))}
        </div>
      </nav>

      {/* Pages }
      <main className="animate-fadein" key={page}>
        {page === "calculator"   && <CalculatorPage onContinue={handleContinue} />}
        {page === "agenda"       && <AgendaPage initHours={initHours} onBooked={handleBooked} showToast={showToast} />}
        {page === "appointments" && <AppointmentsPage appointments={appointments} onComplete={handleComplete} onDelete={handleDelete} />}
        {page === "earnings"     && <EarningsPage appointments={appointments} />}
        {page === "resources"    && <ResourcesPage />}
      </main>

      <Toast message={toast.msg} visible={toast.visible} />
    </div>
  );
}*/
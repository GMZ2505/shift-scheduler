import React, { useMemo, useState } from "react";
import { Trash2, Plus, Store, Users, CalendarDays, Sparkles, Clock3, Lock, Copy, Download } from "lucide-react";

const defaultStores = [
  {
    id: 1,
    name: "Medano",
    location: "Medano Beach",
    morningSalesNeeded: 2,
    morningUpsellersNeeded: 1,
    eveningSalesNeeded: 2,
    eveningUpsellersNeeded: 1,
  },
  {
    id: 2,
    name: "Marina",
    location: "Marina",
    morningSalesNeeded: 4,
    morningUpsellersNeeded: 1,
    eveningSalesNeeded: 4,
    eveningUpsellersNeeded: 1,
  },
  {
    id: 3,
    name: "Rolex",
    location: "Marina",
    morningSalesNeeded: 4,
    morningUpsellersNeeded: 1,
    eveningSalesNeeded: 4,
    eveningUpsellersNeeded: 1,
  },
  {
    id: 4,
    name: "Captain-Tony",
    location: "Marina",
    morningSalesNeeded: 3,
    morningUpsellersNeeded: 1,
    eveningSalesNeeded: 3,
    eveningUpsellersNeeded: 1,
  },
];

const defaultEmployees = [
  { id: 1, name: "Guy", role: "Upseller", fixedStoreId: 2, unavailable: "saturday", preferredStoreIds: [2] },
  { id: 2, name: "Hugo", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 3, name: "Ori", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 4, name: "Meir", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 5, name: "Peter", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 6, name: "Lior", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 7, name: "Ann", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 8, name: "Rosie", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 9, name: "Liron", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 10, name: "Gabriel", role: "Upseller", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 11, name: "Michal", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 12, name: "Grazia", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 13, name: "Orel", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 14, name: "Issac", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 15, name: "Eden", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 16, name: "Hana", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 17, name: "Victoria", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 18, name: "Bonus", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 19, name: "Valentina", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 20, name: "Ethan", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 21, name: "Jack", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 22, name: "Ivon", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 23, name: "Bogdan", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 24, name: "Cruz", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 25, name: "Barbie", role: "Upseller", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 26, name: "Hila", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 27, name: "Moshe", role: "Upseller", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
  { id: 28, name: "Yosef", role: "Sales", fixedStoreId: null, unavailable: "saturday", preferredStoreIds: [] },
];

const roleOptions = ["Sales", "Upseller"];

function parseUnavailableDays(text) {
  return String(text || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

function dayName(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  return d.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
}

function shiftNeeds(store, shiftKey) {
  if (shiftKey === "morning") {
    return {
      sales: Number(store.morningSalesNeeded) || 0,
      upsellers: Number(store.morningUpsellersNeeded) || 0,
    };
  }
  return {
    sales: Number(store.eveningSalesNeeded) || 0,
    upsellers: Number(store.eveningUpsellersNeeded) || 0,
  };
}

function makeEmptyAssignment(store, shiftKey) {
  const needs = shiftNeeds(store, shiftKey);
  return {
    storeId: store.id,
    storeName: store.name,
    location: store.location,
    shift: shiftKey,
    salesNeeded: needs.sales,
    upsellersNeeded: needs.upsellers,
    sales: [],
    upsellers: [],
  };
}

function chooseBestCandidate(candidates, storeId, usageMap) {
  return [...candidates].sort((a, b) => {
    const aFixed = a.fixedStoreId === storeId ? 1 : 0;
    const bFixed = b.fixedStoreId === storeId ? 1 : 0;
    if (bFixed !== aFixed) return bFixed - aFixed;

    const aPref = (a.preferredStoreIds || []).includes(storeId) ? 1 : 0;
    const bPref = (b.preferredStoreIds || []).includes(storeId) ? 1 : 0;
    if (bPref !== aPref) return bPref - aPref;

    const aUsage = usageMap.get(a.id) || 0;
    const bUsage = usageMap.get(b.id) || 0;
    if (aUsage !== bUsage) return aUsage - bUsage;

    return a.name.localeCompare(b.name);
  })[0];
}

function fillRoleSlots({ pool, count, role, storeId, usedIds, usageMap }) {
  const picked = [];

  for (let i = 0; i < count; i++) {
    const candidates = pool.filter((emp) => {
      if (usedIds.has(emp.id)) return false;
      if (emp.role !== role) return false;
      if (emp.fixedStoreId && emp.fixedStoreId !== storeId) return false;
      return true;
    });

    const chosen = chooseBestCandidate(candidates, storeId, usageMap);
    if (!chosen) break;

    picked.push(chosen);
    usedIds.add(chosen.id);
    usageMap.set(chosen.id, (usageMap.get(chosen.id) || 0) + 1);
  }

  return picked;
}

function generateSchedule({ employees, stores, date }) {
  const weekday = dayName(date);
  const isClosedDay = weekday === "saturday";

  if (isClosedDay) {
    return {
      weekday,
      isClosedDay: true,
      closedReason: "Saturday - all stores are closed.",
      morning: [],
      evening: [],
      unassigned: [],
      warnings: [],
    };
  }

  const availableEmployees = employees.filter((emp) => {
    const blockedDays = parseUnavailableDays(emp.unavailable);
    return !blockedDays.includes(weekday);
  });

  const usageMap = new Map();
  availableEmployees.forEach((emp) => usageMap.set(emp.id, 0));

  const morningAssignments = stores.map((store) => makeEmptyAssignment(store, "morning"));
  const eveningAssignments = stores.map((store) => makeEmptyAssignment(store, "evening"));
  const warnings = [];

  const shiftKeys = [
    { key: "morning", label: "Morning", target: morningAssignments },
    { key: "evening", label: "Evening", target: eveningAssignments },
  ];

  for (const shift of shiftKeys) {
    const usedInShift = new Set();

    for (const assignment of shift.target) {
      const sales = fillRoleSlots({
        pool: availableEmployees,
        count: assignment.salesNeeded,
        role: "Sales",
        storeId: assignment.storeId,
        usedIds: usedInShift,
        usageMap,
      });

      const upsellers = fillRoleSlots({
        pool: availableEmployees,
        count: assignment.upsellersNeeded,
        role: "Upseller",
        storeId: assignment.storeId,
        usedIds: usedInShift,
        usageMap,
      });

      assignment.sales = sales;
      assignment.upsellers = upsellers;

      if (sales.length < assignment.salesNeeded) {
        warnings.push(`${shift.label}: ${assignment.storeName} is missing ${assignment.salesNeeded - sales.length} sales worker(s).`);
      }
      if (upsellers.length < assignment.upsellersNeeded) {
        warnings.push(`${shift.label}: ${assignment.storeName} is missing ${assignment.upsellersNeeded - upsellers.length} upseller(s).`);
      }
    }
  }

  const assignedIds = new Set();
  [...morningAssignments, ...eveningAssignments].forEach((assignment) => {
    [...assignment.sales, ...assignment.upsellers].forEach((emp) => assignedIds.add(emp.id));
  });

  const unassigned = availableEmployees.filter((emp) => !assignedIds.has(emp.id));

  return {
    weekday,
    isClosedDay: false,
    closedReason: "",
    morning: morningAssignments,
    evening: eveningAssignments,
    unassigned,
    warnings,
  };
}

function shiftLabel(shiftKey) {
  return shiftKey === "morning" ? "09:00 - 15:00" : "15:00 - 21:00";
}

function downloadFile(filename, content, type = "application/json") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function cardStyle() {
  return {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16,
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
  };
}

function buttonStyle(kind = "primary") {
  return {
    padding: "10px 14px",
    borderRadius: 12,
    border: kind === "primary" ? "1px solid #111827" : "1px solid #d1d5db",
    background: kind === "primary" ? "#111827" : "white",
    color: kind === "primary" ? "white" : "#111827",
    cursor: "pointer",
    fontWeight: 600,
  };
}

function inputStyle() {
  return {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
  };
}

function smallBadgeStyle(bg = "#f3f4f6", color = "#111827") {
  return {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 999,
    background: bg,
    color,
    fontSize: 12,
    fontWeight: 600,
    border: "1px solid #e5e7eb",
  };
}

function AssignmentCard({ assignment }) {
  return (
    <div style={cardStyle()}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Store size={16} />
          <h3 style={{ margin: 0, fontSize: 18 }}>{assignment.storeName}</h3>
        </div>
        <span style={smallBadgeStyle()}>{shiftLabel(assignment.shift)}</span>
      </div>
      <p style={{ margin: "0 0 16px 0", color: "#6b7280", fontSize: 14 }}>{assignment.location}</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ background: "#f8fafc", padding: 12, borderRadius: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Sales</div>
          <div style={{ color: "#6b7280", fontSize: 12, marginBottom: 10 }}>Needed: {assignment.salesNeeded}</div>
          <div style={{ display: "grid", gap: 8 }}>
            {assignment.sales.length ? assignment.sales.map((emp) => (
              <div key={emp.id} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 10 }}>
                <div style={{ fontWeight: 600 }}>{emp.name}</div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>{emp.fixedStoreId === assignment.storeId ? "Fixed here" : "Dynamic"}</div>
              </div>
            )) : <div style={{ color: "#dc2626", fontSize: 14 }}>No sales assigned</div>}
          </div>
        </div>

        <div style={{ background: "#fffbeb", padding: 12, borderRadius: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Upseller</div>
          <div style={{ color: "#6b7280", fontSize: 12, marginBottom: 10 }}>Needed: {assignment.upsellersNeeded}</div>
          <div style={{ display: "grid", gap: 8 }}>
            {assignment.upsellers.length ? assignment.upsellers.map((emp) => (
              <div key={emp.id} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, padding: 10 }}>
                <div style={{ fontWeight: 600 }}>{emp.name}</div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>{emp.fixedStoreId === assignment.storeId ? "Fixed here" : "Dynamic"}</div>
              </div>
            )) : <div style={{ color: "#dc2626", fontSize: 14 }}>No upseller assigned</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ShiftSchedulerMVP() {
  const [employees, setEmployees] = useState(defaultEmployees);
  const [stores, setStores] = useState(defaultStores);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [activeTab, setActiveTab] = useState("employees");
  const [employeeName, setEmployeeName] = useState("");
  const [employeeRole, setEmployeeRole] = useState("Sales");
  const [employeeUnavailable, setEmployeeUnavailable] = useState("saturday");
  const [employeeFixedStoreId, setEmployeeFixedStoreId] = useState("none");
  const [storeName, setStoreName] = useState("");
  const [storeLocation, setStoreLocation] = useState("");
  const [morningSales, setMorningSales] = useState("1");
  const [morningUpsellers, setMorningUpsellers] = useState("1");
  const [eveningSales, setEveningSales] = useState("1");
  const [eveningUpsellers, setEveningUpsellers] = useState("1");
  const [importText, setImportText] = useState("");

  const result = useMemo(() => generateSchedule({ employees, stores, date }), [employees, stores, date]);

  const addEmployee = () => {
    if (!employeeName.trim()) return;
    setEmployees((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: employeeName.trim(),
        role: employeeRole,
        unavailable: employeeUnavailable.trim(),
        fixedStoreId: employeeFixedStoreId === "none" ? null : Number(employeeFixedStoreId),
        preferredStoreIds: employeeFixedStoreId === "none" ? [] : [Number(employeeFixedStoreId)],
      },
    ]);
    setEmployeeName("");
    setEmployeeRole("Sales");
    setEmployeeUnavailable("saturday");
    setEmployeeFixedStoreId("none");
  };

  const addStore = () => {
    if (!storeName.trim()) return;
    setStores((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: storeName.trim(),
        location: storeLocation.trim(),
        morningSalesNeeded: Number(morningSales) || 0,
        morningUpsellersNeeded: Number(morningUpsellers) || 0,
        eveningSalesNeeded: Number(eveningSales) || 0,
        eveningUpsellersNeeded: Number(eveningUpsellers) || 0,
      },
    ]);
    setStoreName("");
    setStoreLocation("");
    setMorningSales("1");
    setMorningUpsellers("1");
    setEveningSales("1");
    setEveningUpsellers("1");
  };

  const deleteEmployee = (id) => setEmployees((prev) => prev.filter((e) => e.id !== id));
  const deleteStore = (id) => setStores((prev) => prev.filter((s) => s.id !== id));

  const togglePreference = (employeeId, storeId) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== employeeId) return emp;
        if (emp.fixedStoreId) return emp;
        const current = emp.preferredStoreIds || [];
        const next = current.includes(storeId)
          ? current.filter((id) => id !== storeId)
          : [...current, storeId];
        return { ...emp, preferredStoreIds: next };
      })
    );
  };

  const setEmployeeRoleQuick = (employeeId, role) => {
    setEmployees((prev) => prev.map((emp) => (emp.id === employeeId ? { ...emp, role } : emp)));
  };

  const setEmployeeFixedStore = (employeeId, storeIdValue) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== employeeId) return emp;
        const fixedStoreId = storeIdValue === "none" ? null : Number(storeIdValue);
        return {
          ...emp,
          fixedStoreId,
          preferredStoreIds: fixedStoreId ? [fixedStoreId] : emp.preferredStoreIds || [],
        };
      })
    );
  };

  const loadFromText = () => {
    try {
      const parsed = JSON.parse(importText || "{}");
      if (parsed.employees) setEmployees(parsed.employees);
      if (parsed.stores) setStores(parsed.stores);
    } catch {
      alert("Invalid JSON");
    }
  };

  const exportData = JSON.stringify({ employees, stores }, null, 2);

  const whatsappText = useMemo(() => {
    if (result.isClosedDay) return `Schedule for ${date}\n${result.closedReason}`;

    const formatShift = (title, items) => {
      const lines = [title];
      items.forEach((assignment) => {
        const allWorkers = [
          ...assignment.sales.map((x) => `${x.name} (sales)`),
          ...assignment.upsellers.map((x) => `${x.name} (upseller)`),
        ];
        lines.push(`- ${assignment.storeName}: ${allWorkers.length ? allWorkers.join(", ") : "No staff assigned"}`);
      });
      return lines.join("\n");
    };

    return [
      `Schedule for ${date} - ${result.weekday}`,
      "",
      formatShift("Morning 09:00 - 15:00", result.morning),
      "",
      formatShift("Evening 15:00 - 21:00", result.evening),
      result.warnings.length ? `\nWarnings:\n${result.warnings.map((w) => `- ${w}`).join("\n")}` : "",
    ].join("\n");
  }, [result, date]);

  const copyWhatsappText = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      alert("Schedule copied.");
    } catch {
      alert("Could not copy. Please copy manually.");
    }
  };

  const tabButton = (id, label) => (
    <button onClick={() => setActiveTab(id)} style={buttonStyle(activeTab === id ? "primary" : "secondary")}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: 24, fontFamily: "Arial, sans-serif", color: "#111827" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gap: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 34 }}>Gabriel Shift Scheduler</h1>
            <p style={{ margin: "8px 0 0 0", color: "#6b7280" }}>4 stores, morning and evening shifts, fixed staff, upseller coverage, and one-click daily planning.</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <label htmlFor="date" style={{ fontWeight: 600 }}>Schedule Date</label>
            <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ ...inputStyle(), width: 180 }} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
          <div style={cardStyle()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontWeight: 700, fontSize: 20 }}>
              <CalendarDays size={20} /> Generated Schedule
            </div>

            <div style={{ ...cardStyle(), boxShadow: "none" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                <span style={smallBadgeStyle()}>{result.weekday}</span>
                <span style={smallBadgeStyle("white")}>{date}</span>
                <span style={smallBadgeStyle("white")}>Store hours: 09:00 - 21:00</span>
                <span style={smallBadgeStyle("white")}>Shifts: 6 hours</span>
              </div>

              {result.isClosedDay ? (
                <div style={{ border: "1px solid #fde68a", background: "#fffbeb", borderRadius: 18, padding: 24, textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>Closed Day</div>
                  <div style={{ marginTop: 8, color: "#6b7280" }}>{result.closedReason}</div>
                </div>
              ) : (
                <div style={{ display: "grid", gap: 24 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, fontWeight: 700, fontSize: 20 }}><Clock3 size={20} /> Morning Shift</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                      {result.morning.map((assignment) => <AssignmentCard key={`morning-${assignment.storeId}`} assignment={assignment} />)}
                    </div>
                  </div>

                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, fontWeight: 700, fontSize: 20 }}><Clock3 size={20} /> Evening Shift</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                      {result.evening.map((assignment) => <AssignmentCard key={`evening-${assignment.storeId}`} assignment={assignment} />)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
              <div style={cardStyle()}>
                <h3 style={{ marginTop: 0 }}>Unassigned Available Employees</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.unassigned.length ? result.unassigned.map((emp) => (
                    <span key={emp.id} style={smallBadgeStyle("white")}>{emp.name} · {emp.role}</span>
                  )) : <span style={{ color: "#6b7280" }}>Everyone is used in the schedule.</span>}
                </div>
              </div>

              <div style={cardStyle()}>
                <h3 style={{ marginTop: 0 }}>Warnings</h3>
                <div style={{ display: "grid", gap: 8, fontSize: 14 }}>
                  {result.warnings.length ? result.warnings.map((warning, index) => (
                    <div key={index} style={{ borderRadius: 12, background: "#fef2f2", border: "1px solid #fecaca", padding: 10, color: "#b91c1c" }}>{warning}</div>
                  )) : <div style={{ color: "#6b7280" }}>No issues detected.</div>}
                </div>
              </div>
            </div>
          </div>

          <div style={cardStyle()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontWeight: 700, fontSize: 20 }}>
              <Sparkles size={20} /> Business Rules
            </div>
            <div style={{ display: "grid", gap: 10, color: "#4b5563", fontSize: 14 }}>
              <div>• Saturday is automatically closed</div>
              <div>• Every store gets sales workers + upseller slots by shift</div>
              <div>• Guy is fixed to Marina</div>
              <div>• Upsellers are: Moshe, Gabriel, Guy, Barbie</div>
              <div>• Everyone else stays dynamic unless you lock them</div>
              <div>• Morning shift: 09:00 - 15:00</div>
              <div>• Evening shift: 15:00 - 21:00</div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {tabButton("employees", "Employees")}
          {tabButton("stores", "Stores")}
          {tabButton("rules", "Rules")}
          {tabButton("data", "Data / WhatsApp")}
        </div>

        {activeTab === "employees" && (
          <div style={cardStyle()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontWeight: 700, fontSize: 20 }}><Users size={20} /> Employees</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 16 }}>
              <div>
                <label>Name</label>
                <input value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} placeholder="Employee name" style={inputStyle()} />
              </div>
              <div>
                <label>Role</label>
                <select value={employeeRole} onChange={(e) => setEmployeeRole(e.target.value)} style={inputStyle()}>
                  {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>
              <div>
                <label>Unavailable Days</label>
                <input value={employeeUnavailable} onChange={(e) => setEmployeeUnavailable(e.target.value)} placeholder="saturday" style={inputStyle()} />
              </div>
              <div>
                <label>Fixed Store</label>
                <select value={employeeFixedStoreId} onChange={(e) => setEmployeeFixedStoreId(e.target.value)} style={inputStyle()}>
                  <option value="none">Dynamic</option>
                  {stores.map((store) => <option key={store.id} value={String(store.id)}>{store.name}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "end" }}>
                <button onClick={addEmployee} style={{ ...buttonStyle("primary"), width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Plus size={16} /> Add Employee</button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {employees.map((emp) => (
                <div key={emp.id} style={cardStyle()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{emp.name}</div>
                      <div style={{ color: "#6b7280", fontSize: 14 }}>{emp.role}</div>
                    </div>
                    <button onClick={() => deleteEmployee(emp.id)} style={{ ...buttonStyle("secondary"), padding: 8 }}><Trash2 size={16} /></button>
                  </div>

                  <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                    <div>
                      <label style={{ fontSize: 12 }}>Role</label>
                      <select value={emp.role} onChange={(e) => setEmployeeRoleQuick(emp.id, e.target.value)} style={inputStyle()}>
                        {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: 12 }}>Fixed Store</label>
                      <select value={emp.fixedStoreId ? String(emp.fixedStoreId) : "none"} onChange={(e) => setEmployeeFixedStore(emp.id, e.target.value)} style={inputStyle()}>
                        <option value="none">Dynamic</option>
                        {stores.map((store) => <option key={store.id} value={String(store.id)}>{store.name}</option>)}
                      </select>
                    </div>

                    <div style={{ color: "#4b5563", fontSize: 14 }}>Unavailable: {emp.unavailable || "None"}</div>
                    {emp.fixedStoreId ? <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#6b7280", fontSize: 12 }}><Lock size={14} /> Fixed to {stores.find((s) => s.id === emp.fixedStoreId)?.name}</div> : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "stores" && (
          <div style={cardStyle()}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontWeight: 700, fontSize: 20 }}><Store size={20} /> Stores</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12, marginBottom: 16 }}>
              <div>
                <label>Store Name</label>
                <input value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Store name" style={inputStyle()} />
              </div>
              <div>
                <label>Location</label>
                <input value={storeLocation} onChange={(e) => setStoreLocation(e.target.value)} placeholder="Marina / Medano" style={inputStyle()} />
              </div>
              <div>
                <label>Morning Sales</label>
                <input type="number" min="0" value={morningSales} onChange={(e) => setMorningSales(e.target.value)} style={inputStyle()} />
              </div>
              <div>
                <label>Morning Upsellers</label>
                <input type="number" min="0" value={morningUpsellers} onChange={(e) => setMorningUpsellers(e.target.value)} style={inputStyle()} />
              </div>
              <div>
                <label>Evening Sales</label>
                <input type="number" min="0" value={eveningSales} onChange={(e) => setEveningSales(e.target.value)} style={inputStyle()} />
              </div>
              <div>
                <label>Evening Upsellers</label>
                <input type="number" min="0" value={eveningUpsellers} onChange={(e) => setEveningUpsellers(e.target.value)} style={inputStyle()} />
              </div>
            </div>
            <button onClick={addStore} style={{ ...buttonStyle("primary"), display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 16 }}><Plus size={16} /> Add Store</button>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
              {stores.map((store) => (
                <div key={store.id} style={cardStyle()}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{store.name}</div>
                      <div style={{ color: "#6b7280", fontSize: 14 }}>{store.location || "No location set"}</div>
                    </div>
                    <button onClick={() => deleteStore(store.id)} style={{ ...buttonStyle("secondary"), padding: 8 }}><Trash2 size={16} /></button>
                  </div>
                  <div style={{ marginTop: 12, display: "grid", gap: 6, color: "#4b5563", fontSize: 14 }}>
                    <div>Morning: {store.morningSalesNeeded} sales / {store.morningUpsellersNeeded} upseller</div>
                    <div>Evening: {store.eveningSalesNeeded} sales / {store.eveningUpsellersNeeded} upseller</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "rules" && (
          <div style={cardStyle()}>
            <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>Store Preferences</div>
            <div style={{ display: "grid", gap: 12 }}>
              {employees.map((emp) => (
                <div key={emp.id} style={cardStyle()}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                    <div style={{ fontWeight: 700 }}>{emp.name}</div>
                    <span style={smallBadgeStyle("white")}>{emp.role}</span>
                    {emp.fixedStoreId ? <span style={smallBadgeStyle()}>Fixed</span> : null}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {stores.map((store) => {
                      const active = (emp.preferredStoreIds || []).includes(store.id);
                      return (
                        <button
                          key={store.id}
                          onClick={() => togglePreference(emp.id, store.id)}
                          disabled={Boolean(emp.fixedStoreId)}
                          style={{ ...buttonStyle(active ? "primary" : "secondary"), opacity: emp.fixedStoreId ? 0.6 : 1 }}
                        >
                          {store.name}
                        </button>
                      );
                    })}
                  </div>
                  {emp.fixedStoreId ? <div style={{ marginTop: 8, color: "#6b7280", fontSize: 12 }}>This employee is fixed, so preferences are locked.</div> : null}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "data" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={cardStyle()}>
              <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>WhatsApp Output</div>
              <textarea value={whatsappText} readOnly style={{ ...inputStyle(), minHeight: 320, resize: "vertical" }} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
                <button onClick={copyWhatsappText} style={{ ...buttonStyle("primary"), display: "inline-flex", alignItems: "center", gap: 8 }}><Copy size={16} /> Copy Schedule</button>
                <button onClick={() => downloadFile(`schedule-${date}.txt`, whatsappText, "text/plain")} style={{ ...buttonStyle("secondary"), display: "inline-flex", alignItems: "center", gap: 8 }}><Download size={16} /> Download TXT</button>
              </div>
            </div>

            <div style={cardStyle()}>
              <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 16 }}>Import / Export Data</div>
              <textarea value={exportData} readOnly style={{ ...inputStyle(), minHeight: 180, resize: "vertical", fontFamily: "monospace", fontSize: 12 }} />
              <div style={{ marginTop: 12 }}>
                <button onClick={() => downloadFile("gabriel-shift-data.json", exportData)} style={{ ...buttonStyle("secondary"), display: "inline-flex", alignItems: "center", gap: 8 }}><Download size={16} /> Download JSON</button>
              </div>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                style={{ ...inputStyle(), minHeight: 140, resize: "vertical", fontFamily: "monospace", fontSize: 12, marginTop: 12 }}
                placeholder='{"employees": [...], "stores": [...]}'
              />
              <div style={{ marginTop: 12 }}>
                <button onClick={loadFromText} style={buttonStyle("primary")}>Load Data</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
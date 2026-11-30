import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Car, Users, Handshake, ShieldCheck, NotepadText, FileSpreadsheet,
  Activity, DownloadCloud, CheckCircle2, FileText, BarChart3,
  TrendingUp, AlertTriangle, Database, RefreshCw
} from "lucide-react";
import { CardSim } from "lucide-react";
import { obtenerDashboardAnalitico, refrescarCacheDashboard } from "../../services/reporteService";
import { encolarDescarga, estaDescargando, suscribir } from "../../services/downloadQueue";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend, LineChart, Line
} from "recharts";

const inicialResumen = {
  totalVehiculosActiv: 0, totalConductoresActiv: 0,
  totalAsociacionesActiv: 0, totalAseguradorasActiv: 0,
  totalTucsActiv: 0, totalPersonasActiv: 0,
  totalEmpadronamientosActiv: 0, totalVehiculosSegurosActiv: 0,
};

const extraerData = (response) => response?.data ?? response ?? {};

function TarjetaIndicador({ titulo, valor, Icono, tono = "blue", detalle }) {
  const tonos = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    violet: "bg-violet-50 text-violet-700 ring-violet-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
  };
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">{titulo}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {(Number(valor) || 0).toLocaleString("es-PE")}
          </p>
          {detalle && <p className="mt-1 text-xs text-slate-500">{detalle}</p>}
        </div>
        <span className={`rounded-xl p-3 ring-1 ${tonos[tono] || tonos.blue}`}>
          <Icono size={20} />
        </span>
      </div>
    </article>
  );
}

export default function Reportes() {
  const [resumen, setResumen] = useState(inicialResumen);
  const [analitico, setAnalitico] = useState({
    totalRegistros: 0, totalActivos: 0, totalInactivos: 0,
    conductoresLicenciaVigente: 0, conductoresLicenciaVencida: 0,
    tucsPorVencer30Dias: 0, tucsVencidos: 0,
    segurosPorVencer30Dias: 0, segurosVencidos: 0,
    vehiculosPorAsociacion: [], comparacionModulos: [], registrosPorMes: [],
  });
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const unsubscribe = suscribir(() => forceUpdate((n) => n + 1));
    return unsubscribe;
  }, []);

  const cargarDatos = useCallback(async (forzarActualizacion = false) => {
    setLoading(true);
    setErrorCarga(false);
    try {
      if (forzarActualizacion) await refrescarCacheDashboard();
      // El endpoint analítico ya contiene activos e inactivos por módulo.
      // Derivamos el resumen de esa misma respuesta para evitar una segunda petición.
      const analiticoResponse = await obtenerDashboardAnalitico({ forceRefresh: forzarActualizacion });
      const datosAnaliticos = extraerData(analiticoResponse);
      const comparacion = datosAnaliticos?.comparacionModulos || [];
      const activosDe = (modulo) => Number(comparacion.find((item) => item.modulo === modulo)?.activos || 0);
      setResumen({
        totalVehiculosActiv: activosDe("Vehículos"),
        totalConductoresActiv: activosDe("Conductores"),
        totalAsociacionesActiv: activosDe("Asociaciones"),
        totalAseguradorasActiv: activosDe("Aseguradoras"),
        totalTucsActiv: activosDe("TUC"),
        totalPersonasActiv: activosDe("Personas"),
        totalEmpadronamientosActiv: activosDe("Empadronamientos"),
        totalVehiculosSegurosActiv: activosDe("Seguros"),
      });
      setAnalitico((actual) => ({
        ...actual,
        ...datosAnaliticos,
        vehiculosPorAsociacion: datosAnaliticos?.vehiculosPorAsociacion || [],
        comparacionModulos: datosAnaliticos?.comparacionModulos || [],
        registrosPorMes: datosAnaliticos?.registrosPorMes || [],
      }));
    } catch (error) {
      console.error("No se pudo cargar el dashboard:", error);
      setErrorCarga(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const handleDescarga = useCallback((tipo) => encolarDescarga(tipo), []);

  const entidades = useMemo(() => [
    { name: "Vehículos", value: resumen.totalVehiculosActiv, color: "#2563eb" },
    { name: "Conductores", value: resumen.totalConductoresActiv, color: "#0d9488" },
    { name: "Asociaciones", value: resumen.totalAsociacionesActiv, color: "#7c3aed" },
    { name: "Aseguradoras", value: resumen.totalAseguradorasActiv, color: "#db2777" },
    { name: "Empadronamientos", value: resumen.totalEmpadronamientosActiv, color: "#0891b2" },
    { name: "TUC", value: resumen.totalTucsActiv, color: "#d97706" },
    { name: "Personas", value: resumen.totalPersonasActiv, color: "#475569" },
    { name: "Seguros", value: resumen.totalVehiculosSegurosActiv, color: "#0284c7" },
  ], [resumen]);

  const exportaciones = [
    ["Padrón vehicular", "vehiculos", Car],
    ["Registro de conductores", "conductores", Users],
    ["Directorio de asociaciones", "asociaciones", Handshake],
    ["Aseguradoras", "aseguradoras", ShieldCheck],
    ["Empadronamientos", "empadronamientos", NotepadText],
    ["TUC emitidos", "tucs", CardSim],
    ["Personas", "personas", Users],
    ["Vehículos asegurados", "vehiculos-seguros", ShieldCheck],
  ];

  const filaExportacion = ([titulo, tipo, Icono], index) => {
    const activo = estaDescargando(tipo);
    return (
      <div key={tipo} className={`flex items-center justify-between gap-3 py-3 ${index < exportaciones.length - 1 ? "border-b border-slate-100" : ""}`}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-700"><Icono size={17} /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-700">{titulo}</p>
            <p className="text-xs text-slate-400">Archivo Excel (.xlsx)</p>
          </div>
        </div>
        <button onClick={() => handleDescarga(tipo)} disabled={activo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60">
          {activo ? <><Activity size={14} className="animate-spin" /> Preparando</> : <><DownloadCloud size={14} /> Descargar</>}
        </button>
      </div>
    );
  };

  return (
    <main className="w-full min-w-0 space-y-5 overflow-x-hidden pb-6 sm:space-y-6">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-blue-700 p-2 text-white"><BarChart3 size={20} /></span>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Dashboard y reportes</h1>
          </div>
          <p className="mt-2 text-sm text-slate-500">Indicadores generales de la gestión del transporte municipal.</p>
        </div>
        <button onClick={() => cargarDatos(true)} disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 sm:w-auto">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Actualizar datos
        </button>
      </header>

      {errorCarga && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle size={19} /> No se pudieron actualizar todos los indicadores. Intenta nuevamente.
        </div>
      )}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaIndicador titulo="Registros totales" valor={analitico.totalRegistros} Icono={Database} tono="blue" detalle="En los módulos principales" />
        <TarjetaIndicador titulo="Registros activos" valor={analitico.totalActivos} Icono={CheckCircle2} tono="emerald" detalle="Estado activo" />
        <TarjetaIndicador titulo="Registros inactivos" valor={analitico.totalInactivos} Icono={Activity} tono="slate" detalle="Estado inactivo" />
        <TarjetaIndicador titulo="TUC por vencer" valor={analitico.tucsPorVencer30Dias} Icono={AlertTriangle} tono="amber" detalle="Dentro de los próximos 30 días" />
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaIndicador titulo="Licencias vigentes" valor={analitico.conductoresLicenciaVigente} Icono={CheckCircle2} tono="emerald" detalle="Conductores activos con licencia vigente" />
        <TarjetaIndicador titulo="Licencias vencidas" valor={analitico.conductoresLicenciaVencida} Icono={AlertTriangle} tono="amber" detalle="Requieren renovación" />
        <TarjetaIndicador titulo="TUC vencidos" valor={analitico.tucsVencidos} Icono={NotepadText} tono="slate" detalle="Documentos fuera de vigencia" />
        <TarjetaIndicador titulo="Seguros vencidos" valor={analitico.segurosVencidos} Icono={ShieldCheck} tono="slate" detalle="Pólizas fuera de vigencia" />
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {entidades.map((item) => (
          <div key={item.name} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="text-sm font-medium text-slate-600">{item.name}</span>
            <strong className="text-lg text-slate-900">{(Number(item.value) || 0).toLocaleString("es-PE")}</strong>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 xl:col-span-3">
          <div className="mb-4">
            <h2 className="font-bold text-slate-900">Registros activos por módulo</h2>
            <p className="mt-1 text-xs text-slate-500">Comparación de los principales registros del sistema.</p>
          </div>
          <div className="h-72 w-full">
            {loading ? <div className="flex h-full items-center justify-center text-sm text-slate-400">Cargando indicadores…</div> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={entidades} margin={{ top: 8, right: 8, left: -18, bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" interval={0} angle={-22} textAnchor="end" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="Activos" radius={[6, 6, 0, 0]}>
                    {entidades.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 xl:col-span-2">
          <div className="mb-4">
            <h2 className="font-bold text-slate-900">Vehículos por asociación</h2>
            <p className="mt-1 text-xs text-slate-500">Según empadronamientos activos.</p>
          </div>
          {analitico.vehiculosPorAsociacion?.length ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analitico.vehiculosPorAsociacion.slice(0, 8)} layout="vertical" margin={{ left: 8, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="asociacion" width={105} tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="cantidad" name="Vehículos" fill="#2563eb" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="flex h-64 items-center justify-center text-center text-sm text-slate-400">No hay empadronamientos activos asociados para mostrar.</div>}
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-bold text-slate-900">Evolución de registros</h2>
          <p className="mt-1 text-xs text-slate-500">Nuevos registros creados por mes, durante los últimos 12 meses.</p>
        </div>
        <div className="h-72 w-full min-w-0">
          {analitico.registrosPorMes?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analitico.registrosPorMes} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="periodo" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="cantidad" name="Registros nuevos" stroke="#1d4ed8" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="flex h-full items-center justify-center text-sm text-slate-400">No hay datos históricos disponibles.</div>}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-bold text-slate-900">Comparación de activos e inactivos</h2>
          <p className="mt-1 text-xs text-slate-500">Permite identificar módulos con mayor volumen de registros fuera de servicio.</p>
        </div>
        <div className="h-80 w-full min-w-0">
          {analitico.comparacionModulos?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analitico.comparacionModulos} margin={{ top: 8, right: 8, left: -12, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="modulo" interval={0} angle={-18} textAnchor="end" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="activos" name="Activos" fill="#1d4ed8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="inactivos" name="Inactivos" fill="#94a3b8" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex h-full items-center justify-center text-sm text-slate-400">No hay datos de comparación disponibles.</div>}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <span className="rounded-xl bg-amber-100 p-3 text-amber-700"><AlertTriangle size={24} /></span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-900">Seguros próximos a vencer</p>
            <p className="mt-1 text-3xl font-bold text-amber-950">{Number(analitico.segurosPorVencer30Dias || 0).toLocaleString("es-PE")}</p>
            <p className="mt-1 text-xs text-amber-800">Pólizas con vencimiento dentro de los próximos 30 días.</p>
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-blue-50 p-3 text-blue-700"><TrendingUp size={22} /></span>
            <div>
              <h2 className="font-bold text-slate-900">Estado general del padrón</h2>
              <p className="text-xs text-slate-500">Distribución de registros activos e inactivos.</p>
            </div>
          </div>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="bg-blue-700 transition-all" style={{ width: `${analitico.totalRegistros ? (analitico.totalActivos / analitico.totalRegistros) * 100 : 0}%` }} />
            <div className="bg-slate-300" style={{ width: `${analitico.totalRegistros ? (analitico.totalInactivos / analitico.totalRegistros) * 100 : 0}%` }} />
          </div>
          <div className="mt-3 flex justify-between text-xs text-slate-500">
            <span>Activos: {Number(analitico.totalActivos || 0).toLocaleString("es-PE")}</span>
            <span>Inactivos: {Number(analitico.totalInactivos || 0).toLocaleString("es-PE")}</span>
          </div>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/80 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="text-emerald-700" size={19} />
            <h2 className="font-bold text-slate-900">Exportación de datos</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">Descarga los listados oficiales de cada módulo en formato Excel.</p>
        </div>
        <div className="grid grid-cols-1 gap-x-8 px-4 sm:grid-cols-2 sm:px-5">
          {exportaciones.map(filaExportacion)}
        </div>
        <div className="flex items-center justify-center gap-2 border-t border-blue-100 bg-blue-50/60 px-4 py-3 text-xs font-medium text-blue-800">
          <CheckCircle2 size={15} /> Las exportaciones se procesan en segundo plano.
        </div>
      </section>
    </main>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDownToLine, BarChart3, BusFront,
  CalendarClock, CarFront, CheckCircle2, Database, FileSpreadsheet,
  Handshake, LockKeyhole, RefreshCw, ShieldCheck, Users, WalletCards
} from "lucide-react";
import { encolarDescarga, estaDescargando, suscribir } from "../../services/downloadQueue";
import { obtenerDashboardAnalitico, refrescarCacheDashboard } from "../../services/reporteService";
import {
  Area, AreaChart, CartesianGrid, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";

const inicial = {
  totalRegistros: 0, totalActivos: 0, totalInactivos: 0,
  conductoresLicenciaVigente: 0, conductoresLicenciaVencida: 0,
  tucsPorVencer30Dias: 0, tucsVencidos: 0,
  segurosPorVencer30Dias: 0, segurosVencidos: 0,
  vehiculosPorAsociacion: [], comparacionModulos: [], registrosPorMes: [],
};
const numero = (value) => (Number(value) || 0).toLocaleString("es-PE");
const extraerData = (response) => response?.data ?? response ?? {};

const modulos = [
  { name: "Vehículos", key: "Vehículos", Icon: CarFront, color: "#2563eb", soft: "bg-blue-50 text-blue-700" },
  { name: "Conductores", key: "Conductores", Icon: Users, color: "#0f766e", soft: "bg-teal-50 text-teal-700" },
  { name: "Asociaciones", key: "Asociaciones", Icon: Handshake, color: "#7c3aed", soft: "bg-violet-50 text-violet-700" },
  { name: "Aseguradoras", key: "Aseguradoras", Icon: ShieldCheck, color: "#c2410c", soft: "bg-orange-50 text-orange-700" },
  { name: "Empadronamientos", key: "Empadronamientos", Icon: Database, color: "#0891b2", soft: "bg-cyan-50 text-cyan-700" },
  { name: "TUC", key: "TUC", Icon: WalletCards, color: "#ca8a04", soft: "bg-amber-50 text-amber-700" },
  { name: "Personas", key: "Personas", Icon: Users, color: "#475569", soft: "bg-slate-100 text-slate-700" },
  { name: "Seguros", key: "Seguros", Icon: ShieldCheck, color: "#0284c7", soft: "bg-sky-50 text-sky-700" },
];

const exportaciones = [
  ["Padrón vehicular", "vehiculos", CarFront],
  ["Registro de conductores", "conductores", Users],
  ["Directorio de asociaciones", "asociaciones", Handshake],
  ["Aseguradoras", "aseguradoras", ShieldCheck],
  ["Empadronamientos", "empadronamientos", Database],
  ["TUC emitidos", "tucs", WalletCards],
  ["Personas", "personas", Users],
  ["Vehículos asegurados", "vehiculos-seguros", ShieldCheck],
];

function Panel({ children, className = "" }) {
  return <section className={`min-w-0 rounded-[1.35rem] border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(15,35,75,0.055)] ${className}`}>{children}</section>;
}

function EncabezadoPanel({ eyebrow, title, subtitle, icon: Icon }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      {Icon && <span className="mt-0.5 rounded-xl bg-blue-50 p-2.5 text-blue-700"><Icon size={18} /></span>}
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">{eyebrow}</p>}
        <h2 className="text-[15px] font-bold tracking-tight text-slate-900 sm:text-base">{title}</h2>
        {subtitle && <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-[13px]">{subtitle}</p>}
      </div>
    </div>
  );
}

function Indicador({ label, value, hint, icon: Icon, tone = "blue", featured = false }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
  };
  return (
    <article className={`relative min-w-0 overflow-hidden rounded-2xl border p-4 sm:p-5 ${featured ? "border-blue-800 bg-[#102b59] text-white shadow-lg shadow-blue-950/10" : "border-slate-200 bg-white text-slate-900 shadow-[0_4px_16px_rgba(15,35,75,0.045)]"}`}>
      {featured && <div className="pointer-events-none absolute -right-7 -top-9 h-28 w-28 rounded-full border-[18px] border-white/5" />}
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[10px] font-bold uppercase tracking-[0.13em] ${featured ? "text-blue-100/75" : "text-slate-500"}`}>{label}</p>
          <p className={`mt-2 text-[2rem] font-extrabold leading-none tracking-[-0.045em] tabular-nums sm:text-[2.25rem] ${featured ? "text-white" : "text-slate-900"}`}>{numero(value)}</p>
          <p className={`mt-2 text-[11px] leading-relaxed ${featured ? "text-blue-100/75" : "text-slate-500"}`}>{hint}</p>
        </div>
        <span className={`shrink-0 rounded-xl p-2.5 ring-1 ${featured ? "bg-white/10 text-white ring-white/15" : tones[tone]}`}><Icon size={19} /></span>
      </div>
    </article>
  );
}

function TooltipGrafico({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-xl">
      <p className="mb-1 text-[11px] font-semibold text-slate-500">{label}</p>
      <p className="text-sm font-bold tabular-nums text-blue-800">{numero(payload[0].value)} <span className="text-xs font-medium text-slate-500">registros</span></p>
    </div>
  );
}

export default function Reportes() {
  const [analitico, setAnalitico] = useState(inicial);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const unsubscribe = suscribir(() => forceUpdate((n) => n + 1));
    return unsubscribe;
  }, []);

  const cargarDatos = useCallback(async (forzar = false) => {
    setLoading(true);
    setErrorCarga(false);
    try {
      if (forzar) await refrescarCacheDashboard();
      const response = await obtenerDashboardAnalitico({ forceRefresh: forzar });
      const data = extraerData(response);
      setAnalitico((prev) => ({
        ...prev, ...data,
        vehiculosPorAsociacion: data?.vehiculosPorAsociacion || [],
        comparacionModulos: data?.comparacionModulos || [],
        registrosPorMes: data?.registrosPorMes || [],
      }));
    } catch (error) {
      console.error("No se pudo cargar el dashboard:", error);
      setErrorCarga(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const resumenModulos = useMemo(() => modulos.map((modulo) => {
    const fila = analitico.comparacionModulos.find((item) => item.modulo === modulo.key);
    return { ...modulo, activos: Number(fila?.activos) || 0, inactivos: Number(fila?.inactivos) || 0 };
  }), [analitico.comparacionModulos]);

  const asociaciones = useMemo(() => [...analitico.vehiculosPorAsociacion]
    .sort((a, b) => (Number(b.cantidad) || 0) - (Number(a.cantidad) || 0))
    .slice(0, 7), [analitico.vehiculosPorAsociacion]);

  const totalAsociados = asociaciones.reduce((sum, item) => sum + (Number(item.cantidad) || 0), 0);
  const porcentajeActivo = analitico.totalRegistros ? Math.round((analitico.totalActivos / analitico.totalRegistros) * 100) : 0;

  const descargar = (tipo) => encolarDescarga(tipo);

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 overflow-x-hidden pb-8 font-sans text-slate-800 sm:space-y-6">
      <header className="relative isolate overflow-hidden rounded-[1.8rem] bg-[#071a36] text-white shadow-[0_22px_55px_rgba(7,26,54,0.24)]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_18%,rgba(37,99,235,0.42),transparent_38%),radial-gradient(ellipse_at_15%_100%,rgba(8,145,178,0.2),transparent_42%),linear-gradient(115deg,#071a36_0%,#0c2852_58%,#123f7b_100%)]" />
        <div className="pointer-events-none absolute -right-24 -top-36 -z-10 h-[26rem] w-[26rem] rounded-full border border-cyan-100/10" />
        <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-[22rem] w-[22rem] rounded-full border border-cyan-100/[0.07]" />
        <div className="grid min-h-[330px] grid-cols-1 items-center gap-8 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.88fr)] lg:gap-5 lg:px-10 lg:py-10">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-100/[0.09] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.19em] text-cyan-100">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" /></span>
              Inteligencia de gestión · Transporte municipal
            </div>
            <h1 className="max-w-xl text-[2.15rem] font-black leading-[1.06] tracking-[-0.055em] sm:text-4xl lg:text-[3.15rem]">Datos claros.<br /><span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-blue-200 bg-clip-text text-transparent">Mejores decisiones.</span></h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-blue-100/75 sm:text-[15px]">Una visión integral de la gestión del transporte: actividad, registros, asociaciones y documentación por vencer.</p>
            <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center">
              <button onClick={() => cargarDatos(true)} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-[#102b59] shadow-[0_8px_24px_rgba(0,0,0,0.16)] transition hover:-translate-y-0.5 hover:bg-cyan-50 disabled:cursor-wait disabled:opacity-60">
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Actualizar indicadores
              </button>
              <span className="inline-flex items-center justify-center gap-2 text-[11px] font-medium text-blue-100/65 min-[420px]:justify-start"><ShieldCheck size={14} className="text-cyan-200" /> Información consolidada del sistema</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[510px] lg:ml-auto lg:mr-0">
            <div className="absolute -inset-5 rounded-[2rem] bg-blue-400/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.5rem] border border-white/15 bg-white/[0.085] p-4 shadow-[0_24px_65px_rgba(0,0,0,0.25)] backdrop-blur-xl sm:p-5">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-100/70">Resumen ejecutivo</p><p className="mt-1 text-sm font-bold text-white">Panorama operativo</p></div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/20 bg-emerald-300/10 px-2.5 py-1 text-[9px] font-bold text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> EN LÍNEA</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#071a36]/35 p-3.5">
                  <div className="flex items-center justify-between text-blue-100/65"><span className="text-[9px] font-semibold uppercase tracking-wider">Registros totales</span><Database size={14} /></div>
                  <p className="mt-2 text-2xl font-black tracking-tight text-white tabular-nums">{numero(analitico.totalRegistros)}</p>
                  <p className="mt-1 text-[9px] text-cyan-100/65">Base de gestión municipal</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#071a36]/35 p-3.5">
                  <div className="flex items-center justify-between text-blue-100/65"><span className="text-[9px] font-semibold uppercase tracking-wider">Registros activos</span><Activity size={14} /></div>
                  <p className="mt-2 text-2xl font-black tracking-tight text-white tabular-nums">{porcentajeActivo}<span className="ml-0.5 text-sm text-cyan-200">%</span></p>
                  <p className="mt-1 text-[9px] text-cyan-100/65">Participación activa</p>
                </div>
              </div>
              <div className="mt-3 rounded-xl border border-white/10 bg-[#071a36]/30 p-3.5">
                <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-blue-100/60">Movimiento reciente</p><p className="mt-1 text-xs font-bold text-white">Evolución de registros</p></div><span className="rounded-lg bg-cyan-200/10 px-2 py-1 text-[9px] font-bold text-cyan-100">12 MESES</span></div>
                <div className="flex h-[82px] items-end gap-1.5 sm:gap-2">
                  {(analitico.registrosPorMes || []).slice(-12).map((item, index, arr) => {
                    const max = Math.max(1, ...arr.map((x) => Number(x.cantidad) || 0));
                    const height = Math.max(5, (Number(item.cantidad) || 0) / max * 100);
                    return <div key={item.periodo || index} className="group relative flex h-full min-w-0 flex-1 items-end"><div title={`${item.periodo}: ${numero(item.cantidad)} registros`} className={`w-full rounded-t-[5px] transition-all duration-500 ${index === arr.length - 1 ? "bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.35)]" : "bg-gradient-to-t from-blue-500/65 to-sky-300/85"}`} style={{ height: `${height}%` }} /></div>;
                  })}
                  {(!analitico.registrosPorMes || analitico.registrosPorMes.length === 0) && <div className="flex w-full items-center justify-center text-[10px] text-blue-100/45">Histórico disponible al cargar datos</div>}
                </div>
                <div className="mt-2 flex justify-between text-[8px] font-medium text-blue-100/45"><span>Anterior</span><span>Actual</span></div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 px-1 text-[9px] text-blue-100/55"><span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Indicadores del sistema</span><span>Panel analítico TAI</span></div>
            </div>
            <div className="absolute -bottom-4 -left-3 hidden rounded-xl border border-white/15 bg-[#123b70]/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:block">
              <p className="text-[8px] font-bold uppercase tracking-wider text-blue-100/60">Control documental</p><p className="mt-1 flex items-center gap-1.5 text-xs font-extrabold text-white"><CalendarClock size={13} className="text-amber-300" /> {numero(analitico.tucsPorVencer30Dias + analitico.segurosPorVencer30Dias)} por atender</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 bg-black/10 px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.13em] text-blue-100/55 sm:px-8">
          <span className="inline-flex items-center gap-1.5"><Activity size={12} /> Resumen operativo</span>
          <span className="inline-flex items-center gap-1.5"><CalendarClock size={12} /> Seguimiento de vigencias</span>
          <span className="inline-flex items-center gap-1.5"><BarChart3 size={12} /> Análisis de registros</span>
        </div>
      </header>

      {errorCarga && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 shrink-0" size={18} />
          <div><p className="font-bold">No se pudieron actualizar los indicadores</p><p className="mt-0.5 text-xs text-amber-800">Comprueba tu conexión e inténtalo nuevamente. Se mantienen los últimos datos disponibles.</p></div>
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">Vista general</p><h2 className="mt-1 text-base font-extrabold tracking-tight text-slate-900">Estado de la gestión</h2></div>
          {loading && <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400"><RefreshCw size={12} className="animate-spin" /> Actualizando</span>}
        </div>
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <Indicador label="Registros totales" value={analitico.totalRegistros} hint="En los módulos principales" icon={Database} featured />
          <Indicador label="Registros activos" value={analitico.totalActivos} hint={`${porcentajeActivo}% del total registrado`} icon={CheckCircle2} tone="green" />
          <Indicador label="Registros inactivos" value={analitico.totalInactivos} hint="Registros fuera de operación" icon={LockKeyhole} tone="slate" />
          <Indicador label="TUC por vencer" value={analitico.tucsPorVencer30Dias} hint="Vencen en los próximos 30 días" icon={CalendarClock} tone="amber" />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador label="Licencias vigentes" value={analitico.conductoresLicenciaVigente} hint="Conductores con autorización vigente" icon={CheckCircle2} tone="green" />
        <Indicador label="Licencias vencidas" value={analitico.conductoresLicenciaVencida} hint="Requieren revisión o renovación" icon={AlertTriangle} tone="amber" />
        <Indicador label="TUC vencidos" value={analitico.tucsVencidos} hint="Documentos fuera de vigencia" icon={WalletCards} tone="slate" />
        <Indicador label="Seguros vencidos" value={analitico.segurosVencidos} hint="Pólizas fuera de vigencia" icon={ShieldCheck} tone="slate" />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(330px,0.9fr)]">
        <Panel className="p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <EncabezadoPanel eyebrow="Actividad · 12 meses" title="Evolución de registros" subtitle="Cantidad de nuevos registros incorporados cada mes." icon={Activity} />
            <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-[10px] font-bold text-blue-800">Tendencia mensual</span>
          </div>
          <div className="h-[250px] w-full min-w-0 sm:h-[290px]">
            {analitico.registrosPorMes?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analitico.registrosPorMes} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                  <defs><linearGradient id="registrosGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} /><stop offset="95%" stopColor="#2563eb" stopOpacity={0.015} /></linearGradient></defs>
                  <CartesianGrid stroke="#e8eef7" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="periodo" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} tickMargin={10} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<TooltipGrafico />} cursor={{ stroke: "#93c5fd", strokeDasharray: "4 4" }} />
                  <Area type="monotone" dataKey="cantidad" stroke="#2563eb" strokeWidth={3} fill="url(#registrosGradient)" activeDot={{ r: 5, strokeWidth: 0, fill: "#1d4ed8" }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">No hay datos históricos disponibles.</div>}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-6">
          <EncabezadoPanel eyebrow="Vencimientos" title="Documentación por atender" subtitle="Documentos que requieren seguimiento." icon={CalendarClock} />
          <div className="space-y-3">
            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-white p-4">
              <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-amber-900">TUC próximos a vencer</span><span className="rounded-lg bg-amber-100 p-2 text-amber-700"><WalletCards size={17} /></span></div>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-amber-950">{numero(analitico.tucsPorVencer30Dias)}</p>
              <p className="mt-1 text-[11px] text-amber-800">Dentro de los próximos 30 días</p>
            </div>
            <div className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50 to-white p-4">
              <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-orange-900">Seguros próximos a vencer</span><span className="rounded-lg bg-orange-100 p-2 text-orange-700"><ShieldCheck size={17} /></span></div>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-orange-950">{numero(analitico.segurosPorVencer30Dias)}</p>
              <p className="mt-1 text-[11px] text-orange-800">Pólizas con vencimiento en 30 días</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold text-slate-500">TUC vencidos</p><p className="mt-1 text-xl font-extrabold text-slate-800">{numero(analitico.tucsVencidos)}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold text-slate-500">Seguros vencidos</p><p className="mt-1 text-xl font-extrabold text-slate-800">{numero(analitico.segurosVencidos)}</p></div>
            </div>
          </div>
        </Panel>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel className="p-4 sm:p-6">
          <EncabezadoPanel eyebrow="Composición del padrón" title="Registros activos por módulo" subtitle="Comparación del volumen actual entre las áreas del sistema." icon={BarChart3} />
          <div className="space-y-[18px]">
            {resumenModulos.map((item) => {
              const max = Math.max(1, ...resumenModulos.map((x) => x.activos));
              const width = item.activos ? Math.max(1.5, item.activos / max * 100) : 0;
              return <div key={item.key}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-700"><span className={`rounded-lg p-1.5 ${item.soft}`}><item.Icon size={14} /></span><span className="truncate">{item.name}</span></span>
                  <strong className="shrink-0 text-xs font-extrabold tabular-nums text-slate-900">{numero(item.activos)}</strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${width}%`, backgroundColor: item.color }} /></div>
              </div>;
            })}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <EncabezadoPanel eyebrow="Distribución territorial" title="Vehículos por asociación" subtitle="Asociaciones con más vehículos empadronados." icon={BusFront} />
            <span className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[10px] font-bold text-blue-800">Top 7</span>
          </div>
          {asociaciones.length ? <div className="space-y-3">
            {asociaciones.map((item, index) => {
              const cantidad = Number(item.cantidad) || 0;
              const max = Math.max(1, ...asociaciones.map((x) => Number(x.cantidad) || 0));
              const pct = Math.max(cantidad ? 2 : 0, cantidad / max * 100);
              return <div key={item.asociacion || index} className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold ${index === 0 ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-500"}`}>{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center justify-between gap-3"><span className="truncate text-xs font-semibold text-slate-700" title={item.asociacion}>{item.asociacion || "Sin asociación"}</span><strong className="text-xs tabular-nums text-slate-900">{numero(cantidad)}</strong></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-700 to-cyan-500" style={{ width: `${pct}%` }} /></div>
                </div>
              </div>;
            })}
          </div> : <div className="flex min-h-48 items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-xs text-slate-400">No hay empadronamientos activos asociados para mostrar.</div>}
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500"><span>Vehículos en asociaciones mostradas</span><strong className="text-slate-800">{numero(totalAsociados)}</strong></div>
        </Panel>
      </section>

      <Panel className="p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <EncabezadoPanel eyebrow="Control de calidad" title="Estado de los registros" subtitle="Proporción de elementos activos e inactivos en cada módulo." icon={CheckCircle2} />
          <div className="mb-5 flex flex-wrap gap-3 text-[10px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-blue-700" /> Activos</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-slate-300" /> Inactivos</span>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
          {resumenModulos.map((item) => {
            const total = item.activos + item.inactivos;
            const pct = total ? item.activos / total * 100 : 0;
            return <div key={item.key} className="min-w-0">
              <div className="mb-2 flex items-center justify-between gap-2"><span className="truncate text-xs font-bold text-slate-700">{item.name}</span><span className="shrink-0 text-[10px] font-semibold tabular-nums text-slate-500">{pct.toFixed(1)}% activos</span></div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="rounded-full bg-blue-700 transition-all" style={{ width: `${pct}%` }} /><div className="bg-slate-300" style={{ width: `${100 - pct}%` }} /></div>
              <div className="mt-1.5 flex justify-between text-[10px] tabular-nums text-slate-500"><span>{numero(item.activos)} activos</span><span>{numero(item.inactivos)} inactivos</span></div>
            </div>;
          })}
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <EncabezadoPanel eyebrow="Documentos oficiales" title="Exportación de información" subtitle="Descarga los listados de cada módulo en formato Excel." icon={FileSpreadsheet} />
          <span className="mb-5 inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 sm:self-auto"><CheckCircle2 size={13} /> Exportaciones disponibles</span>
        </div>
        <div className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2">
          {exportaciones.map(([title, tipo, Icon]) => {
            const busy = estaDescargando(tipo);
            return <div key={tipo} className="flex min-w-0 items-center justify-between gap-3 bg-white px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3"><span className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><Icon size={17} /></span><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{title}</p><p className="mt-0.5 text-[10px] text-slate-400">Libro de Excel · .xlsx</p></div></div>
              <button onClick={() => descargar(tipo)} disabled={busy} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{busy ? <><RefreshCw size={13} className="animate-spin" /> En curso</> : <><ArrowDownToLine size={13} /> Descargar</>}</button>
            </div>;
          })}
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[10px] text-slate-500 sm:px-6"><CheckCircle2 size={13} className="text-emerald-600" /> Las descargas se gestionan en segundo plano para no interrumpir tu trabajo.</div>
      </Panel>
    </main>
  );
}

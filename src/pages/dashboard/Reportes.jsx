import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowUpRight, BarChart3, Building2,
  BusFront, CalendarClock, CarFront, CheckCircle2, Clock3, Database,
  FileSpreadsheet, Gauge, Handshake, LockKeyhole, RefreshCw, ShieldCheck,
  TrendingUp, Users, WalletCards
} from "lucide-react";
import { encolarDescarga, estaDescargando, suscribir } from "../../services/downloadQueue";
import { obtenerDashboardAnalitico, refrescarCacheDashboard } from "../../services/reporteService";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const inicial = {
  totalRegistros: 0, totalActivos: 0, totalInactivos: 0,
  conductoresLicenciaVigente: 0, conductoresLicenciaVencida: 0,
  tucsPorVencer30Dias: 0, tucsVencidos: 0, segurosPorVencer30Dias: 0,
  segurosVencidos: 0, vehiculosPorAsociacion: [], comparacionModulos: [],
  registrosPorMes: [],
};
const numero = (value) => (Number(value) || 0).toLocaleString("es-PE");
const extraerData = (response) => response?.data ?? response ?? {};

const modulos = [
  { name: "Vehículos", key: "Vehículos", Icon: CarFront, color: "#2563eb", soft: "bg-blue-50 text-blue-700" },
  { name: "Conductores", key: "Conductores", Icon: Users, color: "#0f9488", soft: "bg-teal-50 text-teal-700" },
  { name: "Asociaciones", key: "Asociaciones", Icon: Handshake, color: "#8b5cf6", soft: "bg-violet-50 text-violet-700" },
  { name: "Aseguradoras", key: "Aseguradoras", Icon: ShieldCheck, color: "#ea580c", soft: "bg-orange-50 text-orange-700" },
  { name: "Empadronamientos", key: "Empadronamientos", Icon: Database, color: "#0891b2", soft: "bg-cyan-50 text-cyan-700" },
  { name: "TUC", key: "TUC", Icon: WalletCards, color: "#d97706", soft: "bg-amber-50 text-amber-700" },
  { name: "Personas", key: "Personas", Icon: Users, color: "#64748b", soft: "bg-slate-100 text-slate-700" },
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
  return <section className={`min-w-0 rounded-[1.5rem] border border-slate-200/80 bg-white shadow-[0_10px_35px_rgba(15,35,75,0.055)] ${className}`}>{children}</section>;
}
function TituloSeccion({ eyebrow, title, subtitle, icon: Icon, action }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
    <div className="flex min-w-0 items-start gap-3">
      {Icon && <span className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-700"><Icon size={18}/></span>}
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[9px] font-extrabold uppercase tracking-[.19em] text-blue-700">{eyebrow}</p>}
        <h2 className="text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-base">{title}</h2>
        {subtitle && <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-[13px]">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>;
}
function Indicador({ label, value, hint, icon: Icon, tone = "blue", featured = false }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    orange: "bg-orange-50 text-orange-700 ring-orange-100",
  };
  return <article className={`group relative min-w-0 overflow-hidden rounded-[1.25rem] border p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5 ${featured ? "border-blue-800 bg-gradient-to-br from-[#102b59] via-[#123b70] to-[#075985] text-white shadow-lg shadow-blue-950/10" : "border-slate-200/90 bg-white text-slate-900 shadow-[0_4px_18px_rgba(15,35,75,.04)]"}`}>
    {featured && <><div className="pointer-events-none absolute -right-9 -top-12 h-36 w-36 rounded-full border-[22px] border-white/[.045]"/><div className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-cyan-300/10 blur-2xl"/></>}
    <div className="relative flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className={`text-[9px] font-extrabold uppercase tracking-[.16em] ${featured ? "text-blue-100/75" : "text-slate-500"}`}>{label}</p>
        <p className={`mt-3 text-[2rem] font-black leading-none tracking-[-.055em] tabular-nums sm:text-[2.35rem] ${featured ? "text-white" : "text-slate-950"}`}>{numero(value)}</p>
        <p className={`mt-2 text-[10px] leading-relaxed ${featured ? "text-blue-100/70" : "text-slate-500"}`}>{hint}</p>
      </div>
      <span className={`shrink-0 rounded-xl p-2.5 ring-1 transition group-hover:scale-105 ${featured ? "bg-white/10 text-white ring-white/15" : tones[tone]}`}><Icon size={19}/></span>
    </div>
  </article>;
}
function TooltipGrafico({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-xl">
    <p className="mb-1 text-[10px] font-semibold text-slate-500">{label}</p>
    {payload.map((p, i) => <p key={i} className="text-sm font-extrabold tabular-nums text-blue-800">{numero(p.value)} <span className="text-[10px] font-medium text-slate-500">{p.name || "registros"}</span></p>)}
  </div>;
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
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const resumenModulos = useMemo(() => modulos.map((modulo) => {
    const fila = analitico.comparacionModulos.find((item) => item.modulo === modulo.key);
    return { ...modulo, activos: Number(fila?.activos) || 0, inactivos: Number(fila?.inactivos) || 0 };
  }), [analitico.comparacionModulos]);

  const asociaciones = useMemo(() => [...analitico.vehiculosPorAsociacion]
    .sort((a, b) => (Number(b.cantidad) || 0) - (Number(a.cantidad) || 0))
    .slice(0, 6), [analitico.vehiculosPorAsociacion]);

  const tendencia = useMemo(() => (analitico.registrosPorMes || []).slice(-12), [analitico.registrosPorMes]);
  const totalAsociados = asociaciones.reduce((sum, item) => sum + (Number(item.cantidad) || 0), 0);
  const porcentajeActivo = analitico.totalRegistros ? Math.round((analitico.totalActivos / analitico.totalRegistros) * 100) : 0;
  const totalPorVencer = Number(analitico.tucsPorVencer30Dias || 0) + Number(analitico.segurosPorVencer30Dias || 0);
  const distribucion = resumenModulos.filter((x) => x.activos > 0).map((x) => ({ name: x.name, value: x.activos, color: x.color }));

  const descargar = (tipo) => encolarDescarga(tipo);

  return <main className="mx-auto w-full min-w-0 max-w-[1680px] space-y-5 overflow-x-hidden pb-10 font-sans text-slate-800 sm:space-y-6 lg:space-y-7">
    {/* Cabecera institucional */}
    <header className="relative isolate overflow-hidden rounded-[1.7rem] bg-[#071a36] text-white shadow-[0_24px_60px_rgba(7,26,54,.23)] sm:rounded-[2rem]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_12%,rgba(37,99,235,.46),transparent_37%),radial-gradient(ellipse_at_15%_100%,rgba(8,145,178,.22),transparent_42%),linear-gradient(115deg,#071a36_0%,#0c2852_58%,#123f7b_100%)]"/>
      <div className="pointer-events-none absolute -right-28 -top-40 -z-10 h-[30rem] w-[30rem] rounded-full border border-cyan-100/10"/>
      <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-[24rem] w-[24rem] rounded-full border border-cyan-100/[.07]"/>
      <div className="grid min-h-[340px] grid-cols-1 items-center gap-8 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1.05fr_.95fr] lg:gap-8 lg:px-11 lg:py-10">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-100/[.09] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.2em] text-cyan-100">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60"/><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300"/></span>
            Municipalidad · Inteligencia de gestión
          </div>
          <h1 className="max-w-xl text-[2.35rem] font-black leading-[1.03] tracking-[-.06em] sm:text-5xl lg:text-[3.65rem]">Datos claros.<br/><span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-blue-200 bg-clip-text text-transparent">Mejores decisiones.</span></h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-blue-100/75 sm:text-[15px]">Centro de inteligencia del transporte municipal. Supervisa el padrón, la actividad operativa y la vigencia documental desde una sola vista.</p>
          <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center">
            <button onClick={() => cargarDatos(true)} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-[#102b59] shadow-[0_8px_24px_rgba(0,0,0,.16)] transition hover:-translate-y-0.5 hover:bg-cyan-50 disabled:cursor-wait disabled:opacity-60">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""}/> {loading ? "Actualizando..." : "Actualizar indicadores"}
            </button>
            <span className="inline-flex items-center justify-center gap-2 text-[10px] font-medium text-blue-100/65 min-[420px]:justify-start"><ShieldCheck size={14} className="text-cyan-200"/> Información consolidada del sistema</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[540px] lg:ml-auto lg:mr-0">
          <div className="absolute -inset-5 rounded-[2rem] bg-blue-400/10 blur-2xl"/>
          <div className="relative overflow-hidden rounded-[1.5rem] border border-white/15 bg-white/[.085] p-4 shadow-[0_24px_65px_rgba(0,0,0,.25)] backdrop-blur-xl sm:p-5">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-cyan-100/70">Resumen ejecutivo</p><p className="mt-1 text-sm font-bold text-white">Panorama de la gestión</p></div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/20 bg-emerald-300/10 px-2.5 py-1 text-[9px] font-bold text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> DATOS DEL SISTEMA</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-[#071a36]/40 p-3.5"><div className="flex items-center justify-between text-blue-100/65"><span className="text-[9px] font-bold uppercase tracking-wider">Registros totales</span><Database size={14}/></div><p className="mt-2 text-2xl font-black tracking-tight text-white tabular-nums">{numero(analitico.totalRegistros)}</p><p className="mt-1 text-[9px] text-cyan-100/65">Base de gestión municipal</p></div>
              <div className="rounded-xl border border-white/10 bg-[#071a36]/40 p-3.5"><div className="flex items-center justify-between text-blue-100/65"><span className="text-[9px] font-bold uppercase tracking-wider">Índice activo</span><Gauge size={14}/></div><p className="mt-2 text-2xl font-black tracking-tight text-white tabular-nums">{porcentajeActivo}<span className="ml-0.5 text-sm text-cyan-200">%</span></p><p className="mt-1 text-[9px] text-cyan-100/65">Del total registrado</p></div>
            </div>
            <div className="mt-3 rounded-xl border border-white/10 bg-[#071a36]/30 p-3.5">
              <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-blue-100/60">Movimiento reciente</p><p className="mt-1 text-xs font-bold text-white">Evolución mensual</p></div><span className="rounded-lg bg-cyan-200/10 px-2 py-1 text-[9px] font-bold text-cyan-100">ÚLTIMOS 12 MESES</span></div>
              <div className="flex h-[86px] items-end gap-1.5 sm:gap-2">
                {tendencia.map((item, index) => { const max = Math.max(1, ...tendencia.map((x) => Number(x.cantidad) || 0)); const height = Math.max(5, (Number(item.cantidad) || 0) / max * 100); return <div key={item.periodo || index} className="flex h-full min-w-0 flex-1 items-end"><div title={`${item.periodo}: ${numero(item.cantidad)} registros`} className={`w-full rounded-t-[5px] transition-all duration-500 ${index === tendencia.length - 1 ? "bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,.35)]" : "bg-gradient-to-t from-blue-500/65 to-sky-300/85"}`} style={{height:`${height}%`}}/></div>; })}
                {!tendencia.length && <div className="flex w-full items-center justify-center text-[10px] text-blue-100/45">Sin histórico disponible</div>}
              </div>
              <div className="mt-2 flex justify-between text-[8px] font-medium text-blue-100/45"><span>Periodo anterior</span><span>Periodo actual</span></div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[9px] text-blue-100/55"><span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300"/> Panel analítico TAI</span><span>Seguimiento institucional</span></div>
          </div>
          <div className="absolute -bottom-4 -left-3 hidden rounded-xl border border-white/15 bg-[#123b70]/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:block"><p className="text-[8px] font-bold uppercase tracking-wider text-blue-100/60">Documentación por atender</p><p className="mt-1 flex items-center gap-1.5 text-xs font-extrabold text-white"><CalendarClock size={13} className="text-amber-300"/>{numero(totalPorVencer)} próximos vencimientos</p></div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 bg-black/10 px-5 py-3 text-[9px] font-bold uppercase tracking-[.13em] text-blue-100/55 sm:px-8"><span className="inline-flex items-center gap-1.5"><Activity size={12}/> Gestión operativa</span><span className="inline-flex items-center gap-1.5"><CalendarClock size={12}/> Vigencias documentales</span><span className="inline-flex items-center gap-1.5"><BarChart3 size={12}/> Análisis estadístico</span></div>
    </header>

    {errorCarga && <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 shrink-0" size={18}/><div><p className="font-bold">No se pudieron actualizar los indicadores</p><p className="mt-0.5 text-xs text-amber-800">Comprueba tu conexión e inténtalo nuevamente. Se mantienen los últimos datos disponibles.</p></div></div>}

    {/* Indicadores principales */}
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-blue-700">01 · Resumen ejecutivo</p><h2 className="mt-1 text-lg font-black tracking-tight text-slate-950 sm:text-xl">Estado de la gestión municipal</h2><p className="mt-1 text-xs text-slate-500">Indicadores clave para conocer la situación actual del sistema.</p></div>{loading && <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-700"><RefreshCw size={12} className="animate-spin"/> Sincronizando</span>}</div>
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <Indicador label="Registros totales" value={analitico.totalRegistros} hint="En los módulos principales" icon={Database} featured/>
        <Indicador label="Registros activos" value={analitico.totalActivos} hint={`${porcentajeActivo}% del total registrado`} icon={CheckCircle2} tone="green"/>
        <Indicador label="Registros inactivos" value={analitico.totalInactivos} hint="Fuera de operación o dados de baja" icon={LockKeyhole} tone="slate"/>
        <Indicador label="Documentos por vencer" value={totalPorVencer} hint="TUC y pólizas en los próximos 30 días" icon={CalendarClock} tone="amber"/>
      </div>
    </section>

    {/* Vigencias */}
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Indicador label="Licencias vigentes" value={analitico.conductoresLicenciaVigente} hint="Conductores con autorización vigente" icon={CheckCircle2} tone="green"/>
      <Indicador label="Licencias vencidas" value={analitico.conductoresLicenciaVencida} hint="Requieren revisión o renovación" icon={AlertTriangle} tone="amber"/>
      <Indicador label="TUC vencidos" value={analitico.tucsVencidos} hint="Documentos fuera de vigencia" icon={WalletCards} tone="orange"/>
      <Indicador label="Seguros vencidos" value={analitico.segurosVencidos} hint="Pólizas fuera de vigencia" icon={ShieldCheck} tone="slate"/>
    </section>

    {/* Tendencia y alertas */}
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(310px,.85fr)]">
      <Panel className="p-4 sm:p-6">
        <TituloSeccion eyebrow="02 · Evolución y actividad" title="Ritmo de incorporación de registros" subtitle="Tendencia mensual de nuevos registros incorporados al sistema." icon={TrendingUp} action={<span className="rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-blue-800">12 meses</span>}/>
        <div className="h-[245px] w-full min-w-0 sm:h-[290px]">
          {tendencia.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={tendencia} margin={{top:10,right:8,left:-22,bottom:0}}>
            <defs><linearGradient id="taiArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={.28}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={.015}/></linearGradient></defs>
            <CartesianGrid stroke="#e8eef7" strokeDasharray="4 5" vertical={false}/>
            <XAxis dataKey="periodo" tick={{fontSize:10,fill:"#64748b"}} axisLine={false} tickLine={false} tickMargin={10}/>
            <YAxis allowDecimals={false} tick={{fontSize:10,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
            <Tooltip content={<TooltipGrafico/>} cursor={{stroke:"#93c5fd",strokeDasharray:"4 4"}}/>
            <Area type="monotone" dataKey="cantidad" name="Nuevos registros" stroke="#2563eb" strokeWidth={3} fill="url(#taiArea)" activeDot={{r:5,strokeWidth:0,fill:"#1d4ed8"}}/>
          </AreaChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">No hay datos históricos disponibles.</div>}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500"><span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-600"/> Registros incorporados por mes</span><span>Fuente: fechas de creación registradas</span></div>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <TituloSeccion eyebrow="03 · Prevención" title="Centro de vencimientos" subtitle="Documentación que requiere seguimiento administrativo." icon={CalendarClock}/>
        <div className="space-y-3">
          <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-white p-4">
            <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-amber-950">TUC próximos a vencer</span><span className="rounded-xl bg-amber-100 p-2.5 text-amber-700"><WalletCards size={18}/></span></div>
            <p className="mt-2 text-3xl font-black tracking-tight text-amber-950">{numero(analitico.tucsPorVencer30Dias)}</p><p className="mt-1 text-[10px] text-amber-800">Vencimiento dentro de 30 días</p>
          </div>
          <div className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50 via-white to-white p-4">
            <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-orange-950">Seguros próximos a vencer</span><span className="rounded-xl bg-orange-100 p-2.5 text-orange-700"><ShieldCheck size={18}/></span></div>
            <p className="mt-2 text-3xl font-black tracking-tight text-orange-950">{numero(analitico.segurosPorVencer30Dias)}</p><p className="mt-1 text-[10px] text-orange-800">Pólizas con vencimiento dentro de 30 días</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">TUC vencidos</p><p className="mt-1 text-xl font-black text-slate-900">{numero(analitico.tucsVencidos)}</p></div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Seguros vencidos</p><p className="mt-1 text-xl font-black text-slate-900">{numero(analitico.segurosVencidos)}</p></div>
          </div>
        </div>
      </Panel>
    </section>

    {/* Composición de los módulos */}
    <section>
      <div className="mb-4"><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-blue-700">04 · Composición del padrón</p><h2 className="mt-1 text-lg font-black tracking-tight text-slate-950 sm:text-xl">Una mirada a cada área</h2><p className="mt-1 text-xs text-slate-500">Distribución de los registros activos y su participación en la operación municipal.</p></div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel className="p-4 sm:p-6">
          <TituloSeccion title="Volumen por módulo" subtitle="Comparación de registros activos entre las áreas del sistema." icon={BarChart3}/>
          <div className="h-[285px] w-full min-w-0">
            {resumenModulos.some((x)=>x.activos>0) ? <ResponsiveContainer width="100%" height="100%"><BarChart data={resumenModulos} layout="vertical" margin={{top:2,right:12,left:8,bottom:2}} barCategoryGap="27%">
              <CartesianGrid stroke="#edf1f7" strokeDasharray="3 4" horizontal={false}/>
              <XAxis type="number" allowDecimals={false} tick={{fontSize:9,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
              <YAxis type="category" dataKey="name" width={112} tick={{fontSize:10,fill:"#475569",fontWeight:600}} axisLine={false} tickLine={false}/>
              <Tooltip content={<TooltipGrafico/>} cursor={{fill:"#f8fafc"}}/>
              <Bar dataKey="activos" name="Activos" radius={[0,7,7,0]} maxBarSize={22}>{resumenModulos.map((item)=><Cell key={item.key} fill={item.color}/>)}</Bar>
            </BarChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-xs text-slate-400">No hay registros para comparar.</div>}
          </div>
        </Panel>

        <Panel className="p-4 sm:p-6">
          <TituloSeccion title="Participación de los módulos" subtitle="Peso relativo de cada módulo dentro de los registros activos." icon={Gauge}/>
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(150px,.9fr)]">
            <div className="h-[230px] min-w-0">
              {distribucion.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribucion} dataKey="value" nameKey="name" innerRadius="57%" outerRadius="83%" paddingAngle={3} stroke="none">{distribucion.map((item)=><Cell key={item.name} fill={item.color}/>)}</Pie><Tooltip content={<TooltipGrafico/>}/></PieChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-xs text-slate-400">Sin datos disponibles.</div>}
            </div>
            <div className="space-y-2">
              {distribucion.slice().sort((a,b)=>b.value-a.value).map((item)=><div key={item.name} className="flex items-center justify-between gap-2 text-[10px]"><span className="flex min-w-0 items-center gap-2 text-slate-600"><i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{backgroundColor:item.color}}/><span className="truncate">{item.name}</span></span><strong className="shrink-0 tabular-nums text-slate-900">{numero(item.value)}</strong></div>)}
              {!distribucion.length && <p className="text-xs text-slate-400">Los datos aparecerán cuando existan registros activos.</p>}
            </div>
          </div>
        </Panel>
      </div>
    </section>

    {/* Asociaciones y estado */}
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <Panel className="p-4 sm:p-6">
        <TituloSeccion eyebrow="Distribución del transporte" title="Vehículos por asociación" subtitle="Asociaciones con mayor cantidad de vehículos empadronados." icon={Building2} action={<span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-[9px] font-extrabold text-blue-800">TOP 6</span>}/>
        {asociaciones.length ? <div className="space-y-3">
          {asociaciones.map((item,index)=>{const cantidad=Number(item.cantidad)||0;const max=Math.max(1,...asociaciones.map(x=>Number(x.cantidad)||0));const pct=cantidad/max*100;return <div key={item.asociacion||index} className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[10px] font-black ${index===0?"bg-blue-700 text-white shadow-md shadow-blue-700/20":"bg-slate-100 text-slate-500"}`}>{String(index+1).padStart(2,"0")}</span>
            <div className="min-w-0 flex-1"><div className="mb-1.5 flex items-center justify-between gap-3"><span className="truncate text-xs font-bold text-slate-700" title={item.asociacion}>{item.asociacion||"Sin asociación"}</span><strong className="shrink-0 text-xs tabular-nums text-slate-950">{numero(cantidad)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 transition-all duration-700" style={{width:`${pct}%`}}/></div></div>
          </div>;})}
        </div> : <div className="flex min-h-44 items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-xs text-slate-400">No hay empadronamientos activos asociados para mostrar.</div>}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[10px] text-slate-500"><span>Vehículos en asociaciones mostradas</span><strong className="text-slate-900">{numero(totalAsociados)}</strong></div>
      </Panel>

      <Panel className="p-4 sm:p-6">
        <TituloSeccion eyebrow="Control administrativo" title="Salud de los registros" subtitle="Proporción de elementos activos e inactivos en cada módulo." icon={CheckCircle2}/>
        <div className="mb-4 flex flex-wrap gap-4 text-[9px] font-bold text-slate-500"><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-blue-700"/> Activos</span><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-slate-300"/> Inactivos</span></div>
        <div className="space-y-4">
          {resumenModulos.map((item)=>{const total=item.activos+item.inactivos;const pct=total?item.activos/total*100:0;return <div key={item.key} className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-2"><span className="truncate text-[11px] font-bold text-slate-700">{item.name}</span><span className="shrink-0 text-[10px] font-bold tabular-nums text-slate-500">{pct.toFixed(1)}%</span></div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="rounded-full bg-gradient-to-r from-blue-800 to-blue-500 transition-all duration-700" style={{width:`${pct}%`}}/><div className="bg-slate-300" style={{width:`${100-pct}%`}}/></div>
            <div className="mt-1 flex justify-between text-[9px] tabular-nums text-slate-400"><span>{numero(item.activos)} activos</span><span>{numero(item.inactivos)} inactivos</span></div>
          </div>;})}
        </div>
      </Panel>
    </section>

    {/* Exportaciones */}
    <Panel className="overflow-hidden">
      <div className="border-b border-slate-100 bg-gradient-to-r from-[#f5f8ff] via-white to-cyan-50/50 px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TituloSeccion eyebrow="05 · Herramientas de gestión" title="Centro de exportación" subtitle="Genera y descarga los listados oficiales de cada módulo en formato Excel." icon={FileSpreadsheet}/>
          <span className="mb-5 inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 sm:self-auto"><CheckCircle2 size={13}/> Exportaciones disponibles</span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2 xl:grid-cols-4">
        {exportaciones.map(([title,tipo,Icon])=>{const busy=estaDescargando(tipo);return <div key={tipo} className="flex min-w-0 items-center justify-between gap-3 bg-white px-4 py-4 transition hover:bg-blue-50/40 sm:px-5">
          <div className="flex min-w-0 items-center gap-3"><span className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-700"><Icon size={17}/></span><div className="min-w-0"><p className="truncate text-[11px] font-extrabold text-slate-800">{title}</p><p className="mt-0.5 text-[9px] text-slate-400">Libro de Excel · .xlsx</p></div></div>
          <button onClick={()=>descargar(tipo)} disabled={busy} aria-label={`Descargar ${title}`} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[9px] font-extrabold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{busy?<><RefreshCw size={12} className="animate-spin"/> En curso</>:<><ArrowDownToLine size={12}/> Descargar</>}</button>
        </div>;})}
      </div>
      <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[9px] text-slate-500 sm:px-6"><CheckCircle2 size={12} className="text-emerald-600"/> Las descargas se gestionan en segundo plano para no interrumpir tu trabajo.</div>
    </Panel>

    <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 px-1 pt-4 text-center sm:flex-row sm:text-left"><div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.13em] text-slate-400"><Building2 size={13}/> Gestión del transporte municipal</div><p className="text-[9px] text-slate-400">Panel de análisis · Transporte TAI</p></footer>
  </main>;
}

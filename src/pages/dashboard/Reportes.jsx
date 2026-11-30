import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertCircle, ArrowDownToLine, ArrowUpRight, BarChart3, Building2,
  CalendarDays, CarFront, CheckCircle2, CircleAlert, ClipboardList, Database,
  FileSpreadsheet, Gauge, Handshake, RefreshCw, ShieldCheck, Users, Wallet,
} from "lucide-react";
import { encolarDescarga, estaDescargando, suscribir } from "../../services/downloadQueue";
import { obtenerDashboardAnalitico, refrescarCacheDashboard } from "../../services/reporteService";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const EMPTY = {
  totalRegistros: 0, totalActivos: 0, totalInactivos: 0,
  conductoresLicenciaVigente: 0, conductoresLicenciaVencida: 0,
  tucsPorVencer30Dias: 0, tucsVencidos: 0,
  segurosPorVencer30Dias: 0, segurosVencidos: 0,
  vehiculosPorAsociacion: [], comparacionModulos: [], registrosPorMes: [],
};

const fmt = (value) => (Number(value) || 0).toLocaleString("es-PE");
const readPayload = (response) => response?.data?.data ?? response?.data ?? response ?? {};

const MODULES = [
  { name: "Vehículos", color: "#2563eb", Icon: CarFront },
  { name: "Conductores", color: "#0891b2", Icon: Users },
  { name: "Asociaciones", color: "#8b5cf6", Icon: Handshake },
  { name: "Aseguradoras", color: "#f59e0b", Icon: ShieldCheck },
  { name: "Empadronamientos", color: "#0f766e", Icon: ClipboardList },
  { name: "TUC", color: "#d97706", Icon: Wallet },
  { name: "Personas", color: "#64748b", Icon: Users },
  { name: "Seguros", color: "#0284c7", Icon: ShieldCheck },
];

const EXPORTS = [
  ["Padrón vehicular", "vehiculos", CarFront],
  ["Conductores", "conductores", Users],
  ["Asociaciones", "asociaciones", Handshake],
  ["Aseguradoras", "aseguradoras", ShieldCheck],
  ["Empadronamientos", "empadronamientos", ClipboardList],
  ["TUC emitidos", "tucs", Wallet],
  ["Personas", "personas", Users],
  ["Vehículos asegurados", "vehiculos-seguros", FileSpreadsheet],
];

function SectionHeading({ number, eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {number && <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#eaf1ff] text-[11px] font-black text-[#1746a2]">{number}</span>}
        <div className="min-w-0">
          {eyebrow && <p className="text-[9px] font-extrabold uppercase tracking-[.19em] text-[#2454a6]">{eyebrow}</p>}
          <h2 className="mt-1 text-[17px] font-extrabold tracking-[-.025em] text-[#10213e] sm:text-lg">{title}</h2>
          {description && <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function Surface({ children, className = "" }) {
  return <section className={`min-w-0 rounded-2xl border border-[#e4eaf3] bg-white shadow-[0_5px_22px_rgba(20,43,82,.045)] ${className}`}>{children}</section>;
}

function Metric({ label, value, detail, icon: Icon, color = "blue", dark = false }) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-600",
    cyan: "bg-cyan-50 text-cyan-700",
  };
  return (
    <article className={`relative min-w-0 overflow-hidden rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${dark ? "border-[#173b70] bg-[#102b55] text-white" : "border-[#e5eaf2] bg-white text-[#10213e]"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className={`text-[9px] font-extrabold uppercase leading-relaxed tracking-[.15em] ${dark ? "text-blue-100/70" : "text-slate-500"}`}>{label}</p>
        <span className={`rounded-xl p-2 ${dark ? "bg-white/10 text-cyan-100" : styles[color]}`}><Icon size={17}/></span>
      </div>
      <p className={`mt-3 text-[2rem] font-black leading-none tracking-[-.055em] tabular-nums sm:text-[2.25rem] ${dark ? "text-white" : "text-[#101f39]"}`}>{fmt(value)}</p>
      <p className={`mt-2 text-[10px] leading-relaxed ${dark ? "text-blue-100/65" : "text-slate-500"}`}>{detail}</p>
    </article>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xl">
      <p className="mb-1 text-[10px] font-semibold text-slate-500">{label}</p>
      {payload.map((item, index) => (
        <p key={index} className="text-xs font-extrabold tabular-nums text-[#173f82]">
          {fmt(item.value)} <span className="font-medium text-slate-500">{item.name}</span>
        </p>
      ))}
    </div>
  );
}

export default function Reportes() {
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [, updateQueue] = useState(0);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(false);
    try {
      if (force) await refrescarCacheDashboard();
      const response = await obtenerDashboardAnalitico({ forceRefresh: force });
      const payload = readPayload(response);
      setData({
        ...EMPTY,
        ...payload,
        vehiculosPorAsociacion: Array.isArray(payload.vehiculosPorAsociacion) ? payload.vehiculosPorAsociacion : [],
        comparacionModulos: Array.isArray(payload.comparacionModulos) ? payload.comparacionModulos : [],
        registrosPorMes: Array.isArray(payload.registrosPorMes) ? payload.registrosPorMes : [],
      });
    } catch (err) {
      console.error("Error cargando reportes:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => suscribir(() => updateQueue((value) => value + 1)), []);

  const modules = useMemo(() => MODULES.map((module) => {
    const row = data.comparacionModulos.find((item) => item.modulo === module.name);
    return { ...module, activos: Number(row?.activos) || 0, inactivos: Number(row?.inactivos) || 0 };
  }), [data.comparacionModulos]);

  const trend = useMemo(() => data.registrosPorMes.slice(-12), [data.registrosPorMes]);
  const associations = useMemo(() => [...data.vehiculosPorAsociacion]
    .sort((a, b) => (Number(b.cantidad) || 0) - (Number(a.cantidad) || 0)), [data.vehiculosPorAsociacion]);

  const activePercent = data.totalRegistros > 0 ? (data.totalActivos / data.totalRegistros) * 100 : 0;
  const dueSoon = Number(data.tucsPorVencer30Dias || 0) + Number(data.segurosPorVencer30Dias || 0);
  const moduleDistribution = modules.filter((item) => item.activos > 0).map((item) => ({
    name: item.name, value: item.activos, color: item.color,
  }));
  const maxAssociation = Math.max(1, ...associations.map((item) => Number(item.cantidad) || 0));

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 overflow-x-hidden pb-10 font-sans text-slate-800 sm:space-y-7">
      {/* Encabezado */}
      <header className="relative isolate overflow-hidden rounded-[1.65rem] bg-[#091d3b] text-white shadow-[0_18px_45px_rgba(9,29,59,.18)]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_88%_5%,rgba(37,99,235,.36),transparent_35%),radial-gradient(ellipse_at_15%_100%,rgba(8,145,178,.17),transparent_42%)]"/>
        <div className="pointer-events-none absolute -right-24 -top-40 -z-10 h-96 w-96 rounded-full border border-white/[.07]"/>
        <div className="pointer-events-none absolute -right-8 -top-24 -z-10 h-72 w-72 rounded-full border border-white/[.06]"/>
        <div className="grid gap-7 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:px-11 lg:py-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-100/[.08] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.18em] text-cyan-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> Municipalidad · Transporte TAI
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-[.22em] text-blue-200/65">Centro de inteligencia municipal</p>
            <h1 className="mt-2 max-w-2xl text-[2.35rem] font-black leading-[1.02] tracking-[-.06em] sm:text-5xl lg:text-[3.45rem]">
              Información para<br/><span className="bg-gradient-to-r from-cyan-200 to-blue-300 bg-clip-text text-transparent">decidir mejor.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100/70">
              Una visión integral del transporte: padrón vehicular, personas, organizaciones y control de documentos.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={() => load(true)} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#102b55] shadow-lg transition hover:bg-cyan-50 disabled:opacity-60">
                <RefreshCw size={14} className={loading ? "animate-spin" : ""}/>{loading ? "Actualizando" : "Actualizar información"}
              </button>
              <span className="inline-flex items-center gap-1.5 text-[10px] text-blue-100/60"><ShieldCheck size={14} className="text-cyan-200"/> Indicadores consolidados</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[.07] p-4 backdrop-blur-sm sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-[9px] font-bold uppercase tracking-[.17em] text-blue-100/60">Registros en el sistema</p><p className="mt-2 text-4xl font-black tracking-[-.05em] tabular-nums sm:text-5xl">{fmt(data.totalRegistros)}</p></div>
                <div className="rounded-2xl bg-cyan-200/10 p-3 text-cyan-100"><Database size={25}/></div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-400" style={{width:`${Math.min(100, activePercent)}%`}}/></div>
              <div className="mt-2 flex justify-between text-[9px] text-blue-100/60"><span>{fmt(data.totalActivos)} activos</span><span>{activePercent.toFixed(1)}% activos</span></div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
              <p className="text-[9px] font-bold uppercase tracking-wider text-blue-100/60">Módulos gestionados</p>
              <p className="mt-2 text-2xl font-black">08</p>
              <p className="mt-1 text-[9px] text-blue-100/55">Áreas de información</p>
            </div>
            <div className="rounded-2xl border border-amber-200/15 bg-amber-300/[.08] p-4">
              <p className="text-[9px] font-bold uppercase tracking-wider text-amber-100/70">Próximos vencimientos</p>
              <p className="mt-2 text-2xl font-black text-amber-100">{fmt(dueSoon)}</p>
              <p className="mt-1 text-[9px] text-amber-100/55">TUC y pólizas · 30 días</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 bg-black/10 px-5 py-3 text-[9px] font-bold uppercase tracking-[.12em] text-blue-100/55 sm:px-8">
          <span className="inline-flex items-center gap-1.5"><Activity size={12}/> Gestión operativa</span>
          <span className="inline-flex items-center gap-1.5"><CalendarDays size={12}/> Control de vigencias</span>
          <span className="inline-flex items-center gap-1.5"><BarChart3 size={12}/> Estadística institucional</span>
        </div>
      </header>

      {error && <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><AlertCircle size={18} className="mt-0.5 shrink-0"/><div><p className="font-bold">No se pudo actualizar el dashboard</p><p className="mt-1 text-xs">Verifica tu conexión. Si había información cargada, se conserva en pantalla.</p></div></div>}

      {/* Indicadores */}
      <section>
        <SectionHeading number="01" eyebrow="Resumen ejecutivo" title="Estado general del transporte" description="Indicadores principales de los registros administrados por la municipalidad." action={loading ? <span className="text-[10px] font-semibold text-blue-600">Cargando datos…</span> : null}/>
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <Metric label="Total de registros" value={data.totalRegistros} detail="Suma de los módulos principales" icon={Database} dark/>
          <Metric label="Registros activos" value={data.totalActivos} detail={`${activePercent.toFixed(1)}% del total registrado`} icon={CheckCircle2} color="green"/>
          <Metric label="Registros inactivos" value={data.totalInactivos} detail="Registros fuera de operación" icon={CircleAlert} color="slate"/>
          <Metric label="Vencen en 30 días" value={dueSoon} detail="Documentos TUC y seguros" icon={CalendarDays} color="amber"/>
        </div>
      </section>

      {/* Vigencia documental */}
      <section>
        <SectionHeading number="02" eyebrow="Cumplimiento documental" title="Licencias, TUC y seguros" description="Situación de vigencia para anticipar renovaciones y atender documentos vencidos."/>
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
          <Metric label="Licencias vigentes" value={data.conductoresLicenciaVigente} detail="Conductores con licencia vigente" icon={CheckCircle2} color="green"/>
          <Metric label="Licencias vencidas" value={data.conductoresLicenciaVencida} detail="Requieren revisión o renovación" icon={AlertCircle} color="amber"/>
          <Metric label="TUC por vencer" value={data.tucsPorVencer30Dias} detail="Vencen dentro de los próximos 30 días" icon={Wallet} color="amber"/>
          <Metric label="TUC vencidos" value={data.tucsVencidos} detail="Documentos fuera de vigencia" icon={Wallet} color="red"/>
          <Metric label="Seguros por vencer" value={data.segurosPorVencer30Dias} detail="Pólizas en los próximos 30 días" icon={ShieldCheck} color="amber"/>
          <Metric label="Seguros vencidos" value={data.segurosVencidos} detail="Pólizas fuera de vigencia" icon={ShieldCheck} color="red"/>
        </div>
      </section>

      {/* Evolución */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.8fr)]">
        <Surface className="p-4 sm:p-6">
          <SectionHeading number="03" eyebrow="Evolución temporal" title="Nuevos registros por mes" description="Cantidad de registros creados en cada periodo del histórico disponible."/>
          <div className="h-[260px] w-full min-w-0 sm:h-[300px]">
            {trend.length ? <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{top:12,right:10,left:-22,bottom:4}}>
                <defs><linearGradient id="taiTrendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={.24}/><stop offset="100%" stopColor="#06b6d4" stopOpacity={.015}/></linearGradient></defs>
                <CartesianGrid stroke="#e9eef6" strokeDasharray="4 5" vertical={false}/>
                <XAxis dataKey="periodo" tick={{fontSize:10,fill:"#64748b"}} axisLine={false} tickLine={false} tickMargin={10}/>
                <YAxis allowDecimals={false} tick={{fontSize:10,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
                <Tooltip content={<ChartTooltip/>}/>
                <Area type="monotone" dataKey="cantidad" name="Registros" stroke="#2458bd" strokeWidth={3} fill="url(#taiTrendFill)" activeDot={{r:5,fill:"#2458bd",stroke:"#fff",strokeWidth:2}}/>
              </AreaChart>
            </ResponsiveContainer> : <div className="flex h-full items-center justify-center text-xs text-slate-400">No hay datos históricos para mostrar.</div>}
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500"><span className="inline-flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-blue-600"/> Registros creados</span><span>Periodo según fecha de creación</span></div>
        </Surface>
        <Surface className="p-4 sm:p-6">
          <SectionHeading eyebrow="Indicadores de alerta" title="Atención prioritaria" description="Documentos que requieren seguimiento."/>
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-center justify-between"><span className="text-xs font-bold text-amber-950">TUC por vencer</span><Wallet size={17} className="text-amber-700"/></div>
              <p className="mt-2 text-3xl font-black text-amber-950">{fmt(data.tucsPorVencer30Dias)}</p>
              <p className="mt-1 text-[10px] text-amber-800">Dentro de los próximos 30 días</p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4">
              <div className="flex items-center justify-between"><span className="text-xs font-bold text-orange-950">Seguros por vencer</span><ShieldCheck size={17} className="text-orange-700"/></div>
              <p className="mt-2 text-3xl font-black text-orange-950">{fmt(data.segurosPorVencer30Dias)}</p>
              <p className="mt-1 text-[10px] text-orange-800">Pólizas dentro de los próximos 30 días</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-800">Documentos vencidos</span><AlertCircle size={17} className="text-rose-600"/></div>
              <p className="mt-2 text-2xl font-black text-slate-950">{fmt(Number(data.tucsVencidos) + Number(data.segurosVencidos))}</p>
              <p className="mt-1 text-[10px] text-slate-500">TUC: {fmt(data.tucsVencidos)} · Seguros: {fmt(data.segurosVencidos)}</p>
            </div>
          </div>
        </Surface>
      </section>

      {/* Módulos */}
      <section>
        <SectionHeading number="04" eyebrow="Composición de los registros" title="Distribución por módulo" description="Comparación de los ocho módulos: registros activos e inactivos."/>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
          <Surface className="p-4 sm:p-6">
            <h3 className="mb-4 text-sm font-extrabold text-[#10213e]">Volumen de registros activos</h3>
            <div className="h-[300px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modules} margin={{top:8,right:12,left:-20,bottom:5}} barCategoryGap="28%">
                  <CartesianGrid stroke="#e9eef6" strokeDasharray="4 5" vertical={false}/>
                  <XAxis dataKey="name" interval={0} tick={{fontSize:9,fill:"#64748b"}} axisLine={false} tickLine={false} tickMargin={10}/>
                  <YAxis allowDecimals={false} tick={{fontSize:10,fill:"#94a3b8"}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<ChartTooltip/>}/>
                  <Bar dataKey="activos" name="Activos" radius={[6,6,0,0]} maxBarSize={42}>{modules.map((item)=><Cell key={item.name} fill={item.color}/>)}</Bar>
                  <Bar dataKey="inactivos" name="Inactivos" fill="#cbd5e1" radius={[6,6,0,0]} maxBarSize={42}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Surface>
          <Surface className="p-4 sm:p-6">
            <h3 className="text-sm font-extrabold text-[#10213e]">Participación por módulo</h3>
            <p className="mt-1 text-xs text-slate-500">Proporción de los registros activos.</p>
            <div className="relative mt-2 h-[205px]">
              {moduleDistribution.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={moduleDistribution} dataKey="value" nameKey="name" innerRadius="61%" outerRadius="86%" paddingAngle={2} stroke="none">{moduleDistribution.map((item)=><Cell key={item.name} fill={item.color}/>)}</Pie><Tooltip content={<ChartTooltip/>}/></PieChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-xs text-slate-400">Sin registros activos.</div>}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Activos</span><strong className="mt-1 text-2xl font-black tracking-tight text-[#10213e]">{fmt(data.totalActivos)}</strong></div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
              {moduleDistribution.map((item)=><div key={item.name} className="flex min-w-0 items-center gap-2 text-[10px] text-slate-600"><i className="h-2 w-2 shrink-0 rounded-sm" style={{backgroundColor:item.color}}/><span className="truncate">{item.name}</span><strong className="ml-auto tabular-nums text-slate-800">{fmt(item.value)}</strong></div>)}
            </div>
          </Surface>
        </div>
      </section>

      {/* Asociaciones y estado */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Surface className="p-4 sm:p-6">
          <SectionHeading number="05" eyebrow="Mapa del transporte" title="Vehículos por asociación" description="Distribución completa de los vehículos empadronados. Se muestran todas las asociaciones del resultado analítico."/>
          <div className="max-h-[510px] space-y-3 overflow-y-auto pr-1">
            {associations.length ? associations.map((item, index) => {
              const amount = Number(item.cantidad) || 0;
              const percent = (amount / maxAssociation) * 100;
              return <div key={item.asociacion || index} className="flex min-w-0 items-center gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[9px] font-black ${index === 0 ? "bg-[#123b78] text-white" : "bg-slate-100 text-slate-500"}`}>{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-start justify-between gap-3"><p className="min-w-0 break-words text-[11px] font-semibold leading-snug text-slate-700">{item.asociacion || "Sin asociación"}</p><strong className="shrink-0 text-xs tabular-nums text-[#142c50]">{fmt(amount)}</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-[#174a9b] to-[#1595bd]" style={{width:`${percent}%`}}/></div>
                </div>
              </div>;
            }) : <p className="py-10 text-center text-xs text-slate-400">No hay información de asociaciones.</p>}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-[10px] text-slate-500"><span>Vehículos en asociaciones listadas</span><strong className="text-slate-900">{fmt(associations.reduce((sum, item) => sum + (Number(item.cantidad) || 0), 0))}</strong></div>
        </Surface>

        <Surface className="p-4 sm:p-6">
          <SectionHeading eyebrow="Estado administrativo" title="Activos frente a inactivos" description="Lectura individual del estado de cada módulo, sin ocultar módulos con valor cero."/>
          <div className="space-y-4">
            {modules.map((item) => {
              const total = item.activos + item.inactivos;
              const ratio = total ? (item.activos / total) * 100 : 0;
              return <div key={item.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><item.Icon size={14} className="shrink-0" style={{color:item.color}}/><span className="truncate text-[11px] font-bold text-slate-700">{item.name}</span></div><span className="text-[10px] font-bold tabular-nums text-slate-500">{ratio.toFixed(0)}%</span></div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="rounded-full bg-[#2459b8]" style={{width:`${ratio}%`}}/><div className="bg-slate-300" style={{width:`${100-ratio}%`}}/></div>
                <div className="mt-1 flex justify-between text-[9px] tabular-nums text-slate-400"><span>{fmt(item.activos)} activos</span><span>{fmt(item.inactivos)} inactivos</span></div>
              </div>;
            })}
          </div>
        </Surface>
      </section>

      {/* Exportaciones */}
      <section>
        <SectionHeading number="06" eyebrow="Herramientas de trabajo" title="Exportación de información" description="Descarga los listados de los módulos para revisión, archivo y trabajo administrativo."/>
        <Surface className="overflow-hidden">
          <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
            {EXPORTS.map(([label, type, Icon]) => {
              const busy = estaDescargando(type);
              return <div key={type} className="flex min-w-0 items-center justify-between gap-3 p-4 transition hover:bg-blue-50/40 sm:p-5">
                <div className="flex min-w-0 items-center gap-3"><span className="rounded-xl bg-blue-50 p-2.5 text-blue-700"><Icon size={17}/></span><div className="min-w-0"><p className="truncate text-[11px] font-extrabold text-slate-800">{label}</p><p className="mt-0.5 text-[9px] text-slate-400">Archivo Excel · XLSX</p></div></div>
                <button onClick={() => encolarDescarga(type)} disabled={busy} aria-label={`Descargar ${label}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-[9px] font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 disabled:opacity-50">{busy ? <RefreshCw size={12} className="animate-spin"/> : <ArrowDownToLine size={13}/>}<span className="hidden min-[420px]:inline">{busy ? "En curso" : "Descargar"}</span></button>
              </div>;
            })}
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[9px] text-slate-500"><CheckCircle2 size={12} className="text-emerald-600"/> Las descargas se procesan en segundo plano.</div>
        </Surface>
      </section>

      <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-4 text-center sm:flex-row sm:text-left">
        <span className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.13em] text-slate-400"><Building2 size={13}/> Gestión del transporte municipal</span>
        <span className="text-[9px] text-slate-400">Panel de análisis · Transporte TAI</span>
      </footer>
    </main>
  );
}

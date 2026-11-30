import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getTokenData } from "../utils/tokenUtils";
import { obtenerDashboard } from "../services/reporteService";
import {
    Activity, ArrowUpRight, Building2, Briefcase, CalendarDays, Car,
    CardSim, ChartNoAxesCombined, CheckCircle2, Clock3, Handshake,
    LifeBuoy, Mail, MapPin, NotepadText, ShieldCheck, Users, UserRound,
    UserStar, RefreshCw
} from "lucide-react";

const metricDefinitions = [
    { key: "totalVehiculosActiv", label: "Vehículos activos", icon: Car, tone: "blue", route: "/dashboard/vehiculos" },
    { key: "totalConductoresActiv", label: "Conductores activos", icon: Users, tone: "emerald", route: "/dashboard/conductores" },
    { key: "totalEmpadronamientosActiv", label: "Empadronamientos", icon: NotepadText, tone: "violet", route: "/dashboard/empadronamientos" },
    { key: "totalTucsActiv", label: "TUC activos", icon: CardSim, tone: "amber", route: "/dashboard/tucs" },
    { key: "totalAsociacionesActiv", label: "Asociaciones", icon: Handshake, tone: "cyan", route: "/dashboard/asociaciones" },
    { key: "totalPersonasActiv", label: "Personas", icon: UserRound, tone: "indigo", route: "/dashboard/personas" },
    { key: "totalAseguradorasActiv", label: "Aseguradoras", icon: ShieldCheck, tone: "rose", route: "/dashboard/aseguradoras" },
    { key: "totalVehiculosSegurosActiv", label: "Vehículos asegurados", icon: CheckCircle2, tone: "teal", route: "/dashboard/vehiculos-seguros" },
];

const toneStyles = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    violet: "bg-violet-50 text-violet-700 ring-violet-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
    teal: "bg-teal-50 text-teal-700 ring-teal-100",
};

export default function Inicio() {
    const [userData, setUserData] = useState(null);
    const [resumen, setResumen] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);
    const [errorStats, setErrorStats] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    const dateLabel = useMemo(() => new Intl.DateTimeFormat("es-PE", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).format(new Date()), []);

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        return hour >= 5 && hour < 12 ? "Buenos días" : hour >= 12 && hour < 19 ? "Buenas tardes" : "Buenas noches";
    }, []);

    const loadDashboard = async () => {
        setLoadingStats(true);
        setErrorStats(false);
        try {
            const response = await obtenerDashboard();
            const data = response?.success !== undefined ? response.data : response;
            if (!data) throw new Error("No se recibieron métricas");
            setResumen(data);
            setLastUpdated(new Date());
        } catch (error) {
            console.error("No se pudo cargar el resumen del dashboard", error);
            setErrorStats(true);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        setUserData(getTokenData());
        loadDashboard();
    }, []);

    const formatNumber = value => Number(value ?? 0).toLocaleString("es-PE");

    return (
        <div className="mx-auto w-full max-w-[1500px] space-y-5 sm:space-y-7">
            <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#07152f] via-[#102b55] to-[#174b83] px-5 py-6 text-white shadow-lg shadow-blue-950/10 sm:rounded-3xl sm:px-8 sm:py-8">
                <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[34px] border-white/[0.06]" />
                <div className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
                <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="min-w-0">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-100 sm:text-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            Panel de gestión municipal
                        </div>
                        <h1 className="max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                            {greeting}, {userData?.name || "Usuario"}
                        </h1>
                        <p className="mt-2 text-sm capitalize text-blue-100/80 sm:text-base">{dateLabel}</p>
                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-50/80">
                            Bienvenido al sistema de administración del transporte de la Municipalidad Distrital de Túpac Amaru Inca.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={loadDashboard} disabled={loadingStats}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-wait disabled:opacity-60">
                            <RefreshCw size={16} className={loadingStats ? "animate-spin" : ""} />
                            Actualizar
                        </button>
                        <Link to="/dashboard/reportes" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#12376a] shadow-sm transition hover:bg-blue-50">
                            <ChartNoAxesCombined size={17} /> Ver reportes <ArrowUpRight size={15} />
                        </Link>
                    </div>
                </div>
            </section>

            <section>
                <div className="mb-3 flex flex-col gap-1 sm:mb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Indicadores principales</p>
                        <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">Resumen operativo</h2>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">Registros que actualmente se encuentran activos en el sistema.</p>
                    </div>
                    {lastUpdated && <p className="flex items-center gap-1.5 text-[11px] text-slate-400"><Clock3 size={13} /> Actualizado {lastUpdated.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}</p>}
                </div>

                {errorStats && (
                    <div className="mb-4 flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                        <span>No fue posible actualizar los indicadores. Puedes intentarlo nuevamente.</span>
                        <button onClick={loadDashboard} className="font-semibold underline underline-offset-2">Reintentar</button>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
                    {metricDefinitions.map(({ key, label, icon: Icon, tone, route }) => (
                        <Link key={key} to={route} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:gap-4 sm:p-5">
                            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${toneStyles[tone]}`}>
                                <Icon size={21} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs">{label}</p>
                                {loadingStats ? (
                                    <div className="mt-2 h-7 w-20 animate-pulse rounded-md bg-slate-100" />
                                ) : (
                                    <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{formatNumber(resumen?.[key])}</p>
                                )}
                            </div>
                            <ArrowUpRight size={16} className="shrink-0 text-slate-300 transition group-hover:text-blue-600" />
                        </Link>
                    ))}
                </div>
            </section>

            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-2">
                            <Building2 size={18} className="text-blue-700" />
                            <h2 className="font-bold text-slate-900">Información institucional</h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
                        <InstitutionItem icon={Building2} label="Entidad" value="Municipalidad Distrital Túpac Amaru Inca" />
                        <InstitutionItem icon={Briefcase} label="Tipo de entidad" value="Gobierno local" />
                        <InstitutionItem icon={MapPin} label="Ubicación" value="Ica · Pisco · Túpac Amaru Inca" />
                        <InstitutionItem icon={CalendarDays} label="Fecha de consulta" value={dateLabel} />
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-2">
                            <Activity size={18} className="text-blue-700" />
                            <h2 className="font-bold text-slate-900">Accesos rápidos</h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 p-4 sm:p-5">
                        <QuickLink to="/dashboard/vehiculos" icon={Car} label="Administrar vehículos" />
                        <QuickLink to="/dashboard/empadronamientos" icon={NotepadText} label="Ver empadronamientos" />
                        <QuickLink to="/dashboard/conductores" icon={Users} label="Consultar conductores" />
                        <QuickLink to="/dashboard/reportes" icon={ChartNoAxesCombined} label="Consultar reportes" />
                    </div>
                </div>
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><LifeBuoy size={20} /></div>
                    <div>
                        <h3 className="font-bold text-slate-800">¿Necesitas soporte técnico?</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">Comunícate con el equipo responsable si encuentras algún inconveniente en el sistema.</p>
                    </div>
                </div>
                <a href="mailto:fernandoguerrachipana@gmail.com?subject=Soporte%20Sistema%20Transporte%20TAI" className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#12376a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 sm:w-auto">
                    <Mail size={16} /> Contactar soporte
                </a>
            </section>
        </div>
    );
}

function InstitutionItem({ icon: Icon, label, value }) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><Icon size={17} /></div>
            <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold leading-snug text-slate-700">{value}</p>
            </div>
        </div>
    );
}

function QuickLink({ to, icon: Icon, label }) {
    return (
        <Link to={to} className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-800">
            <span className="flex min-w-0 items-center gap-3"><Icon size={17} className="shrink-0 text-blue-700" /><span>{label}</span></span>
            <ArrowUpRight size={15} className="shrink-0 text-slate-300" />
        </Link>
    );
}

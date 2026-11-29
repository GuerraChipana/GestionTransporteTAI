import { useCallback, useEffect, useState } from "react";
import {
  Monitor, Smartphone, Tablet, Globe, MapPin, Clock3, ShieldCheck,
  LogOut, RefreshCw, Laptop, CalendarDays, Activity
} from "lucide-react";
import { toast } from "sonner";
import { listarSesiones, revocarSesion, revocarOtrasSesiones } from "../../services/sesiones";

const formatDate = (value) => {
  if (!value) return "No disponible";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No disponible" : date.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const DeviceIcon = ({ type, size = 23 }) => {
  const value = (type || "").toLowerCase();
  if (value.includes("mobile") || value.includes("movil") || value.includes("móvil") || value.includes("phone")) {
    return <Smartphone size={size} />;
  }
  if (value.includes("tablet")) return <Tablet size={size} />;
  if (value.includes("laptop")) return <Laptop size={size} />;
  return <Monitor size={size} />;
};

function SessionCard({ session, busy, onRevoke }) {
  const deviceName = session.deviceName || "Dispositivo desconocido";
  const browserInfo = [session.browser, session.operatingSystem].filter(Boolean).join(" · ");

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/60">
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700 ring-1 ring-blue-100">
            <DeviceIcon type={session.deviceType} size={27} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-bold text-slate-800">{deviceName}</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Activa
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-slate-500">{browserInfo || "Navegador no identificado"}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-400">{session.deviceType || "Tipo no identificado"}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl bg-slate-50/90 p-4 sm:grid-cols-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Dirección IP</p>
              <p className="mt-0.5 truncate text-sm font-medium text-slate-700">{session.ipAddress || "No disponible"}</p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2.5">
            <Activity size={16} className="mt-0.5 shrink-0 text-slate-400" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Última actividad</p>
              <p className="mt-0.5 text-sm font-medium text-slate-700">{formatDate(session.lastSeenAt)}</p>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2.5 sm:col-span-2">
            <CalendarDays size={16} className="mt-0.5 shrink-0 text-slate-400" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Inicio de sesión</p>
              <p className="mt-0.5 text-sm font-medium text-slate-700">{formatDate(session.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3.5 sm:px-6">
        <span className="text-xs text-slate-400">¿No reconoces este acceso?</span>
        <button
          type="button"
          onClick={() => onRevoke(session)}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut size={15} />
          {busy ? "Cerrando..." : "Cerrar sesión"}
        </button>
      </div>
    </article>
  );
}

export default function Sesiones() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [closingOthers, setClosingOthers] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listarSesiones();
      setSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error("No se pudieron cargar las sesiones activas.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRevoke = async (session) => {
    if (!window.confirm(`¿Cerrar la sesión de ${session.deviceName || "este dispositivo"}?`)) return;
    setBusyId(session.sessionId);
    try {
      await revocarSesion(session.sessionId);
      setSessions((current) => current.filter((item) => item.sessionId !== session.sessionId));
      toast.success("Sesión cerrada correctamente.");
    } catch (error) {
      toast.error("No se pudo cerrar esta sesión.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeOthers = async () => {
    if (!window.confirm("Se cerrarán todas las demás sesiones de tu cuenta. ¿Deseas continuar?")) return;
    setClosingOthers(true);
    try {
      await revocarOtrasSesiones();
      await loadSessions();
      toast.success("Se cerraron las demás sesiones.");
    } catch (error) {
      toast.error("No se pudieron cerrar las demás sesiones.");
    } finally {
      setClosingOthers(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 p-6 text-white shadow-lg shadow-slate-300/40 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-200 ring-1 ring-white/15">
              <ShieldCheck size={25} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">Seguridad de la cuenta</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Dispositivos y sesiones</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                Consulta los dispositivos donde has iniciado sesión y administra los accesos de tu cuenta.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={loadSessions}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Actualizar
            </button>
            <button
              type="button"
              onClick={handleRevokeOthers}
              disabled={loading || closingOthers || sessions.length <= 1}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={16} />
              {closingOthers ? "Cerrando..." : "Cerrar otras sesiones"}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
          <ShieldCheck size={21} />
        </div>
        <div>
          <p className="text-sm font-bold text-blue-950">Mantén tu cuenta protegida</p>
          <p className="mt-0.5 text-sm leading-relaxed text-blue-800">
            Si encuentras un dispositivo que no reconoces, cierra esa sesión. El acceso se revocará y ya no podrá renovar sus tokens.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Sesiones activas</h2>
          <p className="mt-0.5 text-sm text-slate-500">Accesos asociados actualmente a tu cuenta</p>
        </div>
        {!loading && (
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold tabular-nums text-slate-600">
            {sessions.length} {sessions.length === 1 ? "dispositivo" : "dispositivos"}
          </span>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2].map((item) => (
            <div key={item} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/2 rounded bg-slate-100" />
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
              <div className="mt-6 h-24 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Monitor size={27} />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-800">No hay sesiones activas</h3>
          <p className="mt-1 text-sm text-slate-500">Cuando inicies sesión en tus dispositivos, aparecerán aquí.</p>
          <button type="button" onClick={loadSessions} className="mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">
            <RefreshCw size={15} /> Volver a cargar
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sessions.map((session) => (
            <SessionCard
              key={session.sessionId}
              session={session}
              busy={busyId === session.sessionId}
              onRevoke={handleRevoke}
            />
          ))}
        </div>
      )}
    </div>
  );
}

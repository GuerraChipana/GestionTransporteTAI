import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Monitor, Smartphone, Tablet, Laptop, MapPin, Clock3, ShieldCheck,
  LogOut, RefreshCw, CalendarDays, Activity, Laptop2, Globe, CheckCircle2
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

// El backend puede devolver el identificador de sesión como claim JWT.
// También se conserva sessionId en localStorage en las versiones que lo guardan al iniciar sesión.
const getCurrentSessionId = () => {
  // Acepta las claves usadas por las distintas versiones del login.
  const storedId =
    localStorage.getItem("sessionId") ||
    localStorage.getItem("session_id");
  if (storedId) return String(storedId);

  try {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("access_token");
    if (!token) return null;

    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized));
    const id =
      decoded.sessionId ||
      decoded.sid ||
      decoded.session_id ||
      decoded.session ||
      null;
    return id == null ? null : String(id);
  } catch {
    return null;
  }
};

// El backend puede identificar la sesión actual directamente en cada registro.
const isMarkedCurrentSession = (session) =>
  session?.current === true ||
  session?.isCurrent === true ||
  session?.currentSession === true ||
  session?.sesionActual === true;

const DeviceIcon = ({ type, size = 22 }) => {
  const value = (type || "").toLowerCase();
  if (value.includes("mobile") || value.includes("movil") || value.includes("móvil") || value.includes("phone") || value.includes("android") || value.includes("ios")) {
    return <Smartphone size={size} />;
  }
  if (value.includes("tablet") || value.includes("ipad")) return <Tablet size={size} />;
  if (value.includes("laptop") || value.includes("notebook")) return <Laptop size={size} />;
  return <Monitor size={size} />;
};

function SessionRow({ session, isCurrent, busy, onRevoke }) {
  const deviceName = session.deviceName || "Dispositivo desconocido";
  const browserInfo = [session.browser, session.operatingSystem].filter(Boolean).join(" · ");

  return (
    <article className={`group relative overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:shadow-md ${isCurrent ? "border-blue-300 shadow-sm shadow-blue-100 ring-1 ring-blue-100" : "border-slate-200 hover:border-slate-300"}`}>
      {isCurrent && <div className="absolute inset-y-0 left-0 w-1 bg-blue-600" />}
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${isCurrent ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
          <DeviceIcon type={session.deviceType} size={26} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-bold text-slate-800">{deviceName}</h3>
            {isCurrent ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                Este dispositivo
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Sesión activa
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-sm text-slate-500">{browserInfo || session.deviceType || "Navegador o sistema no identificado"}</p>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} className="text-slate-400" />
              {session.ipAddress || "IP no disponible"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Activity size={14} className="text-slate-400" />
              Actividad: {formatDate(session.lastSeenAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} className="text-slate-400" />
              Inicio: {formatDate(session.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end border-t border-slate-100 pt-3 sm:border-0 sm:pt-0">
          {isCurrent ? (
            <span className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              <CheckCircle2 size={16} />
              Sesión actual
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onRevoke(session)}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl border border-red-100 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={15} />
              {busy ? "Cerrando..." : "Cerrar sesión"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Sesiones() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [closingOthers, setClosingOthers] = useState(false);
  const currentSessionId = useMemo(() => getCurrentSessionId(), []);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listarSesiones();
      setSessions(Array.isArray(data) ? data : []);
    } catch {
      toast.error("No se pudieron cargar las sesiones activas.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Prioridad: marca explícita del backend, luego el ID de sesión del JWT.
  // Si solo existe una sesión activa, necesariamente es la sesión desde la que
  // se está consultando esta pantalla; no debe listarse como "otro dispositivo".
  const currentSession =
    sessions.find(isMarkedCurrentSession) ||
    sessions.find((item) =>
      currentSessionId &&
      String(item.sessionId ?? item.session_id ?? item.id) === currentSessionId
    ) ||
    (sessions.length === 1 ? sessions[0] : null);

  const currentSessionKey = currentSession
    ? String(currentSession.sessionId ?? currentSession.session_id ?? currentSession.id)
    : null;
  const otherSessions = currentSession
    ? sessions.filter((item) =>
        String(item.sessionId ?? item.session_id ?? item.id) !== currentSessionKey
      )
    : sessions;

  const handleRevoke = async (session) => {
    if (!window.confirm(`¿Cerrar la sesión de ${session.deviceName || "este dispositivo"}?`)) return;
    setBusyId(session.sessionId);
    try {
      await revocarSesion(session.sessionId);
      setSessions((current) => current.filter((item) => item.sessionId !== session.sessionId));
      toast.success("Sesión cerrada correctamente.");
    } catch {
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
    } catch {
      toast.error("No se pudieron cerrar las demás sesiones.");
    } finally {
      setClosingOthers(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#07142f] via-[#10264a] to-[#174477] p-6 text-white shadow-lg shadow-slate-300/40 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-200 ring-1 ring-white/15">
              <ShieldCheck size={25} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">Seguridad de la cuenta</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Dispositivos y sesiones</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                Revisa dónde has iniciado sesión y mantén el control de los accesos a tu cuenta.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={loadSessions} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Actualizar
            </button>
            <button type="button" onClick={handleRevokeOthers} disabled={loading || closingOthers || sessions.length <= 1} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50">
              <LogOut size={16} /> {closingOthers ? "Cerrando..." : "Cerrar otras sesiones"}
            </button>
          </div>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Sesiones activas</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-800">{loading ? "—" : sessions.length}</p>
          <p className="mt-1 text-xs text-slate-500">Dispositivos conectados a tu cuenta</p>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Tu sesión</p>
          <p className="mt-2 text-lg font-bold text-blue-950">{currentSession ? "Identificada" : "En este navegador"}</p>
          <p className="mt-1 text-xs text-blue-700">{currentSession ? currentSession.deviceName || "Dispositivo actual" : "Sesión desde la que estás consultando"}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Otros accesos</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-800">{loading ? "—" : otherSessions.length}</p>
          <p className="mt-1 text-xs text-slate-500">Sesiones en otros dispositivos</p>
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
          <ShieldCheck size={21} />
        </div>
        <div>
          <p className="text-sm font-bold text-blue-950">¿No reconoces alguno de estos dispositivos?</p>
          <p className="mt-0.5 text-sm leading-relaxed text-blue-800">
            Cierra la sesión correspondiente. Ese dispositivo perderá el acceso cuando el servidor procese la revocación.
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Tu dispositivo actual</h2>
            <p className="mt-0.5 text-sm text-slate-500">Esta es la sesión desde la que estás usando el sistema.</p>
          </div>
          <span className="hidden items-center gap-1.5 text-xs font-semibold text-blue-700 sm:inline-flex"><span className="h-2 w-2 rounded-full bg-blue-600" /> En uso ahora</span>
        </div>

        {loading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ) : currentSession ? (
          <SessionRow session={currentSession} isCurrent busy={false} onRevoke={handleRevoke} />
        ) : (
          <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-5 text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-blue-50 p-2 text-blue-700"><Laptop2 size={20} /></div>
              <div>
                <p className="font-semibold text-slate-800">Estás usando este navegador</p>
                <p className="mt-1 leading-relaxed">No se pudo asociar automáticamente esta sesión con un registro de la lista. Los demás accesos se muestran abajo; no se marcará otro dispositivo como actual para evitar confusiones.</p>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Otros dispositivos</h2>
            <p className="mt-0.5 text-sm text-slate-500">Sesiones abiertas en otros navegadores o equipos.</p>
          </div>
          {!loading && <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold tabular-nums text-slate-600">{otherSessions.length} {otherSessions.length === 1 ? "sesión" : "sesiones"}</span>}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-100" />)}
          </div>
        ) : sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Monitor size={27} /></div>
            <h3 className="mt-4 text-base font-bold text-slate-800">No hay otros dispositivos</h3>
            <p className="mt-1 text-sm text-slate-500">Cuando inicies sesión desde otro equipo, aparecerá en esta lista.</p>
            <button type="button" onClick={loadSessions} className="mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"><RefreshCw size={15} /> Volver a cargar</button>
          </div>
        ) : otherSessions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">No tienes sesiones abiertas en otros dispositivos.</div>
        ) : (
          <div className="space-y-3">
            {otherSessions.map((session) => (
              <SessionRow key={session.sessionId} session={session} busy={busyId === session.sessionId} onRevoke={handleRevoke} />
            ))}
          </div>
        )}
      </section>

      <p className="flex items-center gap-2 text-xs text-slate-400"><Globe size={14} /> La ubicación y la dirección IP dependen de la información que proporcione tu conexión.</p>
    </div>
  );
}

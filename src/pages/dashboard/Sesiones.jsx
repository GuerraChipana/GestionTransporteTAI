import { useCallback, useEffect, useState } from "react";
import { Monitor, Smartphone, Tablet, Globe, MapPin, Clock3, ShieldCheck, LogOut, RefreshCw } from "lucide-react";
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

const DeviceIcon = ({ type }) => {
  const value = (type || "").toLowerCase();
  if (value.includes("mobile") || value.includes("movil") || value.includes("móvil") || value.includes("phone")) {
    return <Smartphone size={23} />;
  }
  if (value.includes("tablet")) return <Tablet size={23} />;
  return <Monitor size={23} />;
};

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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dispositivos y sesiones</h1>
          <p className="mt-1 text-sm text-slate-500">
            Revisa dónde está iniciada tu cuenta y cierra los accesos que no reconozcas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadSessions}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={handleRevokeOthers}
            disabled={loading || closingOthers || sessions.length <= 1}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={16} />
            {closingOthers ? "Cerrando..." : "Cerrar otras sesiones"}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 shrink-0" />
          <p>Si encuentras un dispositivo que no reconoces, cierra esa sesión. El acceso se revocará y ya no podrá renovar sus tokens.</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Cargando sesiones...
        </div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          No se encontraron sesiones activas.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sessions.map((session) => (
            <article key={session.sessionId} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <DeviceIcon type={session.deviceType} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-slate-800">{session.deviceName || "Dispositivo desconocido"}</h2>
                    <p className="text-sm text-slate-500">{[session.browser, session.operatingSystem].filter(Boolean).join(" · ") || "Navegador no identificado"}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Activa</span>
              </div>

              <div className="mt-5 space-y-2 text-sm text-slate-600">
                <p className="flex items-center gap-2"><Globe size={15} /> {session.deviceType || "Tipo no identificado"}</p>
                <p className="flex items-center gap-2"><MapPin size={15} /> IP: {session.ipAddress || "No disponible"}</p>
                <p className="flex items-center gap-2"><Clock3 size={15} /> Última actividad: {formatDate(session.lastSeenAt)}</p>
                <p className="pl-6 text-xs text-slate-400">Inicio: {formatDate(session.createdAt)}</p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => handleRevoke(session)}
                  disabled={busyId === session.sessionId}
                  className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  {busyId === session.sessionId ? "Cerrando sesión..." : "Cerrar esta sesión"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

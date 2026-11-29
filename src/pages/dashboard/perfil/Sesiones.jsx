import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Monitor, Smartphone, Tablet, Globe, MapPin, Clock3, ShieldCheck,
  LogOut, RefreshCw, Laptop, LoaderCircle, AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import { getTokenData } from "../../../utils/tokenUtils";
import {
  listarSesiones, cerrarSesion, cerrarOtrasSesiones, cerrarSesionActual
} from "../../../services/sesiones";

const fecha = (valor) => {
  if (!valor) return "No disponible";
  const date = new Date(valor);
  return Number.isNaN(date.getTime())
    ? valor
    : date.toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" });
};

const IconoDispositivo = ({ tipo }) => {
  const value = (tipo || "").toUpperCase();
  if (value === "MOBILE") return <Smartphone size={22} />;
  if (value === "TABLET") return <Tablet size={22} />;
  return <Monitor size={22} />;
};

export default function Sesiones() {
  const navigate = useNavigate();
  const [sesiones, setSesiones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [accion, setAccion] = useState("");
  const [error, setError] = useState("");
  const usuario = getTokenData();
  const sessionIdActual = usuario?.sessionId;

  const cargarSesiones = useCallback(async (silencioso = false) => {
    if (!silencioso) setCargando(true);
    else setActualizando(true);
    setError("");
    try {
      const data = await listarSesiones();
      setSesiones(data);
    } catch (e) {
      setError("No se pudieron cargar las sesiones. Intenta nuevamente.");
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useEffect(() => {
    cargarSesiones();
  }, [cargarSesiones]);

  const ejecutar = async (clave, callback, mensaje) => {
    if (accion) return;
    setAccion(clave);
    try {
      await callback();
      toast.success(mensaje);
      if (clave === "actual") {
        localStorage.removeItem("token");
        localStorage.removeItem("metodoLogin");
        sessionStorage.clear();
        navigate("/administracion-login", { replace: true });
      } else {
        await cargarSesiones(true);
      }
    } catch (e) {
      toast.error("No se pudo completar la operación.");
    } finally {
      setAccion("");
    }
  };

  const cerrarOtras = () => {
    if (!window.confirm("¿Deseas cerrar todas las demás sesiones de tu cuenta?")) return;
    ejecutar("otras", cerrarOtrasSesiones, "Las demás sesiones fueron cerradas.");
  };

  const cerrarUna = (sesion) => {
    if (!window.confirm(`¿Cerrar la sesión de ${sesion.deviceName || "este dispositivo"}?`)) return;
    ejecutar(sesion.sessionId, () => cerrarSesion(sesion.sessionId), "Sesión cerrada correctamente.");
  };

  const otrasSesiones = sesiones.filter(s => s.sessionId !== sessionIdActual);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Sesiones activas</h1>
          <p className="mt-1 text-sm text-slate-500">
            Revisa dónde está abierta tu cuenta y cierra los accesos que no reconozcas.
          </p>
        </div>
        <button
          onClick={() => cargarSesiones(true)}
          disabled={actualizando || cargando}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={actualizando ? "animate-spin" : ""} />
          Actualizar
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm text-blue-700">Sesiones activas</p>
          <p className="mt-1 text-3xl font-bold text-blue-900">{sesiones.length}</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <p className="text-sm text-emerald-700">Este dispositivo</p>
          <p className="mt-1 text-lg font-bold text-emerald-900">
            {sesiones.some(s => s.sessionId === sessionIdActual) ? "Conectado" : "Sesión actual"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Otros dispositivos</p>
          <p className="mt-1 text-3xl font-bold text-slate-800">{otrasSesiones.length}</p>
        </div>
      </div>

      {otrasSesiones.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-amber-600" size={20} />
            <div>
              <p className="font-semibold text-amber-900">¿No reconoces algún acceso?</p>
              <p className="text-sm text-amber-800">Puedes cerrar todas las demás sesiones sin afectar este dispositivo.</p>
            </div>
          </div>
          <button
            onClick={cerrarOtras}
            disabled={!!accion}
            className="shrink-0 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            {accion === "otras" ? "Cerrando..." : "Cerrar otras sesiones"}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {cargando ? (
        <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
          <LoaderCircle className="animate-spin" size={22} /> Cargando sesiones...
        </div>
      ) : sesiones.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          No se encontraron sesiones activas.
        </div>
      ) : (
        <div className="space-y-3">
          {sesiones.map((sesion) => {
            const esActual = sesion.sessionId === sessionIdActual;
            return (
              <article key={sesion.sessionId} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${esActual ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                  <IconoDispositivo tipo={sesion.deviceType} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-800">{sesion.deviceName || "Dispositivo"}</h2>
                    {esActual && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Este dispositivo</span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5"><Globe size={14} />{sesion.browser || "Navegador desconocido"}</span>
                    <span className="inline-flex items-center gap-1.5"><Laptop size={14} />{sesion.operatingSystem || "Sistema desconocido"}</span>
                    {sesion.ipAddress && <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{sesion.ipAddress}</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1"><Clock3 size={13} />Inicio: {fecha(sesion.createdAt)}</span>
                    <span>Última actividad: {fecha(sesion.lastSeenAt)}</span>
                  </div>
                </div>
                {!esActual && (
                  <button
                    onClick={() => cerrarUna(sesion)}
                    disabled={!!accion}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <LogOut size={16} />
                    {accion === sesion.sessionId ? "Cerrando..." : "Cerrar sesión"}
                  </button>
                )}
                {esActual && <ShieldCheck className="hidden shrink-0 text-emerald-600 sm:block" size={23} />}
              </article>
            );
          })}
        </div>
      )}

      <p className="text-xs leading-relaxed text-slate-400">
        La ubicación IP es orientativa. El nombre del dispositivo y del navegador se detecta a partir de la información enviada por el navegador.
      </p>
    </div>
  );
}

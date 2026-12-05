import { useState, useEffect, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck, ShieldOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import CodigosRespaldo from "../../../features/seguridad/CodigosRespaldo";
import {
  obtenerEstado2FA,
  iniciar2FA,
  activar2FA,
  desactivar2FA,
  regenerarCodigos2FA,
} from "../../../services/twoFactorService";

const campo =
  "w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500";
const primario =
  "bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2 rounded-lg disabled:opacity-50";
const secundario =
  "text-sm font-bold px-5 py-2 rounded-lg border border-gray-300 text-slate-600 hover:bg-gray-100 disabled:opacity-50";
const soloDigitos = (v) => v.replace(/\D/g, "").slice(0, 6);

export default function Seguridad() {
  const [estado, setEstado] = useState(null);
  const [vista, setVista] = useState("inicio"); // inicio | configurar | codigos | desactivar | regenerar
  const [setup, setSetup] = useState(null);
  const [codigos, setCodigos] = useState([]);
  const [codigo, setCodigo] = useState("");
  const [password, setPassword] = useState("");
  const [metodo, setMetodo] = useState(
    localStorage.getItem("metodoLogin") === "GOOGLE" ? "codigo" : "password",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cargarEstado = useCallback(async () => {
    try {
      setEstado(await obtenerEstado2FA());
      setError("");
    } catch {
      setError("No se pudo consultar el estado del doble factor.");
    }
  }, []);

  useEffect(() => {
    cargarEstado();
  }, [cargarEstado]);

  const irA = (nueva) => {
    setVista(nueva);
    setCodigo("");
    setPassword("");
    setError("");
  };

  const ejecutar = async (accion) => {
    setLoading(true);
    setError("");
    try {
      await accion();
    } catch (err) {
      setError(
        err?.data?.message ||
          err?.message ||
          "No se pudo completar la operación.",
      );
    } finally {
      setLoading(false);
    }
  };

  const configurar = () =>
    ejecutar(async () => {
      setSetup(await iniciar2FA());
      irA("configurar");
    });

  const mostrarCodigos = async (respuesta, mensaje) => {
    setCodigos(respuesta.codigos);
    setSetup(null);
    irA("codigos");
    toast.success(mensaje);
    await cargarEstado();
  };

  const enviar = (e) => {
    e.preventDefault();
    ejecutar(async () => {
      if (vista === "configurar") {
        await mostrarCodigos(await activar2FA(codigo), "Doble factor activado");
      } else if (vista === "regenerar") {
        await mostrarCodigos(
          await regenerarCodigos2FA(codigo),
          "Códigos nuevos generados",
        );
      } else {
        await desactivar2FA(metodo === "password" ? { password } : { codigo });
        toast.success("Doble factor desactivado");
        irA("inicio");
        await cargarEstado();
      }
    });
  };

  const inputCodigo = (
    <input
      aria-label="Código de 6 dígitos"
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus
      value={codigo}
      onChange={(e) => setCodigo(soloDigitos(e.target.value))}
      placeholder="Código de 6 dígitos"
      className={campo}
    />
  );

  const botones = (texto, valido) => (
    <div className="flex gap-3">
      <button type="submit" disabled={!valido || loading} className={primario}>
        {loading ? "Procesando..." : texto}
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => irA("inicio")}
        className={secundario}
      >
        Cancelar
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-2 animate-fade-in space-y-5">
      <h2 className="text-2xl font-bold text-slate-800">
        Doble factor de autenticación
      </h2>

      {error && (
        <p
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3"
        >
          {error}
        </p>
      )}

      {!estado ? (
        error ? (
          <button onClick={cargarEstado} className={secundario}>
            Reintentar
          </button>
        ) : (
          <Loader2 className="animate-spin text-blue-600" />
        )
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4">
          {vista === "inicio" && (
            <>
              <div className="flex items-center gap-3">
                {estado.activo ? (
                  <ShieldCheck className="text-emerald-600" size={32} />
                ) : (
                  <ShieldOff className="text-slate-400" size={32} />
                )}
                <div>
                  <p className="font-bold text-slate-800">
                    {estado.activo ? "Activado" : "Desactivado"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {estado.activo
                      ? `Te quedan ${estado.codigosRespaldoRestantes} códigos de respaldo.`
                      : "Pide un código de tu celular además de tu contraseña al iniciar sesión."}
                  </p>
                </div>
              </div>
              {estado.activo ? (
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => irA("regenerar")}
                    className={secundario}
                  >
                    Generar códigos nuevos
                  </button>
                  <button
                    onClick={() => irA("desactivar")}
                    className="text-sm font-bold px-5 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Desactivar
                  </button>
                </div>
              ) : (
                <button
                  onClick={configurar}
                  disabled={loading}
                  className={primario}
                >
                  {loading ? "Generando..." : "Activar doble factor"}
                </button>
              )}
            </>
          )}

          {vista === "configurar" && setup && (
            <form onSubmit={enviar} className="space-y-4">
              <p className="text-sm text-slate-600">
                1. Escanea el QR con Google Authenticator, Authy o similar.
              </p>
              <div className="inline-block bg-white p-3 border border-gray-200 rounded-lg">
                <QRCodeSVG value={setup.otpauthUrl} size={192} />
              </div>
              <p className="text-xs text-slate-500">
                ¿No puedes escanear? Ingresa esta clave:{" "}
                <code className="font-bold break-all select-all">
                  {setup.secret}
                </code>
              </p>
              <p className="text-sm text-slate-600">
                2. Escribe el código que muestra la app.
              </p>
              {inputCodigo}
              {botones("Confirmar y activar", codigo.length === 6)}
            </form>
          )}

          {vista === "codigos" && (
            <CodigosRespaldo
              codigos={codigos}
              onListo={() => {
                setCodigos([]);
                irA("inicio");
              }}
            />
          )}

          {vista === "regenerar" && (
            <form onSubmit={enviar} className="space-y-4">
              <p className="text-sm text-slate-600">
                Los códigos anteriores dejarán de servir. Confirma con el código
                de tu app.
              </p>
              {inputCodigo}
              {botones("Generar", codigo.length === 6)}
            </form>
          )}

          {vista === "desactivar" && (
            <form onSubmit={enviar} className="space-y-4">
              <p className="text-sm text-slate-600">
                Confirma tu identidad para desactivarlo.
              </p>
              <div className="flex gap-4 text-sm">
                {[
                  ["password", "Con contraseña"],
                  ["codigo", "Con código de la app"],
                ].map(([valor, texto]) => (
                  <label key={valor} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="metodo"
                      checked={metodo === valor}
                      onChange={() => {
                        setMetodo(valor);
                        irA("desactivar");
                      }}
                    />
                    {texto}
                  </label>
                ))}
              </div>
              {metodo === "password" ? (
                <input
                  type="password"
                  aria-label="Contraseña"
                  autoComplete="current-password"
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  className={campo}
                />
              ) : (
                inputCodigo
              )}
              {botones(
                "Desactivar",
                metodo === "password"
                  ? password.length > 0
                  : codigo.length === 6,
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}

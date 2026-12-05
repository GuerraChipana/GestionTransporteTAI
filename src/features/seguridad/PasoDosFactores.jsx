import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function PasoDosFactores({ dark, loading, onSubmit, onCancel }) {
  const [codigo, setCodigo] = useState("");
  const [usarRespaldo, setUsarRespaldo] = useState(false);
  const completo = codigo.length === (usarRespaldo ? 11 : 6);

  // App: 6 dígitos. Respaldo: XXXXX-XXXXX (el guion se agrega solo).
  const formatear = (valor) => {
    if (!usarRespaldo) return valor.replace(/\D/g, "").slice(0, 6);
    const limpio = valor
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);
    return limpio.length > 5
      ? `${limpio.slice(0, 5)}-${limpio.slice(5)}`
      : limpio;
  };

  const enviar = (e) => {
    e.preventDefault();
    if (completo && !loading) onSubmit(codigo);
  };

  return (
    <form onSubmit={enviar} className="space-y-5 mt-8">
      <label
        htmlFor="codigo-2fa"
        className={`block text-sm font-medium ${dark ? "text-slate-400" : "text-slate-600"}`}
      >
        {usarRespaldo
          ? "Ingresa uno de tus códigos de respaldo. Cada uno sirve una sola vez."
          : "Ingresa el código de 6 dígitos de tu app de autenticación."}
      </label>
      <input
        key={usarRespaldo ? "respaldo" : "app"}
        id="codigo-2fa"
        autoFocus
        autoComplete="one-time-code"
        inputMode={usarRespaldo ? "text" : "numeric"}
        disabled={loading}
        value={codigo}
        onChange={(e) => setCodigo(formatear(e.target.value))}
        placeholder={usarRespaldo ? "XXXXX-XXXXX" : "000000"}
        className={`w-full py-4 text-center text-2xl font-bold tracking-[0.3em] rounded-xl border outline-none
          ${dark ? "bg-slate-800/50 border-slate-700 focus:border-yellow-400" : "bg-slate-50 border-slate-200 focus:border-blue-600"}`}
      />
      <button
        type="submit"
        disabled={!completo || loading}
        className="w-full py-4 rounded-xl font-extrabold flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-slate-900 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={22} /> Verificando...
          </>
        ) : (
          "Verificar"
        )}
      </button>
      <div
        className={`flex justify-between gap-3 text-xs font-bold ${dark ? "text-yellow-400" : "text-blue-600"}`}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex items-center gap-1 hover:underline"
        >
          <ArrowLeft size={14} /> Volver
        </button>
        <button
          type="button"
          onClick={() => {
            setUsarRespaldo(!usarRespaldo);
            setCodigo("");
          }}
          disabled={loading}
          className="hover:underline"
        >
          {usarRespaldo
            ? "Usar la app de autenticación"
            : "Usar un código de respaldo"}
        </button>
      </div>
    </form>
  );
}

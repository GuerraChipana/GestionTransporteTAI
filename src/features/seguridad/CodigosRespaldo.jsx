import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { toast } from "sonner";

export default function CodigosRespaldo({ codigos, onListo }) {
  const [guardados, setGuardados] = useState(false);
  const texto = codigos.join("\n");

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Códigos copiados");
    } catch {
      toast.error("No se pudo copiar. Usa Descargar.");
    }
  };

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([texto], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "codigos-respaldo-transporte-tai.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-base font-bold text-slate-800">
        Guarda tus códigos de respaldo
      </h3>
      <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
        Solo se muestran ahora. Te sirven para entrar si pierdes el celular.
      </p>
      <ul className="grid grid-cols-2 gap-2 font-mono text-sm text-center">
        {codigos.map((c) => (
          <li key={c} className="bg-slate-100 rounded-lg py-2">
            {c}
          </li>
        ))}
      </ul>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={copiar}
          className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg border border-gray-300 hover:bg-gray-50"
        >
          <Copy size={16} /> Copiar
        </button>
        <button
          type="button"
          onClick={descargar}
          className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg border border-gray-300 hover:bg-gray-50"
        >
          <Download size={16} /> Descargar
        </button>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={guardados}
          onChange={(e) => setGuardados(e.target.checked)}
        />
        Ya guardé mis códigos
      </label>
      <button
        type="button"
        onClick={onListo}
        disabled={!guardados}
        className="bg-blue-600 text-white text-sm font-bold px-6 py-2 rounded-lg disabled:opacity-50"
      >
        Listo
      </button>
    </div>
  );
}

/**
 * downloadQueue.js
 * -----------------------------------------------------------------------
 * Módulo singleton para manejar descargas Excel en segundo plano.
 * Las descargas persisten aunque el usuario navegue a otro módulo,
 * y se notifica al usuario con sonner cuando terminan o fallan.
 * -----------------------------------------------------------------------
 */
import { toast } from "sonner";
import api from "../api/axiosInstance";

// Mapa de descargas activas: tipo -> true/false
// Vive fuera de React, así que sobrevive la navegación
const descargas = new Map();

// Suscriptores que escuchan cambios (ej: el componente Reportes)
const listeners = new Set();

const NOMBRES = {
  vehiculos: "Padrón Vehicular",
  conductores: "Registro de Conductores",
  asociaciones: "Directorio Asociaciones",
  aseguradoras: "Listado Aseguradoras",
  empadronamientos: "Constancias de Empadronam.",
  tucs: "Registro TUCs Emitidos",
  personas: "Base de Datos Personas",
  "vehiculos-seguros": "Vehículos Asegurados",
};

function notificarCambio() {
  listeners.forEach((fn) => fn([...descargas.entries()]));
}

/**
 * Encola y ejecuta la descarga de un Excel.
 * Si ya hay una descarga en curso del mismo tipo, la ignora.
 */
export function encolarDescarga(tipo) {
  if (descargas.get(tipo)) return; // ya está en curso

  const nombre = NOMBRES[tipo] ?? tipo;
  descargas.set(tipo, true);
  notificarCambio();

  const toastId = toast.loading(`Generando ${nombre}...`, {
    description: "Puedes seguir usando el sistema",
    duration: Infinity, // no cierra solo
  });

  const token = localStorage.getItem("token");

  api
    .get(`/reportes/excel/${tipo}`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "blob",
    })
    .then((response) => {
      // Crear el link de descarga
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Reporte_${tipo}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`${nombre} listo`, {
        id: toastId,
        description: "La descarga comenzó en tu navegador",
        duration: 4000,
      });
    })
    .catch(async (error) => {
      let msg = "Ocurrió un error inesperado";
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const json = JSON.parse(text);
          msg = json.message ?? msg;
        } catch (_) {}
      }
      toast.error(`Error al generar ${nombre}`, {
        id: toastId,
        description: msg,
        duration: 5000,
      });
    })
    .finally(() => {
      descargas.delete(tipo);
      notificarCambio();
    });
}

/** Retorna true si el tipo tiene una descarga activa */
export function estaDescargando(tipo) {
  return !!descargas.get(tipo);
}

/** Suscribe un callback para recibir actualizaciones del estado de descargas */
export function suscribir(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn); // retorna la función de limpieza
}

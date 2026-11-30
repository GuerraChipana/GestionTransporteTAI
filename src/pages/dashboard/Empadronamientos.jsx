import { useState, useEffect } from "react";
import { Edit, Power, PowerOff, Eye, ClipboardList } from "lucide-react";
import { listarEmpadronamientosPaginados, cambiarEstadoEmpadronamiento } from "../../services/empadronamientoService";
import ModalEmpadronamiento from "../../features/empadronamientos/ModalEmpadronamiento.jsx";
import ModalVerEmpadronamiento from "../../features/empadronamientos/ModalVerEmpadronamiento.jsx";
import ModalCambioEstado from "../../components/ui/ModalCambioEstado.jsx";

import TableToolbar from "../../components/ui/TableToolbar.jsx";
import TablePagination from "../../components/ui/TablePagination.jsx";
import { toast } from "sonner";
import RoleGuard from "../../components/auth/RoleGuard";

export default function Empadronamientos() {
  const [empadronamientos, setEmpadronamientos] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- ESTADOS DE TABLA Y PAGINACIÓN DEL SERVIDOR ---
  const [busqueda, setBusqueda] = useState("");
  const [debouncedBusqueda, setDebouncedBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 50; 
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);

  // Modales
  const [modalFormOpen, setModalFormOpen] = useState(false);
  const [modalVerOpen, setModalVerOpen] = useState(false);
  const [modalEstadoOpen, setModalEstadoOpen] = useState(false);

  const [empaSeleccionado, setEmpaSeleccionado] = useState(null);
  const [loadingEstado, setLoadingEstado] = useState(false);

  // --- EFECTO DEBOUCE PARA EL BUSCADOR ---
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedBusqueda(busqueda);
      setPaginaActual(1); // Regresamos a la página 1 al buscar
    }, 500);
    return () => clearTimeout(handler);
  }, [busqueda]);

  // Si cambia el filtro de estado, volvemos a la página 1
  useEffect(() => {
    setPaginaActual(1);
  }, [filtroEstado]);

  // --- CARGA DE DATOS DESDE EL BACKEND ---
  const cargarEmpadronamientos = async () => {
    try {
      setLoading(true);
      // Spring Boot empieza en 0
      const data = await listarEmpadronamientosPaginados(
        paginaActual - 1, 
        registrosPorPagina, 
        debouncedBusqueda, 
        filtroEstado
      );
      
      // Asignamos la data estructurada de tu backend
      setEmpadronamientos(data.contenido);
      setTotalRegistros(data.totalElementos);
      setTotalPaginas(data.totalPaginas);
    } catch (error) {
      console.error("Error al cargar empadronamientos", error);
      toast.error("Error de conexión al cargar la lista de empadronamientos.");
    } finally {
      setLoading(false);
    }
  };

  // Escucha cambios en la paginación o filtros
  useEffect(() => {
    cargarEmpadronamientos();
  }, [paginaActual, debouncedBusqueda, filtroEstado]);

  // Cálculos visuales
  const indicePrimerRegistro = (paginaActual - 1) * registrosPorPagina;
  const indiceUltimoRegistro = indicePrimerRegistro + empadronamientos.length;

  // --- HANDLERS MODALES ---
  const handleOpenCrear = () => { setEmpaSeleccionado(null); setModalFormOpen(true); };
  const handleOpenEditar = (id) => { setEmpaSeleccionado(id); setModalFormOpen(true); };
  const handleOpenVer = (empa) => { setEmpaSeleccionado(empa); setModalVerOpen(true); };
  const handleOpenEstado = (empa) => { setEmpaSeleccionado(empa); setModalEstadoOpen(true); };

  const confirmarCambioEstado = async (datosEstado) => {
    try {
      setLoadingEstado(true);
      await cambiarEstadoEmpadronamiento(empaSeleccionado.idEmpa, datosEstado);

      setModalEstadoOpen(false);
      cargarEmpadronamientos();

      const accion = datosEstado.estado === 1 ? "activado" : "dado de baja";
      toast.success(`Empadronamiento ${accion} correctamente.`);
    } catch (error) {
      setModalEstadoOpen(false); // El interceptor ya muestra el error
    } finally {
      setLoadingEstado(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm p-3 sm:p-6 border border-slate-100 animate-[fadeIn_0.3s_ease-out] min-w-0 w-full">

      <TableToolbar
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        filtroEstado={filtroEstado}
        setFiltroEstado={setFiltroEstado}
        onAdd={handleOpenCrear}
        addLabel="Nuevo Empadronamiento"
        searchPlaceholder="Buscar por Placa, N° Padrón o Asociación..."
      />

      <div className="overflow-x-auto overscroll-x-contain rounded-xl rounded-t-xl border border-slate-200">
        <table className="min-w-[720px] w-full text-left border-collapse whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-700 text-sm">
            <tr>
              <th className="p-4 font-semibold border-b w-16">N° Fila</th>
              <th className="p-4 font-semibold border-b w-24">N° Padrón</th>
              <th className="p-4 font-semibold border-b">Placa Vehículo</th>
              <th className="p-4 font-semibold border-b">Asociación</th>
              <th className="p-4 font-semibold border-b text-center">Estado</th>
              <th className="p-4 font-semibold border-b text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-medium">Cargando Padrones desde el servidor...</p>
                  </div>
                </td>
              </tr>
            ) : empadronamientos.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <ClipboardList size={40} className="text-slate-300 mb-2" />
                    <p className="font-medium text-lg">No se encontraron padrones</p>
                    <p className="text-sm">Intenta con otros términos de búsqueda o ajusta los filtros.</p>
                  </div>
                </td>
              </tr>
            ) : (
              empadronamientos.map((e, index) => (
                <tr key={e.idEmpa} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-sm font-medium text-slate-600">
                    {indicePrimerRegistro + index + 1}
                  </td>
                  <td className="p-4 text-sm font-bold text-slate-800 font-mono text-lg">
                    {e.numEmpadronamiento}
                  </td>
                  <td className="p-4 text-sm">
                    <span className="font-mono bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-slate-800 font-bold uppercase tracking-wider">
                      {e.vehiculo?.placa || "N/A"}
                    </span>
                  </td>
                  <td className="p-4 text-sm font-medium text-slate-700 max-w-[200px] truncate" title={e.asociacion?.nombre}>
                    {e.asociacion?.nombre || "N/A"}
                  </td>
                  <td className="p-4 text-sm text-center">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${e.estado === 1 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                      {e.estado === 1 ? "Activo" : "Baja"}
                    </span>
                  </td>
                  <td className="p-4 flex items-center justify-center gap-2">
                    <button onClick={() => handleOpenVer(e)}
                      className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Ver Detalles">
                      <Eye size={18} />
                    </button>
                    <RoleGuard>
<RoleGuard>
<button onClick={() => handleOpenEditar(e.idEmpa)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                      <Edit size={18} />
                    </button>
</RoleGuard>
</RoleGuard>
                    <RoleGuard>
<RoleGuard>
<button onClick={() => handleOpenEstado(e)}
                      className={`p-2 rounded-lg transition-colors ${e.estado === 1 ? "text-slate-400 hover:text-rose-600 hover:bg-rose-50" : "text-slate-400 hover:text-blue-600 hover:bg-blue-50"}`} title="Cambiar Estado">
                      {e.estado === 1 ? <PowerOff size={18} /> : <Power size={18} />}
                    </button>
</RoleGuard>
</RoleGuard>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && (
        <TablePagination
          paginaActual={paginaActual}
          totalPaginas={totalPaginas}
          totalRegistros={totalRegistros}
          indicePrimerRegistro={indicePrimerRegistro}
          indiceUltimoRegistro={indiceUltimoRegistro}
          setPaginaActual={setPaginaActual}
        />
      )}

      {/* MODALES */}
      <ModalEmpadronamiento isOpen={modalFormOpen} onClose={() => setModalFormOpen(false)} empadronamientoId={empaSeleccionado} onSuccess={cargarEmpadronamientos} />
      <ModalVerEmpadronamiento isOpen={modalVerOpen} onClose={() => setModalVerOpen(false)} empadronamiento={empaSeleccionado} />

      {empaSeleccionado && typeof empaSeleccionado === 'object' && (
        <ModalCambioEstado
          isOpen={modalEstadoOpen}
          onClose={() => setModalEstadoOpen(false)}
          onConfirm={confirmarCambioEstado}
          titulo="Estado de Padrón"
          entidadNombre={`Padrón N° ${empaSeleccionado.numEmpadronamiento}`}
          estadoActual={empaSeleccionado.estado}
          isLoading={loadingEstado}
        />
      )}
    </div>
  );
}
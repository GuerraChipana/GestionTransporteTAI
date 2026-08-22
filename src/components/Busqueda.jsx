import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { buscarPorPlaca, buscarPorPadron } from '../services/busquedaService';
import {
    Search,
    Car,
    ShieldCheck,
    Users,
    Building2,
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    XCircle,
    FileText,
    X 
} from 'lucide-react';

export default function Busqueda() {
    const navigate = useNavigate();
    const location = useLocation();

    const [tipoBusqueda, setTipoBusqueda] = useState('placa');
    const [valorBusqueda, setValorBusqueda] = useState('');
    const [loading, setLoading] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const placaParam = params.get('placa');
        const padronParam = params.get('padron');

        if (placaParam) {
            setTipoBusqueda('placa');
            setValorBusqueda(placaParam);
            ejecutarBusqueda('placa', placaParam);
        } else if (padronParam) {
            setTipoBusqueda('padron');
            setValorBusqueda(padronParam);
            ejecutarBusqueda('padron', padronParam);
        } else {
            setResultado(null);
            setError(null);
            setValorBusqueda('');
        }
    }, [location.search]);

    const ejecutarBusqueda = async (tipo, valor) => {
        setLoading(true);
        setError(null);
        setResultado(null);

        try {
            let res;
            if (tipo === 'placa') {
                res = await buscarPorPlaca({ placa: valor });
            } else {
                res = await buscarPorPadron({ numEmpadronamiento: valor });
            }

            // res puede ser el objeto directo o venir envuelto en { data: ... }
            const resultData = res?.data !== undefined ? res.data : res;

            if (resultData && (resultData.vehiculo || resultData.numEmpadronamiento)) {
                setResultado(resultData);
            } else {
                setError("No se encontraron resultados para la búsqueda.");
            }
        } catch (err) {
            setError(err.message || "No se encontraron resultados para el vehículo ingresado.");
        } finally {
            setLoading(false);
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (!valorBusqueda.trim()) return;

        if (tipoBusqueda === 'placa') {
            navigate(`?placa=${encodeURIComponent(valorBusqueda.trim())}`);
        } else {
            navigate(`?padron=${encodeURIComponent(valorBusqueda.trim())}`);
        }
    };

    const handleClear = () => {
        navigate(location.pathname, { replace: true });
    };

    return (
        <div className="w-full mx-auto space-y-6 md:space-y-8 animate-fade-in transition-all duration-500">

            {/* --- CAJA DE BÚSQUEDA ADAPTADA AL DISEÑO --- */}
            <div className="w-full rounded-[2rem] shadow-2xl overflow-hidden bg-white max-w-5xl mx-auto">
                
                {/* Selector Segmentado (Pestañas) */}
                <div className="bg-[#f1f5f9] p-4 flex justify-center gap-2 sm:gap-4 border-b border-slate-200">
                    <button
                        type="button"
                        onClick={() => { setTipoBusqueda('placa'); setValorBusqueda(''); setError(null); }}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-colors text-sm sm:text-base ${
                            tipoBusqueda === 'placa' 
                            ? 'bg-white text-blue-600 shadow-sm border border-slate-200 font-semibold' 
                            : 'text-slate-500 hover:bg-slate-200'
                        }`}
                    >
                        <Car size={18} className={tipoBusqueda === 'placa' ? 'text-blue-600' : 'text-slate-400'} />
                        Por Placa
                    </button>
                    
                    <button
                        type="button"
                        onClick={() => { setTipoBusqueda('padron'); setValorBusqueda(''); setError(null); }}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-colors text-sm sm:text-base ${
                            tipoBusqueda === 'padron' 
                            ? 'bg-white text-blue-600 shadow-sm border border-slate-200 font-semibold' 
                            : 'text-slate-500 hover:bg-slate-200'
                        }`}
                    >
                        <FileText size={18} className={tipoBusqueda === 'padron' ? 'text-blue-600' : 'text-slate-400'} />
                        Por N° Padrón
                    </button>
                </div>

                {/* Formulario de Input */}
                <div className="bg-white p-6 sm:p-8">
                    <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-3xl mx-auto">
                        
                        <div className="relative w-full max-w-xl">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                value={valorBusqueda}
                                onChange={(e) => setValorBusqueda(e.target.value)}
                                placeholder={tipoBusqueda === 'placa' ? "EJ. ABC-123" : "EJ. 1045"}
                                className="w-full pl-11 pr-12 py-3.5 border border-blue-200 rounded-xl leading-5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-base transition-all shadow-sm uppercase placeholder:normal-case font-medium"
                            />
                            
                            {/* BOTÓN X DENTRO DEL INPUT */}
                            {valorBusqueda && (
                                <button
                                    type="button"
                                    onClick={() => setValorBusqueda('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full transition-colors"
                                    title="Borrar texto"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !valorBusqueda.trim()}
                            className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md transition-all flex items-center justify-center min-w-[140px] disabled:opacity-70 disabled:shadow-none shrink-0"
                        >
                            {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Consultar'}
                        </button>
                    </form>

                    {/* Mensaje de Error (ahora integrado dentro de la caja blanca) */}
                    {error && (
                        <div className="mt-6 max-w-3xl mx-auto bg-red-50 text-red-700 p-4 rounded-xl flex items-start sm:items-center gap-3 border border-red-200 animate-fade-in">
                            <AlertCircle size={20} className="shrink-0 mt-0.5 sm:mt-0" />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* --- RESULTADOS --- */}
            {resultado && (
                <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-fade-in mt-6 border border-slate-200 max-w-5xl mx-auto">
                    <div className="flex flex-col md:flex-row">
                        
                        {/* PANEL IZQUIERDO: Identidad y Foto */}
                        <div className="bg-slate-900 md:w-1/3 p-8 flex flex-col justify-between text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 -mr-16 -mt-16 text-white/5">
                                <Car size={200} />
                            </div>
                            
                            <div className="z-10">
                                <span className="inline-flex bg-blue-500/20 text-blue-300 border border-blue-400/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                                    Identidad Vehicular
                                </span>
                                <h3 className="text-5xl lg:text-6xl font-black mt-6 mb-2 tracking-wider drop-shadow-md">
                                    {resultado.vehiculo?.placa || 'S/N'}
                                </h3>
                                <div className="bg-amber-400 text-amber-950 inline-block px-3 py-1.5 rounded-lg shadow-inner">
                                    <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5">N° Padrón</p>
                                    <p className="text-xl font-black leading-none">{resultado.numEmpadronamiento || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="z-10 mt-10">
                                {resultado.vehiculo?.imagenUrl ? (
                                    <div className="rounded-2xl overflow-hidden border-4 border-slate-800 shadow-2xl bg-white aspect-[4/3] flex items-center justify-center relative group">
                                        <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors z-10"></div>
                                        <img 
                                            src={resultado.vehiculo.imagenUrl} 
                                            alt="Vehículo" 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                        />
                                    </div>
                                ) : (
                                    <div className="bg-slate-800/50 rounded-2xl aspect-[4/3] flex flex-col items-center justify-center border-2 border-slate-700 border-dashed">
                                        <Car size={48} className="text-slate-600 mb-2" />
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sin Foto</span>
                                    </div>
                                )}
                            </div>
                            
                            <div className="z-10 mt-8 grid grid-cols-2 gap-4 text-sm border-t border-slate-700/80 pt-6">
                                <div>
                                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Marca</p>
                                    <p className="font-bold text-slate-200 text-base">{resultado.vehiculo?.marca || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Color</p>
                                    <p className="font-bold text-slate-200 text-base">{resultado.vehiculo?.color || '-'}</p>
                                </div>
                            </div>
                        </div>

                        {/* PANEL DERECHO: Detalles */}
                        <div className="md:w-2/3 p-6 sm:p-8 md:p-10 bg-slate-50 relative flex flex-col justify-center">
                            {/* Botón cerrar */}
                            <button onClick={handleClear} className="absolute top-4 right-4 sm:top-6 sm:right-6 text-slate-400 hover:text-red-500 transition-colors p-2 bg-white rounded-full shadow-sm hover:shadow-md border border-slate-200">
                                <X size={20} />
                            </button>

                            <div className="space-y-8 mt-4 sm:mt-0 max-w-2xl">
                                
                                {/* Sección Propietarios y Asociación */}
                                <div>
                                    <h4 className="flex items-center gap-2 text-slate-800 font-black text-lg mb-4 uppercase tracking-wide">
                                        <Users className="text-blue-600" size={20}/> Titularidad y Asociación
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">Propietarios</p>
                                            <div className="flex items-start gap-3 text-sm font-bold text-slate-700 mb-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                                                <span className="leading-tight">{resultado.vehiculo?.propietario1 || 'No registrado'}</span>
                                            </div>
                                            {resultado.vehiculo?.propietario2 && (
                                                <div className="flex items-start gap-3 text-sm font-bold text-slate-700">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                                                    <span className="leading-tight">{resultado.vehiculo.propietario2}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">Empresa Asignada</p>
                                            <p className="text-sm font-bold text-slate-800 flex items-start gap-3 leading-tight">
                                                <Building2 size={16} className="text-blue-400 shrink-0 mt-0.5"/>
                                                {resultado.asociacion?.nombre || 'Independiente / Ninguna'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Grid 2 Columnas para TUC y SOAT */}
                                <div>
                                    <h4 className="flex items-center gap-2 text-slate-800 font-black text-lg mb-4 uppercase tracking-wide">
                                        <ShieldCheck className="text-blue-600" size={20}/> Documentación
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                                        
                                        {/* Certificado TUC */}
                                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                                            <div className="bg-emerald-50 border-b border-emerald-100/50 p-4 flex justify-between items-center">
                                                <h4 className="flex items-center gap-2 text-emerald-800 font-black text-sm uppercase tracking-wide">
                                                    <FileText size={16} className="text-emerald-600"/> Certificado TUC
                                                </h4>
                                                {resultado.tuc && (
                                                    <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest shadow-sm ${resultado.tuc.estadoVigencia?.toUpperCase() === 'NO VENCIDO' || resultado.tuc.estadoVigencia?.toUpperCase() === 'ACTIVO' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                                                        {resultado.tuc.estadoVigencia}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="p-5 flex-1 flex flex-col">
                                                {resultado.tuc ? (
                                                    <div className="space-y-4 flex-1 flex flex-col">
                                                        <div className="flex items-end gap-2">
                                                            <div className="flex-1">
                                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">N° Certificado</p>
                                                                <p className="font-black text-slate-800 text-2xl leading-none">{resultado.tuc.numTuc || '-'}</p>
                                                            </div>
                                                            <div className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-center">
                                                                <p className="text-[9px] text-slate-500 font-bold uppercase">Año</p>
                                                                <p className="font-black text-slate-700 text-sm">{resultado.tuc.anoTuc || '-'}</p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3 mt-auto">
                                                            <CalendarDays size={16} className="text-slate-400 shrink-0" />
                                                            <div>
                                                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">Fecha Emisión</p>
                                                                <p className="text-xs font-bold text-slate-700 leading-none">{resultado.tuc.fechaVigenciaDesde || '-'}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 opacity-70">
                                                        <AlertCircle className="text-slate-300 mb-2" size={28}/>
                                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Sin TUC</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Seguro SOAT */}
                                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                                            <div className="bg-blue-50 border-b border-blue-100/50 p-4 flex justify-between items-center">
                                                <h4 className="flex items-center gap-2 text-blue-800 font-black text-sm uppercase tracking-wide">
                                                    <ShieldCheck size={16} className="text-blue-600"/> Seguro (SOAT)
                                                </h4>
                                                {resultado.vehiculoSeguro && (
                                                    <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest shadow-sm ${resultado.vehiculoSeguro.estadoVencimiento?.toUpperCase() === 'VENCIDO' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`}>
                                                        {resultado.vehiculoSeguro.estadoVencimiento}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="p-5 flex-1 flex flex-col">
                                                {resultado.vehiculoSeguro ? (
                                                    <div className="space-y-4 flex-1 flex flex-col">
                                                        <div>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Aseguradora</p>
                                                            <p className="font-bold text-slate-800 text-sm truncate bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">{resultado.aseguradora?.nombreAseguradora || '-'}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">N° Póliza</p>
                                                            <p className="font-black text-slate-700 text-xl leading-none">{resultado.vehiculoSeguro.numPoliza || '-'}</p>
                                                        </div>
                                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-center text-xs mt-auto">
                                                            <div>
                                                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Desde</p>
                                                                <p className="font-bold text-slate-700 leading-none">{resultado.vehiculoSeguro.fechaVigenciaDesde || '-'}</p>
                                                            </div>
                                                            <div className="w-px h-6 bg-slate-200"></div>
                                                            <div className="text-right">
                                                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Hasta</p>
                                                                <p className="font-bold text-slate-700 leading-none">{resultado.vehiculoSeguro.fechaVigenciaHasta || '-'}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 opacity-70">
                                                        <AlertCircle className="text-slate-300 mb-2" size={28}/>
                                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Sin SOAT</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

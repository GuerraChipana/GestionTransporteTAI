import { useLocation, useNavigate } from "react-router-dom";
import { Outlet, NavLink } from "react-router-dom";
import {
    LayoutDashboard, ChartNoAxesCombined, Car, Users, Menu, Icon,
    User, Lock, ShieldCheck, Smartphone, LogOut, Handshake, NotepadText, UserStar, CardSim
} from "lucide-react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { steeringWheel } from '@lucide/lab';
import { useState, useEffect, useRef } from "react";
import logo from "/escudo-icon.ico";
import { getTokenData } from "../utils/tokenUtils";
import { LogoutCurrentSession } from "../services/auth";
import { AutoSeguroIcon, HeaderDianmico } from "../components/layout/funcionExtra.jsx";

export default function DashboardLayout() {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [openUserMenu, setOpenUserMenu] = useState(false);
    
    // Referencia para el menú del usuario (Click-Outside)
    const menuRef = useRef(null);
    
    const user = getTokenData();
    const isSuperOrAdmin = user?.role === 'superadministrador' || user?.role === 'administrador';
    
    // 🔥 LEEMOS EL MÉTODO DE LOGIN DESDE EL NAVEGADOR
    const metodoLogin = localStorage.getItem("metodoLogin");

    const handleLogout = async () => {
        try {
            await LogoutCurrentSession();
        } catch (error) {
            console.warn("No se pudo revocar la sesión en el servidor:", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("metodoLogin");
            localStorage.removeItem("sessionId");
            sessionStorage.clear();
            navigate("/administracion-login", { replace: true });
        }
    };

    // Efecto para cerrar el menú si se hace clic fuera de él
    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpenUserMenu(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
            <aside
                className={`${collapsed ? "w-23.5" : "w-70"
                    } bg-[#050B1D] text-slate-300 flex flex-col shadow-2xl transition-all duration-300 z-30`}
            >
                {/* HEADER SIDEBAR */}
                <div className="p-4 border-b border-[#131F3E]">
                    <div className="flex items-center justify-between">
                        {!collapsed && (
                            <div className="flex items-center gap-3">
                                <img
                                    src={logo}
                                    alt="Logo Municipalidad"
                                    className="w-12 h-14 object-contain"
                                />
                                <div className="leading-tight text-slate-200">
                                    <h2 className="text-sm font-bold">Mun. Distrital</h2>
                                    <p className="text-xs text-blue-300">TÚPAC AMARU INCA</p>
                                </div>
                            </div>
                        )}

                        {collapsed && (
                            <div className="flex items-center justify-center w-full gap-2">
                                <img
                                    src={logo} alt="Logo Municipalidad"
                                    className="w-10 h-12 object-contain"
                                />
                            </div>
                        )}

                        <button
                            onClick={() => setCollapsed(!collapsed)}
                            className="p-2 hover:bg-[#131F3E] rounded transition text-slate-400"
                        >
                            <Menu size={18} />
                        </button>
                    </div>
                </div>

                {/* NAVEGACIÓN */}
                <nav className="flex-1 px-3 py-3 space-y-2 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-track]:bg-transparent"
                >
                    <SidebarLink to="/dashboard" icon={<LayoutDashboard size={18} />} text="Inicio" collapsed={collapsed} end={true} />
                    <SidebarLink to="/dashboard/reportes" icon={<ChartNoAxesCombined size={18} />} text="Reportes" collapsed={collapsed} />

                    {isSuperOrAdmin && (
                        <SidebarLink to="/dashboard/usuarios" icon={<UserStar size={18} />} text="Usuarios" collapsed={collapsed} />
                    )}

                    <SidebarLink to="/dashboard/empadronamientos" icon={<NotepadText size={18} />} text="Empadronamientos" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/tucs" icon={<CardSim size={18} />} text="TUC" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/vehiculos" icon={<Car size={18} />} text="Vehículos" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/vehiculos-seguros" icon={<AutoSeguroIcon size={20} color="currentColor" />} text="Vehículos Seguros" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/personas" icon={<Users size={18} />} text="Personas" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/conductores" icon={<Icon iconNode={steeringWheel} size={18} />} text="Conductores" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/aseguradoras" icon={<ShieldCheck size={18} />} text="Aseguradoras" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/asociaciones" icon={<Handshake size={18} />} text="Asociaciones" collapsed={collapsed} />
                </nav>
            </aside>

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white shadow-md flex items-center justify-between px-8 relative">

                    <HeaderDianmico />

                    {/* USUARIO */}
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setOpenUserMenu(!openUserMenu)}
                            className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-2xl hover:bg-gray-100 transition border border-gray-200"
                        >
                            <div className="text-right">
                                <p className="text-sm font-medium">
                                    Hola, <span className="text-blue-600 font-semibold">
                                        {user ? user.name : "Usuario"}
                                    </span>
                                </p>
                                <p className="text-xs text-gray-500 font-light capitalize">
                                    {user ? user.role : 'Invitado'}
                                </p>
                            </div>

                            {/* AVATAR DINÁMICO */}
                            {user?.foto ? (
                                <img 
                                    src={user.foto} 
                                    alt="Perfil" 
                                    referrerPolicy="no-referrer"
                                    className="w-8 h-8 rounded-full object-cover shrink-0 shadow-sm border border-slate-200"
                                />
                            ) : (
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 shrink-0">
                                    <User size={17} />
                                </div>
                            )}

                            {/* Flecha */}
                            <span className="text-gray-400">
                                {openUserMenu ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </span>
                        </button>

                        {/* DROPDOWN */}
                        {openUserMenu && (
                            <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 z-50">
                                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Mi cuenta</p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800 truncate">{user?.name || "Usuario"}</p>
                                    <p className="text-xs text-slate-500 capitalize">{user?.role || "Cuenta"}</p>
                                </div>
                                <div className="p-2">
                                    <NavLink to="/dashboard/perfil" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}`} onClick={() => setOpenUserMenu(false)}>
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><User size={18} /></span>
                                        <span className="font-medium">Ver perfil</span>
                                    </NavLink>
                                    {metodoLogin !== "GOOGLE" && (
                                        <NavLink to="/dashboard/cambiar-password" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}`} onClick={() => setOpenUserMenu(false)}>
                                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Lock size={17} /></span>
                                            <span className="font-medium">Cambiar contraseña</span>
                                        </NavLink>
                                    )}
                                    <NavLink to="/dashboard/sesiones" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}`} onClick={() => setOpenUserMenu(false)}>
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Smartphone size={18} /></span>
                                        <span className="flex-1"><span className="block font-medium">Dispositivos y sesiones</span><span className="block text-xs text-slate-400">Administra dónde has iniciado sesión</span></span>
                                    </NavLink>
                                </div>
                                <div className="border-t border-slate-100 p-2">
                                    <button onClick={() => { handleLogout(); setOpenUserMenu(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50"><LogOut size={18} /></span>
                                        Cerrar sesión
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                <section className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-100">
                    <div className="bg-white rounded-2xl shadow-sm p-6 min-h-full w-full max-w-[1600px] mx-auto border border-slate-200">
                        <Outlet />
                    </div>
                </section>
            </main>
        </div>
    );
}

// SidebarLink modificado
function SidebarLink({ to, icon, text, collapsed }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg transition duration-200 group
                ${collapsed ? 'justify-center p-2.5' : 'p-2.5'}
                ${isActive
                    ? collapsed
                        ? "bg-blue-600 text-white" 
                        : "bg-[#131F3E] text-blue-400" 
                    : "hover:bg-[#131F3E]/50 text-slate-400 hover:text-slate-200"}`
            }
        >
            <div className={`transition-all duration-300 ${collapsed ? 'scale-110' : ''}`}>
                {icon}
            </div>
            {!collapsed && <span className="font-medium">{text}</span>}
        </NavLink>
    );
}
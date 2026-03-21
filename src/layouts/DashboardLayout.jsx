import { useNavigate, Outlet, NavLink, useLocation } from "react-router-dom";
import {
    LayoutDashboard, ChartNoAxesCombined, Car, Users, Menu, Icon,
    User, Lock, ShieldCheck, LogOut, Handshake, NotepadText, UserStar, CardSim
} from "lucide-react";
import { steeringWheel } from '@lucide/lab';
import { useState, useMemo } from "react";
import logo from "/escudo-icon.ico";
import { getTokenData } from "../utils/tokenUtils";
import { AutoSeguroIcon, HeaderDianmico } from "../components/layout/funcionExtra.jsx";

export default function DashboardLayout() {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [openUserMenu, setOpenUserMenu] = useState(false);
    
    const user = useMemo(() => getTokenData(), []);
    const isSuperOrAdmin = user?.role === 'superadministrador' || user?.role === 'administrador';

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/administracion-login", { replace: true });
    };

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
            {/* SIDEBAR */}
            <aside
                className={`${
                    collapsed ? "w-20" : "w-64" 
                } bg-[#0f172a] text-slate-300 flex flex-col shadow-2xl transition-all duration-300 z-30`}
            >
                {/* HEADER SIDEBAR */}
                <div className="p-4 h-16 border-b border-slate-800 flex items-center justify-between bg-[#1e293b]/20">
                    {!collapsed && (
                        <div className="flex items-center gap-3 animate-in fade-in duration-300">
                            <img src={logo} alt="Logo" className="w-9 h-11 object-contain" />
                            <div className="leading-tight">
                                <h2 className="text-[13px] font-bold text-white whitespace-nowrap">Mun. Distrital</h2>
                                <p className="text-[10px] text-blue-400 font-semibold uppercase tracking-tighter">Túpac Amaru Inca</p>
                            </div>
                        </div>
                    )}
                    {collapsed && <img src={logo} alt="L" className="w-8 h-10 mx-auto" />}
                    
                    {!collapsed && (
                        <button onClick={() => setCollapsed(true)} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400">
                            <Menu size={18} />
                        </button>
                    )}
                </div>

                {/* NAVEGACIÓN */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
                    {collapsed && (
                        <button onClick={() => setCollapsed(false)} className="w-full flex justify-center p-3 hover:bg-slate-800 rounded-xl mb-4 text-blue-400">
                            <Menu size={20} />
                        </button>
                    )}

                    <SidebarLink to="/dashboard" icon={<LayoutDashboard size={20} />} text="Inicio" collapsed={collapsed} end={true} />
                    <SidebarLink to="/dashboard/reportes" icon={<ChartNoAxesCombined size={20} />} text="Reportes" collapsed={collapsed} />
                    
                    {isSuperOrAdmin && (
                        <SidebarLink to="/dashboard/usuarios" icon={<UserStar size={20} />} text="Usuarios" collapsed={collapsed} />
                    )}

                    <div className="py-2"><div className="border-t border-slate-800/60 mx-2"></div></div>

                    <SidebarLink to="/dashboard/empadronamientos" icon={<NotepadText size={20} />} text="Empadronamientos" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/tucs" icon={<CardSim size={20} />} text="TUC" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/vehiculos" icon={<Car size={20} />} text="Vehículos" collapsed={collapsed} end={true} />
                    <SidebarLink to="/dashboard/vehiculos-seguros" icon={<AutoSeguroIcon size={22} color="currentColor" />} text="Vehículos Seguros" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/personas" icon={<Users size={20} />} text="Personas" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/conductores" icon={<Icon iconNode={steeringWheel} size={20} />} text="Conductores" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/aseguradoras" icon={<ShieldCheck size={20} />} text="Aseguradoras" collapsed={collapsed} />
                    <SidebarLink to="/dashboard/asociaciones" icon={<Handshake size={20} />} text="Asociaciones" collapsed={collapsed} />
                </nav>
            </aside>

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-20">
                    <HeaderDianmico />

                    <div className="relative">
                        <button
                            onClick={() => setOpenUserMenu(!openUserMenu)}
                            className="flex items-center gap-2 group p-1 pr-3 rounded-full hover:bg-gray-50 transition-all border border-transparent hover:border-gray-200"
                        >
                            <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-blue-500 text-white rounded-full flex items-center justify-center shadow-md">
                                <User size={18} />
                            </div>
                            <div className="hidden md:block text-left leading-tight">
                                <p className="text-xs font-bold text-gray-800 uppercase tracking-tighter">{user?.name || "Usuario"}</p>
                                <p className="text-[10px] text-blue-600 font-medium capitalize">{user?.role || 'Invitado'}</p>
                            </div>
                        </button>

                        {openUserMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setOpenUserMenu(false)}></div>
                                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-2xl py-2 z-50 border border-gray-100 animate-in zoom-in-95 duration-200">
                                    <MenuOption to="/dashboard/perfil" icon={<User size={16} />} text="Mi Perfil" onClick={() => setOpenUserMenu(false)} />
                                    <MenuOption to="/dashboard/cambiar-password" icon={<Lock size={16} />} text="Seguridad" onClick={() => setOpenUserMenu(false)} />
                                    <div className="border-t border-gray-100 my-1"></div>
                                    <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium">
                                        <LogOut size={16} /> Cerrar Sesión
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </header>

                <section className="flex-1 overflow-y-auto bg-[#f8fafc] p-4 md:p-8">
                    <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-3 duration-700">
                        <Outlet />
                    </div>
                </section>
            </main>
        </div>
    );
}

// Componente para los links del Sidebar mejorado
function SidebarLink({ to, icon, text, collapsed, end = false }) {
    return (
        <NavLink
            to={to}
            end={end} // <--- ESTO ARREGLA EL DOBLE SOMBREADO
            className={({ isActive }) =>
                `relative flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group
                ${isActive 
                    ? "bg-blue-600/10 text-blue-400 font-semibold" 
                    : "hover:bg-slate-800/50 hover:text-white text-slate-400"}`
            }
        >
            {({ isActive }) => (
                <>
                    {/* Indicador lateral activo */}
                    {isActive && (
                        <div className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                    )}
                    
                    <div className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                        {icon}
                    </div>
                    
                    {!collapsed && (
                        <span className="text-[14px] whitespace-nowrap overflow-hidden tracking-tight">
                            {text}
                        </span>
                    )}

                    {/* Tooltip para modo colapsado */}
                    {collapsed && (
                        <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-slate-700">
                            {text}
                        </div>
                    )}
                </>
            )}
        </NavLink>
    );
}

function MenuOption({ to, icon, text, onClick }) {
    return (
        <NavLink to={to} onClick={onClick} className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-sm text-gray-700 transition-colors">
            <span className="text-blue-600">{icon}</span>
            {text}
        </NavLink>
    );
}
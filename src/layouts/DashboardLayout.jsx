import { useLocation, useNavigate, NavLink, Outlet } from "react-router-dom";
import {
    LayoutDashboard, ChartNoAxesCombined, Car, Users, Menu, User, Lock,
    ShieldCheck, MonitorSmartphone, LogOut, Handshake, NotepadText, UserStar,
    CardSim, X, KeyRound, ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen, Icon
} from "lucide-react";
import { steeringWheel } from "@lucide/lab";
import { useState, useEffect, useRef } from "react";
import logo from "/escudo-icon.ico";
import { getTokenData } from "../utils/tokenUtils";
import { LogoutCurrentSession } from "../services/auth";
import { AutoSeguroIcon, HeaderDianmico } from "../components/layout/funcionExtra.jsx";

const navigation = [
    { to: "/dashboard", text: "Inicio", icon: LayoutDashboard, end: true },
    { to: "/dashboard/reportes", text: "Reportes", icon: ChartNoAxesCombined, roles: ["superadministrador", "administrador", "moderador"] },
    { to: "/dashboard/usuarios", text: "Usuarios", icon: UserStar, roles: ["superadministrador", "administrador"] },
    { to: "/dashboard/empadronamientos", text: "Empadronamientos", icon: NotepadText },
    { to: "/dashboard/tucs", text: "TUC", icon: CardSim },
    { to: "/dashboard/vehiculos", text: "Vehículos", icon: Car },
    { to: "/dashboard/vehiculos-seguros", text: "Vehículos Seguros", icon: "insurance" },
    { to: "/dashboard/personas", text: "Personas", icon: Users },
    { to: "/dashboard/conductores", text: "Conductores", icon: "drivers" },
    { to: "/dashboard/aseguradoras", text: "Aseguradoras", icon: ShieldCheck },
    { to: "/dashboard/asociaciones", text: "Asociaciones", icon: Handshake },
];

export default function DashboardLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openUserMenu, setOpenUserMenu] = useState(false);
    const menuRef = useRef(null);

    const user = getTokenData();
    const role = user?.role?.toLowerCase();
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

    useEffect(() => {
        setMobileMenuOpen(false);
        setOpenUserMenu(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpenUserMenu(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
                setOpenUserMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const visibleNavigation = navigation.filter((item) => !item.roles || item.roles.includes(role));

    const sidebarContent = (mobile = false) => (
        <>
            <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-4">
                <div className="flex min-w-0 items-center gap-3">
                    <img src={logo} alt="Escudo municipal" className="h-11 w-10 shrink-0 object-contain" />
                    {(mobile || !collapsed) && (
                        <div className="min-w-0 leading-tight">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-200/80">Municipalidad</p>
                            <p className="mt-1 text-sm font-bold text-white">Túpac Amaru Inca</p>
                        </div>
                    )}
                </div>
                {mobile ? (
                    <button onClick={() => setMobileMenuOpen(false)} aria-label="Cerrar menú" className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10">
                        <X size={20} />
                    </button>
                ) : (
                    <button onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? "Expandir menú" : "Contraer menú"} className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:inline-flex">
                        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                    </button>
                )}
            </div>

            {(mobile || !collapsed) && (
                <div className="px-4 pb-2 pt-5">
                    <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Menú principal</p>
                </div>
            )}
            <nav aria-label="Navegación principal" className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 pb-5 pt-3">
                {visibleNavigation.map((item) => {
                    const IconComponent = item.icon === "insurance"
                        ? (props) => <AutoSeguroIcon {...props} color="currentColor" />
                        : item.icon === "drivers"
                            ? (props) => <Icon iconNode={steeringWheel} {...props} />
                            : item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            title={!mobile && collapsed ? item.text : undefined}
                            className={({ isActive }) => `group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${(mobile || !collapsed) ? "" : "justify-center"} ${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
                        >
                            <IconComponent size={19} className="shrink-0" />
                            {(mobile || !collapsed) && <span className="font-medium">{item.text}</span>}
                        </NavLink>
                    );
                })}
            </nav>
        </>
    );

    return (
        <div className="flex h-[100dvh] min-h-0 overflow-hidden bg-[#f3f6fb] font-sans text-slate-800">
            <aside className={`hidden shrink-0 flex-col bg-[#07152f] text-slate-300 shadow-2xl transition-[width] duration-300 lg:flex ${collapsed ? "w-[76px]" : "w-[272px]"}`}>
                {sidebarContent(false)}
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-[80] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
                    <button className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]" onClick={() => setMobileMenuOpen(false)} aria-label="Cerrar menú" />
                    <aside className="relative flex h-full w-[min(86vw,320px)] flex-col bg-[#07152f] shadow-2xl animate-fade-in">
                        {sidebarContent(true)}
                    </aside>
                </div>
            )}

            <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <header className="relative z-30 flex h-[68px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-3 shadow-sm backdrop-blur md:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-2 md:gap-4">
                        <button onClick={() => setMobileMenuOpen(true)} aria-label="Abrir menú" aria-expanded={mobileMenuOpen} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden">
                            <Menu size={21} />
                        </button>
                        <div className="hidden min-w-0 sm:block"><HeaderDianmico /></div>
                        <div className="min-w-0 sm:hidden">
                            <p className="truncate text-sm font-bold text-slate-800">Transporte TAI</p>
                        </div>
                    </div>

                    <div className="relative ml-2 shrink-0" ref={menuRef}>
                        <button onClick={() => setOpenUserMenu(value => !value)} aria-expanded={openUserMenu} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 transition hover:border-blue-200 hover:bg-blue-50/50 sm:px-3">
                            {user?.foto ? (
                                <img src={user.foto} alt="Perfil" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full border border-slate-200 object-cover" />
                            ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700"><User size={17} /></div>
                            )}
                            <div className="hidden text-left sm:block">
                                <p className="max-w-[150px] truncate text-xs font-semibold text-slate-800">Hola, {user?.name || "Usuario"}</p>
                                <p className="text-[10px] capitalize text-slate-500">{user?.role || "Invitado"}</p>
                            </div>
                            {openUserMenu ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
                        </button>

                        {openUserMenu && (
                            <div className="absolute right-0 mt-2 w-[min(84vw,250px)] overflow-hidden rounded-2xl border border-slate-100 bg-white py-2 shadow-xl">
                                <NavLink to="/dashboard/perfil" onClick={() => setOpenUserMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-blue-50">
                                    <User size={17} className="text-blue-600" /> Ver perfil
                                </NavLink>
                                <NavLink to="/dashboard/sesiones" onClick={() => setOpenUserMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-blue-50">
                                    <MonitorSmartphone size={17} className="text-blue-600" /> Dispositivos y sesiones
                                </NavLink>
                                <NavLink to="/dashboard/seguridad" onClick={() => setOpenUserMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-blue-50">
                                    <KeyRound size={17} className="text-blue-600" /> Doble factor (2FA)
                                </NavLink>
                                {metodoLogin !== "GOOGLE" && (
                                    <NavLink to="/dashboard/cambiar-password" onClick={() => setOpenUserMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-blue-50">
                                        <Lock size={17} className="text-blue-600" /> Cambiar contraseña
                                    </NavLink>
                                )}
                                <div className="my-1 border-t border-slate-100" />
                                <button onClick={() => { setOpenUserMenu(false); handleLogout(); }} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50">
                                    <LogOut size={17} /> Cerrar sesión
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                <section className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5 sm:p-4 md:p-6">
                    <div className="mx-auto min-h-full w-full max-w-[1700px] rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5 md:rounded-3xl md:p-7 lg:p-8">
                        <Outlet />
                    </div>
                </section>
            </main>
        </div>
    );
}
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Login, LoginGoogle, ValidarLogin2FA } from "../services/auth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sun,
  Moon,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import fondo from "/fondo-de-portada.webp";
import LogoLogin from "../assets/login.webp";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";
import { getTokenData } from "../utils/tokenUtils";
import PasoDosFactores from "../features/seguridad/PasoDosFactores";

export default function LoginPage() {
  const navigate = useNavigate();
  const { dark, toggleTheme } = useTheme();

  useEffect(() => {
    if (getTokenData()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  // Estados del formulario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Estados de carga
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const isAnyLoading = isLoading || isGoogleLoading;

  // Segundo paso (2FA): se llena solo si la cuenta lo tiene activado
  const [pendiente2FA, setPendiente2FA] = useState(null);

  // --- HELPERS DE OPTIMIZACIÓN --- 
  const extraerRespuestaAuth = (res) => res?.data?.data || res?.data || res || {};

  const manejarExitoLogin = (respuesta, metodo) => {
    if (respuesta?.requiere2fa && respuesta?.loginToken) {
      setPendiente2FA({ loginToken: respuesta.loginToken, metodo });
      setPassword("");
      return true;
    }

    const token = respuesta?.token || respuesta?.accessToken;
    const refreshToken = respuesta?.refreshToken;

    if (token && refreshToken) {
      localStorage.setItem("token", token);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("metodoLogin", metodo);
      toast.success("¡Bienvenido al Sistema!");
      navigate("/dashboard");
      return true;
    }
    return false;
  };

  // --- LOGIN CLÁSICO ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      return setErrorMessage("Por favor, completa todos los campos.");
    }

    // Sanitización básica: Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return setErrorMessage("Por favor, ingresa un correo electrónico válido.");
    }

    setErrorMessage("");
    setIsLoading(true);


    try {
      const response = await Login({ correo: email, contrasena: password });
      const respuestaAuth = extraerRespuestaAuth(response);

      if (!manejarExitoLogin(respuestaAuth, "LOCAL")) {
        setErrorMessage("Error de conexión. Inténtalo de nuevo.");
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setErrorMessage("Correo o contraseña incorrectos");
    } finally {
      setIsLoading(false);
    }
  };

  // --- SEGUNDO PASO 2FA ---
  const handleCodigo2FA = async (codigo) => {
    setErrorMessage("");
    setIsLoading(true);
    try {
      const response = await ValidarLogin2FA({ loginToken: pendiente2FA.loginToken, codigo });
      if (!manejarExitoLogin(extraerRespuestaAuth(response), pendiente2FA.metodo)) {
        setErrorMessage("Error de conexión. Inténtalo de nuevo.");
      }
    } catch (error) {
      const mensaje = error?.data?.message || error?.message || "No se pudo verificar el código.";
      setErrorMessage(mensaje);
      // Si el paso temporal venció (5 min) hay que volver a ingresar
      if (/expir/i.test(mensaje)) setPendiente2FA(null);
    } finally {
      setIsLoading(false);
    }
  };

  // --- LOGIN CON GOOGLE ---
  const handleGoogleSuccess = async (credentialResponse) => {
    setErrorMessage("");
    setIsGoogleLoading(true);

    try {
      const response = await LoginGoogle({ token: credentialResponse.credential });
      const respuestaAuth = extraerRespuestaAuth(response);

      if (!manejarExitoLogin(respuestaAuth, "GOOGLE")) {
        console.error("Respuesta del servidor:", response);
        setErrorMessage("Ocurrió un problema al validar tu cuenta de Google.");
      }
    } catch (error) {
      console.error("Error con Google Auth:", error);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
          100% { transform: translateY(0px); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-float { animation: float 2.5s ease-in-out infinite; }
        .animate-fade-in-up { animation: fade-in-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      <div
        className="min-h-screen w-full bg-cover bg-center flex items-center justify-center relative transition-all duration-700 antialiased"
        style={{ backgroundImage: `url(${fondo})` }}  
      >
        {/* Overlay oscuro mejorado */}
        <div
          className={`absolute inset-0 
                ${dark ? "bg-black/80" : "bg-blue-950/70"} 
                backdrop-blur-md transition-all duration-700`}
        />

        {/* Contenedor principal con animación de entrada */}
        <div className="animate-fade-in-up relative w-full max-w-6xl mx-4 grid md:grid-cols-2 rounded-[2rem] overflow-hidden shadow-2xl bg-transparent ring-1 ring-white/10">
          
          {/* PANEL IZQUIERDO */}
          <div
            className="hidden md:flex flex-col justify-center items-center relative overflow-hidden
                    bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 
                    text-white p-12"
          >
            {/* Brillo de fondo sutil */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-blue-400/20 to-transparent pointer-events-none" />

            <img
              src={LogoLogin}
              alt="Municipalidad"
              className="w-80 mb-10 drop-shadow-2xl animate-float z-10"
            />
            <h2 className="text-4xl font-extrabold text-center tracking-tight z-10">
              Sistema de Transporte
            </h2>
            <p className="mt-4 text-blue-100/90 text-center max-w-sm font-medium leading-relaxed z-10">
              Gestión y Control de Vehículos Menores (Mototaxis)
            </p>
            <div className="mt-10 h-1.5 w-20 bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full shadow-[0_0_15px_rgba(250,204,21,0.4)] z-10"></div>
          </div>

          {/* PANEL DERECHO */}
          <div
            className={`p-10 md:p-14 flex flex-col justify-center 
                    ${dark ? "bg-slate-900/95 text-white" : "bg-white/95 text-slate-800"} 
                    backdrop-blur-xl transition-colors duration-500`}
          >
            <div className="flex justify-end mb-6">
              <button
                onClick={toggleTheme}
                aria-label="Alternar tema oscuro"
                className={`p-3 rounded-full transition-all duration-300 transform hover:rotate-12 hover:scale-110
                            ${dark ? "bg-slate-800 text-yellow-400 shadow-lg shadow-black/20" : "bg-slate-100 text-slate-600 shadow-md shadow-slate-200/50"}`}
              >
                {dark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>

            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                {pendiente2FA ? "Verificación en dos pasos" : "Iniciar Sesión"}
              </h1>
              <p
                className={`text-sm mt-2 font-medium ${dark ? "text-slate-400" : "text-slate-500"}`}
              >
                Acceso seguro al portal administrativo
              </p>
            </div>

            {/* Alerta de Error animada */}
            {errorMessage && (
              <div
                className={`mt-6 p-4 rounded-xl border text-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-2
                          ${
                            dark
                              ? "bg-red-500/10 border-red-500/50 text-red-400 shadow-lg shadow-red-500/10"
                              : "bg-red-50 border-red-200 text-red-600 shadow-md"
                          }`}
              >
                <AlertCircle size={20} className="shrink-0" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            {pendiente2FA ? (
              <PasoDosFactores
                dark={dark}
                loading={isLoading}
                onSubmit={handleCodigo2FA}
                onCancel={() => { setPendiente2FA(null); setErrorMessage(""); }}
              />
            ) : (
            <>
            <form onSubmit={handleSubmit} className="space-y-6 mt-8">
              {/* EMAIL */}
              <div className="space-y-2">
                <label className="text-sm font-bold tracking-wide uppercase text-slate-500 ml-1">
                  Correo electrónico
                </label>
                <div className="relative group">
                  <Mail
                    className={`absolute left-4 top-3.5 transition-all duration-300 ${dark ? "text-slate-500 group-focus-within:text-yellow-400" : "text-slate-400 group-focus-within:text-blue-600"}`}
                    size={20}
                  />
                  <input
                    type="email"
                    required
                    disabled={isAnyLoading}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@gmail.com"
                    className={`w-full pl-12 pr-4 py-3.5 rounded-xl border font-medium text-sm
                                    ${
                                      dark
                                        ? "bg-slate-800/50 border-slate-700 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:opacity-50"
                                        : "bg-slate-50 border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-100"
                                    } outline-none transition-all duration-300 shadow-inner`}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-bold tracking-wide uppercase text-slate-500">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        "Por favor, acércate a la oficina de TI de la Municipalidad para restablecer tu acceso.",
                        { duration: 5000 },
                      )
                    }
                    className={`text-xs font-bold transition-colors duration-300 hover:underline ${dark ? "text-yellow-400 hover:text-yellow-300" : "text-blue-600 hover:text-blue-800"}`}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative group">
                  <Lock
                    className={`absolute left-4 top-3.5 transition-all duration-300 ${dark ? "text-slate-500 group-focus-within:text-yellow-400" : "text-slate-400 group-focus-within:text-blue-600"}`}
                    size={20}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    disabled={isAnyLoading}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full pl-12 pr-12 py-3.5 rounded-xl border font-medium tracking-widest text-sm
                                    ${
                                      dark
                                        ? "bg-slate-800/50 border-slate-700 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:opacity-50"
                                        : "bg-slate-50 border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 disabled:bg-slate-100"
                                    } outline-none transition-all duration-300 shadow-inner`}
                  />
                  <button
                    type="button"
                    disabled={isAnyLoading}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* BOTÓN LOGIN CLÁSICO */}
              <button
                type="submit"
                disabled={isAnyLoading}
                className={`w-full py-4 mt-2 rounded-xl font-extrabold flex items-center justify-center gap-2
                          transition-all duration-300 transform
                          ${
                            isAnyLoading
                              ? "bg-yellow-400/70 text-slate-700 cursor-not-allowed"
                              : "bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 hover:-translate-y-1 hover:shadow-xl hover:shadow-yellow-500/30 active:scale-95 text-slate-900"
                          }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={22} />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  "Ingresar al Sistema"
                )}
              </button>
            </form>

            {/* SECCIÓN GOOGLE LOGIN */}
            <div className="mt-10">
              <div className="relative flex items-center justify-center mb-8">
                <div
                  className={`absolute w-full border-t ${dark ? "border-slate-800" : "border-slate-200"}`}
                ></div>
                <span
                  className={`relative px-4 text-xs font-bold uppercase tracking-widest ${dark ? "bg-slate-900 text-slate-500" : "bg-white text-slate-400"}`}
                >
                  O continúa con
                </span>
              </div>

              <div className="flex flex-col items-center justify-center w-full">
                {isGoogleLoading ? (
                  <div className="flex items-center gap-3 text-sm font-bold text-blue-500 animate-pulse">
                    <Loader2 className="animate-spin" size={24} />
                    <span>Conectando con Google...</span>
                  </div>
                ) : (
                  <div
                    className={`transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl rounded-md
                    ${isLoading ? "opacity-50 pointer-events-none" : ""} 
                    ${dark ? "hover:shadow-blue-500/10" : "hover:shadow-blue-600/20"}`}
                  >
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => toast.error("El inicio de sesión fue cancelado o falló.")}
                      theme={dark ? "filled_black" : "outline"}
                      size="large"
                      text="continue_with"
                      shape="rectangular"
                    />
                  </div>
                )}
              </div>
            </div>
            </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
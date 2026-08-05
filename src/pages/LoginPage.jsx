import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Login, LoginGoogle } from "../services/auth";
import { Mail, Lock, Eye, EyeOff, Sun, Moon, AlertCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import fondo from "/fondo-de-portada.webp";
import LogoLogin from "../assets/login.webp";
import { toast } from "sonner";

// Importamos el Botón de Google
import { GoogleLogin } from "@react-oauth/google";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { dark, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // --- LOGIN CLÁSICO ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    try {
      const response = await Login({
        correo: email,
        contrasena: password,
      });

      // 🔥 CORRECCIÓN: Buscamos el token en las diferentes capas, igual que con Google
      const token =
        response?.data?.data?.token || response?.data?.token || response?.token;

      if (token) {
        localStorage.setItem("token", token);
        // 🔥 NUEVO: Guardamos que entró de forma clásica
        localStorage.setItem("metodoLogin", "LOCAL");
        toast.success("¡Bienvenido al Sistema!");
        navigate("/dashboard");
      } else {
        setErrorMessage("Error al leer el token del servidor.");
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setErrorMessage("Correo o contraseña incorrectos");
    }
  };

  // --- 🔥 LOGIN CON GOOGLE ---
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setIsGoogleLoading(true);
      setErrorMessage("");

      // Enviamos el ID Token gigante a nuestro Spring Boot
      const response = await LoginGoogle({
        token: credentialResponse.credential,
      });

      // 🔥 ¡AQUÍ ESTABA EL DETALLE!
      // Buscamos el token en las diferentes capas del JSON para ir a lo seguro
      const tokenMunicipalidad =
        response?.data?.data?.token || response?.data?.token || response?.token;

      if (tokenMunicipalidad) {
        localStorage.setItem("token", tokenMunicipalidad);
        // 🔥 NUEVO: Guardamos que entró con Google
        localStorage.setItem("metodoLogin", "GOOGLE");
        toast.success("¡Bienvenido al Sistema!");
        navigate("/dashboard");
      } else {
        console.error("Respuesta del servidor:", response);
        toast.error("Error al leer el token del servidor.");
      }
    } catch (error) {
      console.error("Error con Google Auth:", error);
      // El interceptor global lanzará el toast
    } finally {
      setIsGoogleLoading(false);
    }
  };
  return (
    <div
      className="min-h-screen w-full bg-cover bg-center flex items-center justify-center relative transition-all duration-500"
      style={{ backgroundImage: `url(${fondo})` }}
    >
      {/* Overlay oscuro elegante */}
      <div
        className={`absolute inset-0 
                ${dark ? "bg-black/70" : "bg-blue-900/70"} 
                backdrop-blur-sm transition-all duration-500`}
      />

      {/* Contenedor principal */}
      <div className="relative w-full max-w-6xl mx-4 grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl">
        {/* PANEL IZQUIERDO (Branding) */}
        <div
          className="hidden md:flex flex-col justify-center items-center 
                    bg-gradient-to-br from-blue-900 to-blue-800 
                    text-white p-12"
        >
          <img
            src={LogoLogin}
            alt="Municipalidad"
            className="w-80 mb-8 drop-shadow-lg"
          />

          <h2 className="text-3xl font-bold text-center">
            Sistema de Transporte
          </h2>

          <p className="mt-4 text-blue-100 text-center max-w-sm">
            Gestión y Control de Vehículos Menores (Mototaxis)
          </p>

          <div className="mt-10 h-1 w-20 bg-yellow-400 rounded-full"></div>
        </div>

        {/* PANEL DERECHO (Login) */}
        <div
          className={`p-10 md:p-14 flex flex-col justify-center 
                    ${dark ? "bg-slate-900 text-white" : "bg-white text-slate-800"} 
                    transition-colors duration-500`}
        >
          {/* Toggle theme */}
          <div className="flex justify-end mb-6">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full transition 
                            ${dark ? "bg-slate-700 hover:bg-slate-600" : "bg-slate-200 hover:bg-slate-300"}`}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          <h1 className="text-2xl font-bold">Iniciar Sesión</h1>

          <p
            className={`text-sm mt-2 
                        ${dark ? "text-slate-400" : "text-slate-500"}`}
          >
            Acceso al sistema municipal
          </p>

          {errorMessage && (
            <div
              className={`mt-4 p-3 rounded-xl border text-sm flex items-center gap-2 transition-all duration-300
                          ${
                            dark
                              ? "bg-red-900/40 border-red-700 text-red-300"
                              : "bg-red-50 border-red-300 text-red-700"
                          }`}
            >
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 mt-8">
            {/* EMAIL */}
            <div>
              <label className="text-sm font-medium">Correo electrónico</label>
              <div className="relative mt-2">
                <Mail
                  className="absolute left-3 top-3 text-slate-400"
                  size={18}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@gmail.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border 
                                    ${
                                      dark
                                        ? "bg-slate-800 border-slate-600 focus:ring-yellow-400"
                                        : "bg-white border-slate-300 focus:ring-blue-600"
                                    } 
                                    focus:ring-2 outline-none transition`}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="text-sm font-medium">Contraseña</label>
              <div className="relative mt-2">
                <Lock
                  className="absolute left-3 top-3 text-slate-400"
                  size={18}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border 
                                    ${
                                      dark
                                        ? "bg-slate-800 border-slate-600 focus:ring-yellow-400"
                                        : "bg-white border-slate-300 focus:ring-blue-600"
                                    } 
                                    focus:ring-2 outline-none transition`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* BOTÓN LOGIN CLÁSICO */}
            <button
              type="submit"
              className="w-full py-3 rounded-xl 
                            bg-yellow-400 hover:bg-yellow-500 
                            text-slate-900 font-bold 
                            shadow-lg transition"
            >
              Ingresar al Sistema
            </button>
          </form>

          {/* 🔥 SECCIÓN GOOGLE LOGIN 🔥 */}
          <div className="mt-8">
            <div className="relative flex items-center justify-center mb-6">
              <div
                className={`absolute w-full border-t ${dark ? "border-slate-700" : "border-slate-200"}`}
              ></div>
              <span
                className={`relative px-4 text-sm font-medium ${dark ? "bg-slate-900 text-slate-500" : "bg-white text-slate-400"}`}
              >
                O ingresar con
              </span>
            </div>

            <div className="flex flex-col items-center justify-center w-full">
              {isGoogleLoading ? (
                <div className="flex items-center gap-2 text-blue-500 font-medium animate-pulse">
                  <div className="w-5 h-5 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  Autenticando con Google...
                </div>
              ) : (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => {
                    toast.error("El inicio de sesión fue cancelado o falló.");
                  }}
                  theme={dark ? "filled_black" : "outline"} // Se adapta a tu Dark Mode
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const TOKEN_KEY = "token";

// Decodifica los claims para mostrar el usuario y sus permisos.
// La expiración se gestiona mediante refresh token en axiosInstance.
export const getTokenData = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64));
    const now = Date.now() / 1000;

    return {
      id: decoded.uid,
      name: decoded.sub,
      email: decoded.correo,
      role: decoded.rol,
      nombre: decoded.nombre,
      apellidos: decoded.apellidos,
      foto: decoded.foto,
      issuedAt: decoded.iat,
      expiresAt: decoded.exp,
      expired: Boolean(decoded.exp && decoded.exp < now),
    };
  } catch (error) {
    console.error("Token inválido:", error);
    return null;
  }
};

export const isAuthenticated = () => Boolean(getTokenData());
export const getUserRole = () => getTokenData()?.role ?? null;

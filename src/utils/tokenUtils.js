const TOKEN_KEY = "token";

// Obtiene y valida el token JWT
export const getTokenData = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const decoded = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    const now = Date.now() / 1000;

    if (decoded.exp && decoded.exp < now) {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.clear();
      return null;
    }

    return {
      id: decoded.uid,
      name: decoded.sub,
      email: decoded.correo,
      role: decoded.rol,
      nombre: decoded.nombre,
      apellidos: decoded.apellidos,
      foto: decoded.foto,
      sessionId: decoded.jti,
      issuedAt: decoded.iat,
      expiresAt: decoded.exp,
    };
  } catch (error) {
    console.error("Token inválido:", error);
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.clear();
    return null;
  }
};

export const isAuthenticated = () => !!getTokenData();

export const getUserRole = () => {
  const user = getTokenData();
  return user ? user.role : null;
};

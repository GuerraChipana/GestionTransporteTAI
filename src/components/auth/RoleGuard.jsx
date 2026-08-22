import { getUserRole } from "../../utils/tokenUtils";

/**
 * Componente que envuelve elementos de la UI (como botones CRUD)
 * y solo los renderiza si el usuario tiene un rol permitido.
 * 
 * Por defecto, solo "SUPERADMINISTRADOR" y "ADMINISTRADOR" tienen acceso.
 */
export default function RoleGuard({ 
  children, 
  allowedRoles = ["SUPERADMINISTRADOR", "ADMINISTRADOR"] 
}) {
  const userRole = getUserRole();

  // Si no hay rol o el rol no está en la lista de permitidos, no renderizamos nada
  if (!userRole || !allowedRoles.includes(userRole.toUpperCase())) {
    return null;
  }

  // Si tiene el rol adecuado, renderizamos los elementos (botones, enlaces, etc.)
  return <>{children}</>;
}


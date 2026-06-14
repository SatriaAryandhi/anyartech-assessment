import { useAuth } from "../context/AuthContext";

function RoleRoute({
  allowedRoles,
  children,
}) {
  const { user } = useAuth();

  if (
    !allowedRoles.includes(
      user?.role
    )
  ) {
    return (
      <div>
        <h1>
          403 Forbidden
        </h1>

        <p>
          Anda tidak memiliki
          akses ke halaman ini.
        </p>
      </div>
    );
  }

  return children;
}

export default RoleRoute;
import { Navigate } from "react-router-dom";

function parseJwt(token) {
  try {
    const base64Payload = token.split('.')[1];
    const payload = atob(base64Payload);
    return JSON.parse(payload);
  } catch (e) {
    return null;
  }
}

const RedirectByRole = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const decoded = parseJwt(token);
  const role = decoded?.role;

  switch (role) {
    case "admin":
      return <Navigate to="/admin/dashboard" replace />;
    case "client":
      return <Navigate to="/client/dashboard" replace />;
    case "restaurant":
      return <Navigate to="/restaurant/profile" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

export default RedirectByRole;

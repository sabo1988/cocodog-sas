import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { authApi } from "../api/auth";

export function useAuth() {
  const { token, user, role, isAuthenticated, setAuth, setUser, logout } =
    useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (token && !user) {
      authApi
        .me()
        .then((res) => setUser(res.data))
        .catch(() => logout());
    }
  }, [token, user, setUser, logout]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const tempUser = { id: res.data.user_id, email, role: res.data.role } as any;
    setAuth(res.data.access_token, tempUser);
    try {
      const meRes = await authApi.me();
      setAuth(res.data.access_token, meRes.data);
    } catch { /* token is set, /me will retry via useEffect */ }
    if (res.data.role === "educator") {
      navigate("/dashboard");
    } else {
      navigate("/portal");
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone?: string;
    role?: string;
  }) => {
    const res = await authApi.register(data);
    const tempUser = { id: res.data.user_id, email: data.email, role: res.data.role } as any;
    setAuth(res.data.access_token, tempUser);
    try {
      const meRes = await authApi.me();
      setAuth(res.data.access_token, meRes.data);
    } catch { /* token is set, /me will retry via useEffect */ }
    if (res.data.role === "educator") {
      navigate("/dashboard");
    } else {
      navigate("/portal");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return { token, user, role, isAuthenticated, login, register, logout: handleLogout };
}

import api from "./client";
import type { TokenResponse, User } from "../types";

export const authApi = {
  login: (email: string, password: string) =>
    api.post<TokenResponse>("/auth/login", { email, password }),

  register: (data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone?: string;
    role?: string;
  }) => api.post<TokenResponse>("/auth/register", data),

  me: () => api.get<User>("/auth/me"),
};

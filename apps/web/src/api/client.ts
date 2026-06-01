import axios from "axios";

export type Role = "admin" | "teacher" | "student" | "parent";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  profilePhoto?: string;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function login(email: string, password: string) {
  const { data } = await api.post<{ user: AuthUser & { needsPasswordChange?: boolean }; accessToken: string; refreshToken: string }>("/auth/login", {
    email,
    password
  });
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("user", JSON.stringify(data.user));
  if (data.user.needsPasswordChange) {
    localStorage.setItem("needsPasswordChange", "true");
  } else {
    localStorage.removeItem("needsPasswordChange");
  }
  return data;
}

export async function register(payload: { name: string; email: string; password: string; role: Role }) {
  const { data } = await api.post<{ user: AuthUser; accessToken: string; refreshToken: string }>("/auth/register", payload);
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("user", JSON.stringify(data.user));
  return data;
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem("user");
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

export function logout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
}

export async function listResource<T>(resource: string) {
  const { data } = await api.get<T[]>(`/${resource}`);
  return data;
}

export async function createResource<T>(resource: string, payload: unknown) {
  const { data } = await api.post<T>(`/${resource}`, payload);
  return data;
}

export async function assignCourse(courseId: string, payload: { studentId?: string; gradeLevel?: string }) {
  const { data } = await api.post<{ message: string; modifiedCount: number }>(`/courses/${courseId}/assign`, payload);
  return data;
}

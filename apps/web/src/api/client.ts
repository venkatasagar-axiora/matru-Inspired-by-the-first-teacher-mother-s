import axios from "axios";

export type Role = "superadmin" | "org_admin" | "coordinator" | "teacher" | "student" | "parent" | "proctor";

export interface OrganizationProfile {
  _id: string;
  name: string;
  slug: string;
  type: string;
  logoUrl?: string;
  branding: { primaryColor: string; secondaryColor: string; accentColor: string };
  customTerminology: Record<string, string>;
  enabledModules: string[];
  timezone?: string;
  subscriptionStatus?: string;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  profilePhoto?: string;
  organizationId?: string;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (originalRequest.url?.includes("/auth/refresh")) {
      logout();
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        logout();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(
          (import.meta.env.VITE_API_URL ?? "http://localhost:4000/api/v1") + "/auth/refresh",
          { refreshToken }
        );
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        
        processQueue(null, data.accessToken);
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        logout();
        isRefreshing = false;
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export async function login(email: string, password: string) {
  const { data } = await api.post<{
    user: AuthUser & { needsPasswordChange?: boolean };
    accessToken: string;
    refreshToken: string;
    organization: OrganizationProfile | null;
  }>("/auth/login", { email, password });

  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  localStorage.setItem("user", JSON.stringify(data.user));
  if (data.organization) {
    localStorage.setItem("organization", JSON.stringify(data.organization));
    applyOrgBranding(data.organization);
  }
  if (data.user.needsPasswordChange) {
    localStorage.setItem("needsPasswordChange", "true");
  } else {
    localStorage.removeItem("needsPasswordChange");
  }
  return data;
}

export async function register(payload: { name: string; email: string; password: string; role: Role; organizationSlug?: string }) {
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

export function getStoredOrganization(): OrganizationProfile | null {
  const raw = localStorage.getItem("organization");
  return raw ? (JSON.parse(raw) as OrganizationProfile) : null;
}

export function getTerminology(key: string, fallback: string): string {
  const org = getStoredOrganization();
  return org?.customTerminology?.[key] || fallback;
}

export function logout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  localStorage.removeItem("organization");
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

export function applyOrgBranding(org: OrganizationProfile) {
  const root = document.documentElement;
  if (org.branding?.primaryColor) root.style.setProperty("--color-primary", org.branding.primaryColor);
  if (org.branding?.secondaryColor) root.style.setProperty("--color-secondary", org.branding.secondaryColor);
  if (org.branding?.accentColor) root.style.setProperty("--color-accent", org.branding.accentColor);
}

// Apply branding on page load if org is stored
const storedOrg = getStoredOrganization();
if (storedOrg) applyOrgBranding(storedOrg);

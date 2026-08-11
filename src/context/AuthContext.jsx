import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export const ROLES = {
  ADMIN: 1,
  HR: 2,
  CANDIDATE: 4,
  MANAGER: 5,
  TEAM_MEMBER: 6,
  BU_HEAD: 7,
};

// KMS module now authenticates via this same HRMS login - these are the HRMS roles
// that play an "admin" (SUPER_ADMIN/ADMIN) part in the KMS module's own role model,
// per the backend's HRMS_TO_KMS_ROLE mapping. TEAM_MEMBER/CANDIDATE are KMS "USER".
// Only gates File Management - Manager/BU Head can upload/manage files but not master data.
export const KMS_ADMIN_ROLES = [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.BU_HEAD];

// Master-data management (Categories, Sub Folders, Departments, Account Types) is
// restricted to Admin+HR only - Manager/BU Head are limited to File Management.
export const KMS_MASTER_DATA_ROLES = [ROLES.ADMIN, ROLES.HR];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const result = await authApi.login(email, password);
    setToken(result.access_token);
    setUser(result.user);
    return result.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

export interface AuthUser {
  maTaiKhoan: number;
  tenDangNhap: string;
  vaiTro: "BanQuanLy" | "KyThuatVien" | "CuDan" | string;
  maCuDan: number | null;
}

const TOKEN_KEY = "topap_token";
const USER_KEY = "topap_user";

export function saveAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getAuthUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

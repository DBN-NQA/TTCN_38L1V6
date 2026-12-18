import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import CanHoPage from "./pages/CanHoPage";
import PhanAnhPage from "./pages/Phan-anh-Page";
import TienIchPage from "./pages/TienIchPage";
import TrangChuPage from "./pages/TrangChuPage";
import DangNhapPage from "./pages/DangNhapPage";
import HoaDonPage from "./pages/HoaDonPage";
import TongQuanPage from "./pages/TongQuanPage";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem("topap_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TrangChuPage />} />
        <Route path="/login" element={<DangNhapPage />} />
        <Route
          path="/tong-quan"
          element={
            <ProtectedRoute>
              <TongQuanPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quan-ly-can-ho"
          element={
            <ProtectedRoute>
              <CanHoPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hoa-don"
          element={
            <ProtectedRoute>
              <HoaDonPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/phan-anh"
          element={
            <ProtectedRoute>
              <PhanAnhPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tien-ich"
          element={
            <ProtectedRoute>
              <TienIchPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

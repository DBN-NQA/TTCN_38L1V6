import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import OverviewPage from "./pages/OverviewPage";
import ApartmentsPage from "./pages/ApartmentsPage";
import InvoicesPage from "./pages/InvoicesPage";
import PhanAnhPage from "./pages/Phan-anh-Page";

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
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/tong-quan"
          element={
            <ProtectedRoute>
              <OverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quan-ly-can-ho"
          element={
            <ProtectedRoute>
              <ApartmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hoa-don"
          element={
            <ProtectedRoute>
              <InvoicesPage />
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

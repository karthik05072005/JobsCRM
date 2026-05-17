import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BDMSetup from "./pages/BDMSetup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import ClientManagement from "./pages/admin/ClientManagement";
import SystemConfiguration from "./pages/admin/SystemConfiguration";
import ReportsAnalytics from "./pages/admin/ReportsAnalytics";
import LeadManagement from "./pages/admin/LeadManagement";
import MOUManagement from "./pages/admin/MOUManagement";
import RevenueManagement from "./pages/admin/RevenueManagement";
import CandidateDatabase from "./pages/admin/CandidateDatabase";
import PerformanceAnalytics from "./pages/admin/PerformanceAnalytics";
import AuditLogs from "./pages/admin/AuditLogs";
import DataExport from "./pages/admin/DataExport";
import Integrations from "./pages/admin/Integrations";
import Leads from "./pages/Leads";
import Clients from "./pages/Clients";
import Jobs from "./pages/Jobs";
import MOU from "./pages/MOU";
import Revenue from "./pages/Revenue";
import Reports from "./pages/Reports";
import Alerts from "./pages/Alerts";
import NotFound from "./pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

const AuthLoading = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, needsProfileSetup, isInitializing } = useAuth();

  if (isInitializing) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsProfileSetup) return <Navigate to="/setup" replace />;

  return <>{children}</>;
};

const SetupRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, needsProfileSetup, isInitializing } = useAuth();

  if (isInitializing) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!needsProfileSetup) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};

const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, needsProfileSetup, isInitializing } = useAuth();

  if (isInitializing) return <AuthLoading />;
  if (isAuthenticated) {
    return <Navigate to={needsProfileSetup ? "/setup" : "/dashboard"} replace />;
  }

  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAuthenticated, needsProfileSetup, isInitializing } = useAuth();

  if (isInitializing) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsProfileSetup) return <Navigate to="/setup" replace />;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/setup"
        element={
          <SetupRoute>
            <BDMSetup />
          </SetupRoute>
        }
      />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>} />
      <Route path="/admin/clients" element={<AdminRoute><ClientManagement /></AdminRoute>} />
      <Route path="/admin/system" element={<AdminRoute><SystemConfiguration /></AdminRoute>} />
      <Route path="/admin/reports" element={<AdminRoute><ReportsAnalytics /></AdminRoute>} />
      <Route path="/admin/leads" element={<AdminRoute><LeadManagement /></AdminRoute>} />
      <Route path="/admin/mou" element={<AdminRoute><MOUManagement /></AdminRoute>} />
      <Route path="/admin/revenue" element={<AdminRoute><RevenueManagement /></AdminRoute>} />
      <Route path="/admin/candidates" element={<AdminRoute><CandidateDatabase /></AdminRoute>} />
      <Route path="/admin/performance" element={<AdminRoute><PerformanceAnalytics /></AdminRoute>} />
      <Route path="/admin/audit" element={<AdminRoute><AuditLogs /></AdminRoute>} />
      <Route path="/admin/export" element={<AdminRoute><DataExport /></AdminRoute>} />
      <Route path="/admin/integrations" element={<AdminRoute><Integrations /></AdminRoute>} />

      {/* BDM / authenticated routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
      <Route path="/clients" element={<ProtectedRoute><Clients /></ProtectedRoute>} />
      <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
      <Route path="/mou" element={<ProtectedRoute><MOU /></ProtectedRoute>} />
      <Route path="/revenue" element={<ProtectedRoute><Revenue /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/alerts" element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

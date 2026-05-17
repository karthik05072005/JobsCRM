import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ClientManagement from './pages/admin/ClientManagement';
import SystemConfiguration from './pages/admin/SystemConfiguration';
import ReportsAnalytics from './pages/admin/ReportsAnalytics';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/clients" element={<ClientManagement />} />
        <Route path="/admin/system" element={<SystemConfiguration />} />
        <Route path="/admin/reports" element={<ReportsAnalytics />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

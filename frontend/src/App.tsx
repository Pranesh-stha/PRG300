import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import MyLoans from './pages/MyLoans';
import Members from './pages/Members';
import AdminDashboard from './pages/AdminDashboard';
import type { ReactElement } from 'react';

function Protected({ children }: { children: ReactElement }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/books" element={<Protected><Books /></Protected>} />
      <Route path="/loans" element={<Protected><MyLoans /></Protected>} />

      {/* Admin area */}
      <Route path="/admin" element={<Protected><AdminDashboard /></Protected>} />
      <Route path="/admin/members" element={<Protected><Members /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import { Navigate, Route, Routes } from 'react-router-dom';
import Login from '../Auth/Login';
import Register from '../Auth/Register';
import ChangePassword from '../Auth/ChangePassword';
import ClientLayout from '../Layout';
import Home from '../Pages/Home';
import Products from '../Pages/Products';
import History from '../Pages/History';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner-border spinner-border-sm text-primary mb-2" role="status" />
        <p className="mb-0">Yükleniyor...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function ConfigMissingNotice() {
  return (
    <div className="container d-flex flex-column align-items-center py-5">
      <div className="form-container">
        <h2 className="text-center mb-3">Firebase Ayarı Eksik</h2>
        <p className="mb-2">
          Uygulamanın çalışması için Firebase ortam değişkenleri
          (<code>VITE_FIREBASE_*</code>) tanımlanmalıdır.
        </p>
        <p className="mb-0 text-muted small">
          Yerel kurulum için <code>client/.env.example</code> dosyasını{' '}
          <code>client/.env</code> olarak kopyalayın; GitHub Pages için repo
          Secrets alanına ekleyin.
        </p>
      </div>
    </div>
  );
}

function LayoutRoute() {
  const { isFirebaseConfigured } = useAuth();

  if (!isFirebaseConfigured) {
    return (
      <Routes>
        <Route path="/" element={<ClientLayout />}>
          <Route path="*" element={<ConfigMissingNotice />} />
        </Route>
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<ClientLayout />}>
        <Route
          index
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />
        <Route
          path="history"
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route
          path="change-password"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default LayoutRoute;
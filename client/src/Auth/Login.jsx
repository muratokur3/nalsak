import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, usernameToEmail } from '../firebase';
import { useAuth } from '../context/AuthContext';

function getLoginErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-email':
      return 'Kullanıcı adı veya şifre hatalı.';
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme. Lütfen biraz sonra tekrar deneyin.';
    default:
      return 'Giriş başarısız. Lütfen tekrar deneyin.';
  }
}

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, usernameToEmail(username), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getLoginErrorMessage(err.code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container d-flex flex-column align-items-center">
      <div className="form-container">
        <h1 className="text-center mb-3">Giriş Yap</h1>
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              id="username"
              placeholder="Kullanıcı Adı veya E-posta"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <input
              type="password"
              className="form-control"
              id="password"
              placeholder="Şifre"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={submitting}
          >
            {submitting ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
        <div className="mt-3 text-center">
          <p className="mb-0">
            Hesabınız yok mu? <Link to="/register">Kayıt Ol</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
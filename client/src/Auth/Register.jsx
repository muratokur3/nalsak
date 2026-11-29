import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import {
  auth,
  isValidUsername,
  normalizeUsername,
  usernameToEmail,
} from '../firebase';
import { useAuth } from '../context/AuthContext';

function getRegisterErrorMessage(code) {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Bu kullanıcı adı zaten alınmış.';
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalıdır.';
    case 'auth/invalid-email':
      return 'Geçersiz kullanıcı adı.';
    default:
      return 'Kayıt başarısız. Lütfen tekrar deneyin.';
  }
}

function Register() {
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

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    const cleanUsername = normalizeUsername(username);
    if (!isValidUsername(cleanUsername)) {
      setError(
        'Kullanıcı adı 3-30 karakter olmalı; sadece İngilizce harf, rakam, nokta, tire veya alt çizgi içerebilir.'
      );
      return;
    }

    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    setSubmitting(true);

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        usernameToEmail(cleanUsername),
        password
      );
      await updateProfile(credential.user, { displayName: cleanUsername });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getRegisterErrorMessage(err.code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container d-flex flex-column align-items-center">
      <div className="form-container">
        <h1 className="text-center mb-3">Kayıt Ol</h1>
        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              id="username"
              placeholder="Kullanıcı Adı"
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
              placeholder="Şifre (en az 6 karakter)"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={submitting}
          >
            {submitting ? 'Kayıt olunuyor...' : 'Kayıt Ol'}
          </button>
        </form>
        <div className="mt-3 text-center">
          <p className="mb-0">
            Hesabınız var mı? <Link to="/login">Giriş yap</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
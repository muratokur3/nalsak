import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('nalsak-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const Header = () => {
  const { user, username, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const dropdownRef = useRef(null);
  const lastScrollY = useRef(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);
    window.localStorage.setItem('nalsak-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0b1120' : '#ffffff');
    }
  }, [theme]);

  useEffect(() => {
    setHidden(false);
    document.documentElement.setAttribute('data-chrome-hidden', 'false');
    lastScrollY.current = 0;
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.setAttribute('data-chrome-hidden', hidden ? 'true' : 'false');
  }, [hidden]);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY || 0);
      const delta = currentY - lastScrollY.current;
      const nearBottom =
        window.innerHeight + currentY >= document.documentElement.scrollHeight - 24;

      if (currentY <= 24 || nearBottom) {
        setHidden(false);
      } else if (delta > 12 && currentY > 72) {
        setHidden(true);
        setMenuOpen(false);
      } else if (delta < -8) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      setMenuOpen(false);
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <header className={`header${hidden ? ' is-hidden' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-mark">
            <i className="bi bi-basket2-fill"></i>
          </span>
          <span>Nalsak</span>
        </Link>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Açık tema' : 'Koyu tema'}
            title={theme === 'dark' ? 'Açık tema' : 'Koyu tema'}
          >
            <i className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'}`}></i>
          </button>

          {user && (
            <div className="profile dropdown position-relative" ref={dropdownRef}>
              <button
                className="profile-pill-btn"
                type="button"
                id="profileDropdown"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span className="profile-avatar">
                  {username.slice(0, 1).toUpperCase()}
                </span>
                <span className="profile-name">{username}</span>
                <i className="bi bi-chevron-down small"></i>
              </button>
              <ul
                className={`dropdown-menu dropdown-menu-end nalsak-dropdown${
                  menuOpen ? ' show' : ''
                }`}
                aria-labelledby="profileDropdown"
              >
                <li>
                  <Link
                    to="/change-password"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <i className="bi bi-key me-2"></i>
                    Şifre Değiştir
                  </Link>
                </li>
                <li>
                  <button
                    className="dropdown-item text-danger"
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Çıkış Yap
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

function BottomNav() {
  const { user } = useAuth();
  const { activeItems } = useData();

  if (!user) return null;

  return (
    <nav className="bottom-nav" aria-label="Alt gezinme">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
      >
        <span className="bottom-nav-icon-wrap">
          <i className="bi bi-bag-check"></i>
          {activeItems.length > 0 && (
            <span className="bottom-nav-badge">{activeItems.length}</span>
          )}
        </span>
        <span>Liste</span>
      </NavLink>

      <NavLink
        to="/products"
        className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
      >
        <span className="bottom-nav-icon-wrap">
          <i className="bi bi-stars"></i>
        </span>
        <span>Sık Alınanlar</span>
      </NavLink>

      <NavLink
        to="/history"
        className={({ isActive }) => `bottom-nav-item${isActive ? ' is-active' : ''}`}
      >
        <span className="bottom-nav-icon-wrap">
          <i className="bi bi-clock-history"></i>
        </span>
        <span>Geçmiş</span>
      </NavLink>
    </nav>
  );
}

export default BottomNav;

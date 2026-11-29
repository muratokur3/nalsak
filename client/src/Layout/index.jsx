import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';

const ClientLayout = () => {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Header />
      <main className={`main-content${user ? ' is-authed' : ' is-guest'}`}>
        <Outlet />
      </main>
      {user ? <BottomNav /> : <Footer />}
    </div>
  );
};

export default ClientLayout;
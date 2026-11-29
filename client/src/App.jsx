import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import LayoutRoute from './route/Route';

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <LayoutRoute />
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
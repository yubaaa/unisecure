import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Professors from "./pages/Professors";
import Grades from "./pages/Grades";
import SearchLab from "./pages/SearchLab";
import CookieLab from "./pages/CookieLab";
import Logs from "./pages/Logs";

// Vérifie si l'utilisateur est authentifié
const isAuthenticated = () => {
  return localStorage.getItem("auth_token") !== null;
};

// Wrapper pour les routes protégées
function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Route publique — Login sans Navbar */}
        <Route path="/login" element={<Login />} />

        {/* Toutes les autres routes sont protégées */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/students" element={<Students />} />
                  <Route path="/professors" element={<Professors />} />
                  <Route path="/grades" element={<Grades />} />
                  <Route path="/search-lab" element={<SearchLab />} />
                  <Route path="/cookie-lab" element={<CookieLab />} />
                  <Route path="/logs" element={<Logs />} />

                  {/* Toute route inconnue → accueil */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;

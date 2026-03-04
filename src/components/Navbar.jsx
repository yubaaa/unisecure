import { Link } from "react-router-dom";
import ModeSwitch from "./ModeSwitch";

export default function Navbar() {
  return (
    <nav className="navbar">
      <h2>🎓 UniSecure</h2>
      <div className="links">
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/students">Students</Link>
        <Link to="/professors">Professors</Link>
        <Link to="/grades">Grades</Link>
        <Link to="/search-lab">Security Lab</Link>
        <Link to="/logs">Logs</Link>
        <Link to="/login">Logout</Link>
      </div>
      <ModeSwitch />
    </nav>
  );
}
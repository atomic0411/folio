import { useNavigate } from "react-router-dom";
import { logout } from "../services/authservice";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();

  const { user, logoutUser } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();

      logoutUser();

      navigate("/");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <nav className="navbar">

      <div className="logo">

        <h2>ResumeForge</h2>

      </div>

      <div className="nav-right">

        <span className="username">
          Welcome, {user?.name}
        </span>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>

    </nav>
  );
};

export default Navbar;
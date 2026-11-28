import { Link, useNavigate } from "react-router-dom";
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
      <Link to={user ? "/dashboard" : "/"} className="brand-lockup" aria-label="Folio home">
        <span className="brand-animation" aria-hidden="true">
          <img className="brand-image" src="/new.gif" alt="" />
        </span>
        <span className="brand-name">olio</span>
      </Link>
      <div className="nav-right">
        <div className="user-greeting">
          <span className="user-avatar">{user?.name?.slice(0, 1).toUpperCase() || "U"}</span>
          <span>{user?.name || "Your workspace"}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Log out</button>
      </div>
    </nav>
  );
};

export default Navbar;
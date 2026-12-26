import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { UserRound, LogOut, ChevronDown } from "lucide-react";
import "./navbar.scss";
import { useAuth } from "../../../../auth/hooks/useAuth";

function Navbar() {
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountRef = useRef(null);

  const navigate = useNavigate();
  const { handleLogout } = useAuth();

  const onLogout = async () => {
    try {
      await handleLogout();

      setIsAccountOpen(false);

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <nav className="navbar">

      <Link to="/" className="navbar__logo">
        <img src="/logo.png" alt="" className="navbar__logo-icon" />
        <span className="navbar__logo-text">
          DEBATRI<span className="navbar__logo-x">X</span>
        </span>
      </Link>

      <div className="navbar__links">
        <NavLink to="/" end className={({ isActive }) =>
          `navbar__link ${isActive ? "active" : ""}`}>
          Arena
        </NavLink>

        <NavLink to="/history" className={({ isActive }) =>
          `navbar__link ${isActive ? "active" : ""}`}>
          History
        </NavLink>
      </div>

      <div className="navbar__account" ref={accountRef}>

        <button
          className="navbar__account-trigger"
          onClick={() => setIsAccountOpen(!isAccountOpen)}
          aria-label="Account menu"
          aria-expanded={isAccountOpen}
        >
          <UserRound size={20} />
        </button>

        {isAccountOpen && (
          <div className="navbar__dropdown">
            <button className="navbar__logout" onClick={onLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        )}

      </div>
    </nav>
  );
}

export default Navbar;

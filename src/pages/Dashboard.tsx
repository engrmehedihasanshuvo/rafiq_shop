import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import ConversationsPage from "./ConversationsPage";
import { FaBars, FaUserCircle, FaAdjust, FaHome, FaUsers, FaCog } from "react-icons/fa";
import styles from "./Dashboard.module.css";

const menuItems = [
  { key: "overview", label: "Overview", icon: <FaHome /> },
  { key: "conversations", label: "Conversations", icon: <FaUsers /> },
  { key: "users", label: "Users", icon: <FaUsers /> },
  { key: "settings", label: "Settings", icon: <FaCog /> },
];

const themes = [
  { key: "light", label: "White", sidebar: "#fff", content: "#f6f7fb", color: "#232946" },
  { key: "dark", label: "Black", sidebar: "#232946", content: "#181a20", color: "#fff" },
  { key: "mild", label: "Mild", sidebar: "#f3f0e8", content: "#f9f7f3", color: "#6C63FF" },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState(themes[0]);
  const [logoAnim, setLogoAnim] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-bg", theme.sidebar);
    document.documentElement.style.setProperty("--content-bg", theme.content);
    document.documentElement.style.setProperty("--main-color", theme.color);
  }, [theme]);

  // Animate logo on mount and theme change
  useEffect(() => {
    setLogoAnim(true);
    const timeout = setTimeout(() => setLogoAnim(false), 1200);
    return () => clearTimeout(timeout);
  }, [theme]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

  return (
    <div className={styles.dashboardContainer}>

      <aside className={collapsed ? styles.sidebarCollapsed : styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <button className={styles.menuToggle} onClick={() => setCollapsed((c) => !c)}>
            <FaBars />
          </button>
          <button
            className={styles.themeToggle}
            title="Change theme"
            onClick={() => {
              const idx = themes.findIndex((t) => t.key === theme.key);
              setTheme(themes[(idx + 1) % themes.length]);
            }}
          >
            <FaAdjust />
          </button>
        </div>
        <nav className={styles.menu}>
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={
                active === item.key ? styles.menuItemActive : styles.menuItem
              }
              onClick={() => {
                if (active !== 'profile') setActive(item.key);
              }}
              aria-current={active === item.key ? "page" : undefined}
              tabIndex={0}
              disabled={active === 'profile'}
            >
              <span className={styles.menuIcon}>{item.icon}</span>
              {!collapsed && <span className={styles.menuLabel}>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className={styles.profileSection} ref={profileMenuRef}>
          <button
            className={styles.profileButton}
            onClick={() => setProfileMenuOpen((open) => !open)}
            aria-current={active === 'profile' ? 'page' : undefined}
            tabIndex={0}
          >
            <FaUserCircle className={styles.profileIcon} />
            {!collapsed && <span className={styles.profileLabel}>Profile</span>}
          </button>
          {profileMenuOpen && !collapsed && (
            <div className={styles.profileDropdown}>
              <button className={styles.profileDropdownItem}>User Info</button>
              <button className={styles.profileDropdownItem}>Change Password</button>
              <button className={styles.profileDropdownItem} onClick={async () => {
                await supabase.auth.signOut();
                navigate("/");
              }}>Logout</button>
            </div>
          )}
        </div>
      </aside>
      <section className={styles.content}>
        {active === "overview" && <h2>Welcome to the Admin Dashboard</h2>}
        {active === "conversations" && <ConversationsPage />}
        {active === "users" && <h2>User Management (coming soon)</h2>}
        {active === "settings" && <h2>Settings (coming soon)</h2>}
      </section>
    </div>
  );
};

export default Dashboard;

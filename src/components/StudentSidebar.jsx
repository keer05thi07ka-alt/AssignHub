import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  RiDashboardLine, RiFileListLine, RiLogoutBoxLine, RiBookmarkLine,
  RiMenuFoldLine, RiMenuUnfoldLine, RiBellLine,
} from 'react-icons/ri';
import { logoutUser } from '../firebase/auth';
import { useAuth } from '../context/AuthContext';
import '../styles/Sidebar.css';

const navItems = [
  { to: '/student/dashboard', icon: <RiDashboardLine />, label: 'My Assignments' },
  { to: '/student/notifications', icon: <RiBellLine />, label: 'Notifications' },
];

const StudentSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar__header">
        <div className="sidebar__logo">
          <RiBookmarkLine className="sidebar__logo-icon" />
          {!collapsed && <span className="sidebar__logo-text">AssignHub</span>}
        </div>
        <button className="sidebar__toggle" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <RiMenuUnfoldLine /> : <RiMenuFoldLine />}
        </button>
      </div>

      {!collapsed && (
        <div className="sidebar__user">
          <div className="sidebar__avatar sidebar__avatar--student">
            {profile?.name?.[0]?.toUpperCase() || 'S'}
          </div>
          <div className="sidebar__user-info">
            <p className="sidebar__user-name">{profile?.name || 'Student'}</p>
            <span className="sidebar__user-role">Roll: {profile?.rollNumber || '—'}</span>
          </div>
        </div>
      )}

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <span className="sidebar__link-icon">{item.icon}</span>
            {!collapsed && <span className="sidebar__link-label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <button className="sidebar__logout" onClick={handleLogout}>
        <RiLogoutBoxLine />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
};

export default StudentSidebar;

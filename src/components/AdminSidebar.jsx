import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  RiDashboardLine, RiUserFollowLine, RiUploadCloud2Line,
  RiFileListLine, RiBarChartLine, RiTeamLine, RiLogoutBoxLine,
  RiMenuFoldLine, RiMenuUnfoldLine, RiBookmarkLine,
} from 'react-icons/ri';
import { logoutUser } from '../firebase/auth';
import { useAuth } from '../context/AuthContext';
import '../styles/Sidebar.css';

const navItems = [
  { to: '/admin/dashboard', icon: <RiDashboardLine />, label: 'Dashboard' },
  { to: '/admin/approvals', icon: <RiUserFollowLine />, label: 'Approvals' },
  { to: '/admin/assignments', icon: <RiFileListLine />, label: 'Assignments' },
  { to: '/admin/upload', icon: <RiUploadCloud2Line />, label: 'Upload' },
  { to: '/admin/tracker', icon: <RiBarChartLine />, label: 'Submissions' },
  { to: '/admin/students', icon: <RiTeamLine />, label: 'Students' },
];

const AdminSidebar = () => {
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
          <div className="sidebar__avatar">
            {profile?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="sidebar__user-info">
            <p className="sidebar__user-name">{profile?.name || 'Admin'}</p>
            <span className="sidebar__user-role">Administrator</span>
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

export default AdminSidebar;

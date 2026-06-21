import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RiBookmarkLine, RiLogoutBoxLine } from 'react-icons/ri';
import { logoutUser } from '../firebase/auth';
import { useAuth } from '../context/AuthContext';
import './MobileHeader.css';

const MobileHeader = ({ role }) => {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <header className="mobile-header">
      <div className="mobile-header__left">
        <RiBookmarkLine className="mobile-header__logo" />
        <span className="mobile-header__brand">AssignHub</span>
      </div>
      <div className="mobile-header__right">
        <div className="mobile-header__user">
          <div className={`mobile-header__avatar ${role === 'student' ? 'mobile-header__avatar--student' : ''}`}>
            {profile?.name?.[0]?.toUpperCase() || (role === 'admin' ? 'A' : 'S')}
          </div>
          <span className="mobile-header__username">{profile?.name?.split(' ')[0] || 'User'}</span>
        </div>
        <button className="mobile-header__logout" onClick={handleLogout} title="Logout">
          <RiLogoutBoxLine />
        </button>
      </div>
    </header>
  );
};

export default MobileHeader;

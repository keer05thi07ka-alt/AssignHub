import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RiBookmarkLine, RiTimeLine, RiLogoutBoxLine, RiCloseCircleLine } from 'react-icons/ri';
import { logoutUser } from '../../firebase/auth';
import { useAuth } from '../../context/AuthContext';
import './PendingApproval.css';

const PendingApproval = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  const isRejected = profile?.status === 'rejected';

  return (
    <div className="pending-page">
      <div className="pending-card">
        <div className={`pending-card__icon ${isRejected ? 'pending-card__icon--rejected' : ''}`}>
          {isRejected ? <RiCloseCircleLine style={{ color: 'var(--danger)' }} /> : <RiTimeLine />}
        </div>
        <div className="pending-card__logo">
          <RiBookmarkLine />
          AssignHub
        </div>
        <h1 className="pending-card__title">
          {isRejected ? 'Access Rejected' : 'Approval Pending'}
        </h1>
        <p className="pending-card__desc">
          {isRejected ? (
            <>
              Hi <strong>{profile?.name || 'there'}</strong>. Your access request was declined by the administrator.
              Please contact your instructor if you believe this is a mistake.
            </>
          ) : (
            <>
              Hi <strong>{profile?.name || 'there'}</strong>! Your registration is complete.
              Please wait while the admin reviews and approves your account.
              You&apos;ll be notified once you gain access.
            </>
          )}
        </p>
        <div className="pending-card__info">
          <div className="pending-card__info-row">
            <span>Roll Number</span>
            <strong>{profile?.rollNumber || '—'}</strong>
          </div>
          <div className="pending-card__info-row">
            <span>Email</span>
            <strong>{profile?.email || '—'}</strong>
          </div>
          <div className="pending-card__info-row">
            <span>Status</span>
            {isRejected ? (
              <span className="badge badge-rejected">Access Rejected</span>
            ) : (
              <span className="badge badge-pending">Pending Review</span>
            )}
          </div>
        </div>
        <button id="pending-logout-btn" className="btn btn-outline w-full" onClick={handleLogout}>
          <RiLogoutBoxLine /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default PendingApproval;

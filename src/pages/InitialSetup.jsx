import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiBookmarkLine, RiShieldCheckLine, RiLockLine, RiMailLine,
  RiUserLine, RiEyeLine, RiEyeOffLine,
} from 'react-icons/ri';
import { registerUser } from '../firebase/auth';
import { createUserDoc, checkAdminExists } from '../firebase/firestore';
import { toast } from 'react-toastify';
import '../../src/styles/Auth.css';

const ADMIN_EMAIL    = import.meta.env.VITE_ADMIN_EMAIL    || 'admin@assignhub.com';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'Admin@123456';

const InitialSetup = () => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [seeding,  setSeeding]  = useState(false);
  const [showPw,   setShowPw]   = useState(false);
  const [adminName, setAdminName] = useState('');
  const [override, setOverride] = useState({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

  const handleSetup = async (e) => {
    e.preventDefault();
    setChecking(true);
    try {
      const exists = await checkAdminExists();
      if (exists) {
        toast.info('Admin account already exists. Please log in.');
        navigate('/admin/login');
        return;
      }
    } catch {
      // ok to continue
    }

    setChecking(false);
    setSeeding(true);
    try {
      const cred = await registerUser(override.email, override.password);
      await createUserDoc(cred.user.uid, {
        name:  adminName || 'Admin',
        email: override.email,
        role:  'admin',
        status: 'approved',
      });
      toast.success('Admin account created! You can now log in.');
      navigate('/admin/login');
    } catch (err) {
      if (err.message.includes('email-already-in-use')) {
        toast.warning('Admin email already registered. Redirecting to login…');
        navigate('/admin/login');
      } else {
        toast.error(err.message);
      }
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSetup}>
        <div className="auth-card__logo">
          <RiBookmarkLine />
          AssignHub
        </div>

        <div className="setup-badge">
          <RiShieldCheckLine />
          One-time Setup
        </div>

        <h1 className="auth-card__title">Initialize Admin</h1>
        <p className="auth-card__sub">
          Create the single administrator account for your AssignHub workspace.
          This can only be done once.
        </p>

        <div className="form-group">
          <label className="form-label">Admin Name</label>
          <div className="input-icon-wrap">
            <RiUserLine className="input-icon" />
            <input
              id="setup-name"
              type="text"
              className="form-input input-with-icon"
              placeholder="e.g. Prof. Keerthika"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Admin Email</label>
          <div className="input-icon-wrap">
            <RiMailLine className="input-icon" />
            <input
              id="setup-email"
              type="email"
              className="form-input input-with-icon"
              value={override.email}
              onChange={(e) => setOverride({ ...override, email: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Admin Password</label>
          <div className="input-icon-wrap">
            <RiLockLine className="input-icon" />
            <input
              id="setup-password"
              type={showPw ? 'text' : 'password'}
              className="form-input input-with-icon input-with-icon-right"
              value={override.password}
              onChange={(e) => setOverride({ ...override, password: e.target.value })}
              required
            />
            <button type="button" className="input-icon-right" onClick={() => setShowPw(!showPw)}>
              {showPw ? <RiEyeOffLine /> : <RiEyeLine />}
            </button>
          </div>
        </div>

        <button
          id="setup-submit-btn"
          type="submit"
          className="btn btn-primary w-full"
          disabled={checking || seeding}
        >
          {checking ? 'Checking…' : seeding ? 'Creating Admin…' : 'Create Admin Account'}
        </button>
      </form>
    </div>
  );
};

export default InitialSetup;

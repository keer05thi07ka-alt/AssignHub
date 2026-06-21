import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  RiBookmarkLine, RiLockLine, RiMailLine,
  RiEyeLine, RiEyeOffLine, RiErrorWarningLine, RiRefreshLine,
} from 'react-icons/ri';
import { loginUser } from '../../firebase/auth';
import { getUserDoc, checkAdminExists } from '../../firebase/firestore';
import { toast } from 'react-toastify';
import '../../styles/Auth.css';


const AdminLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  // null = no alert | 'no-account' | 'wrong-password'
  const [alertType, setAlertType] = useState(null);

  const handleChange = (e) => {
    setAlertType(null); // clear alert on any input change
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlertType(null);
    try {
      const cred = await loginUser(form.email, form.password);
      const profile = await getUserDoc(cred.user.uid);

      if (!profile || profile.role !== 'admin') {
        toast.error('Access denied. This portal is for admins only.');
        await import('../../firebase/auth').then(m => m.logoutUser());
        return;
      }
      toast.success('Welcome back, Admin!');
      navigate('/admin/dashboard');
    } catch (err) {
      if (err.message.includes('invalid-credential')) {
        // Distinguish: is there NO admin account at all, or just wrong credentials?
        try {
          const adminExists = await checkAdminExists();
          if (!adminExists) {
            setAlertType('no-account');
          } else {
            setAlertType('wrong-password');
          }
        } catch {
          setAlertType('wrong-password');
        }
      } else {
        toast.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-card__logo">
          <RiBookmarkLine />
          AssignHub
        </div>

        <h1 className="auth-card__title">Admin Portal</h1>
        <p className="auth-card__sub">Sign in to manage assignments and students</p>

        {/* ── Alert banners ───────────────────────────── */}
        {alertType === 'no-account' && (
          <div className="login-alert login-alert--warn">
            <RiErrorWarningLine className="login-alert__icon" />
            <div className="login-alert__body">
              <strong>No admin account found.</strong>
              <p>
                It looks like the admin account hasn't been set up in this browser yet,
                or browser data was cleared. Please re-initialize to create the account.
              </p>
              <Link to="/setup" className="btn btn-primary login-alert__btn">
                <RiRefreshLine /> Re-initialize Admin Account
              </Link>
            </div>
          </div>
        )}

        {alertType === 'wrong-password' && (
          <div className="login-alert login-alert--error">
            <RiErrorWarningLine className="login-alert__icon" />
            <div className="login-alert__body">
              <strong>Incorrect email or password.</strong>
              <p>
                Double-check your credentials and try again. If you forgot your password,
                you can re-initialize the admin account below (this will reset it).
              </p>
              <Link to="/setup" className="login-alert__reset-link">
                Re-initialize account instead →
              </Link>
            </div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <div className="input-icon-wrap">
            <RiMailLine className="input-icon" />
            <input
              id="admin-email"
              name="email"
              type="email"
              className="form-input input-with-icon"
              placeholder="admin@assignhub.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <div className="input-icon-wrap">
            <RiLockLine className="input-icon" />
            <input
              id="admin-password"
              name="password"
              type={showPw ? 'text' : 'password'}
              className="form-input input-with-icon input-with-icon-right"
              placeholder="Your password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="input-icon-right"
              onClick={() => setShowPw(!showPw)}
            >
              {showPw ? <RiEyeOffLine /> : <RiEyeLine />}
            </button>
          </div>
        </div>

        <button id="admin-login-btn" type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <div className="auth-divider">or</div>

        <p className="text-center text-sm text-muted">
          First time?{' '}
          <Link to="/setup" className="auth-link">Initialize Admin Account</Link>
        </p>
      </form>
    </div>
  );
};

export default AdminLogin;

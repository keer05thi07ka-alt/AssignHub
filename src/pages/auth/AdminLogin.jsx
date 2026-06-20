import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { RiBookmarkLine, RiLockLine, RiMailLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import { loginUser } from '../../firebase/auth';
import { getUserDoc } from '../../firebase/firestore';
import { toast } from 'react-toastify';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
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
      toast.error(err.message.includes('invalid-credential')
        ? 'Invalid email or password'
        : err.message);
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

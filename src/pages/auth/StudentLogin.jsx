import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  RiBookmarkLine, RiLockLine, RiMailLine, RiEyeLine, RiEyeOffLine,
} from 'react-icons/ri';
import { loginUser } from '../../firebase/auth';
import { getUserDoc } from '../../firebase/firestore';
import { toast } from 'react-toastify';

const StudentLogin = () => {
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

      if (!profile || profile.role !== 'student') {
        toast.error('No student account found.');
        await import('../../firebase/auth').then(m => m.logoutUser());
        return;
      }

      if (profile.status === 'pending') {
        navigate('/pending');
      } else if (profile.status === 'rejected') {
        navigate('/rejected');
      } else {
        toast.success(`Welcome back, ${profile.name}!`);
        navigate('/student/dashboard');
      }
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

        <h1 className="auth-card__title">Student Login</h1>
        <p className="auth-card__sub">Access your assignments and submissions</p>

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <div className="input-icon-wrap">
            <RiMailLine className="input-icon" />
            <input
              id="student-email"
              name="email"
              type="email"
              className="form-input input-with-icon"
              placeholder="you@email.com"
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
              id="student-password"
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

        <button id="student-login-btn" type="submit" className="btn btn-accent w-full" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <div className="auth-divider">or</div>

        <p className="text-center text-sm text-muted">
          Don&apos;t have an account?{' '}
          <Link to="/student/register" className="auth-link">Register here</Link>
        </p>
      </form>
    </div>
  );
};

export default StudentLogin;

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  RiBookmarkLine, RiLockLine, RiMailLine, RiUserLine,
  RiHashtag, RiEyeLine, RiEyeOffLine,
} from 'react-icons/ri';
import { registerUser } from '../../firebase/auth';
import { createUserDoc } from '../../firebase/firestore';
import { toast } from 'react-toastify';

const StudentRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', rollNumber: '', email: '', password: '', confirm: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const cred = await registerUser(form.email, form.password);
      await createUserDoc(cred.user.uid, {
        name: form.name,
        rollNumber: form.rollNumber,
        email: form.email,
        role: 'student',
        status: 'pending',
      });
      toast.success('Registration successful! Awaiting admin approval.');
      navigate('/pending');
    } catch (err) {
      toast.error(err.message.includes('email-already-in-use')
        ? 'This email is already registered'
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card auth-card--wide" onSubmit={handleSubmit}>
        <div className="auth-card__logo">
          <RiBookmarkLine />
          AssignHub
        </div>

        <h1 className="auth-card__title">Student Registration</h1>
        <p className="auth-card__sub">Create your account and wait for admin approval</p>

        <div className="form-group">
          <label className="form-label">Full Name</label>
          <div className="input-icon-wrap">
            <RiUserLine className="input-icon" />
            <input
              id="reg-name"
              name="name"
              type="text"
              className="form-input input-with-icon"
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Roll Number</label>
          <div className="input-icon-wrap">
            <RiHashtag className="input-icon" />
            <input
              id="reg-roll"
              name="rollNumber"
              type="text"
              className="form-input input-with-icon"
              placeholder="e.g. CS2024001"
              value={form.rollNumber}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <div className="input-icon-wrap">
            <RiMailLine className="input-icon" />
            <input
              id="reg-email"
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
              id="reg-password"
              name="password"
              type={showPw ? 'text' : 'password'}
              className="form-input input-with-icon input-with-icon-right"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button type="button" className="input-icon-right" onClick={() => setShowPw(!showPw)}>
              {showPw ? <RiEyeOffLine /> : <RiEyeLine />}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Confirm Password</label>
          <div className="input-icon-wrap">
            <RiLockLine className="input-icon" />
            <input
              id="reg-confirm"
              name="confirm"
              type={showPw ? 'text' : 'password'}
              className="form-input input-with-icon"
              placeholder="Repeat password"
              value={form.confirm}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <button id="reg-submit-btn" type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>

        <div className="auth-divider">or</div>

        <p className="text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/student/login" className="auth-link">Sign in</Link>
        </p>
      </form>
    </div>
  );
};

export default StudentRegister;

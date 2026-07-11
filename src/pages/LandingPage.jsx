import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiBookmarkLine, RiShieldCheckLine, RiFileTextLine,
  RiTeamLine, RiBellLine, RiBarChartLine, RiArrowRightLine,
  RiCheckboxCircleLine, RiDatabaseLine
} from 'react-icons/ri';
import { seedDemoData } from '../firebase/seeder';
import { toast } from 'react-toastify';
import './LandingPage.css';

const features = [
  {
    icon: <RiShieldCheckLine />,
    title: 'Admin-Gated Access',
    desc: 'Students must be explicitly approved by the admin before they can access any content.',
    color: 'violet',
  },
  {
    icon: <RiFileTextLine />,
    title: 'Rich Assignment Upload',
    desc: 'Upload PDF files, paste links, or write rich-text assignments with deadlines.',
    color: 'cyan',
  },
  {
    icon: <RiTeamLine />,
    title: 'Targeted Assignment',
    desc: 'Assign to all approved students or pick specific students for each assignment.',
    color: 'green',
  },
  {
    icon: <RiBellLine />,
    title: 'Push Notifications',
    desc: 'Students get notified instantly when approved or when a new assignment is posted.',
    color: 'amber',
  },
  {
    icon: <RiBarChartLine />,
    title: 'Real-time Tracker',
    desc: "Live submission tracker showing who's submitted, who's pending, and who's late.",
    color: 'violet',
  },
  {
    icon: <RiCheckboxCircleLine />,
    title: 'Submission Management',
    desc: 'Students submit via file upload or text. Admin views and tracks every submission.',
    color: 'cyan',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();

  const handleSeedDemo = () => {
    try {
      seedDemoData();
      toast.success('✨ Demo workspace seeded successfully!');
      setTimeout(() => {
        navigate('/admin/login');
      }, 1000);
    } catch (err) {
      toast.error('Failed to seed data: ' + err.message);
    }
  };

  return (
    <div className="landing">
      {/* Animated background */}
      <div className="landing__bg">
        <div className="landing__orb landing__orb--1" />
        <div className="landing__orb landing__orb--2" />
        <div className="landing__orb landing__orb--3" />
      </div>

      {/* Navbar */}
      <nav className="landing__nav">
        <div className="landing__nav-inner">
          <div className="landing__brand">
            <RiBookmarkLine className="landing__brand-icon" />
            <span>AssignHub</span>
          </div>
          <div className="landing__nav-actions">
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/student/login')}>
              Student Login
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin/login')}>
              Admin Login
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing__hero">
        <div className="landing__hero-inner">
          <div className="landing__badge">
            <span className="landing__badge-dot" />
            Role-Based Assignment Management
          </div>
          <h1 className="landing__title">
            Controlled Assignments.<br />
            <span className="landing__title-gradient">Zero Chaos.</span>
          </h1>
          <p className="landing__subtitle">
            AssignHub bridges educators and students with an admin-gated access layer.
            No open links, no chaos — just structured, permission-driven learning.
          </p>
          <div className="landing__hero-cta">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/student/register')}>
              Register as Student <RiArrowRightLine />
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => navigate('/admin/login')}>
              Admin Portal
            </button>
            <button className="btn btn-accent btn-lg" onClick={handleSeedDemo} style={{ gap: '0.45rem' }}>
              <RiDatabaseLine /> Seed Demo Workspace
            </button>
          </div>
          <div className="landing__hero-stats">
            <div className="landing__stat">
              <strong>100%</strong><span>Controlled Access</span>
            </div>
            <div className="landing__stat-divider" />
            <div className="landing__stat">
              <strong>Real-time</strong><span>Submission Tracking</span>
            </div>
            <div className="landing__stat-divider" />
            <div className="landing__stat">
              <strong>Push</strong><span>Notifications</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing__features">
        <div className="landing__section-inner">
          <div className="landing__section-header">
            <h2>Everything you need to manage assignments</h2>
            <p>A complete platform for educators who demand control and clarity.</p>
          </div>
          <div className="landing__features-grid">
            {features.map((f, i) => (
              <div key={i} className={`landing__feature-card landing__feature-card--${f.color}`}>
                <div className="landing__feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="landing__how">
        <div className="landing__section-inner">
          <div className="landing__section-header">
            <h2>How it works</h2>
            <p>Simple, secure, and structured from day one.</p>
          </div>
          <div className="landing__steps">
            {[
              { n: '01', title: 'Student Registers', desc: 'Student submits their details (name, roll number, email).' },
              { n: '02', title: 'Admin Approves', desc: 'Admin reviews the request and grants or rejects access.' },
              { n: '03', title: 'Assignments Drop', desc: 'Admin uploads assignments targeted at all or specific students.' },
              { n: '04', title: 'Student Submits', desc: 'Student views, attempts, and submits — admin tracks everything live.' },
            ].map((s, i) => (
              <div key={i} className="landing__step">
                <div className="landing__step-number">{s.n}</div>
                <div>
                  <h4>{s.title}</h4>
                  <p>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="landing__cta-section">
        <div className="landing__cta-inner">
          <h2>Ready to take control?</h2>
          <p>Set up your AssignHub workspace in minutes.</p>
          <div className="landing__hero-cta">
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/student/register')}>
              Get Started Free <RiArrowRightLine />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        <div className="landing__brand">
          <RiBookmarkLine />
          <span>AssignHub</span>
        </div>
        <p>© 2024 AssignHub. Built for educators who mean business.</p>
      </footer>
    </div>
  );
};

export default LandingPage;

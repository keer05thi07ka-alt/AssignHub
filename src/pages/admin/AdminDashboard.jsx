import React, { useEffect, useState } from 'react';
import {
  RiTeamLine, RiUserFollowLine, RiFileListLine,
  RiCheckboxCircleLine, RiTimeLine, RiAlertLine, RiArrowRightLine,
} from 'react-icons/ri';
import { getAllStudents, getAllAssignments, getAllSubmissions } from '../../firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/layouts/AdminLayout';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [students,    setStudents]    = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const u1 = getAllStudents(setStudents);
    const u2 = getAllAssignments(setAssignments);
    const u3 = getAllSubmissions(setSubmissions);
    return () => { u1(); u2(); u3(); };
  }, []);

  const pending  = students.filter(s => s.status === 'pending').length;
  const approved = students.filter(s => s.status === 'approved').length;

  // compute completion across all assignments
  const totalExpected = assignments.reduce((acc, a) => {
    if (a.assignedTo === 'all') return acc + approved;
    if (Array.isArray(a.assignedTo)) return acc + a.assignedTo.length;
    return acc;
  }, 0);
  const completionPct = totalExpected
    ? Math.round((submissions.length / totalExpected) * 100)
    : 0;

  // late submissions: submitted after deadline
  const lateCount = submissions.filter(sub => {
    const asgn = assignments.find(a => a.id === sub.assignmentId);
    if (!asgn?.deadline) return false;
    const deadline = asgn.deadline.toDate ? asgn.deadline.toDate() : new Date(asgn.deadline);
    const submittedAt = sub.submittedAt?.toDate ? sub.submittedAt.toDate() : new Date(sub.submittedAt);
    return submittedAt > deadline;
  }).length;

  const stats = [
    { icon: <RiTeamLine />, color: 'violet', value: students.length, label: 'Total Students' },
    { icon: <RiUserFollowLine />, color: 'amber', value: pending, label: 'Pending Approvals' },
    { icon: <RiCheckboxCircleLine />, color: 'green', value: approved, label: 'Approved Students' },
    { icon: <RiFileListLine />, color: 'cyan', value: assignments.length, label: 'Assignments' },
    { icon: <RiCheckboxCircleLine />, color: 'violet', value: submissions.length, label: 'Submissions' },
    { icon: <RiAlertLine />, color: 'red', value: lateCount, label: 'Late Submissions' },
  ];

  const recentAssignments = [...assignments].slice(0, 5);

  const getCompletionForAssignment = (a) => {
    const subs = submissions.filter(s => s.assignmentId === a.id).length;
    const total = a.assignedTo === 'all'
      ? approved
      : Array.isArray(a.assignedTo) ? a.assignedTo.length : 0;
    return total ? Math.round((subs / total) * 100) : 0;
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <h1 className="page-header__title">
          Good {getGreeting()}, {profile?.name || 'Admin'} 👋
        </h1>
        <p className="page-header__sub">Here's what's happening across your workspace today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid-3 mb-2">
        {stats.map((s, i) => (
          <div key={i} className={`stat-card fade-in`} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className={`stat-card__icon stat-card__icon--${s.color}`}>{s.icon}</div>
            <div>
              <div className="stat-card__value">{s.value}</div>
              <div className="stat-card__label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid mt-4">
        {/* Completion widget */}
        <div className="card dashboard-widget">
          <h3 className="widget-title">Overall Completion</h3>
          <div className="completion-ring-wrap">
            <svg className="completion-ring" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
              <circle
                cx="60" cy="60" r="50"
                fill="none"
                stroke="url(#grad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - completionPct / 100)}`}
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 1s ease' }}
              />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="completion-ring-label">
              <strong>{completionPct}%</strong>
              <span>Completed</span>
            </div>
          </div>
          <div className="completion-meta">
            <span>{submissions.length} submitted</span>
            <span>of {totalExpected} expected</span>
          </div>
        </div>

        {/* Recent assignments */}
        <div className="card dashboard-widget">
          <div className="widget-header">
            <h3 className="widget-title">Recent Assignments</h3>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/assignments')}>
              View All <RiArrowRightLine />
            </button>
          </div>
          {recentAssignments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon"><RiFileListLine /></div>
              <div className="empty-state__title">No assignments yet</div>
            </div>
          ) : (
            <div className="recent-list">
              {recentAssignments.map(a => {
                const pct = getCompletionForAssignment(a);
                return (
                  <div key={a.id} className="recent-item" onClick={() => navigate(`/admin/tracker?id=${a.id}`)}>
                    <div className="recent-item__info">
                      <span className="recent-item__title">{a.title}</span>
                      <span className="recent-item__meta">
                        {a.assignedTo === 'all' ? 'All students' : `${Array.isArray(a.assignedTo) ? a.assignedTo.length : 0} students`}
                        {a.deadline && ` · Due ${formatDate(a.deadline)}`}
                      </span>
                    </div>
                    <div className="recent-item__pct">{pct}%</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pending approvals widget */}
        {pending > 0 && (
          <div className="card dashboard-widget dashboard-widget--alert">
            <h3 className="widget-title">
              <RiUserFollowLine /> {pending} Pending Approval{pending > 1 ? 's' : ''}
            </h3>
            <p className="text-muted text-sm" style={{ marginTop: '0.5rem' }}>
              Students are waiting for your review before they can access assignments.
            </p>
            <button
              className="btn btn-primary mt-2"
              onClick={() => navigate('/admin/approvals')}
            >
              Review Now <RiArrowRightLine />
            </button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};

const formatDate = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default AdminDashboard;

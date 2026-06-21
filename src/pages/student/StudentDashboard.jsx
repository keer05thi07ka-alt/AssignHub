import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiDashboardLine, RiFileListLine, RiCheckboxCircleLine,
  RiTimeLine, RiAlertLine, RiArrowRightLine, RiInformationLine,
} from 'react-icons/ri';
import { getAssignmentsForStudent, getSubmissionsForStudent } from '../../firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import StudentLayout from '../../components/layouts/StudentLayout';

const StudentDashboard = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Get assignments assigned to this student
    const unsubAsgn = getAssignmentsForStudent(user.uid, (data) => {
      setAssignments(data);
      setLoading(false);
    });

    // Get submissions by this student
    const unsubSubs = getSubmissionsForStudent(user.uid, (data) => {
      setSubmissions(data);
    });

    return () => {
      unsubAsgn();
      unsubSubs();
    };
  }, [user]);


  const getAssignmentStatus = (asgn) => {
    const sub = submissions.find(s => s.assignmentId === asgn.id);
    if (sub) {
      return { label: 'Submitted', class: 'badge-approved', isSubmitted: true, isLate: false };
    }

    const isOverdue = asgn.deadline
      ? new Date() > (asgn.deadline.toDate ? asgn.deadline.toDate() : new Date(asgn.deadline))
      : false;

    return {
      label: isOverdue ? 'Overdue' : 'Pending',
      class: isOverdue ? 'badge-rejected' : 'badge-pending',
      isSubmitted: false,
      isLate: isOverdue,
    };
  };

  const submittedCount = submissions.length;
  const pendingCount = assignments.length - submittedCount;
  const overdueCount = assignments.filter(asgn => {
    const { isSubmitted, isLate } = getAssignmentStatus(asgn);
    return !isSubmitted && isLate;
  }).length;

  const formatDate = (ts) => {
    if (!ts) return 'No Deadline';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your dashboard…</p>
      </div>
    );
  }

  return (
    <StudentLayout>
      <div className="page-header">
        <h1 className="page-header__title">
          Welcome back, {profile?.name || 'Student'} 👋
        </h1>
        <p className="page-header__sub">Track your assignments and keep up with deadlines.</p>
      </div>

      {/* Stats row */}
      <div className="grid-4 mb-4">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--violet"><RiFileListLine /></div>
          <div>
            <div className="stat-card__value">{assignments.length}</div>
            <div className="stat-card__label">Total Assigned</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--green"><RiCheckboxCircleLine /></div>
          <div>
            <div className="stat-card__value">{submittedCount}</div>
            <div className="stat-card__label">Submitted</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--amber"><RiTimeLine /></div>
          <div>
            <div className="stat-card__value">{pendingCount}</div>
            <div className="stat-card__label">Pending</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--red"><RiAlertLine /></div>
          <div>
            <div className="stat-card__value">{overdueCount}</div>
            <div className="stat-card__label">Overdue</div>
          </div>
        </div>
      </div>

      {/* Assignments list */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>My Assignments</h3>
        {assignments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon"><RiFileListLine /></div>
            <div className="empty-state__title">No assignments assigned</div>
            <p className="text-muted text-sm">You are all caught up! There are no assignments assigned to you yet.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Content Type</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((asgn) => {
                  const status = getAssignmentStatus(asgn);
                  return (
                    <tr key={asgn.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{asgn.title}</div>
                        {asgn.description && (
                          <div className="text-muted text-sm" style={{
                            maxWidth: '300px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}>
                            {asgn.description}
                          </div>
                        )}
                      </td>
                      <td data-label="Type">
                        <span style={{ textTransform: 'capitalize' }}>{asgn.type}</span>
                      </td>
                      <td data-label="Deadline">
                        <span style={{
                          color: status.isLate && !status.isSubmitted ? 'var(--danger)' : 'inherit',
                          fontWeight: status.isLate && !status.isSubmitted ? 600 : 400
                        }}>
                          {formatDate(asgn.deadline)}
                        </span>
                      </td>
                      <td data-label="Status">
                        <span className={`badge ${status.class}`}>
                          {status.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          id={`view-asgn-${asgn.id}`}
                          className="btn btn-outline btn-sm"
                          onClick={() => navigate(`/student/assignment/${asgn.id}`)}
                        >
                          View Details <RiArrowRightLine />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;

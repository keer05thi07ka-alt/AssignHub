import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RiBarChartLine, RiFileTextLine, RiDownloadCloud2Line, RiExternalLinkLine,
  RiTimeLine, RiCheckboxCircleLine, RiAlertLine, RiUserLine, RiFolderOpenLine,
} from 'react-icons/ri';
import { getAllAssignments, getAllStudents, getSubmissionsForAssignment } from '../../firebase/firestore';
import AdminLayout from '../../components/layouts/AdminLayout';

const SubmissionTracker = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const assignmentIdParam = searchParams.get('id') || '';

  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedAsgnId, setSelectedAsgnId] = useState(assignmentIdParam);
  const [selectedSubmission, setSelectedSubmission] = useState(null); // for viewing text/details

  useEffect(() => {
    const unsubAsgn = getAllAssignments(setAssignments);
    const unsubStud = getAllStudents(setStudents);
    return () => {
      unsubAsgn();
      unsubStud();
    };
  }, []);

  // Update selected ID if param changes
  useEffect(() => {
    if (assignmentIdParam) {
      setSelectedAsgnId(assignmentIdParam);
    }
  }, [assignmentIdParam]);

  // Fetch submissions when selected assignment changes
  useEffect(() => {
    if (selectedAsgnId) {
      const unsubSubs = getSubmissionsForAssignment(selectedAsgnId, setSubmissions);
      return unsubSubs;
    } else {
      setSubmissions([]);
    }
  }, [selectedAsgnId]);

  const activeAssignment = assignments.find(a => a.id === selectedAsgnId);
  const approvedStudents = students.filter(s => s.status === 'approved');

  // Determine who should have submitted
  const assignedStudents = activeAssignment
    ? activeAssignment.assignedTo === 'all'
      ? approvedStudents
      : approvedStudents.filter(s => Array.isArray(activeAssignment.assignedTo) && activeAssignment.assignedTo.includes(s.id))
    : [];

  const handleAssignmentChange = (e) => {
    const id = e.target.value;
    setSelectedAsgnId(id);
    setSearchParams(id ? { id } : {});
  };

  const getStudentStatus = (student) => {
    const sub = submissions.find(s => s.studentId === student.id);
    if (sub) {
      const isLate = activeAssignment?.deadline && sub.submittedAt
        ? (sub.submittedAt.toDate ? sub.submittedAt.toDate() : new Date(sub.submittedAt)) >
          (activeAssignment.deadline.toDate ? activeAssignment.deadline.toDate() : new Date(activeAssignment.deadline))
        : false;
      return { status: 'submitted', late: isLate, submission: sub };
    }

    const isOverdue = activeAssignment?.deadline
      ? new Date() > (activeAssignment.deadline.toDate ? activeAssignment.deadline.toDate() : new Date(activeAssignment.deadline))
      : false;
    return { status: isOverdue ? 'late' : 'pending', late: false, submission: null };
  };

  const formatDate = (ts) => {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Stats for the active assignment
  const stats = (() => {
    if (!activeAssignment) return { total: 0, submitted: 0, pending: 0, late: 0 };
    let submitted = 0;
    let pending = 0;
    let late = 0;

    assignedStudents.forEach(student => {
      const { status, late: isLate } = getStudentStatus(student);
      if (status === 'submitted') {
        submitted++;
        if (isLate) late++;
      } else if (status === 'late') {
        pending++;
        late++; // overdue pending is also late
      } else {
        pending++;
      }
    });

    return {
      total: assignedStudents.length,
      submitted,
      pending,
      late,
    };
  })();

  return (
    <AdminLayout>
      <div className="page-header">
        <h1 className="page-header__title">
          <RiBarChartLine style={{ color: 'var(--accent)' }} /> Submission Tracker
        </h1>
        <p className="page-header__sub">Track student submissions and inspect their work in real time.</p>
      </div>

      {/* Assignment selector */}
      <div className="card mb-4">
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Select Assignment</label>
          <select
            id="asgn-select"
            className="form-select"
            value={selectedAsgnId}
            onChange={handleAssignmentChange}
          >
            <option value="">-- Choose an Assignment --</option>
            {assignments.map(a => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedAsgnId ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state__icon"><RiFolderOpenLine /></div>
            <div className="empty-state__title">No assignment selected</div>
            <p className="text-muted text-sm">Please select an assignment above to view submissions details.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Stats Bar */}
          <div className="grid-4 mb-4">
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--violet"><RiUserLine /></div>
              <div>
                <div className="stat-card__value">{stats.total}</div>
                <div className="stat-card__label">Total Assigned</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--green"><RiCheckboxCircleLine /></div>
              <div>
                <div className="stat-card__value">{stats.submitted}</div>
                <div className="stat-card__label">Submitted</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--amber"><RiTimeLine /></div>
              <div>
                <div className="stat-card__value">{stats.pending}</div>
                <div className="stat-card__label">Pending</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--red"><RiAlertLine /></div>
              <div>
                <div className="stat-card__value">{stats.late}</div>
                <div className="stat-card__label">Late / Overdue</div>
              </div>
            </div>
          </div>

          {/* Student list */}
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '1.25rem' }}>Submissions List</h3>
            {assignedStudents.length === 0 ? (
              <p className="text-muted text-sm text-center py-4">No students are assigned to this assignment.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll Number</th>
                      <th>Status</th>
                      <th>Submitted At</th>
                      <th>Submission Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignedStudents.map(student => {
                      const { status, late: isLate, submission } = getStudentStatus(student);
                      return (
                        <tr key={student.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div className="student-avatar">
                                {student.name?.[0]?.toUpperCase()}
                              </div>
                              <span style={{ fontWeight: 600 }}>{student.name}</span>
                            </div>
                          </td>
                          <td data-label="Roll Number">{student.rollNumber}</td>
                          <td data-label="Status">
                            {status === 'submitted' ? (
                              <span className="badge badge-approved">
                                <RiCheckboxCircleLine /> Submitted {isLate && '(LATE)'}
                              </span>
                            ) : status === 'late' ? (
                              <span className="badge badge-rejected">
                                <RiAlertLine /> Overdue
                              </span>
                            ) : (
                              <span className="badge badge-pending">
                                <RiTimeLine /> Pending
                              </span>
                            )}
                          </td>
                          <td data-label="Submitted At" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            {submission ? formatDate(submission.submittedAt) : '—'}
                          </td>
                          <td data-label="Submission">
                            {submission ? (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                {submission.fileUrl && (
                                  <a
                                    href={submission.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-outline btn-sm"
                                    style={{ gap: '0.3rem' }}
                                  >
                                    <RiDownloadCloud2Line /> File
                                  </a>
                                )}
                                {submission.textAnswer && (
                                  <button
                                    id={`view-text-${submission.id}`}
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setSelectedSubmission(submission)}
                                    style={{ gap: '0.3rem' }}
                                  >
                                    <RiFileTextLine /> View Answer
                                  </button>
                                )}
                                {!submission.fileUrl && !submission.textAnswer && (
                                  <span style={{ color: 'var(--text-muted)' }}>Empty submission</span>
                                )}
                              </div>
                            ) : (
                              <span style={{ color: 'var(--text-muted)' }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Answer Modal */}
      {selectedSubmission && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
          padding: '1.5rem',
        }}>
          <div className="card" style={{ maxWidth: '600px', width: '100%', position: 'relative' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Text Submission Answer</h3>
            <p className="text-muted text-sm mb-4">Submitted by: {students.find(s => s.id === selectedSubmission.studentId)?.name || 'Student'}</p>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              maxHeight: '300px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              fontSize: '0.9rem',
              lineHeight: 1.5,
            }}>
              {selectedSubmission.textAnswer}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button
                id="close-modal-btn"
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default SubmissionTracker;

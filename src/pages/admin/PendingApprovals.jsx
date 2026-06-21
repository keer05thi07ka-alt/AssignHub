import React, { useEffect, useState } from 'react';
import {
  RiUserFollowLine, RiCheckLine, RiCloseLine,
  RiTimeLine, RiMailLine, RiHashtag,
} from 'react-icons/ri';
import {
  getPendingStudents, approveStudent, rejectStudent, createNotification,
} from '../../firebase/firestore';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/layouts/AdminLayout';

const PendingApprovals = () => {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState({});

  useEffect(() => {
    const unsub = getPendingStudents(setStudents);
    return unsub;
  }, []);

  const handleApprove = async (student) => {
    setLoading(p => ({ ...p, [student.id]: 'approve' }));
    try {
      await approveStudent(student.id);
      await createNotification({
        userId: student.id,
        title: '✅ Access Approved',
        body: `Hi ${student.name}, your AssignHub account has been approved! You can now log in and view assignments.`,
        type: 'approval',
      });
      toast.success(`${student.name} approved!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(p => ({ ...p, [student.id]: null }));
    }
  };

  const handleReject = async (student) => {
    setLoading(p => ({ ...p, [student.id]: 'reject' }));
    try {
      await rejectStudent(student.id);
      await createNotification({
        userId: student.id,
        title: '❌ Access Rejected',
        body: `Hi ${student.name}, your AssignHub access request has been declined. Please contact your instructor.`,
        type: 'rejection',
      });
      toast.info(`${student.name} rejected.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(p => ({ ...p, [student.id]: null }));
    }
  };

  const formatDate = (ts) => {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <h1 className="page-header__title">
          <RiUserFollowLine style={{ color: 'var(--warning)' }} /> Pending Approvals
        </h1>
        <p className="page-header__sub">
          {students.length === 0
            ? 'No pending requests right now.'
            : `${students.length} student${students.length > 1 ? 's' : ''} waiting for your review.`}
        </p>
      </div>

      {students.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state__icon"><RiTimeLine /></div>
            <div className="empty-state__title">All caught up!</div>
            <p className="text-muted text-sm">No students are pending approval.</p>
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll Number</th>
                <th>Email</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="student-avatar">
                        {student.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{student.name}</span>
                    </div>
                  </td>
                  <td data-label="Roll Number">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)' }}>
                      <RiHashtag size={13} /> {student.rollNumber}
                    </span>
                  </td>
                  <td data-label="Email">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)' }}>
                      <RiMailLine size={13} /> {student.email}
                    </span>
                  </td>
                  <td data-label="Registered" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    {formatDate(student.createdAt)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        id={`approve-${student.id}`}
                        className="btn btn-success btn-sm"
                        disabled={!!loading[student.id]}
                        onClick={() => handleApprove(student)}
                      >
                        <RiCheckLine />
                        {loading[student.id] === 'approve' ? 'Approving…' : 'Approve'}
                      </button>
                      <button
                        id={`reject-${student.id}`}
                        className="btn btn-danger btn-sm"
                        disabled={!!loading[student.id]}
                        onClick={() => handleReject(student)}
                      >
                        <RiCloseLine />
                        {loading[student.id] === 'reject' ? 'Rejecting…' : 'Reject'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default PendingApprovals;

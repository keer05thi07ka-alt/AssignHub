import React, { useEffect, useState } from 'react';
import {
  RiTeamLine, RiMailLine, RiHashtag, RiCalendarLine,
  RiCheckLine, RiCloseLine, RiSearchLine, RiFilterLine,
} from 'react-icons/ri';
import { getAllStudents, approveStudent, rejectStudent, createNotification } from '../../firebase/firestore';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/layouts/AdminLayout';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | approved | pending | rejected

  useEffect(() => {
    const unsub = getAllStudents(setStudents);
    return unsub;
  }, []);

  const handleApprove = async (student) => {
    setLoading(p => ({ ...p, [student.id]: 'approve' }));
    try {
      await approveStudent(student.id);
      await createNotification({
        userId: student.id,
        title: '✅ Access Approved',
        body: `Hi ${student.name}, your AssignHub account has been approved by the administrator!`,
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
        title: '❌ Access Revoked',
        body: `Hi ${student.name}, your AssignHub access has been revoked/declined.`,
        type: 'rejection',
      });
      toast.info(`${student.name} access revoked.`);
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

  // Filter students based on search query and status filter
  const filteredStudents = students.filter(student => {
    const matchesSearch =
      student.name?.toLowerCase().includes(search.toLowerCase()) ||
      student.email?.toLowerCase().includes(search.toLowerCase()) ||
      student.rollNumber?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || student.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <h1 className="page-header__title">
          <RiTeamLine style={{ color: 'var(--primary-light)' }} /> Student Management
        </h1>
        <p className="page-header__sub">Review, approve, and manage the student registry.</p>
      </div>

      {/* Filters Bar */}
      <div className="card mb-4" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="input-icon-wrap" style={{ flex: '1', minWidth: '260px' }}>
          <RiSearchLine className="input-icon" />
          <input
            id="student-search"
            type="text"
            className="form-input input-with-icon"
            placeholder="Search by name, roll number, or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RiFilterLine className="text-muted" />
          <select
            id="student-status-filter"
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: '160px', padding: '0.5rem 1rem' }}
          >
            <option value="all">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state__icon"><RiTeamLine /></div>
            <div className="empty-state__title">No students found</div>
            <p className="text-muted text-sm">No students matched your search criteria.</p>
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
                <th>Status</th>
                <th>Registered</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className={`student-avatar ${student.status === 'approved' ? '' : 'student-avatar--pending'}`}>
                        {student.name?.[0]?.toUpperCase() || 'S'}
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
                  <td data-label="Status">
                    {student.status === 'approved' ? (
                      <span className="badge badge-approved">Approved</span>
                    ) : student.status === 'rejected' ? (
                      <span className="badge badge-rejected">Rejected</span>
                    ) : (
                      <span className="badge badge-pending">Pending</span>
                    )}
                  </td>
                  <td data-label="Registered" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <RiCalendarLine size={13} /> {formatDate(student.createdAt)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      {student.status !== 'approved' && (
                        <button
                          id={`approve-${student.id}`}
                          className="btn btn-success btn-sm"
                          disabled={!!loading[student.id]}
                          onClick={() => handleApprove(student)}
                          style={{ padding: '0.4rem 0.8rem' }}
                        >
                          <RiCheckLine /> Approve
                        </button>
                      )}
                      {student.status !== 'rejected' && (
                        <button
                          id={`reject-${student.id}`}
                          className="btn btn-danger btn-sm"
                          disabled={!!loading[student.id]}
                          onClick={() => handleReject(student)}
                          style={{ padding: '0.4rem 0.8rem' }}
                        >
                          <RiCloseLine /> Reject
                        </button>
                      )}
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

export default StudentManagement;

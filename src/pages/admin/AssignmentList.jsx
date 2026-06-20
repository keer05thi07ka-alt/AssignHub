import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiFileListLine, RiAddLine, RiDeleteBin6Line, RiArrowRightLine,
  RiTimeLine, RiTeamLine, RiLinkM, RiFileTextLine, RiUploadCloud2Line,
} from 'react-icons/ri';
import { getAllAssignments, deleteAssignment, getAllSubmissions, getAllStudents } from '../../firebase/firestore';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/layouts/AdminLayout';

const AssignmentList = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [students, setStudents] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const unsubAsgn = getAllAssignments(setAssignments);
    const unsubSubs = getAllSubmissions(setSubmissions);
    const unsubStud = getAllStudents(setStudents);
    return () => {
      unsubAsgn();
      unsubSubs();
      unsubStud();
    };
  }, []);

  const approvedStudentsCount = students.filter(s => s.status === 'approved').length;

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    setDeletingId(id);
    try {
      await deleteAssignment(id);
      toast.success('Assignment deleted successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const getCompletionStats = (asgn) => {
    const totalAssigned = asgn.assignedTo === 'all'
      ? approvedStudentsCount
      : Array.isArray(asgn.assignedTo) ? asgn.assignedTo.length : 0;
    
    const submittedCount = submissions.filter(s => s.assignmentId === asgn.id).length;
    const pct = totalAssigned ? Math.round((submittedCount / totalAssigned) * 100) : 0;
    
    return { submittedCount, totalAssigned, pct };
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'file': return <RiUploadCloud2Line className="text-accent" />;
      case 'link': return <RiLinkM className="text-warning" />;
      default: return <RiFileTextLine className="text-violet" />;
    }
  };

  const isDeadlinePassed = (deadline) => {
    if (!deadline) return false;
    const d = deadline.toDate ? deadline.toDate() : new Date(deadline);
    return d < new Date();
  };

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

  return (
    <AdminLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-header__title">
            <RiFileListLine style={{ color: 'var(--primary)' }} /> Assignments
          </h1>
          <p className="page-header__sub">Manage and track your active assignments.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/upload')}>
          <RiAddLine /> Create Assignment
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state__icon"><RiFileListLine /></div>
            <div className="empty-state__title">No assignments yet</div>
            <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>Get started by creating your first assignment.</p>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin/upload')}>
              Create Assignment
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {assignments.map((asgn) => {
            const { submittedCount, totalAssigned, pct } = getCompletionStats(asgn);
            const passed = isDeadlinePassed(asgn.deadline);
            
            return (
              <div key={asgn.id} className="card flex-column" style={{ gap: '1.25rem', height: '100%', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="type-icon-wrapper" style={{ display: 'inline-flex', padding: '0.4rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.04)' }}>
                        {getTypeIcon(asgn.type)}
                      </span>
                      <h3 style={{ fontWeight: 700, fontSize: '1.1rem', wordBreak: 'break-word' }}>{asgn.title}</h3>
                    </div>
                    <button
                      id={`delete-${asgn.id}`}
                      className="btn btn-outline btn-sm text-danger"
                      disabled={deletingId === asgn.id}
                      onClick={() => handleDelete(asgn.id, asgn.title)}
                      style={{ padding: '0.4rem', minWidth: 'auto', borderColor: 'transparent' }}
                      title="Delete Assignment"
                    >
                      <RiDeleteBin6Line size={16} />
                    </button>
                  </div>

                  {asgn.description && (
                    <p className="text-muted text-sm mt-2" style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {asgn.description}
                    </p>
                  )}

                  <div className="flex-row mt-4" style={{ gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      <RiTeamLine />
                      <span>
                        {asgn.assignedTo === 'all'
                          ? `All Students (${approvedStudentsCount})`
                          : `${Array.isArray(asgn.assignedTo) ? asgn.assignedTo.length : 0} Specific Student${(asgn.assignedTo?.length || 0) === 1 ? '' : 's'}`
                        }
                      </span>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.8rem',
                      color: passed ? 'var(--danger)' : 'var(--text-secondary)',
                      fontWeight: passed ? 600 : 400
                    }}>
                      <RiTimeLine />
                      <span>{formatDate(asgn.deadline)} {passed && '(Overdue)'}</span>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.4rem' }}>
                    <span className="text-muted">Submissions Progress</span>
                    <strong>{submittedCount} / {totalAssigned} ({pct}%)</strong>
                  </div>
                  <div className="progress-bar" style={{ height: '6px' }}>
                    <div
                      className="progress-bar__fill"
                      style={{
                        width: `${pct}%`,
                        background: 'linear-gradient(90deg, var(--primary), var(--accent))'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                    <button
                      id={`view-subs-${asgn.id}`}
                      className="btn btn-outline btn-sm w-full"
                      onClick={() => navigate(`/admin/tracker?id=${asgn.id}`)}
                      style={{ justifyContent: 'center' }}
                    >
                      View Submissions <RiArrowRightLine />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
};

export default AssignmentList;

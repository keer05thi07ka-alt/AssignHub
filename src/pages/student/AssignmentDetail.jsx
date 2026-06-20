import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  RiFileListLine, RiArrowLeftLine, RiTimeLine, RiAttachmentLine,
  RiLinkM, RiUploadCloud2Line, RiCheckboxCircleLine, RiAlertLine,
  RiFileTextLine, RiCloseLine,
} from 'react-icons/ri';
import { getAssignmentById, getSubmissionByStudent, submitAssignment } from '../../firebase/firestore';
import { uploadFile } from '../../firebase/storage';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import StudentLayout from '../../components/layouts/StudentLayout';

const AssignmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading,    setLoading]    = useState(true);

  // Form states
  const [textAnswer, setTextAnswer] = useState('');
  const [file,       setFile]       = useState(null);
  const [progress,   setProgress]   = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver,   setDragOver]   = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const asgn = await getAssignmentById(id);
        if (!asgn) {
          toast.error('Assignment not found');
          navigate('/student/dashboard');
          return;
        }
        setAssignment(asgn);

        if (user) {
          const sub = await getSubmissionByStudent(id, user.uid);
          setSubmission(sub);
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user, navigate]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!textAnswer.trim() && !file) {
      return toast.error('Please write an answer or upload a file');
    }

    setSubmitting(true);
    try {
      let fileUrl = null;
      let fileName = null;

      if (file) {
        const path = `submissions/${id}/${user.uid}_${file.name}`;
        fileUrl = await uploadFile(file, path, setProgress);
        fileName = file.name;
      }

      const subData = {
        assignmentId: id,
        studentId: user.uid,
        studentName: profile?.name || 'Student',
        studentRollNumber: profile?.rollNumber || '',
        textAnswer: textAnswer.trim() || null,
        fileUrl,
        fileName,
      };

      const ref = await submitAssignment(subData);
      
      // Update local state with simulated serverTimestamp
      setSubmission({
        id: ref.id,
        ...subData,
        submittedAt: new Date(),
      });
      toast.success('Assignment submitted successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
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

  const getTimeLeft = () => {
    if (!assignment?.deadline) return null;
    const deadline = assignment.deadline.toDate ? assignment.deadline.toDate() : new Date(assignment.deadline);
    const diff = deadline - new Date();
    if (diff <= 0) return { text: 'Overdue', passed: true };

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) {
      return { text: `${days} day${days > 1 ? 's' : ''} left`, passed: false };
    }
    return { text: `${hours} hour${hours !== 1 ? 's' : ''} left`, passed: false };
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading assignment details…</p>
      </div>
    );
  }

  const timeLeft = getTimeLeft();
  const isLateSubmission = submission && assignment?.deadline
    ? (submission.submittedAt?.toDate ? submission.submittedAt.toDate() : new Date(submission.submittedAt)) >
      (assignment.deadline.toDate ? assignment.deadline.toDate() : new Date(assignment.deadline))
    : false;

  return (
    <StudentLayout>
      <div className="page-header">
        <button className="btn btn-outline btn-sm mb-2" onClick={() => navigate('/student/dashboard')}>
          <RiArrowLeftLine /> Back to Dashboard
        </button>
        <h1 className="page-header__title">{assignment.title}</h1>
        <div className="flex-row mt-2" style={{ gap: '1.25rem', flexWrap: 'wrap' }}>
          {assignment.deadline && (
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: timeLeft?.passed ? 'var(--danger)' : 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontWeight: timeLeft?.passed ? 600 : 400
            }}>
              <RiTimeLine /> Due: {formatDate(assignment.deadline)} {timeLeft && `(${timeLeft.text})`}
            </span>
          )}
        </div>
      </div>

      <div className="grid-3" style={{ alignItems: 'start' }}>
        {/* Left 2 columns: Assignment instructions and materials */}
        <div style={{ gridColumn: 'span 2' }} className="flex-column">
          <div className="card flex-column" style={{ gap: '1.5rem' }}>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>Instructions</h3>
              <p className="text-secondary" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {assignment.description || 'No instructions provided.'}
              </p>
            </div>

            {/* Reference Materials */}
            {(assignment.fileUrl || assignment.link) && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                <h4 style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.9rem' }}>Reference Materials</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {assignment.fileUrl && (
                    <a
                      href={assignment.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style={{ justifyContent: 'flex-start', width: 'fit-content', gap: '0.5rem' }}
                    >
                      <RiAttachmentLine /> {assignment.fileName || 'Download attachment'}
                    </a>
                  )}
                  {assignment.link && (
                    <a
                      href={assignment.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style={{ justifyContent: 'flex-start', width: 'fit-content', gap: '0.5rem' }}
                    >
                      <RiLinkM /> External Reference Link <RiLinkM style={{ fontSize: '0.75rem', marginLeft: '0.2rem' }} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Submission controls */}
        <div className="flex-column">
          {submission ? (
            /* Already Submitted state */
            <div className="card flex-column" style={{ gap: '1.25rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: isLateSubmission ? 'var(--warning)' : 'var(--success)',
                fontWeight: 700,
                fontSize: '1.1rem'
              }}>
                <RiCheckboxCircleLine size={24} />
                Submitted {isLateSubmission && 'Late'}
              </div>

              <p className="text-sm text-muted">
                Your submission was recorded on {formatDate(submission.submittedAt)}.
              </p>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }} className="flex-column">
                {submission.fileUrl && (
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label">Submitted File</label>
                    <a
                      href={submission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline w-full"
                      style={{ justifyContent: 'center', marginTop: '0.25rem' }}
                    >
                      <RiAttachmentLine /> {submission.fileName || 'View Uploaded File'}
                    </a>
                  </div>
                )}

                {submission.textAnswer && (
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Your Text Answer</label>
                    <div style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem 1rem',
                      fontSize: '0.85rem',
                      maxHeight: '180px',
                      overflowY: 'auto',
                      whiteSpace: 'pre-wrap',
                      marginTop: '0.25rem',
                    }}>
                      {submission.textAnswer}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Submit Form */
            <form className="card flex-column" style={{ gap: '1.25rem' }} onSubmit={handleSubmit}>
              <h3 style={{ fontWeight: 700 }}>Submit Work</h3>

              <div className="form-group">
                <label className="form-label">Text Answer</label>
                <textarea
                  id="submit-text"
                  className="form-textarea"
                  placeholder="Type your notes or answers here…"
                  value={textAnswer}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  disabled={submitting}
                  style={{ minHeight: '100px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Upload File</label>
                <div
                  id="drop-zone"
                  className={`upload-zone mt-1 ${dragOver ? 'upload-zone--active' : ''}`}
                  onClick={() => !submitting && document.getElementById('file-submit-input').click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  style={{ padding: '1rem', textAlign: 'center' }}
                >
                  <input
                    id="file-submit-input"
                    type="file"
                    style={{ display: 'none' }}
                    onChange={(e) => setFile(e.target.files[0])}
                    disabled={submitting}
                  />
                  <div className="upload-zone__icon" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                    <RiUploadCloud2Line />
                  </div>
                  {file ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                      <span className="text-sm" style={{ fontWeight: 600, wordBreak: 'break-all' }}>{file.name}</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                        style={{ color: 'var(--danger)', display: 'inline-flex' }}
                      >
                        <RiCloseLine size={16} />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-secondary">
                      <strong>Click</strong> or drag file here
                    </span>
                  )}
                </div>

                {submitting && progress > 0 && (
                  <div style={{ marginTop: '0.75rem', width: '100%' }}>
                    <div className="progress-bar" style={{ height: '4px' }}>
                      <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                    </div>
                    <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                      Uploading: {progress}%
                    </p>
                  </div>
                )}
              </div>

              <button
                id="submit-btn"
                type="submit"
                className="btn btn-primary w-full"
                disabled={submitting || (!textAnswer.trim() && !file)}
              >
                {submitting ? 'Submitting…' : 'Submit Assignment'}
              </button>
            </form>
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

export default AssignmentDetail;

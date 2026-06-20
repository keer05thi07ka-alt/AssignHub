import React, { useState, useEffect } from 'react';
import {
  RiUploadCloud2Line, RiFileTextLine, RiLinkM, RiCalendarLine,
  RiTeamLine, RiCloseLine, RiCheckboxCircleLine,
} from 'react-icons/ri';
import { createAssignment } from '../../firebase/firestore';
import { uploadFile } from '../../firebase/storage';
import { getAllStudents, createNotification } from '../../firebase/firestore';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/layouts/AdminLayout';
import './UploadAssignment.css';

const UploadAssignment = () => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    link: '',
    deadline: '',
    assignedTo: 'all',
  });
  const [file,           setFile]          = useState(null);
  const [progress,       setProgress]      = useState(0);
  const [uploading,      setUploading]      = useState(false);
  const [students,       setStudents]       = useState([]);
  const [selectedIds,    setSelectedIds]    = useState([]);
  const [activeTab,      setActiveTab]      = useState('text'); // text | file | link
  const [dragOver,       setDragOver]       = useState(false);

  useEffect(() => {
    const unsub = getAllStudents(setStudents);
    return unsub;
  }, []);

  const approvedStudents = students.filter(s => s.status === 'approved');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleStudent = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    if (form.assignedTo === 'specific' && selectedIds.length === 0)
      return toast.error('Please select at least one student');

    setUploading(true);
    try {
      let fileUrl  = null;
      let fileName = null;

      if (activeTab === 'file' && file) {
        const path = `assignments/${Date.now()}_${file.name}`;
        fileUrl  = await uploadFile(file, path, setProgress);
        fileName = file.name;
      }

      const assignedTo = form.assignedTo === 'all' ? 'all' : selectedIds;

      const ref = await createAssignment({
        title:       form.title,
        description: form.description,
        link:        activeTab === 'link' ? form.link : null,
        fileUrl,
        fileName,
        deadline:    form.deadline || null,
        assignedTo,
        type:        activeTab,
      });

      // Notify assigned students
      const targets = form.assignedTo === 'all'
        ? approvedStudents
        : approvedStudents.filter(s => selectedIds.includes(s.id));

      await Promise.all(
        targets.map(s =>
          createNotification({
            userId: s.id,
            title: '📋 New Assignment Posted',
            body: `"${form.title}" has been assigned to you. Check your dashboard.`,
            type: 'assignment',
            assignmentId: ref.id,
          })
        )
      );

      toast.success('Assignment uploaded and students notified!');
      setForm({ title: '', description: '', link: '', deadline: '', assignedTo: 'all' });
      setFile(null);
      setProgress(0);
      setSelectedIds([]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <h1 className="page-header__title">
          <RiUploadCloud2Line style={{ color: 'var(--primary-light)' }} /> Upload Assignment
        </h1>
        <p className="page-header__sub">Create and distribute an assignment to your students.</p>
      </div>

      <form className="upload-form" onSubmit={handleSubmit}>
        <div className="upload-layout">
          {/* Left: Main form */}
          <div className="upload-main">
            <div className="card">
              <div className="form-group">
                <label className="form-label">Assignment Title *</label>
                <input
                  id="asgn-title"
                  name="title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Data Structures – Lab 3"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Instructions</label>
                <textarea
                  id="asgn-desc"
                  name="description"
                  className="form-textarea"
                  placeholder="Write detailed instructions for the students…"
                  value={form.description}
                  onChange={handleChange}
                  rows={5}
                />
              </div>

              {/* Content type tabs */}
              <div className="form-group">
                <label className="form-label">Assignment Content</label>
                <div className="tab-bar">
                  {[
                    { key: 'text', icon: <RiFileTextLine />, label: 'Text Only' },
                    { key: 'file', icon: <RiUploadCloud2Line />, label: 'Upload File' },
                    { key: 'link', icon: <RiLinkM />, label: 'External Link' },
                  ].map(t => (
                    <button
                      key={t.key}
                      type="button"
                      className={`tab-btn ${activeTab === t.key ? 'tab-btn--active' : ''}`}
                      onClick={() => setActiveTab(t.key)}
                    >
                      {t.icon} {t.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'file' && (
                  <div
                    id="drop-zone"
                    className={`upload-zone mt-1 ${dragOver ? 'upload-zone--active' : ''}`}
                    onClick={() => document.getElementById('file-input').click()}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                  >
                    <input
                      id="file-input"
                      type="file"
                      style={{ display: 'none' }}
                      onChange={(e) => setFile(e.target.files[0])}
                    />
                    <div className="upload-zone__icon"><RiUploadCloud2Line /></div>
                    {file ? (
                      <div>
                        <p className="upload-zone__text"><strong>{file.name}</strong></p>
                        <p className="upload-zone__text" style={{ fontSize: '0.78rem' }}>
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <p className="upload-zone__text">
                        <strong>Click to upload</strong> or drag & drop any file
                      </p>
                    )}
                    {uploading && progress > 0 && (
                      <div style={{ marginTop: '1rem', width: '100%' }}>
                        <div className="progress-bar">
                          <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                        </div>
                        <p style={{ fontSize: '0.8rem', marginTop: '0.4rem', color: 'var(--text-muted)' }}>
                          {progress}%
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'link' && (
                  <div className="input-icon-wrap mt-1">
                    <RiLinkM className="input-icon" />
                    <input
                      id="asgn-link"
                      name="link"
                      type="url"
                      className="form-input input-with-icon"
                      placeholder="https://docs.google.com/…"
                      value={form.link}
                      onChange={handleChange}
                    />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <RiCalendarLine /> Deadline (optional)
                </label>
                <input
                  id="asgn-deadline"
                  name="deadline"
                  type="datetime-local"
                  className="form-input"
                  value={form.deadline}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Right: Assign to */}
          <div className="upload-sidebar">
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.95rem' }}>
                <RiTeamLine /> Assign To
              </h3>

              <div className="assign-options">
                <label className={`assign-option ${form.assignedTo === 'all' ? 'assign-option--active' : ''}`}>
                  <input
                    type="radio"
                    name="assignedTo"
                    value="all"
                    checked={form.assignedTo === 'all'}
                    onChange={handleChange}
                  />
                  <div>
                    <strong>All Approved Students</strong>
                    <span>{approvedStudents.length} student{approvedStudents.length !== 1 ? 's' : ''}</span>
                  </div>
                </label>

                <label className={`assign-option ${form.assignedTo === 'specific' ? 'assign-option--active' : ''}`}>
                  <input
                    type="radio"
                    name="assignedTo"
                    value="specific"
                    checked={form.assignedTo === 'specific'}
                    onChange={handleChange}
                  />
                  <div>
                    <strong>Specific Students</strong>
                    <span>Hand-pick students</span>
                  </div>
                </label>
              </div>

              {form.assignedTo === 'specific' && (
                <div className="student-picker">
                  {approvedStudents.length === 0 ? (
                    <p className="text-muted text-sm">No approved students yet.</p>
                  ) : (
                    approvedStudents.map(s => (
                      <label key={s.id} className={`student-pick-item ${selectedIds.includes(s.id) ? 'student-pick-item--selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(s.id)}
                          onChange={() => toggleStudent(s.id)}
                        />
                        <div className="student-pick-avatar">
                          {s.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{s.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.rollNumber}</div>
                        </div>
                        {selectedIds.includes(s.id) && (
                          <RiCheckboxCircleLine style={{ marginLeft: 'auto', color: 'var(--primary-light)' }} />
                        )}
                      </label>
                    ))
                  )}
                  {selectedIds.length > 0 && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--primary-light)', marginTop: '0.5rem' }}>
                      {selectedIds.length} student{selectedIds.length > 1 ? 's' : ''} selected
                    </p>
                  )}
                </div>
              )}

              <button
                id="upload-submit-btn"
                type="submit"
                className="btn btn-primary w-full mt-2"
                disabled={uploading}
              >
                {uploading ? `Uploading ${progress}%…` : 'Publish Assignment'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
};

export default UploadAssignment;

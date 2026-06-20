import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RiBellLine, RiCheckDoubleLine, RiFileListLine, RiShieldCheckLine,
  RiTimeLine, RiCheckboxCircleLine, RiCloseCircleLine,
} from 'react-icons/ri';
import { getNotificationsForUser, markNotificationRead } from '../../firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import StudentLayout from '../../components/layouts/StudentLayout';

const StudentNotifications = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = getNotificationsForUser(user.uid, (data) => {
      setNotifications(data);
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
    } catch (err) {
      console.error('Error marking notification as read:', err.message);
    }
  };

  const handleNotificationClick = async (n) => {
    if (!n.read) {
      await handleMarkRead(n.id);
    }
    if (n.type === 'assignment' && n.assignmentId) {
      navigate(`/student/assignment/${n.assignmentId}`);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.read);
    try {
      await Promise.all(unread.map(n => markNotificationRead(n.id)));
    } catch (err) {
      console.error('Error marking all as read:', err.message);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'approval':
        return <RiShieldCheckLine className="text-success" size={20} />;
      case 'rejection':
        return <RiCloseCircleLine className="text-danger" size={20} />;
      default:
        return <RiFileListLine className="text-violet" size={20} />;
    }
  };

  const formatDate = (ts) => {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading notifications…</p>
      </div>
    );
  }

  return (
    <StudentLayout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-header__title">
            <RiBellLine style={{ color: 'var(--primary)' }} /> Notifications
          </h1>
          <p className="page-header__sub">
            {unreadCount === 0
              ? 'You are all caught up!'
              : `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}.`
            }
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-outline btn-sm" onClick={handleMarkAllRead}>
            <RiCheckDoubleLine /> Mark all as read
          </button>
        )}
      </div>

      <div className="card">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon"><RiBellLine /></div>
            <div className="empty-state__title">No notifications</div>
            <p className="text-muted text-sm">Notifications will appear here when your status updates or new assignments are posted.</p>
          </div>
        ) : (
          <div className="notification-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`notification-item ${!n.read ? 'notification-item--unread' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: n.read ? 'rgba(255,255,255,0.01)' : 'rgba(124,58,237,0.06)',
                  border: `1px solid ${n.read ? 'var(--border)' : 'rgba(124,58,237,0.2)'}`,
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                }}
              >
                <div
                  className="notification-icon-wrap"
                  style={{
                    display: 'flex',
                    padding: '0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.03)',
                  }}
                >
                  {getIcon(n.type)}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <h4 style={{ fontWeight: !n.read ? 700 : 600, fontSize: '0.95rem' }}>{n.title}</h4>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <RiTimeLine /> {formatDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-muted text-sm mt-1" style={{ wordBreak: 'break-word' }}>{n.body}</p>
                </div>

                {!n.read && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkRead(n.id);
                    }}
                    style={{
                      alignSelf: 'center',
                      color: 'var(--primary-light)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentNotifications;

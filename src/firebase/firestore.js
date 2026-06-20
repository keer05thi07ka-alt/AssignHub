let listeners = [];

const notifyAll = () => {
  listeners.forEach((l) => {
    try {
      l();
    } catch (e) {
      console.error('Firestore listener error:', e);
    }
  });
};

const getCollection = (name) => {
  try {
    const val = localStorage.getItem(name);
    return val ? JSON.parse(val) : {};
  } catch (e) {
    return {};
  }
};

const setCollection = (name, data) => {
  localStorage.setItem(name, JSON.stringify(data));
  notifyAll();
};

// ─── USER OPERATIONS ──────────────────────────────────────────────────────────

export const createUserDoc = async (uid, data) => {
  const users = getCollection('assignhub_users');
  users[uid] = {
    id: uid,
    ...data,
    createdAt: data.createdAt || new Date().toISOString(),
  };
  setCollection('assignhub_users', users);
};

export const getUserDoc = async (uid) => {
  const users = getCollection('assignhub_users');
  return users[uid] || null;
};

export const updateUserDoc = async (uid, data) => {
  const users = getCollection('assignhub_users');
  if (users[uid]) {
    users[uid] = { ...users[uid], ...data };
    setCollection('assignhub_users', users);
  }
};

export const getPendingStudents = (callback) => {
  const run = () => {
    const users = Object.values(getCollection('assignhub_users'));
    const pending = users
      .filter((u) => u.role === 'student' && u.status === 'pending')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    callback(pending);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const getAllStudents = (callback) => {
  const run = () => {
    const users = Object.values(getCollection('assignhub_users'));
    const students = users
      .filter((u) => u.role === 'student')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    callback(students);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const approveStudent = async (uid) => {
  await updateUserDoc(uid, { status: 'approved' });
};

export const rejectStudent = async (uid) => {
  await updateUserDoc(uid, { status: 'rejected' });
};

// ─── ASSIGNMENT OPERATIONS ────────────────────────────────────────────────────

export const createAssignment = async (data) => {
  const assignments = getCollection('assignhub_assignments');
  const id = 'asgn_' + Math.random().toString(36).substr(2, 9);
  assignments[id] = {
    id,
    ...data,
    createdAt: new Date().toISOString(),
  };
  setCollection('assignhub_assignments', assignments);
  return { id };
};

export const getAllAssignments = (callback) => {
  const run = () => {
    const assignments = Object.values(getCollection('assignhub_assignments'));
    const sorted = assignments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    callback(sorted);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const getAssignmentById = async (id) => {
  const assignments = getCollection('assignhub_assignments');
  return assignments[id] || null;
};

export const getAssignmentsForStudent = (studentId, callback) => {
  const run = () => {
    const assignments = Object.values(getCollection('assignhub_assignments'));
    const sorted = assignments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const filtered = sorted.filter(
      (a) =>
        a.assignedTo === 'all' ||
        (Array.isArray(a.assignedTo) && a.assignedTo.includes(studentId))
    );
    callback(filtered);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const deleteAssignment = async (id) => {
  const assignments = getCollection('assignhub_assignments');
  delete assignments[id];
  setCollection('assignhub_assignments', assignments);
};

export const updateAssignment = async (id, data) => {
  const assignments = getCollection('assignhub_assignments');
  if (assignments[id]) {
    assignments[id] = { ...assignments[id], ...data };
    setCollection('assignhub_assignments', assignments);
  }
};

// ─── SUBMISSION OPERATIONS ────────────────────────────────────────────────────

export const submitAssignment = async (data) => {
  const submissions = getCollection('assignhub_submissions');
  const id = 'subm_' + Math.random().toString(36).substr(2, 9);
  submissions[id] = {
    id,
    ...data,
    submittedAt: new Date().toISOString(),
  };
  setCollection('assignhub_submissions', submissions);
  return { id };
};

export const getSubmissionsForAssignment = (assignmentId, callback) => {
  const run = () => {
    const submissions = Object.values(getCollection('assignhub_submissions'));
    const filtered = submissions.filter((s) => s.assignmentId === assignmentId);
    callback(filtered);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const getSubmissionByStudent = async (assignmentId, studentId) => {
  const submissions = Object.values(getCollection('assignhub_submissions'));
  const match = submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
  return match || null;
};

export const getAllSubmissions = (callback) => {
  const run = () => {
    const submissions = Object.values(getCollection('assignhub_submissions'));
    const sorted = submissions.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    callback(sorted);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const getSubmissionsForStudent = (studentId, callback) => {
  const run = () => {
    const submissions = Object.values(getCollection('assignhub_submissions'));
    const filtered = submissions.filter((s) => s.studentId === studentId);
    callback(filtered);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};


// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

export const createNotification = async (data) => {
  const notifications = getCollection('assignhub_notifications');
  const id = 'notif_' + Math.random().toString(36).substr(2, 9);
  notifications[id] = {
    id,
    ...data,
    createdAt: new Date().toISOString(),
    read: false,
  };
  setCollection('assignhub_notifications', notifications);
  return { id };
};

export const getNotificationsForUser = (userId, callback) => {
  const run = () => {
    const notifications = Object.values(getCollection('assignhub_notifications'));
    const filtered = notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    callback(filtered);
  };
  listeners.push(run);
  run();
  return () => {
    listeners = listeners.filter((l) => l !== run);
  };
};

export const markNotificationRead = async (id) => {
  const notifications = getCollection('assignhub_notifications');
  if (notifications[id]) {
    notifications[id].read = true;
    setCollection('assignhub_notifications', notifications);
  }
};

// ─── ADMIN CHECK ──────────────────────────────────────────────────────────────

export const checkAdminExists = async () => {
  const users = Object.values(getCollection('assignhub_users'));
  return users.some((u) => u.role === 'admin');
};


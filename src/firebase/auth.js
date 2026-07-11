let authListeners = [];

const getCurrentUser = () => {
  try {
    const val = localStorage.getItem('assignhub_current_user');
    return val ? JSON.parse(val) : null;
  } catch (e) {
    return null;
  }
};

const notifyAuthChange = (user) => {
  authListeners.forEach((cb) => {
    try {
      cb(user);
    } catch (e) {
      console.error('Auth callback failed:', e);
    }
  });
};

export const registerUser = async (email, password) => {
  const users = JSON.parse(localStorage.getItem('assignhub_auth_users') || '{}');
  if (users[email.toLowerCase()]) {
    throw new Error('auth/email-already-in-use');
  }
  const uid = 'uid_' + Math.random().toString(36).substr(2, 9);
  users[email.toLowerCase()] = { uid, email, password };
  localStorage.setItem('assignhub_auth_users', JSON.stringify(users));

  const currentUser = { uid, email };
  localStorage.setItem('assignhub_current_user', JSON.stringify(currentUser));
  notifyAuthChange(currentUser);

  return { user: currentUser };
};

export const registerAdmin = async (email, password) => {
  const users = JSON.parse(localStorage.getItem('assignhub_auth_users') || '{}');
  // Reuse existing UID if the admin email is already registered, otherwise create new
  const uid = users[email.toLowerCase()]?.uid || 'uid_' + Math.random().toString(36).substr(2, 9);
  users[email.toLowerCase()] = { uid, email, password };
  localStorage.setItem('assignhub_auth_users', JSON.stringify(users));

  const currentUser = { uid, email };
  localStorage.setItem('assignhub_current_user', JSON.stringify(currentUser));
  notifyAuthChange(currentUser);

  return { user: currentUser };
};

export const loginUser = async (email, password) => {
  const users = JSON.parse(localStorage.getItem('assignhub_auth_users') || '{}');
  const user = users[email.toLowerCase()];
  if (!user || user.password !== password) {
    throw new Error('auth/invalid-credential');
  }

  const currentUser = { uid: user.uid, email: user.email };
  localStorage.setItem('assignhub_current_user', JSON.stringify(currentUser));
  notifyAuthChange(currentUser);

  return { user: currentUser };
};

export const logoutUser = async () => {
  localStorage.removeItem('assignhub_current_user');
  notifyAuthChange(null);
  return Promise.resolve();
};

export const onAuthChange = (callback) => {
  authListeners.push(callback);
  const currentUser = getCurrentUser();
  setTimeout(() => callback(currentUser), 0);

  return () => {
    authListeners = authListeners.filter((l) => l !== callback);
  };
};


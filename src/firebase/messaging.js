export const requestNotificationPermission = async (userId) => {
  try {
    if (!('Notification' in window)) return null;
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const token = 'mock_fcm_token_' + Math.random().toString(36).substr(2, 9);
    if (token && userId) {
      const { updateUserDoc } = await import('./firestore');
      await updateUserDoc(userId, { fcmToken: token });
    }
    return token;
  } catch (error) {
    console.error('FCM token error:', error);
    return null;
  }
};

export const onForegroundMessage = async (callback) => {
  return () => {};
};


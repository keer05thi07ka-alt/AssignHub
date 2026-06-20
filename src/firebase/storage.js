/**
 * Upload a file with progress callback
 * @param {File} file
 * @param {string} path - storage path e.g. 'assignments/filename.pdf'
 * @param {function} onProgress - (percent) => void
 * @returns {Promise<string>} download URL (base64 Data URL)
 */
export const uploadFile = (file, path, onProgress) => {
  return new Promise((resolve) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      if (onProgress) onProgress(Math.min(progress, 100));

      if (progress >= 100) {
        clearInterval(interval);

        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.onerror = () => {
          // Fallback to placeholder if FileReader fails
          resolve(`https://placehold.co/600x400?text=${encodeURIComponent(file.name)}`);
        };
        reader.readAsDataURL(file);
      }
    }, 100);
  });
};

export const deleteFile = async (url) => {
  return Promise.resolve();
};


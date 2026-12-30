// Ye app.json ke upar merge hota hai
module.exports = ({ config }) => {
  const prod = process.env.EAS_BUILD_PROFILE === 'production';
  const blocked = ['READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE', 'MANAGE_EXTERNAL_STORAGE',
    'READ_MEDIA_IMAGES', 'READ_MEDIA_VIDEO', 'CAMERA', 'POST_NOTIFICATIONS'];
  // Dev build ko Metro ke liye INTERNET chahiye, is liye sirf production mein block
  if (prod) blocked.push('INTERNET', 'SYSTEM_ALERT_WINDOW');
  return {
    ...config,
    userInterfaceStyle: 'automatic',
    android: { ...config.android, blockedPermissions: blocked.map((p) => `android.permission.${p}`) },
  };
};
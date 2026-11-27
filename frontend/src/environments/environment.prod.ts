export const environment = {
  production: true,
  // When your Render backend is deployed, replace this with your Render service URL:
  // e.g., 'https://hospital-admin-backend.onrender.com/api'
  apiUrl: (window as any).__CLINIC_API_URL__ || 'https://hospital-admin-backend.onrender.com/api'
};

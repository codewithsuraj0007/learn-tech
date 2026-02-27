/**
 * Centralized API Configuration for LearnTech
 * Production-ready configuration with environment variables
 */

// API Configuration
export const API_CONFIG = {
  // Base URLs from environment variables
  BASE_URL: import.meta.env.VITE_INSFORGE_BASE_URL || 'https://nh7umfyf.us-east.insforge.app',
  ANON_KEY: import.meta.env.VITE_INSFORGE_ANON_KEY || 'ik_16aca514aeade4119f91cab6cb46ca3a',
  
  // API Endpoints
  ENDPOINTS: {
    DATABASE: '/api/database',
    FUNCTIONS: '/functions',
    STORAGE: '/storage/v1',
    AUTH: '/auth/v1',
  },
  
  // Request configuration
  HEADERS: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${import.meta.env.VITE_INSFORGE_ANON_KEY || 'ik_16aca514aeade4119f91cab6cb46ca3a'}`,
  },
  
  // Environment info
  IS_DEVELOPMENT: import.meta.env.DEV,
  IS_PRODUCTION: import.meta.env.PROD,
};

// Helper function to get full API URL
export const getApiUrl = (endpoint: string, path?: string): string => {
  const baseUrl = API_CONFIG.BASE_URL;
  const fullPath = path ? `${endpoint}${path}` : endpoint;
  return `${baseUrl}${fullPath}`;
};

// Helper function to get authenticated headers
export const getAuthHeaders = (additionalHeaders?: Record<string, string>) => {
  return {
    ...API_CONFIG.HEADERS,
    ...additionalHeaders,
  };
};

// Export for easy importing
export default API_CONFIG;

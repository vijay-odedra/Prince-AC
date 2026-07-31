// API Helper for Prince AC Admin + ERP + CRM Backend

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Fetch wrapper for making authenticated API requests
 * @param {string} endpoint - API route (e.g. '/dashboard/stats' or 'dashboard/stats')
 * @param {Object} options - fetch options (method, body, headers, etc.)
 */
export async function fetchApi(endpoint, options = {}) {
    const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${BASE_URL}${formattedEndpoint}`;

    const token = localStorage.getItem('prince_ac_admin_token');

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };

    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
        config.body = JSON.stringify(options.body);
    }

    try {
        const response = await fetch(url, config);

        // Handle HTTP Statuses
        if (response.status === 401) {
            localStorage.removeItem('prince_ac_admin_token');
            localStorage.removeItem('prince_ac_admin_user');
            window.dispatchEvent(new Event('unauthorized_admin_access'));
            return {
                success: false,
                message: 'Session expired or invalid credentials. Please log in again.',
                data: null,
                status: 401,
            };
        }

        if (response.status === 403) {
            return {
                success: false,
                message: 'Access Denied: You do not have permission to perform this action.',
                data: null,
                status: 403,
            };
        }

        const json = await response.json();

        // Standardize response format: { success, message, data }
        return {
            success: json.success ?? response.ok,
            message: json.message || (response.ok ? 'Success' : 'Request failed'),
            data: json.data !== undefined ? json.data : json,
            status: response.status,
        };
    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error);
        return {
            success: false,
            message: error.message || 'Unable to connect to backend server. Please check connection.',
            data: null,
            status: 500,
        };
    }
}

export const api = {
    get: (endpoint, options = {}) => fetchApi(endpoint, { method: 'GET', ...options }),
    post: (endpoint, body, options = {}) => fetchApi(endpoint, { method: 'POST', body, ...options }),
    put: (endpoint, body, options = {}) => fetchApi(endpoint, { method: 'PUT', body, ...options }),
    delete: (endpoint, options = {}) => fetchApi(endpoint, { method: 'DELETE', ...options }),
};

export default api;

/**
 * Security utility to check if the user is accessing from localhost
 * This prevents admin access from external networks
 */

export const isLocalhost = () => {
    const hostname = window.location.hostname;

    // Check if accessing from localhost
    return (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname === '[::1]' || // IPv6 localhost
        hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/) // 127.0.0.0/8
    );
};

export const checkAdminAccess = () => {
    if (!isLocalhost()) {
        return {
            allowed: false,
            message: '🚫 Admin access is restricted to localhost only. Please access from the local machine.'
        };
    }

    return {
        allowed: true,
        message: '✅ Access granted'
    };
};

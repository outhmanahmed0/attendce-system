// Wrapper for Alipay/Hylid Bridge APIs
// Handles both real environment and browser mock

const isBrowser = typeof window !== 'undefined' && (!window.my || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Mock Data
const MOCK_LOCATION = { latitude: 24.7136, longitude: 46.6753 }; // Riyadh Mock
const COMPANY_LOCATION = { latitude: 24.7136, longitude: 46.6753 }; // Using same as mock for success test

export const alipay = {
    getAuthCode: () => {
        return new Promise((resolve, reject) => {
            if (isBrowser) {
                console.log('Using Mock getAuthCode');
                setTimeout(() => resolve({ authCode: 'mock_auth_code_123' }), 1000);
            } else {
                if (window.my && window.my.getAuthCode) {
                    window.my.getAuthCode({
                        scopes: ['auth_user'],
                        success: (res) => resolve(res),
                        fail: (err) => reject(err)
                    });
                } else {
                    reject(new Error('Bridge not found'));
                }
            }
        });
    },

    getLocation: () => {
        return new Promise((resolve, reject) => {
            if (isBrowser) {
                console.log('Using Mock getLocation');
                setTimeout(() => resolve(MOCK_LOCATION), 1000);
            } else {
                if (window.my && window.my.getLocation) {
                    window.my.getLocation({
                        success: (res) => resolve(res),
                        fail: (err) => reject(err)
                    });
                } else {
                    reject(new Error('Bridge not found'));
                }
            }
        });
    },

    scan: () => {
        return new Promise((resolve, reject) => {
            if (isBrowser) {
                console.log('Using Mock scan');
                setTimeout(() => resolve({ code: 'valid_company_qr_code' }), 1000);
            } else {
                if (window.my && window.my.scan) {
                    window.my.scan({
                        type: 'qr',
                        success: (res) => resolve(res),
                        fail: (err) => reject(err)
                    });
                } else {
                    reject(new Error('Bridge not found'));
                }
            }
        });
    },

    tradePay: (orderStr) => {
        return new Promise((resolve, reject) => {
            if (isBrowser) {
                console.log('Using Mock tradePay');
                setTimeout(() => resolve({ resultCode: '9000' }), 2000); // 9000 is success in Alipay
            } else {
                if (window.my && window.my.tradePay) {
                    window.my.tradePay({
                        orderStr: orderStr, // In real scenario this is a signed string
                        success: (res) => resolve(res),
                        fail: (err) => reject(err)
                    });
                } else {
                    reject(new Error('Bridge not found'));
                }
            }
        });
    }
};

// Helper: Calculate Distance (Haversine Formula)
export function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);  // deg2rad below
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c; // Distance in km
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180)
}

// Company Config
export const COMPANY_COORDS = COMPANY_LOCATION;
export const ALLOWED_RADIUS_KM = 0.5; // 500 meters

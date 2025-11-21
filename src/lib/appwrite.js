// Mock AuthService for demo mode (no real Appwrite auth)
// This app uses localStorage for demo authentication

const AuthService = {
    isDemoMode: () => true,

    getCurrentUser: async () => {
        const user = localStorage.getItem('demoUser');
        if (user) {
            return JSON.parse(user);
        }
        return null;
    },

    login: async (credentials) => {
        // Demo login - just store user in localStorage
        // Support both object { email, password } and separate parameters
        const email = credentials?.email || credentials;
        const password = credentials?.password;
        
        if (!email || typeof email !== 'string') {
            throw new Error('Email is required');
        }
        
        const user = {
            $id: 'demo-user-' + Date.now(),
            email: email,
            name: email.split('@')[0]
        };
        localStorage.setItem('demoUser', JSON.stringify(user));
        return user;
    },

    register: async (credentials, passwordParam, nameParam) => {
        // Demo register - support both object and separate parameters
        const email = credentials?.email || credentials;
        const password = credentials?.password || passwordParam;
        const name = credentials?.name || nameParam;
        
        if (!email || typeof email !== 'string') {
            throw new Error('Email is required');
        }
        
        const user = {
            $id: 'demo-user-' + Date.now(),
            email: email,
            name: name || email.split('@')[0]
        };
        localStorage.setItem('demoUser', JSON.stringify(user));
        return user;
    },

    logout: async () => {
        localStorage.removeItem('demoUser');
        return true;
    }
};

export { AuthService };

// auth.js - Fake backend với validation giống express-validator

const USERS_KEY = 'finfin_users';

// Helper lấy users từ localStorage
function getUsers() {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
}

// Helper lưu users
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Validation giống express-validator
function validateRegister(data) {
    const errors = [];

    if (!data.name || data.name.trim() === '') {
        errors.push({ param: 'name', msg: 'Tên không được để trống' });
    }

    if (!data.email || data.email.trim() === '') {
        errors.push({ param: 'email', msg: 'Email không được để trống' });
    } else if (!data.email.includes('@')) {
        errors.push({ param: 'email', msg: 'Email không hợp lệ' });
    }

    if (!data.password || data.password.length < 6) {
        errors.push({ param: 'password', msg: 'Password phải có ít nhất 6 ký tự' });
    }

    return errors;
}

// Register
export function registerUser(userData) {
    const errors = validateRegister(userData);
    if (errors.length > 0) {
        return { success: false, errors };
    }

    const users = getUsers();

    // Kiểm tra email đã tồn tại chưa
    if (users.some(u => u.email === userData.email)) {
        return { 
            success: false, 
            errors: [{ param: 'email', msg: 'Email này đã được sử dụng' }] 
        };
    }

    const newUser = {
        id: Date.now(),
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
        password: userData.password,   // Trong thực tế phải hash, nhưng demo thì thôi
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, user: newUser };
}

// Login
export function loginUser(identifier, password) {
    const users = getUsers();
    
    const user = users.find(u => 
        (u.email === identifier.toLowerCase() || u.name === identifier) && 
        u.password === password
    );

    if (!user) {
        return { success: false, message: 'Email/số điện thoại hoặc mật khẩu không đúng' };
    }

    // Lưu thông tin đăng nhập
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    return { success: true, user };
}

// Check đã login chưa
export function isLoggedIn() {
    return !!localStorage.getItem('currentUser');
}

export function logout() {
    localStorage.removeItem('currentUser');
}
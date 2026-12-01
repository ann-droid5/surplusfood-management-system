const USERS_KEY = 'freshsave_users_v1';
const SESSION_KEY = 'freshsave_session_v1';
export const ADMIN_ACCESS_CODE = 'BITEBOX-ADMIN-2026';

export const VENDOR_BUSINESS_TYPES = [
  'Bakery',
  'Restaurant',
  'Café',
  'Hotel',
  'Fast-Food Outlet',
  'Sweet Shop',
  'Other Food Business',
];

function sanitizeUser(user) {
  const { password: _removed, ...safeUser } = user;
  return safeUser;
}

export function getStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getSafeStoredUsers() {
  return getStoredUsers().map(sanitizeUser);
}

export function registerUser(payload) {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const existingUsers = getStoredUsers();

  if (existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return {
      ok: false,
      error: 'An account with this email address already exists. Please sign in.',
    };
  }

  const allowedRoles = ['customer', 'partner', 'admin'];
  const role = allowedRoles.includes(payload.role) ? payload.role : 'customer';

  if (role === 'admin' && payload.adminCode?.trim() !== ADMIN_ACCESS_CODE) {
    return {
      ok: false,
      error: 'Invalid Admin Authorization Code. Access denied.',
    };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    role,
    fullName: payload.fullName.trim(),
    email: normalizedEmail,
    phone: payload.phone.trim(),
    password: payload.password,
    createdAt: new Date().toISOString(),
    ...(role === 'partner'
      ? {
          businessName: payload.businessName.trim(),
          vendorType: payload.vendorType,
          vendorLocation: payload.vendorLocation.trim(),
          vendorBio:
            payload.vendorBio.trim() ||
            `Local ${payload.vendorType.toLowerCase()} offering daily surplus food for self-pickup.`,
          vendorStatus: 'Approved',
        }
      : {}),
  };

  try {
    const raw = localStorage.getItem(USERS_KEY);
    const customUsers = raw ? JSON.parse(raw) : [];
    customUsers.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(customUsers));

    const safeUser = sanitizeUser(newUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return { ok: true, user: safeUser };
  } catch {
    return {
      ok: false,
      error: 'Unable to save registration locally. Please check browser storage settings.',
    };
  }
}

export function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getStoredUsers();
  const matched = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!matched) {
    return {
      ok: false,
      error: 'Invalid email or password. Please register first.',
    };
  }

  const safeUser = sanitizeUser(matched);
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  } catch {
    // Ignore storage write error and return in-memory session
  }
  return { ok: true, user: safeUser };
}

export function updateUserProfile(userId, updates) {
  try {
    const users = getStoredUsers();
    let updatedSafe = null;
    const nextUsers = users.map((user) => {
      if (user.id !== userId) return user;
      const merged = { ...user, ...updates };
      updatedSafe = sanitizeUser(merged);
      return merged;
    });

    if (!updatedSafe) {
      return { ok: false, error: 'Account not found.' };
    }

    localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
    const active = getActiveSession();
    if (active && active.id === userId) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSafe));
    }
    return { ok: true, user: updatedSafe };
  } catch {
    return { ok: false, error: 'Unable to save profile changes locally.' };
  }
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logoutUser() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

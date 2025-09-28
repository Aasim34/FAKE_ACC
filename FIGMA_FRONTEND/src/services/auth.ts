// Authentication service for managing user credentials and sessions

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface StoredUser extends User {
  password: string; // In a real app, this would be hashed
  createdAt: string;
}

export interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
}

export interface RegisterResult {
  success: boolean;
  user?: User;
  error?: string;
}

const USERS_KEY = 'spam_detector_users';
const CURRENT_USER_KEY = 'spam_detector_current_user';
const REMEMBER_USER_KEY = 'spam_detector_remember_user';

// Simple password validation
const validatePassword = (password: string): string | null => {
  if (password.length < 6) {
    return 'Password must be at least 6 characters long';
  }
  return null;
};

// Simple email validation
const validateEmail = (email: string): string | null => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};

// Get all stored users from localStorage
const getStoredUsers = (): StoredUser[] => {
  try {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error('Error reading users from localStorage:', error);
    return [];
  }
};

// Save users to localStorage
const saveUsers = (users: StoredUser[]): void => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users to localStorage:', error);
  }
};

// Generate a simple user ID
const generateUserId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// Register a new user
export const registerUser = async (username: string, email: string, password: string): Promise<RegisterResult> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Validate inputs
  if (!username.trim()) {
    return { success: false, error: 'Username is required' };
  }

  if (username.length < 3) {
    return { success: false, error: 'Username must be at least 3 characters long' };
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return { success: false, error: emailError };
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return { success: false, error: passwordError };
  }

  // Get existing users
  const users = getStoredUsers();

  // Check if username already exists
  if (users.some(user => user.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, error: 'Username already exists' };
  }

  // Check if email already exists
  if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'Email already exists' };
  }

  // Create new user
  const newUser: StoredUser = {
    id: generateUserId(),
    username: username.trim(),
    email: email.toLowerCase().trim(),
    password: password, // In a real app, this should be hashed
    createdAt: new Date().toISOString()
  };

  // Save user
  users.push(newUser);
  saveUsers(users);

  // Return user without password
  const { password: _, ...userWithoutPassword } = newUser;
  return {
    success: true,
    user: userWithoutPassword
  };
};

// Login user
export const loginUser = async (email: string, password: string): Promise<LoginResult> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Validate inputs
  const emailError = validateEmail(email);
  if (emailError) {
    return { success: false, error: emailError };
  }

  if (!password) {
    return { success: false, error: 'Password is required' };
  }

  // Get stored users
  const users = getStoredUsers();

  // Find user by email
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  // Check password (in a real app, compare with hashed password)
  if (user.password !== password) {
    return { success: false, error: 'Invalid email or password' };
  }

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return {
    success: true,
    user: userWithoutPassword
  };
};

// Save current user session
export const saveCurrentUser = (user: User, remember: boolean = false): void => {
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    
    if (remember) {
      localStorage.setItem(REMEMBER_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(REMEMBER_USER_KEY);
    }
  } catch (error) {
    console.error('Error saving current user:', error);
  }
};

// Get current user session
export const getCurrentUser = (): User | null => {
  try {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error reading current user:', error);
    return null;
  }
};

// Get remembered user (for auto-login)
export const getRememberedUser = (): User | null => {
  try {
    const user = localStorage.getItem(REMEMBER_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error reading remembered user:', error);
    return null;
  }
};

// Logout user
export const logoutUser = (): void => {
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
    // Keep remembered user if it exists
  } catch (error) {
    console.error('Error during logout:', error);
  }
};

// Clear all user data (for development/testing)
export const clearAllUserData = (): void => {
  try {
    localStorage.removeItem(USERS_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(REMEMBER_USER_KEY);
  } catch (error) {
    console.error('Error clearing user data:', error);
  }
};

// Get all users (for development/testing)
export const getAllUsers = (): StoredUser[] => {
  return getStoredUsers();
};
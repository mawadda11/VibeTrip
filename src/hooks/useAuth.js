import { useContext } from 'react';
import { AuthContext } from '../context/authContext';

/**
 * Returns the auth state and actions from AuthProvider:
 * { user, authLoading, isFirebaseConfigured, register, login, logout, updateName }
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}

import { createContext } from 'react';

/** Holds the signed-in user and auth status. Use it through the useAuth() hook. */
export const AuthContext = createContext(null);

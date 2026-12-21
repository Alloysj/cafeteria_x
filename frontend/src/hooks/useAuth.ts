import { useContext } from 'react';
import { AuthContext } from '../context/auth-state';
export default function useAuth() {
  const state = useContext(AuthContext);
  if (!state) throw new Error('useAuth requires AuthProvider');
  return state;
}

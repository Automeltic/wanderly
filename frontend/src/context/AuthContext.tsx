import React, { createContext, useReducer, useEffect, useCallback, type ReactNode } from 'react';
import { useMutation } from '@apollo/client';
import { LOGIN_MUTATION, SIGNUP_MUTATION } from '@/graphql/mutations';

interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

type AuthAction =
  | { type: 'SET_USER'; payload: { user: User; token: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'RESTORE_SESSION'; payload: { user: User; token: string } };

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'RESTORE_SESSION':
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const [loginMutation] = useMutation(LOGIN_MUTATION);
  const [signupMutation] = useMutation(SIGNUP_MUTATION);

  useEffect(() => {
    const token = localStorage.getItem('wanderly_token');
    const userStr = localStorage.getItem('wanderly_user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        dispatch({ type: 'RESTORE_SESSION', payload: { user, token } });
      } catch {
        localStorage.removeItem('wanderly_token');
        localStorage.removeItem('wanderly_user');
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await loginMutation({ variables: { email, password } });
      const { user, token } = data.login;
      localStorage.setItem('wanderly_token', token);
      localStorage.setItem('wanderly_user', JSON.stringify(user));
      dispatch({ type: 'SET_USER', payload: { user, token } });
    },
    [loginMutation]
  );

  const signup = useCallback(
    async (email: string, password: string, displayName: string) => {
      const { data } = await signupMutation({
        variables: { email, password, displayName },
      });
      const { user, token } = data.signup;
      localStorage.setItem('wanderly_token', token);
      localStorage.setItem('wanderly_user', JSON.stringify(user));
      dispatch({ type: 'SET_USER', payload: { user, token } });
    },
    [signupMutation]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('wanderly_token');
    localStorage.removeItem('wanderly_user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const updateUser = useCallback((user: User) => {
    localStorage.setItem('wanderly_user', JSON.stringify(user));
    dispatch({ type: 'SET_USER', payload: { user, token: localStorage.getItem('wanderly_token') || '' } });
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...state, login, signup, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

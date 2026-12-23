import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import api, { authAPI } from "../services/api";
import type { User } from "../services/api";

type ContextValue = {
  user: User | null;
  isAuthenticated: boolean
  loading: boolean
  signup: (username: string, password: string) => Promise<void>
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}
const AuthContext = createContext<ContextValue>({
  user: null,
  isAuthenticated: false,
  loading: false,
  login: async () => {},   
  signup: async () => {},  
  logout: async () => {},
})




export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true);


  // session expired: forget it, ProtectedRoute then sends the user to login
  useEffect(() => {
    const id = api.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem("token")
        setUser(null)
      }
      return Promise.reject(error)
    })
    return () => api.interceptors.response.eject(id)
  }, []);

  //auth useeffect
  useEffect(() => {
    let retry: number | undefined
    const restoreUser = async () => {
      if (!localStorage.getItem("token")) {
        setLoading(false)
        return
      }
      try {
        const data = await authAPI.verify()
        setUser(data.user)
        setLoading(false)
      } catch {
        // a 401 has cleared the token, anything else is the network or server: keep trying
        if (localStorage.getItem("token")) retry = window.setTimeout(restoreUser, 5000)
        else setLoading(false)
      }
    }
    restoreUser()
    return () => window.clearTimeout(retry)
  }, []);

 
  const login = async (username: string, password: string): Promise<void> => {
    const res = await authAPI.login(username,password);
    setUser(res.user)
    localStorage.setItem("token", res.token);
  }
  const signup = async (username: string, password: string): Promise<void> => {
    const res = await authAPI.signup(username,password);
    setUser(res.user)
    localStorage.setItem("token",res.token)
  }

  const logout = async (): Promise<void> => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error(error)
    } finally {
      localStorage.removeItem("token")
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{ login, signup, logout, isAuthenticated: user !== null, loading, user
       }}>
      {children}
    </AuthContext.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}


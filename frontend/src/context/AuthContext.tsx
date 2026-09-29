import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authAPI } from "../services/api";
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


  //auth useeffect
  useEffect(() => {
    const restoreUser = async () => {
      const token = localStorage.getItem("token")
      if (!token) {
        setUser(null)
        setLoading(false)
        return  
      }
      try {
        const data = await authAPI.verify()
        setUser(data.user)
      } catch {
        localStorage.removeItem("token")
      } finally {
        setLoading(false)
      }
    }
    restoreUser()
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


import React, { createContext, useContext, useState } from 'react'
import { currentUser as mockUser } from '../data/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('shopsphere_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = (email, password) => {
    // mock login: accept any email/password, if admin email -> admin else customer
    const isAdmin = email.toLowerCase().includes('admin')
    const mock = isAdmin ? { user_id: 1, email, full_name: 'Admin User', role: 'admin' } : { ...mockUser, email }
    setUser(mock)
    localStorage.setItem('shopsphere_user', JSON.stringify(mock))
    return mock
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('shopsphere_user')
  }

  const register = (data) => {
    const newUser = { user_id: Date.now(), email: data.email, full_name: data.full_name, role: 'customer' }
    setUser(newUser)
    localStorage.setItem('shopsphere_user', JSON.stringify(newUser))
    return newUser
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, register, isAuthenticated: !!user, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}

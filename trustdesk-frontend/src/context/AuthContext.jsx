
import {
  createContext,
  useContext,
  useState,
} from "react";

import {
  customerLogin,
  employeeLogin,
} from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("access_token")
  );

  const [loading, setLoading] = useState(false);

  const login = async (credentials, userType) => {
    setLoading(true);

    try {
      const response =
        userType === "customer"
          ? await customerLogin(credentials)
          : await employeeLogin(credentials);

      const { user: userData, token: tokenData } = response;

      const authenticatedUser = {
        ...userData,
        user_type: tokenData.user_type,
      };

      localStorage.setItem(
        "access_token",
        tokenData.access_token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(authenticatedUser)
      );

      setToken(tokenData.access_token);
      setUser(authenticatedUser);

      return authenticatedUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}

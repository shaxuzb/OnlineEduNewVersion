import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import * as SecureStore from "expo-secure-store";
import { isAxiosError } from "axios";
import { AuthToken, AuthUserData, UserSubscription } from "@/src/types";
import { subscribeToAuthInvalidation } from "@/src/services/api/AxiosService";
import { authService } from "@/src/services/auth/authService";
import { queryClient } from "@/src/utils/helpers/queryClient";
import { nextPaint } from "@/src/utils/helpers/nextPaint";
import { useQuery } from "@tanstack/react-query";
interface AuthContextType {
  user: AuthUserData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLoginLoading: boolean;
  /** The app's screens are being replaced by the login screen. */
  isLoggingOut: boolean;
  refetchPlan: () => void;
  plan: UserSubscription | null;
  login: (
    email: string,
    password: string,
  ) => Promise<boolean | { status: number }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const AUTH_TOKEN_SESSION = "session";

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [user, setUser] = useState<AuthUserData | null>(null);
  const isAuthenticated = !!user;

  const { data: plan, refetch } = useQuery<UserSubscription>({
    queryKey: ["current-plan", user?.id],
    queryFn: authService.getCurrentPlan,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const checkAuthStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const session = await SecureStore.getItemAsync(AUTH_TOKEN_SESSION);
      if (!session) {
        setUser(null);
        return;
      }
      const data = JSON.parse(session) as AuthToken | null;
      setUser(data?.user ?? null);
    } catch (error) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  useEffect(
    () =>
      subscribeToAuthInvalidation(() => {
        queryClient.clear();
        setUser(null);
      }),
    [],
  );

  const login = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<boolean | { status: number }> => {
      setIsLoginLoading(true);
      try {
        const data = await authService.login(email, password);
        if (data) {
          await SecureStore.setItemAsync(
            AUTH_TOKEN_SESSION,
            JSON.stringify(data),
          );
          setUser(data.user);
          return true;
        }
        return false;
      } catch (error) {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        if (typeof status === "number") {
          return { status };
        }
        return false;
      } finally {
        setIsLoginLoading(false);
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      // The cover appears first: swapping all the screens holds up the thread.
      await nextPaint();
      await SecureStore.deleteItemAsync(AUTH_TOKEN_SESSION);
      queryClient.clear();
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoggingOut(false);
    }
  }, []);

  const refetchPlan = useCallback(() => {
    void refetch();
  }, [refetch]);

  const value: AuthContextType = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      plan: plan || null,
      isLoginLoading,
      isLoggingOut,
      login,
      logout,
      refetchPlan,
    }),
    [
      isAuthenticated,
      isLoading,
      isLoginLoading,
      isLoggingOut,
      login,
      logout,
      plan,
      refetchPlan,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

import { useMemo } from "react";
import { isAdminRole } from "@/src/utils/roles";
import { useAuth } from "@/src/context/AuthContext";

export const useSession = () => {
  const { user } = useAuth();
  const isSuperAdmin = useMemo(() => user?.role === "superadmin", [user?.role]);

  /** Answers the students in the chat. */
  const isAdmin = isAdminRole(user?.role);

  return { isSuperAdmin, isAdmin };
};

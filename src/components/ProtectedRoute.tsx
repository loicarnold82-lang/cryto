import { ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useUserContext } from "@/context/AuthProvider";
import AnimatedLogo from "./Logo";

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute = ({
  children,
  requireAdmin = false,
}: ProtectedRouteProps) => {
  const { user, isLoading, isAuthenticated } = useUserContext();
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const [adminLoading, setAdminLoading] = useState(requireAdmin);

  const { pathname } = useLocation();

  if (isLoading) {
    return <AnimatedLogo />;
  }

  if (
    !isAuthenticated 
  ) {
    return navigate("/landing");
  }

  return <>{children}</>;
};

export default ProtectedRoute;

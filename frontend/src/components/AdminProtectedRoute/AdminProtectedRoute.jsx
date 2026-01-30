import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAuthStorage } from '../../utils/authStorage';
import useNoCache from '../../hooks/useNoCache';

/**
 * Component that protects admin routes from unauthorized access
 * Prevents access via back button after logout
 */
const AdminProtectedRoute = ({ children }) => {
  const navigate = useNavigate();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Apply cache prevention and back button protection
  useNoCache();

  useEffect(() => {
    let isMounted = true;
    
    const checkAdminAuth = async () => {
      try {
        const authData = adminAuthStorage.getAuth();
        
        if (!authData.isAuthenticated || !authData.token) {
          if (isMounted) {
            console.log('🔒 AdminProtectedRoute: Admin not authenticated, redirecting to login');
            setIsAuthenticated(false);
            setIsVerifying(false);
            navigate('/admin/login', { replace: true });
          }
          return;
        }

        // Verify token is still valid with backend
        try {
          const response = await fetch('http://localhost:5000/api/admin/auth/verify', {
            headers: {
              'Authorization': `Bearer ${authData.token}`
            }
          });

          if (!response.ok) {
            if (isMounted) {
              console.log('🔒 AdminProtectedRoute: Token invalid, clearing auth and redirecting');
              adminAuthStorage.clearAuth();
              setIsAuthenticated(false);
              setIsVerifying(false);
              navigate('/admin/login', { replace: true });
            }
            return;
          }

          if (isMounted) {
            setIsAuthenticated(true);
            setIsVerifying(false);
          }
        } catch (error) {
          if (isMounted) {
            console.log('🔒 AdminProtectedRoute: Token verification failed, redirecting');
            adminAuthStorage.clearAuth();
            setIsAuthenticated(false);
            setIsVerifying(false);
            navigate('/admin/login', { replace: true });
          }
          return;
        }
      } catch (error) {
        if (isMounted) {
          console.error('🔒 AdminProtectedRoute: Error in auth check:', error);
          setIsAuthenticated(false);
          setIsVerifying(false);
          navigate('/admin/login', { replace: true });
        }
      }
    };

    checkAdminAuth();

    // Cleanup function to prevent state updates if component unmounts
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // Show loading state while verifying
  if (isVerifying) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '16px',
        color: '#666'
      }}>
        Verifying authentication...
      </div>
    );
  }

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return children;
};

export default AdminProtectedRoute;

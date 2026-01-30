import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAuthStorage } from '../../utils/authStorage';

/**
 * Component that redirects authenticated admin users to the admin dashboard
 * Prevents admins from accessing regular user pages
 */
const AdminRedirect = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminAuth = () => {
      const authData = adminAuthStorage.getAuth();
      
      if (authData.isAuthenticated) {
        console.log('🔒 Admin user detected, redirecting to admin dashboard');
        navigate('/admin/dashboard', { replace: true });
        return;
      }
    };

    checkAdminAuth();
  }, [navigate]);

  return children;
};

export default AdminRedirect;

// pages/index.js  –  Root redirect to dashboard
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { authService } from '../services/authService';

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    router.replace(authService.isAuthenticated() ? '/dashboard' : '/login');
  }, []);
  return null;
}

'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SocialLoginPage } from "@/components/social-login-page"

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  return <SocialLoginPage />;
}

'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    // URL에서 토큰 추출
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const error = urlParams.get('error');

    if (token) {
      // 토큰을 로컬스토리지에 저장
      localStorage.setItem('token', token);
      // 메인 페이지로 리다이렉트 (alert 제거)
      router.replace('/dashboard');
    } else if (error) {
      alert(`로그인 오류: ${error}`);
      router.push('/');
    } else {
      // 토큰이 없으면 메인 페이지로
      router.push('/');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">로그인 처리 중...</h1>
        <p>잠시만 기다려주세요.</p>
      </div>
    </div>
  );
}

'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()

  useEffect(() => {
    // URL에서 토큰 추출
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const error = urlParams.get('error');

    if (token) {
      // 토큰을 로컬스토리지에 저장
      localStorage.setItem('token', token);
      // 메인 페이지로 리다이렉트
      router.replace('/dashboard');
    } else if (error) {
      // 에러가 있으면 나중에 표시
    }
  }, [router]);

  const handleGoogleLogin = () => {
    const backendBase = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
    window.location.href = `${backendBase}/auth/google`;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      {/* Decorative background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-gradient-to-br from-accent/8 to-transparent blur-3xl" />
        <div className="absolute bottom-1/4 left-0 h-80 w-80 rounded-full bg-gradient-to-tr from-accent/8 to-transparent blur-3xl" />
      </div>

      <Card className="w-full max-w-md border-border/50 bg-card/60 backdrop-blur-lg">
        <CardHeader className="space-y-6 text-center">
          <div className="flex justify-center">
            <div className="relative h-16 w-16">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/15 to-transparent rounded-full blur-lg" />
              <div className="relative h-full w-full rounded-full border border-accent/30 flex items-center justify-center bg-background/50">
                <span className="text-2xl">🥃</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-serif font-bold text-accent">환영합니다</h1>
            <CardDescription className="text-foreground/60">
              계정에 로그인하여 The Cask 시음 여정을 계속하세요
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            {/* Google Login */}
            <Button
              onClick={handleGoogleLogin}
              size="lg"
              className="w-full gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12"
            >
              Google로 계속하기
            </Button>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/30" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-3 text-foreground/50">또는</span>
              </div>
            </div>

            {/* Email Login */}
            <Button
              size="lg"
              variant="outline"
              className="w-full h-12 border-border/50 text-foreground hover:bg-card/50"
              disabled
            >
              이메일로 로그인 (준비 중)
            </Button>

            {/* Footer */}
            <p className="text-xs text-foreground/50 text-center leading-relaxed">
              로그인함으로써 당사의{' '}
              <a href="#" className="text-accent hover:text-accent/80 transition-colors">
                이용약관
              </a>
              {' '}및{' '}
              <a href="#" className="text-accent hover:text-accent/80 transition-colors">
                개인정보보호정책
              </a>
              에 동의합니다
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      router.push('/dashboard')
    }
  }, [router])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      {/* Decorative background - subtle dark aesthetic */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-gradient-to-br from-accent/5 to-transparent blur-3xl" />
        <div className="absolute bottom-1/4 left-0 h-80 w-80 rounded-full bg-gradient-to-tr from-accent/5 to-transparent blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(251,146,60,0.03),rgba(0,0,0,0))]" />
      </div>

      <div className="w-full max-w-md space-y-12 text-center">
        {/* Logo & Branding */}
        <div className="space-y-4">
          <div className="flex justify-center mb-4">
            <div className="relative h-20 w-20">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent rounded-full blur-lg" />
              <div className="relative h-full w-full rounded-full border border-accent/40 flex items-center justify-center bg-card/50 backdrop-blur-sm">
                <span className="text-3xl">🥃</span>
              </div>
            </div>
          </div>
          <h1 className="text-5xl font-serif font-bold text-accent">The Cask</h1>
          <p className="text-xs tracking-[0.15em] text-foreground/50 uppercase">시음 다이어리</p>
        </div>

        {/* Tagline */}
        <div className="space-y-4">
          <p className="text-lg leading-relaxed text-foreground/80">
            모든 The Cask의 순간을 발견하고, 기록하고, 음미하세요
          </p>
          <p className="text-sm text-foreground/50">
            지능형 검색과 개인 맞춤형 인사이트로 강화됨
          </p>
        </div>

        {/* CTA Button */}
        <Link href="/login" className="block">
          <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12 text-base">
            시작하기
          </Button>
        </Link>

        {/* Footer */}
        <div className="border-t border-border/30 pt-8 text-xs text-foreground/50 space-y-2">
          <p>프리미엄 The Cask 시음 경험</p>
          <p className="text-foreground/40">이용약관 & 개인정보보호정책</p>
        </div>
      </div>
    </div>
  )
}

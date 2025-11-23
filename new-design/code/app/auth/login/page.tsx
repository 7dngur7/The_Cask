'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'

export default function LoginPage() {
  const handleGoogleLogin = () => {
    window.location.href = '/dashboard'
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
            <h1 className="text-4xl font-serif font-bold text-accent">Welcome</h1>
            <CardDescription className="text-foreground/60">
              Sign in to continue your tasting journey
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
              Continue with Google
            </Button>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/30" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-3 text-foreground/50">Or</span>
              </div>
            </div>

            {/* Email Login */}
            <Button
              size="lg"
              variant="outline"
              className="w-full h-12 border-border/50 text-foreground hover:bg-card/50"
            >
              Email Sign In
            </Button>

            {/* Footer */}
            <p className="text-xs text-foreground/50 text-center leading-relaxed">
              By signing in, you agree to our{' '}
              <a href="#" className="text-accent hover:text-accent/80 transition-colors">
                Terms
              </a>
              {' '}and{' '}
              <a href="#" className="text-accent hover:text-accent/80 transition-colors">
                Privacy Policy
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

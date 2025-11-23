'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Header() {
  const pathname = usePathname()

  return (
    <header className="border-b border-border/30 bg-card/40 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="relative h-10 w-10">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent rounded-lg blur-md" />
              <div className="relative h-full w-full rounded-lg border border-accent/40 flex items-center justify-center bg-background/50 group-hover:border-accent/60 transition-colors">
                <span className="text-lg">🥃</span>
              </div>
            </div>
            <span className="hidden font-serif text-lg font-bold text-accent sm:inline group-hover:text-accent/90 transition-colors">Whiskey</span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden gap-8 md:flex">
            <NavLink href="/dashboard" active={pathname === '/dashboard'}>
              Dashboard
            </NavLink>
            <NavLink href="/my-tastings" active={pathname === '/my-tastings'}>
              My Tastings
            </NavLink>
            <NavLink href="/explore" active={pathname === '/explore'}>
              Explore
            </NavLink>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/tasting/new">
              <Button size="sm" className="gap-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                <span className="hidden sm:inline">New Tasting</span>
                <span className="sm:hidden">+</span>
              </Button>
            </Link>
            <Button size="sm" variant="ghost" className="text-foreground/70 hover:text-accent hover:bg-accent/10">
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors relative py-2 ${
        active
          ? 'text-accent'
          : 'text-foreground/70 hover:text-accent/80'
      } ${active ? 'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full' : ''}`}
    >
      {children}
    </Link>
  )
}

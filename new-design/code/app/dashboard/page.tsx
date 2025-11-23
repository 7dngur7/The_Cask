'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'

export default function DashboardPage() {
  const stats = [
    { label: 'Total Tastings', value: '24', icon: '📝' },
    { label: 'Average Rating', value: '4.2', icon: '⭐' },
    { label: 'Distilleries', value: '12', icon: '🏭' },
  ]

  const recentTastings = [
    {
      id: 1,
      name: 'Macallan 12',
      country: 'Scotland',
      rating: 4.5,
      date: '2024-11-15',
      notes: 'Rich vanilla notes with hints of oak and dried fruit...',
    },
    {
      id: 2,
      name: 'Woodford Reserve',
      country: 'USA',
      rating: 4.0,
      date: '2024-11-12',
      notes: 'Smooth bourbon with caramel and spice finish...',
    },
    {
      id: 3,
      name: 'Talisker 10',
      country: 'Scotland',
      rating: 4.3,
      date: '2024-11-10',
      notes: 'Peppery with sea spray and smoke characteristics...',
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-12 space-y-2">
          <h1 className="text-4xl font-serif font-bold text-foreground">Your Tasting Journey</h1>
          <p className="text-foreground/60">Explore your whiskey discoveries and experiences</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-12">
          <div className="grid gap-4 md:grid-cols-3">
            {stats.map((stat, idx) => (
              <Card key={idx} className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-300 hover:border-border/60">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-foreground/70 uppercase tracking-wide">
                      {stat.label}
                    </CardTitle>
                    <span className="text-3xl opacity-70">{stat.icon}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-serif font-bold text-accent">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="recent" className="mb-8">
          <TabsList className="grid w-full max-w-sm grid-cols-2 bg-card/50 border border-border/40">
            <TabsTrigger value="recent" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">Recent Tastings</TabsTrigger>
            <TabsTrigger value="search" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">AI Search</TabsTrigger>
          </TabsList>

          {/* Recent Tastings Tab */}
          <TabsContent value="recent" className="space-y-4 mt-6">
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
              {recentTastings.map((tasting) => (
                <Card 
                  key={tasting.id} 
                  className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 hover:border-accent/40 transition-all duration-300 cursor-pointer group"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <CardTitle className="text-lg text-accent group-hover:text-accent/90 transition-colors">{tasting.name}</CardTitle>
                        <CardDescription className="text-foreground/60">{tasting.country}</CardDescription>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl mb-1">⭐</div>
                        <div className="text-sm font-semibold text-accent">{tasting.rating}</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-foreground/70 line-clamp-2">{tasting.notes}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{tasting.date}</span>
                      <span className="text-accent/60">View Details →</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Link href="/my-tastings" className="block">
              <Button variant="outline" className="w-full border-border/50 text-foreground hover:bg-card/50">
                View All Tastings
              </Button>
            </Link>
          </TabsContent>

          {/* AI Search Tab */}
          <TabsContent value="search" className="space-y-4 mt-6">
            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">Intelligent Search</CardTitle>
                <CardDescription>Find whiskeys and get AI-powered insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80">Search Whiskey</label>
                  <input
                    type="text"
                    placeholder="Enter whiskey name, region, or flavor profile..."
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                  />
                </div>
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                  Search & Get Insights
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/tasting/new" className="block">
            <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 group">
              <span className="text-lg mr-2">📝</span>
              <span className="text-foreground/80 group-hover:text-accent transition-colors">Log New Tasting</span>
            </Button>
          </Link>
          <Link href="/my-tastings" className="block">
            <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 group">
              <span className="text-lg mr-2">📚</span>
              <span className="text-foreground/80 group-hover:text-accent transition-colors">My Collection</span>
            </Button>
          </Link>
          <Link href="/explore" className="block">
            <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 group">
              <span className="text-lg mr-2">🌍</span>
              <span className="text-foreground/80 group-hover:text-accent transition-colors">Explore</span>
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}

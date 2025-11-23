'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import Link from 'next/link'

export default function MyTastingsPage() {
  const tastings = [
    {
      id: 1,
      name: 'Macallan 12',
      region: 'Highlands, Scotland',
      abv: '43%',
      rating: 4.5,
      date: '2024-11-15',
      notes: 'Rich vanilla notes with hints of oak and dried fruit. A classic example of Speyside craftsmanship.',
      tags: ['smooth', 'fruity', 'oak'],
    },
    {
      id: 2,
      name: 'Woodford Reserve',
      region: 'Kentucky, USA',
      abv: '45.2%',
      rating: 4.0,
      date: '2024-11-12',
      notes: 'Smooth bourbon with caramel and spice finish. Well-balanced and approachable.',
      tags: ['sweet', 'spicy', 'bourbon'],
    },
    {
      id: 3,
      name: 'Talisker 10',
      region: 'Isle of Skye, Scotland',
      abv: '45.8%',
      rating: 4.3,
      date: '2024-11-10',
      notes: 'Peppery with sea spray and smoke characteristics. Distinctive and memorable.',
      tags: ['peaty', 'spicy', 'maritime'],
    },
    {
      id: 4,
      name: 'Buffalo Trace',
      region: 'Kentucky, USA',
      abv: '40%',
      rating: 4.1,
      date: '2024-11-08',
      notes: 'Balanced bourbon with vanilla, caramel, and oak notes. Great value proposition.',
      tags: ['affordable', 'balanced', 'bourbon'],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-serif font-bold text-foreground">My Tastings</h1>
            <p className="text-foreground/60">Your complete whiskey tasting collection</p>
          </div>
          <Link href="/tasting/new">
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
              Log New Tasting
            </Button>
          </Link>
        </div>

        {/* Tasting List */}
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
          {tastings.map((tasting) => (
            <Card 
              key={tasting.id} 
              className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 hover:border-accent/40 transition-all duration-300 cursor-pointer group"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-xl text-accent group-hover:text-accent/90 transition-colors">{tasting.name}</CardTitle>
                    <CardDescription className="text-foreground/60">{tasting.region}</CardDescription>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-3xl mb-1">⭐</div>
                    <div className="text-lg font-semibold text-accent">{tasting.rating}</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* ABV Info */}
                <div className="flex items-center gap-2 text-sm text-foreground/70">
                  <span className="inline-block px-2 py-1 bg-background/50 border border-border/50 rounded text-xs font-medium text-accent">
                    {tasting.abv} ABV
                  </span>
                  <span className="text-muted-foreground">{tasting.date}</span>
                </div>

                {/* Notes */}
                <p className="text-sm text-foreground/70 leading-relaxed">{tasting.notes}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {tasting.tags.map((tag) => (
                    <span key={tag} className="inline-block px-3 py-1 bg-accent/10 border border-accent/30 rounded-full text-xs font-medium text-accent">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action */}
                <Button variant="outline" className="w-full border-border/50 text-foreground hover:bg-accent/10 hover:border-accent/50">
                  View & Edit
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}

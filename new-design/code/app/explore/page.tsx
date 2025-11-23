'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import { useState } from 'react'

export default function ExplorePage() {
  const [searchTerm, setSearchTerm] = useState('')

  const whiskeys = [
    {
      id: 1,
      name: 'The Glenmorangie',
      region: 'Highlands',
      country: 'Scotland',
      style: 'Single Malt',
      rating: 4.4,
      description: 'One of Scotland\'s tallest stills creates a uniquely light and elegant whisky.',
      tags: ['smooth', 'fruity', 'vanilla'],
    },
    {
      id: 2,
      name: 'Yamazaki',
      region: 'Yamazaki',
      country: 'Japan',
      style: 'Single Malt',
      rating: 4.6,
      description: 'Japan\'s first malt whisky distillery producing exceptional quality spirits.',
      tags: ['sophisticated', 'oak', 'spicy'],
    },
    {
      id: 3,
      name: 'Redbreast 12',
      region: 'Dublin',
      country: 'Ireland',
      style: 'Pot Still',
      rating: 4.3,
      description: 'A legendary Irish whiskey with rich, complex flavors and exceptional smoothness.',
      tags: ['rich', 'creamy', 'spice'],
    },
    {
      id: 4,
      name: 'Maker\'s Mark',
      region: 'Kentucky',
      country: 'USA',
      style: 'Bourbon',
      rating: 4.2,
      description: 'Wheated bourbon known for its smooth, approachable character and distinctive brand.',
      tags: ['smooth', 'sweet', 'accessible'],
    },
    {
      id: 5,
      name: 'Highland Park 12',
      region: 'Orkney',
      country: 'Scotland',
      style: 'Single Malt',
      rating: 4.5,
      description: 'A perfect balance of peat, sherry, and maritime influence from northern Scotland.',
      tags: ['balanced', 'peaty', 'sweet'],
    },
    {
      id: 6,
      name: 'Jameson',
      region: 'Dublin',
      country: 'Ireland',
      style: 'Blended',
      rating: 4.0,
      description: 'The world\'s best-selling Irish whiskey, known for its smooth triple distillation.',
      tags: ['approachable', 'smooth', 'fruity'],
    },
  ]

  const filteredWhiskeys = whiskeys.filter(whiskey =>
    whiskey.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    whiskey.region.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 space-y-4">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">Explore Whiskeys</h1>
            <p className="text-foreground/60">Discover renowned distilleries and exceptional spirits from around the world</p>
          </div>

          {/* Search */}
          <div className="flex gap-3">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or region..."
              className="flex-1 px-4 py-3 bg-card/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
            />
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
              Search
            </Button>
          </div>
        </div>

        {/* Whiskey Grid */}
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {filteredWhiskeys.map((whiskey) => (
            <Card
              key={whiskey.id}
              className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 hover:border-accent/40 transition-all duration-300 cursor-pointer group flex flex-col"
            >
              <CardHeader className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-2xl text-accent group-hover:text-accent/90 transition-colors">
                      {whiskey.name}
                    </CardTitle>
                    <CardDescription className="text-foreground/60">
                      {whiskey.region}, {whiskey.country}
                    </CardDescription>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-3xl mb-1">⭐</div>
                    <div className="text-lg font-semibold text-accent">{whiskey.rating}</div>
                  </div>
                </div>

                {/* Style Badge */}
                <div>
                  <span className="inline-block px-3 py-1 bg-accent/10 border border-accent/30 rounded-full text-xs font-medium text-accent">
                    {whiskey.style}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 flex-1 flex flex-col">
                {/* Description */}
                <p className="text-sm text-foreground/70 leading-relaxed flex-1">
                  {whiskey.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {whiskey.tags.map((tag) => (
                    <span key={tag} className="inline-block px-2 py-1 bg-background/50 border border-border/50 rounded text-xs font-medium text-foreground/70">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action */}
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold mt-auto">
                  Add to Tastings
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredWhiskeys.length === 0 && (
          <div className="text-center py-12">
            <p className="text-foreground/60">No whiskeys found matching your search.</p>
          </div>
        )}
      </main>
    </div>
  )
}

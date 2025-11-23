'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import Link from 'next/link'
import { useState } from 'react'

export default function NewTastingPage() {
  const [formData, setFormData] = useState({
    name: '',
    region: '',
    abv: '',
    rating: 3,
    notes: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Form submitted:', formData)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 space-y-2">
          <h1 className="text-4xl font-serif font-bold text-foreground">Log New Tasting</h1>
          <p className="text-foreground/60">Document your whiskey experience</p>
        </div>

        <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl text-accent">Tasting Details</CardTitle>
            <CardDescription>Fill in the details of your whiskey tasting</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Whiskey Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-foreground/90">
                  Whiskey Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Macallan 12"
                  className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                  required
                />
              </div>

              {/* Region */}
              <div className="space-y-2">
                <label htmlFor="region" className="text-sm font-medium text-foreground/90">
                  Region / Country
                </label>
                <input
                  id="region"
                  name="region"
                  type="text"
                  value={formData.region}
                  onChange={handleChange}
                  placeholder="e.g., Highlands, Scotland"
                  className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                />
              </div>

              {/* ABV */}
              <div className="space-y-2">
                <label htmlFor="abv" className="text-sm font-medium text-foreground/90">
                  ABV (%)
                </label>
                <input
                  id="abv"
                  name="abv"
                  type="text"
                  value={formData.abv}
                  onChange={handleChange}
                  placeholder="e.g., 43%"
                  className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                />
              </div>

              {/* Rating */}
              <div className="space-y-2">
                <label htmlFor="rating" className="text-sm font-medium text-foreground/90">
                  Rating
                </label>
                <div className="flex items-center gap-4">
                  <input
                    id="rating"
                    name="rating"
                    type="range"
                    min="1"
                    max="5"
                    step="0.5"
                    value={formData.rating}
                    onChange={handleChange}
                    className="flex-1 h-2 bg-background/50 border border-border/50 rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                  <div className="flex items-center gap-1 min-w-fit">
                    <span className="text-2xl">⭐</span>
                    <span className="text-lg font-semibold text-accent w-8 text-center">{formData.rating}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <label htmlFor="notes" className="text-sm font-medium text-foreground/90">
                  Tasting Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Describe the flavor profile, aroma, finish, and any other observations..."
                  rows={6}
                  className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-6">
                <Button
                  type="submit"
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12"
                >
                  Save Tasting
                </Button>
                <Link href="/my-tastings" className="flex-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 border-border/50 text-foreground hover:bg-card/50"
                  >
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

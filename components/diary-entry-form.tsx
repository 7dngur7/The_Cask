"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Upload, MapPin, Star } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

export function DiaryEntryForm() {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [location, setLocation] = useState("")
  const [notes, setNotes] = useState("")

  // Mock AI generated tags
  const aiGeneratedTags = ["Peaty", "Sweet", "Smoky", "Complex"]

  const handleStarClick = (starRating: number) => {
    setRating(starRating)
  }

  const handleStarHover = (starRating: number) => {
    setHoveredRating(starRating)
  }

  const handleStarLeave = () => {
    setHoveredRating(0)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link
            href="/whisky/1"
            className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Whisky Details
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-foreground">
              My Experience with The Macallan 18 Sherry Oak
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Photo Upload */}
            <div className="space-y-2">
              <Label htmlFor="photo" className="text-sm font-medium text-foreground">
                Photo Upload
              </Label>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">Click or drag to upload a photo</p>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium text-foreground">
                Place
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="location"
                  type="text"
                  placeholder="Where did you enjoy this whisky?"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">Rating</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => handleStarHover(star)}
                    onMouseLeave={handleStarLeave}
                    className="p-1 transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= (hoveredRating || rating) ? "fill-primary text-primary" : "text-muted-foreground"
                      } transition-colors`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Personal Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-sm font-medium text-foreground">
                My Personal Notes
              </Label>
              <Textarea
                id="notes"
                placeholder="Share your thoughts about this whisky experience..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-32 bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
              />
            </div>

            {/* AI Generated Tags */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">AI Detected Tags</Label>
              <div className="flex flex-wrap gap-2">
                {aiGeneratedTags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-muted text-muted-foreground cursor-default px-3 py-1"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <Button className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 text-lg font-medium">
              Save to My Collection
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

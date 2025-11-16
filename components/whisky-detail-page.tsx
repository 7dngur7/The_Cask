"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ArrowLeft } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

interface WhiskyDetailPageProps {
  whiskyId: string
}

export function WhiskyDetailPage({ whiskyId }: WhiskyDetailPageProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Mock data - in real app this would come from API
  const whisky = {
    name: "The Macallan 18 Sherry Oak",
    distillery: "The Macallan Distillery",
    category: "Single Malt Scotch Whisky",
    image: "/whisky-bottle-macallan.jpg",
    aiKeyFlavors: ["Sherry", "Fruity", "Spicy", "Oak", "Vanilla", "Dried Fruits"],
    fullTastingNotes:
      "This exceptional single malt delivers rich, complex flavors with a deep amber color. The nose reveals intense dried fruits, ginger spice, and orange zest, complemented by hints of wood smoke and vanilla. On the palate, it offers a full-bodied experience with layers of raisins, figs, and dates, balanced by warm spices including cinnamon and nutmeg. The finish is long and satisfying, with lingering notes of dark chocolate and espresso, making this a truly memorable whisky that showcases the distillery's mastery of sherry cask maturation.",
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Search
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left column - Image */}
          <div className="flex justify-center">
            <Card className="bg-card border-border overflow-hidden">
              <CardContent className="p-8">
                <img
                  src={whisky.image || "/placeholder.svg"}
                  alt={whisky.name}
                  className="w-full max-w-sm mx-auto h-auto object-contain"
                />
              </CardContent>
            </Card>
          </div>

          {/* Right column - Details */}
          <div className="space-y-6">
            {/* Title and subtitle */}
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-foreground text-balance">{whisky.name}</h1>
              <p className="text-xl text-muted-foreground">
                {whisky.distillery} • {whisky.category}
              </p>
            </div>

            {/* AI Key Flavors */}
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4">AI Key Flavors</h2>
                <div className="flex flex-wrap gap-2">
                  {whisky.aiKeyFlavors.map((flavor, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer transition-colors px-3 py-1"
                    >
                      {flavor}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Full Tasting Notes - Collapsible */}
            <Card className="bg-card border-border">
              <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                <CollapsibleTrigger asChild>
                  <CardContent className="p-6 cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-foreground">Full Tasting Notes</h2>
                      <ChevronDown
                        className={`w-5 h-5 text-muted-foreground transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </CardContent>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="px-6 pb-6 pt-0">
                    <p className="text-muted-foreground leading-relaxed text-pretty">{whisky.fullTastingNotes}</p>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            {/* Log this Whisky button */}
            <Button
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 text-lg font-medium"
              asChild
            >
              <Link href="/diary/new">Log this Whisky</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

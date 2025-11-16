"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useRef } from "react"
import Link from "next/link"

interface WhiskyRecommendation {
  id: string
  name: string
  distillery: string
  category: string
  image: string
  price?: string
}

export function AIRecommendations() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  // Mock recommendations data
  const recommendations: WhiskyRecommendation[] = [
    {
      id: "1",
      name: "Glenfiddich 18",
      distillery: "Glenfiddich",
      category: "Single Malt Scotch",
      image: "/whisky-bottle-glenfiddich.jpg",
      price: "$180",
    },
    {
      id: "2",
      name: "Balvenie 17 DoubleWood",
      distillery: "The Balvenie",
      category: "Single Malt Scotch",
      image: "/whisky-bottle-balvenie.jpg",
      price: "$220",
    },
    {
      id: "3",
      name: "Glenlivet 18",
      distillery: "The Glenlivet",
      category: "Single Malt Scotch",
      image: "/whisky-bottle-glenlivet.jpg",
      price: "$160",
    },
    {
      id: "4",
      name: "Macallan 15 Double Cask",
      distillery: "The Macallan",
      category: "Single Malt Scotch",
      image: "/whisky-bottle-macallan-15.jpg",
      price: "$280",
    },
    {
      id: "5",
      name: "Aberlour 16",
      distillery: "Aberlour",
      category: "Single Malt Scotch",
      image: "/whisky-bottle-aberlour.jpg",
      price: "$140",
    },
  ]

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300
      const newScrollLeft =
        scrollContainerRef.current.scrollLeft + (direction === "left" ? -scrollAmount : scrollAmount)

      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      })
    }
  }

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  return (
    <section className="py-12 bg-background">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Recommended For You</h2>
          <p className="text-muted-foreground italic">Because you enjoyed Laphroaig 10</p>
        </div>

        {/* Scrollable carousel */}
        <div className="relative">
          {/* Left scroll button */}
          {canScrollLeft && (
            <Button
              variant="outline"
              size="icon"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-card border-border shadow-lg"
              onClick={() => scroll("left")}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}

          {/* Right scroll button */}
          {canScrollRight && (
            <Button
              variant="outline"
              size="icon"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-card border-border shadow-lg"
              onClick={() => scroll("right")}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}

          {/* Scrollable container */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {recommendations.map((whisky) => (
              <Link key={whisky.id} href={`/whisky/${whisky.id}`} className="flex-shrink-0 group">
                <Card className="w-64 bg-card border-border hover:border-primary/50 transition-all duration-200 group-hover:shadow-lg">
                  <CardContent className="p-4">
                    {/* Whisky image */}
                    <div className="aspect-[3/4] mb-4 bg-muted rounded-lg overflow-hidden">
                      <img
                        src={whisky.image || "/placeholder.svg"}
                        alt={whisky.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>

                    {/* Whisky details */}
                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground text-lg leading-tight group-hover:text-primary transition-colors">
                        {whisky.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{whisky.distillery}</p>
                      <Badge variant="secondary" className="text-xs">
                        {whisky.category}
                      </Badge>
                      {whisky.price && <p className="text-primary font-medium">{whisky.price}</p>}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import Link from 'next/link'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

interface Whisky {
  id: number;
  nameKo: string;
  nameEn: string;
  category: string;
  distillery: string;
  region: string;
  age: string;
  abv: string;
  description: string;
}

export default function WhiskyListPage() {
  const [query, setQuery] = useState('');
  const [whiskies, setWhiskies] = useState<Whisky[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const endpoint = useMemo(() => {
    if (query.trim().length > 0) {
      const q = encodeURIComponent(query.trim());
      return `${API_BASE}/api/whiskies/search?q=${q}`;
    }
    return `${API_BASE}/api/whiskies`;
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await axios.get(endpoint);
        if (!cancelled) setWhiskies(data);
      } catch (e) {
        if (!cancelled) setError('위스키 목록을 불러오는데 실패했습니다.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 space-y-4">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">The Cask 탐색</h1>
            <p className="text-foreground/60">세계 유명 양조장과 뛰어난 The Cask 발견</p>
          </div>

          {/* Search */}
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="이름 또는 지역으로 검색..."
              className="flex-1 px-4 py-3 bg-card/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
            />
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
              검색
            </Button>
          </div>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
            <p className="text-muted-foreground">위스키를 불러오는 중...</p>
          </div>
        )}
        {error && (
          <div className="bg-destructive/20 border border-destructive/50 text-destructive-foreground px-4 py-3 rounded mb-6 text-center">
            {error}
          </div>
        )}

        {/* Whiskey Grid */}
        {!loading && whiskies.length > 0 && (
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            {whiskies.map((whiskey) => (
              <Card
                key={whiskey.id}
                className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 hover:border-accent/40 transition-all duration-300 cursor-pointer group flex flex-col"
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <CardTitle className="text-2xl text-accent group-hover:text-accent/90 transition-colors">
                        {whiskey.nameKo}
                      </CardTitle>
                      <CardDescription className="text-foreground/60">
                        {whiskey.region}, {whiskey.distillery}
                      </CardDescription>
                    </div>
                  </div>

                  {/* Style Badge */}
                  <div>
                    <span className="inline-block px-3 py-1 bg-accent/10 border border-accent/30 rounded-full text-xs font-medium text-accent">
                      {whiskey.category}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 flex-1 flex flex-col">
                  {/* Description */}
                  {whiskey.description && (
                    <p className="text-sm text-foreground/70 leading-relaxed flex-1">
                      {whiskey.description}
                    </p>
                  )}

                  {/* Action */}
                  <Link href={`/add-log?whiskyId=${whiskey.id}`} className="block mt-auto">
                    <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                      시음에 추가
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && whiskies.length === 0 && !error && (
          <div className="text-center py-12">
            <p className="text-foreground/60">검색과 일치하는 The Cask가 없습니다.</p>
          </div>
        )}
      </main>
    </div>
  )
}

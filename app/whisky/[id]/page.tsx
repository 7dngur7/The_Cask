'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

interface Keyword {
  keywords: string[];
}

export default function WhiskyDetailPage({ params }: { params: { id: string } }) {
  const [whisky, setWhisky] = useState<Whisky | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (params?.id) {
      fetchWhisky();
    }
  }, [params?.id]);

  const fetchWhisky = async () => {
    try {
      const { data } = await axios.get<Whisky>(`${API_BASE}/api/whiskies/${params.id}`);
      setWhisky(data);
      
      const sampleMemo = `${data.nameKo}는 ${data.category} 스타일의 위스키로, ${data.distillery}에서 제조되었습니다. ${data.description || '부드러운 바닐라 향과 오크의 달콤함이 특징이며, 마일드한 마무리가 인상적입니다.'}`;
      generateKeywords(sampleMemo);
    } catch (error) {
      setError('위스키 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const generateKeywords = async (memo: string) => {
    try {
      const { data } = await axios.post<Keyword>(`${API_BASE}/api/ai/summarize`, { note: memo });
      setKeywords(data.keywords || []);
    } catch (error) {
      console.error('AI 키워드 생성 실패:', error);
      setKeywords(['바닐라', '오크', '달콤함', '부드러움', '마일드']);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (error || !whisky) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <Card className="w-full max-w-md border-border/40 bg-card/50 backdrop-blur-sm text-center p-6">
          <CardTitle className="text-destructive text-2xl mb-4">오류 발생</CardTitle>
          <CardDescription className="text-muted-foreground mb-4">{error || '위스키를 찾을 수 없습니다.'}</CardDescription>
          <Button
            onClick={() => router.push('/whiskies')}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
          >
            위스키 목록으로 돌아가기
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="text-accent hover:text-accent/80 mb-4 pl-0">
            ← 뒤로가기
          </Button>
          <h1 className="text-4xl font-serif font-bold text-foreground">{whisky.nameKo}</h1>
          <p className="text-xl text-foreground/70 mt-2">{whisky.nameEn}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{whisky.category}</span>
            <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{whisky.distillery}</span>
            {whisky.region && <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{whisky.region}</span>}
            {whisky.age && <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{whisky.age}</span>}
            {whisky.abv && <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">ABV: {whisky.abv}</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">위스키 설명</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/70 whitespace-pre-line leading-relaxed">
                  {whisky.description || '이 위스키에 대한 상세 설명이 없습니다.'}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">AI 추천 키워드</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {keywords.map((keyword, index) => (
                    <span key={index} className="px-3 py-1 bg-accent/10 border border-accent/30 rounded-full text-xs font-medium text-accent">
                      {keyword}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">시음 기록하기</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/add-log?whiskyId=${whisky.id}`} className="block">
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                    이 위스키 기록하기
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">위스키 이미지</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full h-48 bg-muted/50 rounded-lg flex items-center justify-center border border-border/40">
                  <p className="text-muted-foreground">이미지 없음</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">더 알아보기</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(whisky.nameEn + ' whiskey')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-accent hover:text-accent/80 transition-colors"
                  >
                    Google 검색
                  </a>
                  <a
                    href={`https://www.whiskybase.com/search?q=${encodeURIComponent(whisky.nameEn)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-accent hover:text-accent/80 transition-colors"
                  >
                    Whiskybase
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

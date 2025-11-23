'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [whiskies, setWhiskies] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [stats, setStats] = useState({ totalLogs: 0, avgRating: 0, uniqueWhiskies: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser({ email: payload.email });
    } catch (e) {
      console.error('토큰 디코딩 실패:', e);
    }

    loadData();
  }, [router]);

  const loadData = async () => {
    await Promise.all([
      loadWhiskies(),
      loadUserLogs()
    ]);
    setLoading(false);
  };

  const loadWhiskies = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/api/whiskies`);
      setWhiskies(data.slice(0, 6));
    } catch (error) {
      console.error('위스키 로드 실패:', error);
    }
  };

  const loadUserLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE}/api/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setRecentLogs(data.slice(0, 5));
      
      const totalLogs = data.length;
      const avgRating = totalLogs > 0 ? data.reduce((sum, log) => sum + log.rating, 0) / totalLogs : 0;
      const uniqueWhiskies = new Set(data.map(log => log.whiskyId)).size;
      
      setStats({
        totalLogs,
        avgRating: Math.round(avgRating * 10) / 10,
        uniqueWhiskies
      });
    } catch (error) {
      console.error('사용자 로그 로드 실패:', error);
    }
  };

  const parseMemoForDisplay = (memo: string): Array<{ label: string; value: string }> => {
    if (!memo) return [];
    
    const lines = memo.split('\n').filter(line => line.trim());
    const displayInfo: Array<{ label: string; value: string }> = [];
    
    lines.forEach(line => {
      if (line.includes('타입:')) {
        const type = line.split('타입:')[1]?.trim();
        if (type) displayInfo.push({ label: '타입', value: type });
      }
      if (line.includes('색상:')) {
        const color = line.split('색상:')[1]?.trim();
        if (color) displayInfo.push({ label: '색상', value: color });
      }
      if (line.includes('향 노트:')) {
        const noseNotes = line.split('향 노트:')[1]?.trim();
        if (noseNotes) displayInfo.push({ label: '향 노트', value: noseNotes });
      }
      if (line.includes('맛 노트:')) {
        const tasteNotes = line.split('맛 노트:')[1]?.trim();
        if (tasteNotes) displayInfo.push({ label: '맛 노트', value: tasteNotes });
      }
    });
    
    return displayInfo;
  };

  const parseProfileData = (memo: string) => {
    if (!memo) return { noseProfile: null, tasteProfile: null };
    
    const lines = memo.split('\n').filter(line => line.trim());
    let noseProfile = null;
    let tasteProfile = null;
    
    lines.forEach(line => {
      if (line.includes('향 프로파일:')) {
        try {
          const profileStr = line.split('향 프로파일:')[1]?.trim();
          if (profileStr) {
            noseProfile = JSON.parse(profileStr);
          }
        } catch (e) {
          console.warn('향 프로파일 파싱 실패:', e);
        }
      }
      if (line.includes('맛 프로파일:')) {
        try {
          const profileStr = line.split('맛 프로파일:')[1]?.trim();
          if (profileStr) {
            tasteProfile = JSON.parse(profileStr);
          }
        } catch (e) {
          console.warn('맛 프로파일 파싱 실패:', e);
        }
      }
    });
    
    return { noseProfile, tasteProfile };
  };

  const renderProfileTags = (profile: any): React.ReactNode[] | null => {
    if (!profile) return null;
    
    const tags: React.ReactNode[] = [];
    Object.entries(profile).forEach(([key, value]) => {
      if (value && typeof value === 'number' && value > 0) {
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        tags.push(
          <span 
            key={key}
            className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
              value >= 4 ? 'bg-accent/20 text-accent border border-accent/30' :
              value >= 2 ? 'bg-primary/20 text-primary-foreground border border-primary/30' :
              'bg-muted/20 text-muted-foreground border border-border/50'
            }`}
          >
            {label} {value}
          </span>
        );
      }
    });
    
    return tags.length > 0 ? tags : null;
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      alert('위스키 이름을 입력해주세요.');
      return;
    }

    setSearching(true);
    setSearchResult(null);

    try {
      const { data } = await axios.post(`${API_BASE}/api/ai/whisky-info`, {
        whiskyName: searchQuery
      });
      setSearchResult(data);
    } catch (error) {
      console.error('검색 실패:', error);
      alert('위스키 정보를 가져오는데 실패했습니다.');
    } finally {
      setSearching(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>로딩 중...</p>
        </div>
      </div>
    );
  }

  const dashboardStats = [
    { label: '총 시음', value: stats.totalLogs, icon: '📝' },
    { label: '평균 등급', value: stats.avgRating, icon: '⭐' },
    { label: '양조장', value: stats.uniqueWhiskies, icon: '🏭' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-12 space-y-2">
          <h1 className="text-4xl font-serif font-bold text-foreground">The Cask 시음 기록</h1>
          <p className="text-foreground/60">The Cask 발견 및 경험 탐색</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-12">
          <div className="grid gap-4 md:grid-cols-3">
            {dashboardStats.map((stat, idx) => (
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
            <TabsTrigger value="recent" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">최근 시음</TabsTrigger>
            <TabsTrigger value="search" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">AI 검색</TabsTrigger>
          </TabsList>

          {/* Recent Tastings Tab */}
          <TabsContent value="recent" className="space-y-4 mt-6">
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
              {recentLogs.map((log) => (
                <Card 
                  key={log.id} 
                  className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 hover:border-accent/40 transition-all duration-300 group"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <CardTitle className="text-lg text-accent group-hover:text-accent/90 transition-colors">{log.whisky?.nameKo || '미지정 위스키'}</CardTitle>
                        <CardDescription className="text-foreground/60">{log.whisky?.nameEn || 'Unknown Whisky'}</CardDescription>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl mb-1">⭐</div>
                        <div className="text-sm font-semibold text-accent">{log.rating}</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Whisky Info */}
                    {log.whisky && (
                      <div className="flex items-center gap-2 text-xs text-foreground/70">
                        <span className="inline-block px-2 py-1 bg-background/50 border border-border/50 rounded text-xs font-medium text-accent">
                          {log.whisky.category} · {log.whisky.distillery}
                        </span>
                      </div>
                    )}

                    {/* Parsed Memo Details - 간결하게 */}
                    {log.memo && (
                      <div className="space-y-2">
                        <div className="space-y-1.5">
                          {parseMemoForDisplay(log.memo).slice(0, 3).map((item, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <span className="text-xs font-medium bg-accent/10 text-accent px-2 py-0.5 rounded border border-accent/30">
                                {item.label}
                              </span>
                              <span className="text-xs text-foreground/70 flex-1 line-clamp-1">
                                {item.value.length > 40 
                                  ? item.value.substring(0, 40) + '...' 
                                  : item.value
                                }
                              </span>
                            </div>
                          ))}
                        </div>
                        
                        {/* 간단한 프로파일 태그 (최대 3개만) */}
                        {(() => {
                          const { noseProfile } = parseProfileData(log.memo);
                          if (noseProfile && renderProfileTags(noseProfile)) {
                            const tags = renderProfileTags(noseProfile);
                            if (tags && tags.length > 0) {
                              return (
                                <div className="flex flex-wrap gap-1">
                                  {tags.slice(0, 3)}
                                </div>
                              );
                            }
                          }
                          return null;
                        })()}
                      </div>
                    )}

                    {/* Location */}
                    {log.location && (
                      <p className="text-xs text-foreground/60">📍 {log.location}</p>
                    )}

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-border/30">
                      <span className="text-muted-foreground">{new Date(log.createdAt).toLocaleDateString()}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/add-log?logId=${log.id}`);
                        }}
                        className="text-accent/60 hover:text-accent transition-colors cursor-pointer"
                      >
                        자세히 보기 →
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Link href="/my-logs" className="block">
              <Button variant="outline" className="w-full border-border/50 text-foreground hover:bg-card/50">
                모든 시음 기록 보기
              </Button>
            </Link>
          </TabsContent>

          {/* AI Search Tab */}
          <TabsContent value="search" className="space-y-4 mt-6">
            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-accent">The Cask 검색</CardTitle>
                <CardDescription>The Cask를 찾고 AI 기반 인사이트 얻기</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleSearch} className="space-y-2">
                  <label className="text-sm font-medium text-foreground/80">The Cask 검색</label>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="The Cask 이름, 지역 또는 풍미 프로필 입력..."
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    disabled={searching}
                  />
                  <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold" disabled={searching}>
                    {searching ? '검색 중...' : '검색 및 인사이트 얻기'}
                  </Button>
                </form>
                {searchResult && (
                  <div className="mt-6 border-t border-border/40 pt-6 space-y-4">
                    <h3 className="text-xl font-bold text-foreground">{searchResult.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{searchResult.distillery}</span>
                      <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{searchResult.category}</span>
                      <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{searchResult.region}</span>
                      {searchResult.age && <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">{searchResult.age}</span>}
                      {searchResult.abv && <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">ABV: {searchResult.abv}</span>}
                    </div>
                    <p className="text-foreground/70 whitespace-pre-line">{searchResult.description}</p>
                    {searchResult.tastingNotes && (
                      <div className="grid grid-cols-2 gap-4 text-sm text-foreground/80">
                        <div><span className="font-semibold">Color:</span> {searchResult.tastingNotes.color}</div>
                        <div><span className="font-semibold">Nose:</span> {searchResult.tastingNotes.nose}</div>
                        <div><span className="font-semibold">Palate:</span> {searchResult.tastingNotes.palate}</div>
                        <div><span className="font-semibold">Finish:</span> {searchResult.tastingNotes.finish}</div>
                      </div>
                    )}
                    {searchResult.characteristics && searchResult.characteristics.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-foreground/90 mb-2">Characteristics:</h4>
                        <div className="flex flex-wrap gap-2">
                          {searchResult.characteristics.map((char, idx) => (
                            <span key={idx} className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs">{char}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {searchResult.pairings && searchResult.pairings.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-foreground/90 mb-2">Pairings:</h4>
                        <ul className="list-disc list-inside text-sm text-foreground/70">
                          {searchResult.pairings.map((pairing, idx) => <li key={idx}>{pairing}</li>)}
                        </ul>
                      </div>
                    )}
                    {searchResult.recommendations && searchResult.recommendations.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-foreground/90 mb-2">Similar Whiskies:</h4>
                        <ul className="list-disc list-inside text-sm text-foreground/70">
                          {searchResult.recommendations.map((rec, idx) => <li key={idx}>{rec}</li>)}
                        </ul>
                      </div>
                    )}
                    {searchResult.priceRange && <p className="text-sm text-foreground/70"><span className="font-semibold">Price Range:</span> {searchResult.priceRange}</p>}
                    {searchResult.history && <p className="text-sm text-foreground/70"><span className="font-semibold">History:</span> {searchResult.history}</p>}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/add-log" className="block">
            <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 group">
              <span className="text-lg mr-2">📝</span>
              <span className="text-foreground/80 group-hover:text-accent transition-colors">새 시음 기록</span>
            </Button>
          </Link>
          <Link href="/my-logs" className="block">
            <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 group">
              <span className="text-lg mr-2">📚</span>
              <span className="text-foreground/80 group-hover:text-accent transition-colors">나의 컬렉션</span>
            </Button>
          </Link>
          <Link href="/whiskies" className="block">
            <Button variant="outline" className="w-full h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 group">
              <span className="text-lg mr-2">🌍</span>
              <span className="text-foreground/80 group-hover:text-accent transition-colors">탐색</span>
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}

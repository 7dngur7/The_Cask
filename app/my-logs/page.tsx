'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import Link from 'next/link'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

interface Log {
  id: number;
  rating: number;
  memo: string;
  location: string;
  createdAt: string;
  whisky?: {
    id: number;
    nameKo: string;
    nameEn: string;
    category: string;
    distillery: string;
  };
}

interface AIRecommendation {
  analysis: string;
  recommendations: Array<{
    name: string;
    distillery: string;
    category: string;
    reason: string;
  }>;
}

export default function MyLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLogs, setSelectedLogs] = useState<number[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<AIRecommendation | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }
    loadLogs();
  }, [router]);

  const loadLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE}/api/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(data);
    } catch (error) {
      setError('기록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (log: Log) => {
    router.push(`/add-log?logId=${log.id}`);
  };

  const handleDelete = async (logId: number) => {
    if (!confirm('정말로 이 기록을 삭제하시겠습니까?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/api/logs/${logId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      await loadLogs();
    } catch (error) {
      alert('삭제에 실패했습니다.');
    }
  };

  const handleLogSelect = (logId: number) => {
    setSelectedLogs(prev => 
      prev.includes(logId) 
        ? prev.filter(id => id !== logId)
        : [...prev, logId]
    );
  };

  const handleSelectAll = () => {
    if (selectedLogs.length === logs.length) {
      setSelectedLogs([]);
    } else {
      setSelectedLogs(logs.map(log => log.id));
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
      if (line.includes('제품명:')) {
        const name = line.split('제품명:')[1]?.trim();
        if (name) displayInfo.push({ label: '제품명', value: name });
      }
      if (line.includes('증류소:')) {
        const distillery = line.split('증류소:')[1]?.trim();
        if (distillery) displayInfo.push({ label: '증류소', value: distillery });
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
      if (line.includes('피니시 노트:')) {
        const finishNotes = line.split('피니시 노트:')[1]?.trim();
        if (finishNotes) displayInfo.push({ label: '피니시 노트', value: finishNotes });
      }
      if (line.includes('추가 메모:')) {
        const memo = line.split('추가 메모:')[1]?.trim();
        if (memo) displayInfo.push({ label: '추가 메모', value: memo });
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

  const getAiRecommendation = async () => {
    if (selectedLogs.length === 0) {
      alert('추천을 받을 위스키를 선택해주세요.');
      return;
    }

    setAiLoading(true);
    setAiRecommendation(null);

    try {
      const selectedLogsData = logs.filter(log => selectedLogs.includes(log.id));
      
      const whiskyInfo = selectedLogsData.map(log => ({
        name: log.whisky?.nameKo || '미지정 위스키',
        category: log.whisky?.category || '기타',
        distillery: log.whisky?.distillery || '미지정 증류소',
        rating: log.rating,
        memo: log.memo || '',
        location: log.location || ''
      }));

      const prompt = `
        다음은 내가 시음한 위스키들의 정보입니다:
        
        ${whiskyInfo.map((whisky, index) => `
        ${index + 1}. ${whisky.name} (${whisky.category})
           - 증류소: ${whisky.distillery}
           - 평점: ${whisky.rating}/5
           - 시음 장소: ${whisky.location}
           - 메모: ${whisky.memo}
        `).join('')}
        
        이 위스키들의 특징과 내 취향을 분석해서, 비슷한 스타일이거나 내가 좋아할 만한 위스키 3개를 추천해주세요.
        각 추천에는 구체적인 이유와 함께 제품명, 증류소, 카테고리를 포함해주세요.
        
        JSON 형식으로 응답해주세요:
        {
          "analysis": "내 취향 분석",
          "recommendations": [
            {
              "name": "추천 위스키명",
              "distillery": "증류소",
              "category": "카테고리",
              "reason": "추천 이유"
            }
          ]
        }
      `;

      const response = await axios.post(`${API_BASE}/api/ai/recommend`, {
        prompt: prompt
      });

      setAiRecommendation(response.data);
    } catch (error) {
      console.error('AI 추천 실패:', error);
      alert('AI 추천을 받는데 실패했습니다.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-border"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-serif font-bold text-foreground">나의 시음 기록</h1>
            <p className="text-foreground/60">완성된 The Cask 시음 컬렉션</p>
          </div>
          <Link href="/add-log">
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
              새 시음 기록
            </Button>
          </Link>
        </div>

        {/* AI Recommendation Section */}
        {logs.length > 0 && (
          <Card className="mb-8 border-border/40 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-accent">AI 위스키 추천</CardTitle>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2 text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={selectedLogs.length === logs.length && logs.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 accent-primary rounded"
                    />
                    <span className="text-sm">전체 선택</span>
                  </label>
                  <span className="text-sm text-muted-foreground">
                    {selectedLogs.length}개 선택됨
                  </span>
                  <Button
                    onClick={getAiRecommendation}
                    disabled={selectedLogs.length === 0 || aiLoading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {aiLoading ? 'AI 분석 중...' : 'AI 추천 받기'}
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            {aiRecommendation && (
              <CardContent className="mt-4 border-t border-border/40 pt-6">
                <h3 className="text-lg font-semibold mb-3 text-foreground">🎯 취향 분석</h3>
                <p className="text-muted-foreground mb-4">{aiRecommendation.analysis}</p>
                
                <h3 className="text-lg font-semibold mb-3 text-foreground">🥃 추천 위스키</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {aiRecommendation.recommendations?.map((rec: any, index: number) => (
                    <Card key={index} className="bg-muted/50 border-border/40 p-4 rounded-lg shadow-sm">
                      <CardTitle className="font-semibold text-foreground text-base">{rec.name}</CardTitle>
                      <CardDescription className="text-sm text-muted-foreground mb-2">{rec.distillery} · {rec.category}</CardDescription>
                      <p className="text-sm text-foreground/70">{rec.reason}</p>
                    </Card>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        )}

        {/* Tasting List */}
        {logs.length === 0 ? (
          <div className="text-center py-12 bg-card/50 border border-border/40 rounded-lg shadow-md">
            <div className="text-6xl mb-4 text-accent">🥃</div>
            <h2 className="text-2xl font-bold text-foreground mb-2">아직 기록이 없습니다</h2>
            <p className="text-muted-foreground mb-6">첫 번째 위스키 시음 기록을 남겨보세요!</p>
            <Button
              onClick={() => router.push('/add-log')}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              첫 기록 작성하기
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
            {logs.map((log) => (
              <Card 
                key={log.id} 
                className="border-border/40 bg-card/50 backdrop-blur-sm hover:bg-card/70 hover:border-accent/40 transition-all duration-300 cursor-pointer group"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={selectedLogs.includes(log.id)}
                          onChange={() => handleLogSelect(log.id)}
                          className="w-4 h-4 accent-primary rounded mt-1"
                        />
                        <div className="flex-1">
                          <CardTitle className="text-xl text-accent group-hover:text-accent/90 transition-colors">{log.whisky?.nameKo || '미지정 위스키'}</CardTitle>
                          <CardDescription className="text-foreground/60">{log.whisky?.nameEn || 'Unknown Whisky'}</CardDescription>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-3xl mb-1">⭐</div>
                      <div className="text-lg font-semibold text-accent">{log.rating}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Whisky Info */}
                  {log.whisky && (
                    <div className="flex items-center gap-2 text-sm text-foreground/70">
                      <span className="inline-block px-2 py-1 bg-background/50 border border-border/50 rounded text-xs font-medium text-accent">
                        {log.whisky.category} · {log.whisky.distillery}
                      </span>
                      <span className="text-muted-foreground">{new Date(log.createdAt).toLocaleDateString()}</span>
                    </div>
                  )}

                  {/* Parsed Memo Details */}
                  {log.memo && (
                    <div className="space-y-3">
                      <div className="space-y-2">
                        {parseMemoForDisplay(log.memo).slice(0, 4).map((item, index) => (
                          <div key={index} className="flex items-start space-x-2">
                            <span className="text-xs font-medium bg-accent/10 text-accent px-2 py-1 rounded border border-accent/30">
                              {item.label}
                            </span>
                            <span className="text-xs text-foreground/70 flex-1">
                              {item.value.length > 50 
                                ? item.value.substring(0, 50) + '...' 
                                : item.value
                              }
                            </span>
                          </div>
                        ))}
                        {parseMemoForDisplay(log.memo).length > 4 && (
                          <div className="text-xs text-muted-foreground italic">
                            +{parseMemoForDisplay(log.memo).length - 4}개 항목 더...
                          </div>
                        )}
                      </div>
                      
                      {/* Profile Tags */}
                      {(() => {
                        const { noseProfile, tasteProfile } = parseProfileData(log.memo);
                        return (
                          <div className="space-y-2">
                            {noseProfile && renderProfileTags(noseProfile) && (
                              <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">향 프로파일</div>
                                <div className="flex flex-wrap gap-1">
                                  {renderProfileTags(noseProfile)}
                                </div>
                              </div>
                            )}
                            {tasteProfile && renderProfileTags(tasteProfile) && (
                              <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">맛 프로파일</div>
                                <div className="flex flex-wrap gap-1">
                                  {renderProfileTags(tasteProfile)}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Location */}
                  {log.location && (
                    <p className="text-sm text-foreground/70">📍 {log.location}</p>
                  )}

                  {/* Action */}
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 border-border/50 text-foreground hover:bg-accent/10 hover:border-accent/50"
                      onClick={() => handleEdit(log)}
                    >
                      보기 및 수정
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 border-destructive/50 text-destructive hover:bg-destructive/10 hover:border-destructive/50"
                      onClick={() => handleDelete(log.id)}
                    >
                      삭제
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

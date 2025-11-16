'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function MyLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLogs, setSelectedLogs] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState(null);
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

  const handleEdit = (log) => {
    router.push(`/add-log?logId=${log.id}`);
  };

  const handleDelete = async (logId) => {
    if (!confirm('정말로 이 기록을 삭제하시겠습니까?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/api/logs/${logId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // 로그 목록 새로고침
      await loadLogs();
    } catch (error) {
      alert('삭제에 실패했습니다.');
    }
  };

  const handleLogSelect = (logId) => {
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

  const getAiRecommendation = async () => {
    if (selectedLogs.length === 0) {
      alert('추천을 받을 위스키를 선택해주세요.');
      return;
    }

    setAiLoading(true);
    setAiRecommendation(null);

    try {
      const selectedLogsData = logs.filter(log => selectedLogs.includes(log.id));
      
      // 선택된 위스키들의 정보를 정리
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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`text-xl ${
            i <= rating ? 'text-yellow-400' : 'text-gray-300'
          }`}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  const parseMemoForDisplay = (memo) => {
    if (!memo) return '';
    
    const lines = memo.split('\n').filter(line => line.trim());
    const displayInfo = [];
    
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

  const parseProfileData = (memo) => {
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

  const renderProfileTags = (profile) => {
    if (!profile) return null;
    
    const tags = [];
    Object.entries(profile).forEach(([key, value]) => {
      if (value > 0) {
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        tags.push(
          <span 
            key={key}
            className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
              value >= 7 ? 'bg-red-100 text-red-800' :
              value >= 5 ? 'bg-yellow-100 text-yellow-800' :
              value >= 3 ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            }`}
          >
            {label} {value}
          </span>
        );
      }
    });
    
    return tags;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">내 시음 기록</h1>
              <p className="text-sm text-gray-500">총 {logs.length}개의 기록</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => router.push('/add-log')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                새 기록 추가
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                대시보드
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* AI 추천 섹션 */}
        {logs.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">AI 위스키 추천</h2>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedLogs.length === logs.length && logs.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-sm text-gray-600">전체 선택</span>
                </label>
                <span className="text-sm text-gray-500">
                  {selectedLogs.length}개 선택됨
                </span>
                <button
                  onClick={getAiRecommendation}
                  disabled={selectedLogs.length === 0 || aiLoading}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  {aiLoading ? 'AI 분석 중...' : 'AI 추천 받기'}
                </button>
              </div>
            </div>
            
            {aiRecommendation && (
              <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">🎯 취향 분석</h3>
                <p className="text-gray-700 mb-4">{aiRecommendation.analysis}</p>
                
                <h3 className="text-lg font-semibold mb-3">🥃 추천 위스키</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {aiRecommendation.recommendations?.map((rec, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg shadow-sm">
                      <h4 className="font-semibold text-gray-900">{rec.name}</h4>
                      <p className="text-sm text-gray-600 mb-2">{rec.distillery} · {rec.category}</p>
                      <p className="text-sm text-gray-700">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {logs.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🥃</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">아직 기록이 없습니다</h2>
            <p className="text-gray-600 mb-6">첫 번째 위스키 시음 기록을 남겨보세요!</p>
            <button
              onClick={() => router.push('/add-log')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              첫 기록 작성하기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {logs.map((log) => (
              <div key={log.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                {/* Card Header */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedLogs.includes(log.id)}
                        onChange={() => handleLogSelect(log.id)}
                        className="w-4 h-4 text-blue-600 rounded mt-1"
                      />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {log.whisky?.nameKo || '미지정 위스키'}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {log.whisky?.nameEn || 'Unknown Whisky'}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      {renderStars(log.rating)}
                    </div>
                  </div>

                  {/* Whisky Info */}
                  {log.whisky && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>{log.whisky.category}</span>
                        <span>{log.whisky.distillery}</span>
                      </div>
                    </div>
                  )}

                  {/* Location */}
                  {log.location && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        📍 {log.location}
                      </p>
                    </div>
                  )}

                  {/* Memo Preview */}
                  {log.memo && (
                    <div className="mb-4">
                      <div className="space-y-3">
                        {/* 기본 정보 */}
                        <div className="space-y-2">
                          {parseMemoForDisplay(log.memo).slice(0, 3).map((item, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                {item.label}
                              </span>
                              <span className="text-xs text-gray-700 flex-1">
                                {item.value.length > 50 
                                  ? item.value.substring(0, 50) + '...' 
                                  : item.value
                                }
                              </span>
                            </div>
                          ))}
                          {parseMemoForDisplay(log.memo).length > 3 && (
                            <div className="text-xs text-gray-500 italic">
                              +{parseMemoForDisplay(log.memo).length - 3}개 항목 더...
                            </div>
                          )}
                        </div>
                        
                        {/* 프로파일 태그 */}
                        {(() => {
                          const { noseProfile, tasteProfile } = parseProfileData(log.memo);
                          return (
                            <div className="space-y-2">
                              {noseProfile && (
                                <div>
                                  <div className="text-xs font-medium text-gray-600 mb-1">향 프로파일</div>
                                  <div className="flex flex-wrap gap-1">
                                    {renderProfileTags(noseProfile)}
                                  </div>
                                </div>
                              )}
                              {tasteProfile && (
                                <div>
                                  <div className="text-xs font-medium text-gray-600 mb-1">맛 프로파일</div>
                                  <div className="flex flex-wrap gap-1">
                                    {renderProfileTags(tasteProfile)}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Date */}
                  <div className="text-xs text-gray-400 mb-4">
                    {new Date(log.createdAt).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(log)}
                      className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 transition"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

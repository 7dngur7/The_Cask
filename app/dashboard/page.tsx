'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [whiskies, setWhiskies] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [stats, setStats] = useState({ totalLogs: 0, avgRating: 0, uniqueWhiskies: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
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

    // 사용자 정보 디코딩 (간단한 방법)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser({ email: payload.email });
    } catch (e) {
      console.error('토큰 디코딩 실패:', e);
    }

    // 데이터 로드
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
      setWhiskies(data.slice(0, 6)); // 최신 6개만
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
      
      setRecentLogs(data.slice(0, 5)); // 최근 5개만
      
      // 통계 계산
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

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/');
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Whisky Diary</h1>
              <p className="text-sm text-gray-500">안녕하세요, {user?.email}님!</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => router.push('/my-logs')}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
              >
                내 기록
              </button>
              <button
                onClick={() => router.push('/whiskies')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                위스키 탐색
              </button>
              <button
                onClick={() => router.push('/add-log')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                시음 기록
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* AI 위스키 검색 */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">🔍 AI 위스키 검색</h2>
          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="위스키 이름을 입력하세요 (예: 맥켈란 18년, 라프로익 10년)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={searching}
            />
            <button
              type="submit"
              disabled={searching}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {searching ? '검색 중...' : '검색'}
            </button>
          </form>

          {/* 검색 결과 */}
          {searchResult && (
            <div className="mt-6 border-t pt-6">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-lg">
                {/* 기본 정보 */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{searchResult.name}</h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 bg-amber-200 text-amber-900 rounded-full text-sm font-medium">
                      {searchResult.distillery}
                    </span>
                    <span className="px-3 py-1 bg-blue-200 text-blue-900 rounded-full text-sm font-medium">
                      {searchResult.category}
                    </span>
                    <span className="px-3 py-1 bg-green-200 text-green-900 rounded-full text-sm font-medium">
                      {searchResult.region}
                    </span>
                    {searchResult.age && (
                      <span className="px-3 py-1 bg-purple-200 text-purple-900 rounded-full text-sm font-medium">
                        {searchResult.age}
                      </span>
                    )}
                    {searchResult.abv && (
                      <span className="px-3 py-1 bg-red-200 text-red-900 rounded-full text-sm font-medium">
                        ABV: {searchResult.abv}
                      </span>
                    )}
                  </div>
                </div>

                {/* 설명 */}
                {searchResult.description && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">📖 설명</h4>
                    <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                      {searchResult.description}
                    </p>
                  </div>
                )}

                {/* 테이스팅 노트 */}
                {searchResult.tastingNotes && (
                  <div className="mb-6 bg-white p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">🥃 테이스팅 노트</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="font-medium text-gray-900">색상:</span>
                        <p className="text-gray-700 mt-1">{searchResult.tastingNotes.color}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">향 (Nose):</span>
                        <p className="text-gray-700 mt-1">{searchResult.tastingNotes.nose}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">맛 (Palate):</span>
                        <p className="text-gray-700 mt-1">{searchResult.tastingNotes.palate}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">피니시 (Finish):</span>
                        <p className="text-gray-700 mt-1">{searchResult.tastingNotes.finish}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 특징 */}
                {searchResult.characteristics && searchResult.characteristics.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">✨ 주요 특징</h4>
                    <div className="flex flex-wrap gap-2">
                      {searchResult.characteristics.map((char, idx) => (
                        <span key={idx} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
                          {char}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 페어링 추천 */}
                  {searchResult.pairings && searchResult.pairings.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">🍽️ 추천 페어링</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {searchResult.pairings.map((pairing, idx) => (
                          <li key={idx}>{pairing}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 비슷한 위스키 */}
                  {searchResult.recommendations && searchResult.recommendations.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">🔄 비슷한 위스키</h4>
                      <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {searchResult.recommendations.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* 가격대 */}
                {searchResult.priceRange && (
                  <div className="mt-6 pt-4 border-t border-amber-200">
                    <span className="font-medium text-gray-900">💰 가격대:</span>
                    <span className="ml-2 text-gray-700">{searchResult.priceRange}</span>
                  </div>
                )}

                {/* 역사 */}
                {searchResult.history && (
                  <div className="mt-4">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">📜 역사</h4>
                    <p className="text-gray-700 leading-relaxed">{searchResult.history}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Stats */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-900">내 위스키 컬렉션</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{stats.uniqueWhiskies}</div>
                  <div className="text-sm text-gray-900">시음한 위스키</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.avgRating}</div>
                  <div className="text-sm text-gray-900">평균 평점</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{stats.totalLogs}</div>
                  <div className="text-sm text-gray-900">총 기록</div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">최근 활동</h2>
            <div className="space-y-3">
              {recentLogs.length === 0 ? (
                <div className="text-center text-gray-700 py-8">
                  <p>아직 기록이 없습니다</p>
                  <button
                    onClick={() => router.push('/add-log')}
                    className="mt-2 text-blue-600 hover:text-blue-700"
                  >
                    첫 기록 작성하기
                  </button>
                </div>
              ) : (
                recentLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className="border-b pb-3 last:border-b-0 cursor-pointer hover:bg-gray-50 p-2 rounded transition"
                    onClick={() => setSelectedLog(log)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {log.whisky?.nameKo || '미지정 위스키'}
                        </h4>
                        <p className="text-sm text-gray-900">
                          {log.whisky?.nameEn || 'Unknown Whisky'}
                        </p>
                        <p className="text-xs text-gray-700 mt-1">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-lg ${
                              i < log.rating ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    {log.memo && (
                      <p className="text-sm text-gray-800 mt-2 line-clamp-2">
                        {log.memo.length > 100 
                          ? log.memo.substring(0, 100) + '...' 
                          : log.memo
                        }
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Popular Whiskies */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">인기 위스키</h2>
            <button
              onClick={() => router.push('/whiskies')}
              className="text-blue-600 hover:text-blue-700"
            >
              모두 보기 →
            </button>
          </div>
          
          {whiskies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {whiskies.map((whisky) => (
                <div key={whisky.id} className="border rounded-lg p-4 hover:shadow-md transition">
                  <div className="text-sm text-gray-900 mb-1">{whisky.category} · {whisky.distillery}</div>
                  <h3 className="font-semibold text-lg text-gray-900">{whisky.nameKo}</h3>
                  <p className="text-gray-900">{whisky.nameEn}</p>
                  <button
                    onClick={() => router.push(`/whisky/${whisky.id}`)}
                    className="mt-3 text-blue-600 hover:text-blue-700 text-sm"
                  >
                    상세 보기 →
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-700">
              <p>위스키 데이터가 없습니다</p>
              <p className="text-sm mt-1 text-gray-600">관리자에게 문의하세요</p>
            </div>
          )}
        </div>
      </main>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedLog.whisky?.nameKo || '미지정 위스키'}
                  </h2>
                  <p className="text-gray-600">
                    {selectedLog.whisky?.nameEn || 'Unknown Whisky'}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {new Date(selectedLog.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Rating */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">평점</h3>
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-2xl ${
                        i < selectedLog.rating ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                  <span className="ml-2 text-gray-600">
                    ({selectedLog.rating}/5점)
                  </span>
                </div>
              </div>

              {/* Whisky Info */}
              {selectedLog.whisky && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">위스키 정보</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="font-medium">카테고리:</span>
                      <span className="ml-2 text-gray-600">{selectedLog.whisky.category}</span>
                    </div>
                    <div>
                      <span className="font-medium">증류소:</span>
                      <span className="ml-2 text-gray-600">{selectedLog.whisky.distillery}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Location */}
              {selectedLog.location && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">시음 장소</h3>
                  <p className="text-gray-600">{selectedLog.location}</p>
                </div>
              )}

              {/* Detailed Notes */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">상세 노트</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                    {selectedLog.memo}
                  </pre>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  닫기
                </button>
                <button
                  onClick={() => {
                    setSelectedLog(null);
                    router.push(`/whisky/${selectedLog.whiskyId}`);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  위스키 상세보기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
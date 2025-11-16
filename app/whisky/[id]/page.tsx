'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function WhiskyDetailPage({ params }) {
  const [whisky, setWhisky] = useState(null);
  const [keywords, setKeywords] = useState([]);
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
      const { data } = await axios.get(`${API_BASE}/api/whiskies/${params.id}`);
      setWhisky(data);
      
      // AI 키워드 생성 (샘플 메모로)
      const sampleMemo = `${data.nameKo}는 ${data.category} 스타일의 위스키로, ${data.distillery}에서 제조되었습니다. 부드러운 바닐라 향과 오크의 달콤함이 특징이며, 마일드한 마무리가 인상적입니다.`;
      generateKeywords(sampleMemo);
    } catch (error) {
      setError('위스키 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const generateKeywords = async (memo) => {
    try {
      const { data } = await axios.post(`${API_BASE}/api/ai/summarize`, { note: memo });
      setKeywords(data.keywords || []);
    } catch (error) {
      console.error('AI 키워드 생성 실패:', error);
      // 실패시 기본 키워드
      setKeywords(['바닐라', '오크', '달콤함', '부드러움', '마일드']);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error || !whisky) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">오류 발생</h1>
          <p className="text-gray-600 mb-4">{error || '위스키를 찾을 수 없습니다.'}</p>
          <button
            onClick={() => router.push('/whiskies')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            위스키 목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-700 mb-4"
          >
            ← 뒤로가기
          </button>
          <h1 className="text-3xl font-bold text-gray-900">{whisky.nameKo}</h1>
          <p className="text-lg text-gray-600 mt-2">{whisky.nameEn}</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 위스키 정보 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">위스키 정보</h2>
              <div className="space-y-3">
                <div className="flex">
                  <span className="font-medium w-24">카테고리:</span>
                  <span className="text-gray-700">{whisky.category}</span>
                </div>
                <div className="flex">
                  <span className="font-medium w-24">증류소:</span>
                  <span className="text-gray-700">{whisky.distillery}</span>
                </div>
              </div>
            </div>

            {/* AI 키워드 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">AI 추천 키워드</h2>
              <div className="flex flex-wrap gap-2">
                {keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 사이드바 */}
          <div className="space-y-6">
            {/* 시음 기록 버튼 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">시음 기록하기</h3>
              <button
                onClick={() => router.push(`/add-log?whiskyId=${whisky.id}`)}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition"
              >
                이 위스키 기록하기
              </button>
            </div>

            {/* 위스키 이미지 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">이미지</h3>
              <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">이미지 없음</p>
              </div>
            </div>

            {/* 관련 링크 */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">더 알아보기</h3>
              <div className="space-y-2">
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(whisky.nameEn + ' whiskey')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Google 검색
                </a>
                <a
                  href={`https://www.whiskybase.com/search?q=${encodeURIComponent(whisky.nameEn)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Whiskybase
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
'use client'

import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function WhiskyListPage() {
  const [query, setQuery] = useState('');
  const [whiskies, setWhiskies] = useState([]);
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
        if (!cancelled) setError('불러오기에 실패했습니다.');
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
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>위스키 목록</h1>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="검색어를 입력하세요 (한글/영문 이름)"
        style={{
          width: '100%',
          maxWidth: 480,
          height: 40,
          padding: '0 12px',
          border: '1px solid #ddd',
          borderRadius: 8,
          marginBottom: 16,
        }}
      />

      {loading && <p>로딩 중...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 16,
        }}
      >
        {whiskies.map((w) => (
          <div
            key={w.id}
            style={{
              border: '1px solid #eee',
              borderRadius: 12,
              padding: 16,
              background: 'white',
            }}
          >
            <div style={{ fontSize: 14, color: '#666', marginBottom: 6 }}>{w.category} · {w.distillery}</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{w.nameKo}</div>
            <div style={{ fontSize: 14, color: '#555' }}>{w.nameEn}</div>
          </div>
        ))}
      </div>
      
      {whiskies.length === 0 && !loading && (
        <div style={{ textAlign: 'center', marginTop: 40, color: '#666' }}>
          <p>위스키 데이터가 없습니다.</p>
          <p>Prisma Studio에서 데이터를 추가해보세요.</p>
        </div>
      )}
    </div>
  );
}





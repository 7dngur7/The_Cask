import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function AddLogPage() {
  const [whiskyId, setWhiskyId] = useState('');
  const [rating, setRating] = useState(0);
  const [memo, setMemo] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);

  const token = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('token') || localStorage.getItem('token') || '' : '';

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOk(false);
    try {
      const { data } = await axios.post(
        `${API_BASE}/api/logs`,
        { whiskyId: Number(whiskyId), rating: Number(rating), memo, imageUrl, location },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(data);
      setOk(true);
    } catch (err) {
      setError('저장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 560, margin: '24px auto', padding: 16 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>시음 기록 추가</h1>
      <label>Whisky ID</label>
      <input value={whiskyId} onChange={(e) => setWhiskyId(e.target.value)} type="number" required style={{ width: '100%', height: 40, padding: '0 12px', border: '1px solid #ddd', borderRadius: 8, marginBottom: 12 }} />

      <label>별점 (0.0 ~ 5.0)</label>
      <input value={rating} onChange={(e) => setRating(e.target.value)} type="number" min={0} max={5} step={0.5} required style={{ width: '100%', height: 40, padding: '0 12px', border: '1px solid #ddd', borderRadius: 8, marginBottom: 12 }} />

      <label>사진 URL</label>
      <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." style={{ width: '100%', height: 40, padding: '0 12px', border: '1px solid #ddd', borderRadius: 8, marginBottom: 12 }} />

      <label>장소</label>
      <input value={location} onChange={(e) => setLocation(e.target.value)} style={{ width: '100%', height: 40, padding: '0 12px', border: '1px solid #ddd', borderRadius: 8, marginBottom: 12 }} />

      <label>메모</label>
      <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={5} style={{ width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 8, marginBottom: 16 }} />

      <button type="submit" disabled={loading} style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#111', color: 'white', cursor: 'pointer' }}>
        {loading ? '저장 중...' : '저장하기'}
      </button>

      {error && <div style={{ color: 'red', marginTop: 12 }}>{error}</div>}
      {ok && <div style={{ color: 'green', marginTop: 12 }}>저장되었습니다.</div>}
    </form>
  );
}







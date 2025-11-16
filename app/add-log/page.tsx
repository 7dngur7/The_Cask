'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function AddLogPage() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editLogId, setEditLogId] = useState(null);
  const [formData, setFormData] = useState({
    // 기본 정보
    type: '',
    productName: '',
    country: '',
    alcoholContent: '',
    openingDate: '',
    distillery: '',
    region: '',
    age: '',
    tastingDate: '',
    
    // 평점
    rating: 0,
    
    // 색상
    color: '',
    
    // 향 (레이터 차트)
    noseProfile: {
      chocolate: 0,
      fruity: 0,
      floral: 0,
      spicy: 0,
      cereal: 0,
      peaty: 0,
      sulphury: 0,
      feinty: 0,
      nutty: 0,
      woody: 0,
      winey: 0
    },
    noseNotes: '',
    
    // 맛
    tasteProfile: {
      chocolate: 0,
      fruity: 0,
      floral: 0,
      spicy: 0,
      cereal: 0,
      peaty: 0,
      sulphury: 0,
      feinty: 0,
      nutty: 0,
      woody: 0,
      winey: 0
    },
    tasteCharacteristics: {
      light: false,
      smooth: false,
      creamy: false,
      oily: false,
      dry: false,
      powerful: false
    },
    tasteNotes: '',
    
    // 피니시
    finishLength: 0,
    finishNotes: '',
    
    // 추가 정보
    location: '',
    memo: ''
  });

  const [whiskies, setWhiskies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const colorOptions = [
    'DARK OAK', 'MAHOGANY', 'COPPER', 'AMBER', 'GOLD', 
    'HONEY', 'STRAW', 'WHITE WINE', 'CLEAR'
  ];

  const profileLabels = [
    'CHOCOLATE', 'FRUITY', 'FLORAL', 'SPICY', 'CEREAL', 
    'PEATY', 'SULPHURY', 'FEINTY', 'NUTTY', 'WOODY', 'WINEY'
  ];

  const tasteCharacteristics = [
    'LIGHT', 'SMOOTH', 'CREAMY', 'OILY', 'DRY', 'POWERFUL'
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }
    
    // URL 파라미터에서 로그 ID 확인
    const urlParams = new URLSearchParams(window.location.search);
    const logId = urlParams.get('logId');
    
    if (logId) {
      setIsEditMode(true);
      setEditLogId(logId);
      loadExistingLog(logId);
    }
    
    // 편집 모드든 새로 추가 모드든 위스키 목록은 항상 로드
    loadWhiskies();
  }, [router]);

  const loadWhiskies = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/api/whiskies`);
      setWhiskies(data);
    } catch (error) {
      console.error('위스키 로드 실패:', error);
    }
  };

  const loadExistingLog = async (logId) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE}/api/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const log = data.find(l => l.id === parseInt(logId));
      if (log) {
        // 메모에서 정보 파싱
        const memo = log.memo || '';
        const lines = memo.split('\n').filter(line => line.trim());
        
        // 기본 정보 파싱
        const parsedData = {
          type: '',
          productName: log.whisky?.nameKo || '',
          country: '',
          alcoholContent: '',
          openingDate: '',
          distillery: log.whisky?.distillery || '',
          region: '',
          age: '',
          tastingDate: new Date(log.createdAt).toISOString().split('T')[0],
          rating: log.rating,
          color: '',
          noseProfile: {
            chocolate: 0, fruity: 0, floral: 0, spicy: 0, cereal: 0,
            peaty: 0, sulphury: 0, feinty: 0, nutty: 0, woody: 0, winey: 0
          },
          noseNotes: '',
          tasteProfile: {
            chocolate: 0, fruity: 0, floral: 0, spicy: 0, cereal: 0,
            peaty: 0, sulphury: 0, feinty: 0, nutty: 0, woody: 0, winey: 0
          },
          tasteCharacteristics: {
            light: false, smooth: false, creamy: false, oily: false, dry: false, powerful: false
          },
          tasteNotes: '',
          finishLength: 0,
          finishNotes: '',
          location: log.location || '',
          memo: ''
        };

        // 메모에서 정보 추출
        lines.forEach(line => {
          if (line.includes('타입:')) parsedData.type = line.split('타입:')[1]?.trim() || '';
          if (line.includes('제품명:')) parsedData.productName = line.split('제품명:')[1]?.trim() || '';
          if (line.includes('증류소:')) parsedData.distillery = line.split('증류소:')[1]?.trim() || '';
          if (line.includes('색상:')) parsedData.color = line.split('색상:')[1]?.trim() || '';
          if (line.includes('향 프로파일:')) {
            try {
              const profileStr = line.split('향 프로파일:')[1]?.trim();
              if (profileStr) {
                const profile = JSON.parse(profileStr);
                parsedData.noseProfile = { ...parsedData.noseProfile, ...profile };
              }
            } catch (e) {
              console.warn('향 프로파일 파싱 실패:', e);
            }
          }
          if (line.includes('향 노트:')) parsedData.noseNotes = line.split('향 노트:')[1]?.trim() || '';
          if (line.includes('맛 프로파일:')) {
            try {
              const profileStr = line.split('맛 프로파일:')[1]?.trim();
              if (profileStr) {
                const profile = JSON.parse(profileStr);
                parsedData.tasteProfile = { ...parsedData.tasteProfile, ...profile };
              }
            } catch (e) {
              console.warn('맛 프로파일 파싱 실패:', e);
            }
          }
          if (line.includes('맛 특성:')) {
            const characteristics = line.split('맛 특성:')[1]?.trim() || '';
            if (characteristics) {
              characteristics.split(',').forEach(char => {
                const trimmed = char.trim().toLowerCase();
                if (parsedData.tasteCharacteristics.hasOwnProperty(trimmed)) {
                  parsedData.tasteCharacteristics[trimmed] = true;
                }
              });
            }
          }
          if (line.includes('맛 노트:')) parsedData.tasteNotes = line.split('맛 노트:')[1]?.trim() || '';
          if (line.includes('피니시 길이:')) {
            const lengthStr = line.split('피니시 길이:')[1]?.trim() || '';
            const match = lengthStr.match(/(\d+)/);
            if (match) parsedData.finishLength = parseInt(match[1]);
          }
          if (line.includes('피니시 노트:')) parsedData.finishNotes = line.split('피니시 노트:')[1]?.trim() || '';
          if (line.includes('추가 메모:')) parsedData.memo = line.split('추가 메모:')[1]?.trim() || '';
        });

        setFormData(parsedData);
      }
    } catch (error) {
      console.error('기존 로그 로드 실패:', error);
      setError('기존 기록을 불러오는데 실패했습니다.');
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleWhiskySelect = (whiskyName) => {
    const selectedWhisky = whiskies.find(w => w.nameKo === whiskyName);
    if (selectedWhisky) {
      setFormData(prev => ({
        ...prev,
        productName: selectedWhisky.nameKo,
        distillery: selectedWhisky.distillery,
        type: selectedWhisky.category
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        productName: whiskyName
      }));
    }
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => handleInputChange('rating', i)}
          className={`text-3xl ${
            i <= formData.rating ? 'text-yellow-400' : 'text-gray-300'
          } hover:text-yellow-400 transition`}
        >
          ★
        </button>
      );
    }
    return stars;
  };

  const renderProfileChart = (profile, onChange) => {
    return (
      <div className="relative w-48 h-48 mx-auto">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* 배경 원들 */}
          <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
          <circle cx="100" cy="100" r="60" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
          <circle cx="100" cy="100" r="40" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
          <circle cx="100" cy="100" r="20" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
          
          {/* 축들 */}
          {profileLabels.map((label, index) => {
            const angle = (index * 360) / profileLabels.length;
            const radian = (angle * Math.PI) / 180;
            const x = 100 + 80 * Math.cos(radian - Math.PI / 2);
            const y = 100 + 80 * Math.sin(radian - Math.PI / 2);
            
            return (
              <line
                key={label}
                x1="100"
                y1="100"
                x2={x}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth="1"
              />
            );
          })}
          
          {/* 데이터 포인트들 */}
          {profileLabels.map((label, index) => {
            const value = profile[label.toLowerCase()] || 0;
            const angle = (index * 360) / profileLabels.length;
            const radian = (angle * Math.PI) / 180;
            const radius = 20 + (value / 5) * 60;
            const x = 100 + radius * Math.cos(radian - Math.PI / 2);
            const y = 100 + radius * Math.sin(radian - Math.PI / 2);
            
            return (
              <circle
                key={label}
                cx={x}
                cy={y}
                r="3"
                fill="#3b82f6"
                onClick={() => {
                  const newValue = (value + 1) % 6;
                  onChange(label.toLowerCase(), newValue);
                }}
                className="cursor-pointer hover:r-4"
              />
            );
          })}
        </svg>
        
        {/* 레이블들 */}
        {profileLabels.map((label, index) => {
          const angle = (index * 360) / profileLabels.length;
          const radian = (angle * Math.PI) / 180;
          const x = 100 + 95 * Math.cos(radian - Math.PI / 2);
          const y = 100 + 95 * Math.sin(radian - Math.PI / 2);
          
          return (
            <div
              key={label}
              className="absolute text-xs font-medium text-gray-600"
              style={{
                left: x - 30,
                top: y - 8,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    const token = localStorage.getItem('token');
    if (!token) {
      setError('로그인이 필요합니다.');
      setLoading(false);
      return;
    }

    try {
      if (isEditMode) {
        // 편집 모드: 기존 로그 업데이트
        const detailedMemo = `
          타입: ${formData.type}
          제품명: ${formData.productName}
          증류소: ${formData.distillery}
          색상: ${formData.color}
          향 프로파일: ${JSON.stringify(formData.noseProfile)}
          향 노트: ${formData.noseNotes}
          맛 프로파일: ${JSON.stringify(formData.tasteProfile)}
          맛 특성: ${Object.keys(formData.tasteCharacteristics).filter(k => formData.tasteCharacteristics[k]).join(', ')}
          맛 노트: ${formData.tasteNotes}
          피니시 길이: ${formData.finishLength}/10
          피니시 노트: ${formData.finishNotes}
          추가 메모: ${formData.memo}
        `;

        await axios.put(
          `${API_BASE}/api/logs/${editLogId}`,
          {
            rating: formData.rating,
            memo: detailedMemo,
            location: formData.location
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        setSuccess(true);
        setTimeout(() => {
          router.push('/my-logs');
        }, 2000);
      } else {
        // 새로 추가 모드: 기존 로직
        let whiskyId = null;
        
        // 선택된 위스키가 있는지 확인
        const selectedWhisky = whiskies.find(w => w.nameKo === formData.productName);
        
        if (selectedWhisky) {
          whiskyId = selectedWhisky.id;
        } else if (formData.productName) {
          // 새로운 위스키 생성
          const tempWhisky = {
            nameKo: formData.productName,
            nameEn: formData.productName,
            category: formData.type || '기타',
            distillery: formData.distillery || '미지정 증류소'
          };
          
          try {
            const whiskyResponse = await axios.post(`${API_BASE}/api/whiskies`, tempWhisky);
            whiskyId = whiskyResponse.data.id;
          } catch (whiskyError) {
            console.warn('위스키 생성 실패:', whiskyError);
            setError('위스키 생성에 실패했습니다.');
            setLoading(false);
            return;
          }
        } else {
          setError('제품명을 입력해주세요.');
          setLoading(false);
          return;
        }
        
        // AI용 상세 메모 생성
        const detailedMemo = `
          타입: ${formData.type}
          제품명: ${formData.productName}
          증류소: ${formData.distillery}
          색상: ${formData.color}
          향 프로파일: ${JSON.stringify(formData.noseProfile)}
          향 노트: ${formData.noseNotes}
          맛 프로파일: ${JSON.stringify(formData.tasteProfile)}
          맛 특성: ${Object.keys(formData.tasteCharacteristics).filter(k => formData.tasteCharacteristics[k]).join(', ')}
          맛 노트: ${formData.tasteNotes}
          피니시 길이: ${formData.finishLength}/10
          피니시 노트: ${formData.finishNotes}
          추가 메모: ${formData.memo}
        `;

        await axios.post(
          `${API_BASE}/api/logs`,
          { 
            whiskyId,
            rating: formData.rating, 
            memo: detailedMemo, 
            imageUrl: '', 
            location: formData.location 
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      }
      
    } catch (err) {
      setError('저장에 실패했습니다: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-red-600 text-white py-4 px-6">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-red-600 font-bold text-sm">W</span>
            </div>
            <h1 className="text-2xl font-bold">{isEditMode ? '테이스팅 노트 수정' : '나만의 테이스팅 노트'}</h1>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-lg">🍷</span>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="max-w-6xl mx-auto p-6">
        {/* 디버깅 정보 */}
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
          <h3 className="font-semibold text-yellow-800">디버깅 정보</h3>
          <p className="text-sm text-yellow-700">위스키 개수: {whiskies.length}</p>
          <p className="text-sm text-yellow-700">편집 모드: {isEditMode ? '예' : '아니오'}</p>
          <p className="text-sm text-yellow-700">제품명: {formData.productName}</p>
          <p className="text-sm text-yellow-700">국가: {formData.country}</p>
        </div>
        {/* 기본 정보 */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-black">종류 (Type)</label>
              <input
                type="text"
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">제품명 (Product Name)</label>
              <div className="space-y-2">
                <select
                  value={formData.productName}
                  onChange={(e) => handleWhiskySelect(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                >
                  <option value="">위스키를 선택하세요 ({whiskies.length}개 로드됨)</option>
                  {whiskies.map((whisky) => (
                    <option key={whisky.id} value={whisky.nameKo}>
                      {whisky.nameKo} ({whisky.nameEn})
                    </option>
                  ))}
                </select>
                <div className="text-sm text-gray-600">
                  또는 직접 입력: 
                  <input
                    type="text"
                    onChange={(e) => handleInputChange('productName', e.target.value)}
                    className="ml-2 border border-gray-300 rounded px-2 py-1 text-black text-sm w-48"
                    placeholder="새로운 위스키명"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">국가 (Country)</label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => {
                  console.log('Country input changed:', e.target.value);
                  handleInputChange('country', e.target.value);
                }}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                placeholder="국가를 입력하세요"
              />
              <div className="text-xs text-gray-500 mt-1">현재 값: {formData.country}</div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">알콜도수 (Alcohol Content)</label>
              <input
                type="text"
                value={formData.alcoholContent}
                onChange={(e) => {
                  console.log('Alcohol input changed:', e.target.value);
                  handleInputChange('alcoholContent', e.target.value);
                }}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                placeholder="알콜도수를 입력하세요"
              />
              <div className="text-xs text-gray-500 mt-1">현재 값: {formData.alcoholContent}</div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">개봉일 (Opening Date)</label>
              <input
                type="date"
                value={formData.openingDate}
                onChange={(e) => handleInputChange('openingDate', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-black">증류소 (Distillery)</label>
              <input
                type="text"
                value={formData.distillery}
                onChange={(e) => handleInputChange('distillery', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">지역 (Region)</label>
              <input
                type="text"
                value={formData.region}
                onChange={(e) => handleInputChange('region', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">AGE or 등급</label>
              <input
                type="text"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">시음일 (Tasting Date)</label>
              <input
                type="date"
                value={formData.tastingDate}
                onChange={(e) => handleInputChange('tastingDate', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              />
            </div>
          </div>
        </div>

        {/* RATING */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <span className="font-medium text-black">RATING</span>
            <div className="flex space-x-1">
              {renderStars()}
            </div>
          </div>
        </div>

        {/* COLOUR */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-lg">🍷</span>
            <span className="font-medium text-black">COLOUR</span>
          </div>
          <div className="grid grid-cols-9 gap-2">
            {colorOptions.map((color) => (
              <label key={color} className="flex flex-col items-center space-y-1">
                <input
                  type="radio"
                  name="color"
                  value={color}
                  checked={formData.color === color}
                  onChange={(e) => handleInputChange('color', e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-xs text-center text-black">{color}</span>
              </label>
            ))}
          </div>
        </div>

        {/* NOSE */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-lg">👃</span>
            <span className="font-medium text-black">NOSE</span>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div>
              {renderProfileChart(formData.noseProfile, (field, value) => 
                handleNestedChange('noseProfile', field, value)
              )}
            </div>
            <div>
              <textarea
                value={formData.noseNotes}
                onChange={(e) => handleInputChange('noseNotes', e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                placeholder="향에 대한 자유로운 메모..."
              />
            </div>
          </div>
        </div>

        {/* TASTE */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-lg">👅</span>
            <span className="font-medium text-black">TASTE</span>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div>
              {renderProfileChart(formData.tasteProfile, (field, value) => 
                handleNestedChange('tasteProfile', field, value)
              )}
            </div>
            <div>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {tasteCharacteristics.map((char) => (
                  <label key={char} className="flex items-center space-x-1">
                    <input
                      type="checkbox"
                      checked={formData.tasteCharacteristics[char.toLowerCase()]}
                      onChange={(e) => handleNestedChange('tasteCharacteristics', char.toLowerCase(), e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-black">{char}</span>
                  </label>
                ))}
              </div>
              <textarea
                value={formData.tasteNotes}
                onChange={(e) => handleInputChange('tasteNotes', e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                placeholder="맛에 대한 자유로운 메모..."
              />
            </div>
          </div>
        </div>

        {/* FINISH */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-lg">🍷</span>
            <span className="font-medium text-black">FINISH</span>
          </div>
          <div className="space-y-4">
            <div>
              <span className="font-medium mr-4 text-black">LENGTH</span>
              <span className="text-sm mr-2 text-black">SHORT</span>
              <input
                type="range"
                min="0"
                max="10"
                value={formData.finishLength}
                onChange={(e) => handleInputChange('finishLength', parseInt(e.target.value))}
                className="w-32"
              />
              <span className="text-sm ml-2 text-black">LONG</span>
              <span className="ml-4 text-sm text-black">({formData.finishLength}/10)</span>
            </div>
            <textarea
              value={formData.finishNotes}
              onChange={(e) => handleInputChange('finishNotes', e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded px-3 py-2 text-black"
              placeholder="피니시에 대한 자유로운 메모..."
            />
          </div>
        </div>

        {/* 추가 정보 */}
        <div className="mb-8">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1 text-black">시음 장소</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                placeholder="집, 바, 레스토랑 등"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-black">전체 메모</label>
              <textarea
                value={formData.memo}
                onChange={(e) => handleInputChange('memo', e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded px-3 py-2 text-black"
                placeholder="전체적인 느낌이나 특별한 기억 등..."
              />
            </div>
          </div>
        </div>

        {/* 제출 버튼 */}
        <div className="flex justify-center space-x-4">
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400"
          >
            {loading ? '저장 중...' : (isEditMode ? '수정 완료' : '테이스팅 노트 저장')}
          </button>
        </div>

        {/* 에러/성공 메시지 */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-center">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-center">
            테이스팅 노트가 성공적으로 저장되었습니다! 대시보드로 이동합니다...
          </div>
        )}
      </form>

      {/* Footer */}
      <div className="bg-gray-100 py-4 text-center">
        <p className="text-sm text-gray-500">https://blog.naver.com/sungdays</p>
      </div>
    </div>
  );
}
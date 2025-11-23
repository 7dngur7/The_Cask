'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/header'
import Link from 'next/link'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export default function NewTastingPage() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editLogId, setEditLogId] = useState(null);
  const [formData, setFormData] = useState({
    type: '',
    productName: '',
    country: '',
    alcoholContent: '',
    openingDate: '',
    distillery: '',
    region: '',
    age: '',
    tastingDate: '',
    rating: 0,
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

    const urlParams = new URLSearchParams(window.location.search);
    const logId = urlParams.get('logId');
    const prefillWhiskyId = urlParams.get('whiskyId');

    if (logId) {
      setIsEditMode(true);
      setEditLogId(logId);
      loadExistingLog(logId);
    } else if (prefillWhiskyId) {
      loadWhiskyForPrefill(prefillWhiskyId);
    }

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

  const loadWhiskyForPrefill = async (whiskyId: string) => {
    try {
      const { data } = await axios.get(`${API_BASE}/api/whiskies/${whiskyId}`);
      setFormData(prev => ({
        ...prev,
        productName: data.nameKo,
        distillery: data.distillery,
        type: data.category,
        region: data.region,
        age: data.age,
      }));
    } catch (error) {
      console.error('위스키 프리필 로드 실패:', error);
    }
  };

  const loadExistingLog = async (logId: string) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_BASE}/api/logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const log = data.find((l: any) => l.id === parseInt(logId));
      if (log) {
        const memo = log.memo || '';
        const lines = memo.split('\n').filter((line: string) => line.trim());

        const parsedData = {
          type: '', productName: log.whisky?.nameKo || '', country: '', alcoholContent: '', openingDate: '',
          distillery: log.whisky?.distillery || '', region: '', age: '', tastingDate: new Date(log.createdAt).toISOString().split('T')[0],
          rating: log.rating, color: '',
          noseProfile: { chocolate: 0, fruity: 0, floral: 0, spicy: 0, cereal: 0, peaty: 0, sulphury: 0, feinty: 0, nutty: 0, woody: 0, winey: 0 },
          noseNotes: '',
          tasteProfile: { chocolate: 0, fruity: 0, floral: 0, spicy: 0, cereal: 0, peaty: 0, sulphury: 0, feinty: 0, nutty: 0, woody: 0, winey: 0 },
          tasteCharacteristics: { light: false, smooth: false, creamy: false, oily: false, dry: false, powerful: false },
          tasteNotes: '',
          finishLength: 0, finishNotes: '', location: log.location || '', memo: ''
        };

        lines.forEach((line: string) => {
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
            } catch (e) { console.warn('향 프로파일 파싱 실패:', e); }
          }
          if (line.includes('향 노트:')) parsedData.noseNotes = line.split('향 노트:')[1]?.trim() || '';
          if (line.includes('맛 프로파일:')) {
            try {
              const profileStr = line.split('맛 프로파일:')[1]?.trim();
              if (profileStr) {
                const profile = JSON.parse(profileStr);
                parsedData.tasteProfile = { ...parsedData.tasteProfile, ...profile };
              }
            } catch (e) { console.warn('맛 프로파일 파싱 실패:', e); }
          }
          if (line.includes('맛 특성:')) {
            const characteristics = line.split('맛 특성:')[1]?.trim() || '';
            if (characteristics) {
              characteristics.split(',').forEach((char: string) => {
                const trimmed = char.trim().toLowerCase();
                if (parsedData.tasteCharacteristics.hasOwnProperty(trimmed)) {
                  parsedData.tasteCharacteristics[trimmed as keyof typeof parsedData.tasteCharacteristics] = true;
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

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleWhiskySelect = (whiskyName: string) => {
    const selectedWhisky = whiskies.find((w: any) => w.nameKo === whiskyName);
    if (selectedWhisky) {
      setFormData(prev => ({
        ...prev,
        productName: selectedWhisky.nameKo,
        distillery: selectedWhisky.distillery,
        type: selectedWhisky.category,
        region: selectedWhisky.region,
        age: selectedWhisky.age,
      }));
    } else {
      setFormData(prev => ({ ...prev, productName: whiskyName }));
    }
  };

  const handleNestedChange = (parent: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...prev[parent as keyof typeof prev], [field]: value }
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
          className={`text-3xl ${i <= formData.rating ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-400 transition`}
        >
          ★
        </button>
      );
    }
    return stars;
  };

  const renderProfileChart = (profile: any, onChange: (field: string, value: number) => void) => {
    return (
      <div className="relative w-48 h-48 mx-auto">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="100" cy="100" r="80" fill="none" stroke="var(--border)" strokeWidth="1"/>
          <circle cx="100" cy="100" r="60" fill="none" stroke="var(--border)" strokeWidth="1"/>
          <circle cx="100" cy="100" r="40" fill="none" stroke="var(--border)" strokeWidth="1"/>
          <circle cx="100" cy="100" r="20" fill="none" stroke="var(--border)" strokeWidth="1"/>

          {profileLabels.map((label, index) => {
            const angle = (index * 360) / profileLabels.length;
            const radian = (angle * Math.PI) / 180;
            const x = 100 + 80 * Math.cos(radian - Math.PI / 2);
            const y = 100 + 80 * Math.sin(radian - Math.PI / 2);

            return (
              <line
                key={label}
                x1="100" y1="100" x2={x} y2={y}
                stroke="var(--border)" strokeWidth="1"
              />
            );
          })}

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
                cx={x} cy={y} r="3"
                fill="var(--accent)"
                onClick={() => {
                  const newValue = (value + 1) % 6;
                  onChange(label.toLowerCase(), newValue);
                }}
                className="cursor-pointer hover:r-4 transition-all"
              />
            );
          })}
        </svg>

        {profileLabels.map((label, index) => {
          const angle = (index * 360) / profileLabels.length;
          const radian = (angle * Math.PI) / 180;
          const x = 100 + 95 * Math.cos(radian - Math.PI / 2);
          const y = 100 + 95 * Math.sin(radian - Math.PI / 2);

          return (
            <div
              key={label}
              className="absolute text-xs font-medium text-foreground/70"
              style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
            >
              {label}
            </div>
          );
        })}
      </div>
    );
  };

  const onSubmit = async (e: React.FormEvent) => {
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
      const detailedMemo = `
타입: ${formData.type}
제품명: ${formData.productName}
증류소: ${formData.distillery}
색상: ${formData.color}
향 프로파일: ${JSON.stringify(formData.noseProfile)}
향 노트: ${formData.noseNotes}
맛 프로파일: ${JSON.stringify(formData.tasteProfile)}
맛 특성: ${Object.keys(formData.tasteCharacteristics).filter(k => formData.tasteCharacteristics[k as keyof typeof formData.tasteCharacteristics]).join(', ')}
맛 노트: ${formData.tasteNotes}
피니시 길이: ${formData.finishLength}/10
피니시 노트: ${formData.finishNotes}
추가 메모: ${formData.memo}
      `;

      let whiskyId = null;
      const selectedWhisky = whiskies.find((w: any) => w.nameKo === formData.productName);

      if (selectedWhisky) {
        whiskyId = selectedWhisky.id;
      } else if (formData.productName) {
        const tempWhisky = {
          nameKo: formData.productName, nameEn: formData.productName,
          category: formData.type || '기타', distillery: formData.distillery || '미지정 증류소',
          region: formData.region || '미지정 지역', age: formData.age || 'NAS',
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

      if (isEditMode) {
        await axios.put(
          `${API_BASE}/api/logs/${editLogId}`,
          { rating: formData.rating, memo: detailedMemo, location: formData.location, whiskyId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.post(
          `${API_BASE}/api/logs`,
          { whiskyId, rating: formData.rating, memo: detailedMemo, imageUrl: '', location: formData.location },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setSuccess(true);
      setTimeout(() => { router.push('/dashboard'); }, 2000);

    } catch (err: any) {
      setError('저장에 실패했습니다: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-2">
          <h1 className="text-4xl font-serif font-bold text-foreground">새 시음 기록</h1>
          <p className="text-foreground/60">The Cask 시음 경험 기록</p>
        </div>

        <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl text-accent">시음 상세 정보</CardTitle>
            <CardDescription>The Cask 시음 정보 입력</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-8">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="type" className="text-sm font-medium text-foreground/90">종류 (Type)</label>
                    <input
                      id="type"
                      type="text"
                      value={formData.type}
                      onChange={(e) => handleInputChange('type', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="productName" className="text-sm font-medium text-foreground/90">제품명 (Product Name)</label>
                    <select
                      id="productName"
                      value={formData.productName}
                      onChange={(e) => handleWhiskySelect(e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    >
                      <option value="">위스키를 선택하세요 ({whiskies.length}개 로드됨)</option>
                      {whiskies.map((whisky: any) => (
                        <option key={whisky.id} value={whisky.nameKo}>
                          {whisky.nameKo} ({whisky.nameEn})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      onChange={(e) => handleInputChange('productName', e.target.value)}
                      placeholder="또는 직접 입력"
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="country" className="text-sm font-medium text-foreground/90">국가 (Country)</label>
                    <input
                      id="country"
                      type="text"
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="alcoholContent" className="text-sm font-medium text-foreground/90">알콜도수 (Alcohol Content)</label>
                    <input
                      id="alcoholContent"
                      type="text"
                      value={formData.alcoholContent}
                      onChange={(e) => handleInputChange('alcoholContent', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="openingDate" className="text-sm font-medium text-foreground/90">개봉일 (Opening Date)</label>
                    <input
                      id="openingDate"
                      type="date"
                      value={formData.openingDate}
                      onChange={(e) => handleInputChange('openingDate', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="distillery" className="text-sm font-medium text-foreground/90">증류소 (Distillery)</label>
                    <input
                      id="distillery"
                      type="text"
                      value={formData.distillery}
                      onChange={(e) => handleInputChange('distillery', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="region" className="text-sm font-medium text-foreground/90">지역 (Region)</label>
                    <input
                      id="region"
                      type="text"
                      value={formData.region}
                      onChange={(e) => handleInputChange('region', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="age" className="text-sm font-medium text-foreground/90">AGE or 등급</label>
                    <input
                      id="age"
                      type="text"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="tastingDate" className="text-sm font-medium text-foreground/90">시음일 (Tasting Date)</label>
                    <input
                      id="tastingDate"
                      type="date"
                      value={formData.tastingDate}
                      onChange={(e) => handleInputChange('tastingDate', e.target.value)}
                      className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* RATING */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/90">등급</label>
                <div className="flex items-center space-x-2">{renderStars()}</div>
              </div>

              {/* COLOUR */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/90 flex items-center gap-2">
                  <span className="text-lg">🍷</span> COLOUR
                </label>
                <RadioGroup value={formData.color} onValueChange={(value) => handleInputChange('color', value)} className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2">
                  {colorOptions.map((color) => (
                    <div key={color} className="flex flex-col items-center space-y-1">
                      <RadioGroupItem value={color} id={`color-${color}`} className="accent-accent" />
                      <Label htmlFor={`color-${color}`} className="text-xs text-center">{color}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* NOSE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="text-sm font-medium text-foreground/90 flex items-center gap-2 mb-2 block">
                    <span className="text-lg">👃</span> NOSE Profile
                  </label>
                  {renderProfileChart(formData.noseProfile, (field, value) => handleNestedChange('noseProfile', field, value))}
                </div>
                <div>
                  <label htmlFor="noseNotes" className="text-sm font-medium text-foreground/90 mb-2 block">NOSE Notes</label>
                  <textarea
                    id="noseNotes"
                    value={formData.noseNotes}
                    onChange={(e) => handleInputChange('noseNotes', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all resize-none"
                    placeholder="향에 대한 자유로운 메모..."
                  />
                </div>
              </div>

              {/* TASTE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="text-sm font-medium text-foreground/90 flex items-center gap-2 mb-2 block">
                    <span className="text-lg">👅</span> TASTE Profile
                  </label>
                  {renderProfileChart(formData.tasteProfile, (field, value) => handleNestedChange('tasteProfile', field, value))}
                  <div className="mt-4">
                    <label className="text-sm font-medium text-foreground/90 mb-2 block">TASTE Characteristics</label>
                    <div className="grid grid-cols-2 gap-2">
                      {tasteCharacteristics.map((char) => (
                        <div key={char} className="flex items-center space-x-2">
                          <Checkbox
                            id={`taste-char-${char}`}
                            checked={formData.tasteCharacteristics[char.toLowerCase() as keyof typeof formData.tasteCharacteristics]}
                            onCheckedChange={(checked) => handleNestedChange('tasteCharacteristics', char.toLowerCase(), checked)}
                          />
                          <Label htmlFor={`taste-char-${char}`}>{char}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="tasteNotes" className="text-sm font-medium text-foreground/90 mb-2 block">TASTE Notes</label>
                  <textarea
                    id="tasteNotes"
                    value={formData.tasteNotes}
                    onChange={(e) => handleInputChange('tasteNotes', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all resize-none"
                    placeholder="맛에 대한 자유로운 메모..."
                  />
                </div>
              </div>

              {/* FINISH */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/90 flex items-center gap-2">
                  <span className="text-lg">🏁</span> FINISH
                </label>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="finishLength" className="block mb-1 text-sm text-foreground/80">
                      LENGTH: <span className="font-normal text-muted-foreground">{formData.finishLength}/10</span>
                    </label>
                    <Slider
                      id="finishLength"
                      min={0} max={10} step={1}
                      value={[formData.finishLength]}
                      onValueChange={(value) => handleInputChange('finishLength', value[0])}
                      className="w-full"
                    />
                  </div>
                  <textarea
                    id="finishNotes"
                    value={formData.finishNotes}
                    onChange={(e) => handleInputChange('finishNotes', e.target.value)}
                    rows={2}
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all resize-none"
                    placeholder="피니시에 대한 자유로운 메모..."
                  />
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="location" className="text-sm font-medium text-foreground/90">시음 장소</label>
                  <input
                    id="location"
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all"
                    placeholder="집, 바, 레스토랑 등"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="memo" className="text-sm font-medium text-foreground/90">전체 메모</label>
                  <textarea
                    id="memo"
                    value={formData.memo}
                    onChange={(e) => handleInputChange('memo', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all resize-none"
                    placeholder="전체적인 느낌이나 특별한 기억 등..."
                  />
                </div>
              </div>

              {error && (
                <div className="bg-destructive/20 border border-destructive/50 text-destructive-foreground px-4 py-3 rounded text-center">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-primary/20 border border-primary/50 text-primary-foreground px-4 py-3 rounded text-center">
                  시음 기록이 성공적으로 저장되었습니다! 대시보드로 이동합니다...
                </div>
              )}

              <div className="flex gap-3 pt-6">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12"
                >
                  {loading ? '저장 중...' : (isEditMode ? '수정 완료' : '시음 저장')}
                </Button>
                <Link href="/my-logs" className="flex-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 border-border/50 text-foreground hover:bg-card/50"
                  >
                    취소
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

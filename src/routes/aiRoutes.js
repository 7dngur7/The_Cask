const { Router } = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

router.post('/summarize', async (req, res) => {
  const { note } = req.body || {};
  if (!note || typeof note !== 'string') {
    return res.status(400).json({ error: 'note is required' });
  }
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const primaryModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const systemPrompt = 'Extract exactly 5 concise flavor/aroma keywords from the note. Respond as a JSON array of strings only.';
    const prompt = `${systemPrompt}\n\nNote: ${note}`;
    
    let content;
    try {
      const result = await primaryModel.generateContent(prompt);
      const response = await result.response;
      content = response.text();
    } catch (e) {
      // 429 등으로 실패 시 경량/안정 모델로 폴백
      try {
        const fallbackModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
        const result = await fallbackModel.generateContent(prompt);
        const response = await result.response;
        content = response.text();
      } catch (e2) {
        if (e2?.status === 429 || e?.status === 429) {
          return res.json({ keywords: ["vanilla","honey","dried fruit","oak","spice"], note: "AI rate limit reached - offline fallback" });
        }
        throw e2;
      }
    }
    
    // JSON 형식 추출 (마크다운 코드 블록 제거)
    let jsonContent = content.trim();
    if (jsonContent.startsWith('```json')) {
      jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (jsonContent.startsWith('```')) {
      jsonContent = jsonContent.replace(/```\n?/g, '');
    }
    
    res.json({ keywords: JSON.parse(jsonContent) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to summarize' });
  }
});

router.post('/recommend', async (req, res) => {
  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'prompt is required' });
  }
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const primaryModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const systemPrompt = 'You are a whisky expert. Analyze the user\'s tasting preferences and recommend similar whiskies. Always respond in valid JSON format. 모든 응답은 반드시 한글로 작성해주세요.';
    const fullPrompt = `${systemPrompt}\n\n${prompt}`;
    
    let content;
    try {
      const result = await primaryModel.generateContent(fullPrompt);
      const response = await result.response;
      content = response.text();
    } catch (e) {
      try {
        const fallbackModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
        const result = await fallbackModel.generateContent(fullPrompt);
        const response = await result.response;
        content = response.text();
      } catch (e2) {
        if (e2?.status === 429 || e?.status === 429) {
          return res.json({
            analysis: "AI 사용량 제한으로 임시 오프라인 추천을 제공합니다.",
            recommendations: [
              { name: "GlenDronach 18 Allardice", distillery: "GlenDronach", category: "싱글 몰트", reason: "풍부한 셰리 캐스크 캐릭터" },
              { name: "Ardbeg Uigeadail", distillery: "Ardbeg", category: "싱글 몰트", reason: "피트와 셰리의 강렬한 조화" },
              { name: "Talisker 10", distillery: "Talisker", category: "싱글 몰트", reason: "후추 스파이스와 해안 풍미" }
            ]
          });
        }
        throw e2;
      }
    }
    
    try {
      // JSON 형식 추출 (마크다운 코드 블록 제거)
      let jsonContent = content.trim();
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.replace(/```\n?/g, '');
      }
      
      const parsedContent = JSON.parse(jsonContent);
      res.json(parsedContent);
    } catch (parseError) {
      // JSON 파싱 실패시 기본 응답
      res.json({
        analysis: "선택하신 위스키들을 분석한 결과, 다양한 스타일의 위스키를 즐기시는 것으로 보입니다.",
        recommendations: [
          {
            name: "글렌피딕 15년",
            distillery: "글렌피딕",
            category: "싱글 몰트",
            reason: "부드럽고 달콤한 특성이 좋아하실 것 같습니다."
          },
          {
            name: "맥켈란 18년",
            distillery: "맥켈란",
            category: "싱글 몰트",
            reason: "풍부한 오크 향과 복잡한 맛이 인상적입니다."
          },
          {
            name: "발베니 더블우드 17년",
            distillery: "발베니",
            category: "싱글 몰트",
            reason: "바닐라와 꿀의 달콤함이 특징입니다."
          }
        ]
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to get AI recommendation' });
  }
});

// 위스키 상세 정보 검색
router.post('/whisky-info', async (req, res) => {
  const { whiskyName } = req.body || {};
  if (!whiskyName || typeof whiskyName !== 'string') {
    return res.status(400).json({ error: 'whiskyName is required' });
  }
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const primaryModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const prompt = `당신은 위스키 전문가입니다. "${whiskyName}" 위스키에 대한 상세한 정보를 제공해주세요.
    
다음 형식의 JSON으로 응답해주세요:
{
  "name": "위스키 풀네임 (한글/영문)",
  "distillery": "증류소 이름",
  "region": "지역/국가",
  "category": "카테고리 (싱글 몰트, 블렌디드, 버번 등)",
  "age": "숙성 연수 (알려진 경우)",
  "abv": "알콜 도수",
  "description": "위스키에 대한 상세한 설명 (2-3 문단)",
  "tastingNotes": {
    "color": "색상 설명",
    "nose": "향 노트 (3-5가지)",
    "palate": "맛 노트 (3-5가지)",
    "finish": "피니시 설명"
  },
  "characteristics": ["특징1", "특징2", "특징3"],
  "pairings": ["페어링1", "페어링2", "페어링3"],
  "priceRange": "가격대 (추정)",
  "recommendations": ["비슷한 위스키 1", "비슷한 위스키 2", "비슷한 위스키 3"],
  "history": "위스키나 증류소의 역사/배경 (2-3 문장)"
}

만약 정확한 위스키를 찾을 수 없다면, 가장 유사한 위스키의 정보를 제공하거나 일반적인 카테고리 정보를 제공해주세요.`;
    
    let content;
    try {
      const result = await primaryModel.generateContent(prompt);
      const response = await result.response;
      content = response.text();
    } catch (e) {
      try {
        const fallbackModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
        const result = await fallbackModel.generateContent(prompt);
        const response = await result.response;
        content = response.text();
      } catch (e2) {
        if (e2?.status === 429 || e?.status === 429) {
          return res.json({
            name: whiskyName,
            category: "정보 제한 (오프라인 폴백)",
            description: "현재 AI 호출이 쿼터 제한에 걸렸습니다. 잠시 후 다시 시도해주세요.",
            tastingNotes: {
              color: "gold",
              nose: "vanilla, honey, dried fruits",
              palate: "sweet malt, gentle spice, oak",
              finish: "medium, warm, slightly spicy"
            },
            characteristics: ["오프라인 폴백", "기본 설명", "재시도 권장"]
          });
        }
        throw e2;
      }
    }
    
    try {
      // JSON 형식 추출 (마크다운 코드 블록 제거)
      let jsonContent = content.trim();
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.replace(/```\n?/g, '');
      }
      
      const parsedContent = JSON.parse(jsonContent);
      res.json(parsedContent);
    } catch (parseError) {
      console.error('JSON 파싱 실패:', parseError);
      // 파싱 실패시 원본 텍스트 반환
      res.json({
        name: whiskyName,
        description: content,
        error: 'JSON 파싱 실패. 원본 텍스트를 반환합니다.'
      });
    }
  } catch (error) {
    console.error('AI 검색 오류:', error);
    res.status(500).json({ error: 'Failed to search whisky information' });
  }
});

module.exports = router;




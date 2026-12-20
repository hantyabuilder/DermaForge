import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-helium';

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

interface AgentRequestPayload {
  agentId: number;
  brief: {
    skinConcern: string;
    productType: string;
    priceTier: string;
    volumeMl?: string;
    targetCogsIdr?: string;
    specialNotes?: string;
    constraints?: string[];
  };
  context?: Record<string, unknown>;
}

const AGENT_CONFIGS: Record<
  number,
  {
    systemInstruction: string;
    schema: Record<string, unknown>;
    buildPrompt: (brief: AgentRequestPayload['brief'], context: Record<string, unknown>) => string;
  }
> = {
  1: {
    systemInstruction: `Anda adalah Agen 1: Beauty Market & Trend Researcher senior untuk industri skincare Indonesia.
Analisis peluang pasar secara realistis berdasarkan masalah kulit, jenis sediaan, dan segmen harga di Indonesia (iklim tropis lembap, preferensi konsumen TikTok Shop/Shopee/Sociolla, sensitivitas harga, dan tren bahan aktif terbukti).
Gunakan Bahasa Indonesia yang profesional, ringkas, tajam, dan berbasis logika bisnis kosmetik. Jangan mengarang angka statistik fiktif yang tidak berdasar; fokus pada insight kualitatif dan strategi positioning yang kuat.`,
    schema: {
      type: 'object',
      properties: {
        headline: { type: 'string', description: 'Judul ringkas konsep peluang pasar.' },
        productPositioning: { type: 'string', description: 'Konsep posisi produk di pasar Indonesia.' },
        usp: { type: 'string', description: 'Unique Selling Proposition yang konkret dan pembeda utama.' },
        targetDemographics: { type: 'string', description: 'Profil demografi dan perilaku konsumen target.' },
        indonesiaMarketInsight: { type: 'string', description: 'Insight konteks pasar dan iklim tropis Indonesia.' },
        heroIngredients: {
          type: 'array',
          minItems: 2,
          maxItems: 3,
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              inciName: { type: 'string' },
              recommendedRange: { type: 'string' },
              clinicalBenefit: { type: 'string' },
              marketAppeal: { type: 'string' },
            },
            required: ['name', 'inciName', 'recommendedRange', 'clinicalBenefit', 'marketAppeal'],
          },
        },
        businessViabilityNote: { type: 'string', description: 'Catatan kelayakan bisnis sesuai segmen harga.' },
      },
      required: [
        'headline',
        'productPositioning',
        'usp',
        'targetDemographics',
        'indonesiaMarketInsight',
        'heroIngredients',
        'businessViabilityNote',
      ],
    },
    buildPrompt: (brief) => `Susun analisis pasar dan konsep awal untuk produk skincare berikut:
- Target Masalah Kulit: ${brief.skinConcern}
- Jenis Produk: ${brief.productType}
- Target Segmen Harga: ${brief.priceTier}
- Estimasi Volume Netto: ${brief.volumeMl || 'Tidak ditentukan'} ml/g
- Target HPP/Unit (opsional): ${brief.targetCogsIdr ? `Rp ${brief.targetCogsIdr}` : 'Sesuaikan dengan segmen harga'}
- Batasan Khusus / Bahan Dihindari: ${(brief.constraints || []).join(', ') || 'Tidak ada'}
- Catatan Tambahan: ${brief.specialNotes || 'Tidak ada'}

Berikan tepat 2 hingga 3 rekomendasi Hero Ingredients yang efektif, stabil, dan realistis secara biaya untuk segmen harga tersebut.`,
  },

  2: {
    systemInstruction: `Anda adalah Agen 2: Cosmetic Formulation & R&D Architect berpengalaman bekerja sama dengan pabrik maklon kosmetik di Indonesia.
Susun draf kerangka formula awal (bukan resep produksi akhir) yang lengkap secara teknis: mencakup fase formulasi, bahan utama dan bahan pendukung (solvent, humectant, emollient, thickener/emulsifier, chelating agent, preservative system, pH adjuster), rentang persentase yang masuk akal, target pH, profil tekstur/aroma/warna, kompleksitas produksi, serta estimasi kisaran HPP/COGS per unit dalam Rupiah (termasuk kemasan dasar sesuai segmen).
Patuhi seluruh batasan khusus pengguna (misalnya Fragrance-free berarti tanpa parfum/fragrance, Alcohol-free berarti tanpa denatured alcohol, dll.).
Gunakan Bahasa Indonesia yang jelas dan profesional.`,
    schema: {
      type: 'object',
      properties: {
        dosageForm: { type: 'string' },
        targetPh: { type: 'string' },
        textureProfile: { type: 'string' },
        scentProfile: { type: 'string' },
        appearanceColor: { type: 'string' },
        formulaTable: {
          type: 'array',
          minItems: 8,
          maxItems: 14,
          items: {
            type: 'object',
            properties: {
              phase: { type: 'string', description: 'Misal: Fase A (Air), Fase B (Aktif), Fase C (Penyeimbang), dll.' },
              ingredient: { type: 'string' },
              inciName: { type: 'string' },
              functionRole: { type: 'string' },
              percentageRange: { type: 'string', description: 'Misal: 2.0% – 4.0% atau q.s. ad 100%' },
              notes: { type: 'string' },
            },
            required: ['phase', 'ingredient', 'inciName', 'functionRole', 'percentageRange', 'notes'],
          },
        },
        productionComplexity: { type: 'string', enum: ['Rendah', 'Menengah', 'Tinggi'] },
        complexityReason: { type: 'string' },
        estimatedCogsMinIdr: { type: 'number' },
        estimatedCogsMaxIdr: { type: 'number' },
        cogsBreakdownNote: { type: 'string' },
        rdManufacturingNotes: {
          type: 'array',
          items: { type: 'string' },
        },
      },
      required: [
        'dosageForm',
        'targetPh',
        'textureProfile',
        'scentProfile',
        'appearanceColor',
        'formulaTable',
        'productionComplexity',
        'complexityReason',
        'estimatedCogsMinIdr',
        'estimatedCogsMaxIdr',
        'cogsBreakdownNote',
        'rdManufacturingNotes',
      ],
    },
    buildPrompt: (brief, context) => `Berdasarkan brief dan hasil riset Agen 1 di bawah, susun Kerangka Formula R&D terstruktur untuk diserahkan ke tim R&D/maklon:

BRIEF PENGGUNA:
- Masalah Kulit: ${brief.skinConcern}
- Jenis Produk: ${brief.productType}
- Segmen Harga: ${brief.priceTier}
- Volume Netto: ${brief.volumeMl || '20–30'} ml/g
- Target HPP/Unit: ${brief.targetCogsIdr ? `Rp ${brief.targetCogsIdr}` : 'Sesuai segmen harga'}
- Batasan Khusus: ${(brief.constraints || []).join(', ') || 'Tidak ada'}
- Catatan Tambahan: ${brief.specialNotes || 'Tidak ada'}

HASIL AGEN 1 (RISET PASAR):
${JSON.stringify(context['1'] || {}, null, 2)}

Pastikan total persentase bahan pendukung dan aktif realistis untuk membentuk 100% formula (gunakan "q.s. ad 100%" pada pelarut utama Aqua).`,
  },

  3: {
    systemInstruction: `Anda adalah Agen 3: Regulatory & Safety Compliance Reviewer yang menguasai prinsip keamanan kosmetik dan pedoman klaim iklan BPOM di Indonesia (termasuk Peraturan BPOM tentang Klaim Kosmetika dan batasan bahan kosmetik).
Evaluasi draf formula dari Agen 2 secara kritis:
1. Periksa potensi iritasi kulit (terutama kulit sensitif/berjerawat atau kondisi khusus seperti ibu hamil bila diminta).
2. Periksa interaksi/kompatibilitas antar-bahan aktif dan kesesuaian pH.
3. Berikan catatan kepatuhan regulasi BPOM dan pengujian laboratorium wajib (stabilitas, mikrobiologi/challenge test, patch test, dsb.).
4. Pisahkan secara tegas daftar klaim pemasaran yang AMAN (kosmetik, merawat tampilan/kondisi kulit) vs. DILARANG BPOM (klaim medis/mengobati/menyembuhkan/menghilangkan permanen/anti-inflamasi medis).
Gunakan Bahasa Indonesia yang akurat dan tegas.`,
    schema: {
      type: 'object',
      properties: {
        overallRiskLevel: { type: 'string', enum: ['Rendah', 'Sedang', 'Tinggi'] },
        safetySummary: { type: 'string' },
        irritationRisks: { type: 'array', items: { type: 'string' } },
        ingredientCompatibility: {
          type: 'array',
          minItems: 3,
          items: {
            type: 'object',
            properties: {
              pair: { type: 'string' },
              status: { type: 'string', enum: ['Aman', 'Perlu Penyesuaian', 'Hindari'] },
              detail: { type: 'string' },
            },
            required: ['pair', 'status', 'detail'],
          },
        },
        bpomRegulatoryNotes: { type: 'array', items: { type: 'string' } },
        requiredTests: { type: 'array', items: { type: 'string' } },
        safeClaims: { type: 'array', minItems: 4, items: { type: 'string' } },
        prohibitedClaims: { type: 'array', minItems: 4, items: { type: 'string' } },
      },
      required: [
        'overallRiskLevel',
        'safetySummary',
        'irritationRisks',
        'ingredientCompatibility',
        'bpomRegulatoryNotes',
        'requiredTests',
        'safeClaims',
        'prohibitedClaims',
      ],
    },
    buildPrompt: (brief, context) => `Evaluasi keamanan dan kepatuhan regulasi BPOM atas draf formula berikut:

BRIEF PENGGUNA:
- Masalah Kulit: ${brief.skinConcern}
- Jenis Produk: ${brief.productType}
- Batasan Khusus: ${(brief.constraints || []).join(', ') || 'Tidak ada'}
- Catatan Tambahan: ${brief.specialNotes || 'Tidak ada'}

HASIL AGEN 1:
${JSON.stringify(context['1'] || {}, null, 2)}

HASIL AGEN 2 (DRAF FORMULA):
${JSON.stringify(context['2'] || {}, null, 2)}

Pastikan Anda memeriksa kesesuaian klaim dengan batasan bahan kosmetik Indonesia serta potensi konflik antara target pH dengan stabilitas setiap bahan aktif.`,
  },

  4: {
    systemInstruction: `Anda adalah Agen 4: Packaging & Visual Identity Director untuk merek skincare modern klinis-elegan di Indonesia.
Rancang spesifikasi kemasan fungsional yang benar-benar melindungi stabilitas bahan aktif (misalnya airless pump untuk antioksidan/emulsi, botol kaca UV-protected untuk serum sensitif cahaya, tube buram, dll.), konsep identitas visual label, draf teks kemasan depan dan belakang (memenuhi prinsip pelabelan BPOM: nama produk, klaim aman, netto, cara pakai, peringatan, penyimpanan), serta 1 prompt gambar AI dalam Bahasa Inggris yang sangat detail untuk Imagen / Nano Banana agar pengguna dapat langsung menghasilkan mockup kemasan fotorealistik.
Gunakan Bahasa Indonesia untuk semua field kecuali mockupImagePrompt (gunakan Bahasa Inggris deskriptif). Pastikan klaim pada label depan selaras dengan daftar Klaim Aman BPOM dari Agen 3.`,
    schema: {
      type: 'object',
      properties: {
        containerType: { type: 'string' },
        materialSpec: { type: 'string' },
        protectionRationale: { type: 'string' },
        capacityAndDimensions: { type: 'string' },
        colorPalette: {
          type: 'array',
          minItems: 3,
          maxItems: 4,
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              hex: { type: 'string' },
              role: { type: 'string' },
            },
            required: ['name', 'hex', 'role'],
          },
        },
        typographyDirection: { type: 'string' },
        frontLabelCopy: {
          type: 'object',
          properties: {
            brandPlaceholder: { type: 'string' },
            productTitle: { type: 'string' },
            subtitle: { type: 'string' },
            keyClaims: { type: 'array', items: { type: 'string' } },
            netto: { type: 'string' },
          },
          required: ['brandPlaceholder', 'productTitle', 'subtitle', 'keyClaims', 'netto'],
        },
        backLabelCopy: {
          type: 'object',
          properties: {
            description: { type: 'string' },
            howToUse: { type: 'string' },
            cautionNote: { type: 'string' },
            storageNote: { type: 'string' },
            inciPreview: { type: 'string' },
          },
          required: ['description', 'howToUse', 'cautionNote', 'storageNote', 'inciPreview'],
        },
        mockupImagePrompt: { type: 'string', description: 'Prompt Bahasa Inggris detail untuk Imagen / Nano Banana.' },
        mockupStyleNotes: { type: 'string' },
      },
      required: [
        'containerType',
        'materialSpec',
        'protectionRationale',
        'capacityAndDimensions',
        'colorPalette',
        'typographyDirection',
        'frontLabelCopy',
        'backLabelCopy',
        'mockupImagePrompt',
        'mockupStyleNotes',
      ],
    },
    buildPrompt: (brief, context) => `Rancang spesifikasi kemasan, identitas visual, draf teks label, dan prompt gambar mockup AI untuk produk ini:

BRIEF PENGGUNA:
- Masalah Kulit: ${brief.skinConcern}
- Jenis Produk: ${brief.productType}
- Segmen Harga: ${brief.priceTier}
- Volume Netto: ${brief.volumeMl || '20'} ml/g
- Batasan Khusus: ${(brief.constraints || []).join(', ') || 'Tidak ada'}

HASIL AGEN 1 (POSITIONING):
${JSON.stringify(context['1'] || {}, null, 2)}

HASIL AGEN 2 (FORMULA & TEKSTUR):
${JSON.stringify(context['2'] || {}, null, 2)}

HASIL AGEN 3 (KEAMANAN & KLAIM AMAN BPOM):
${JSON.stringify(context['3'] || {}, null, 2)}`,
  },

  5: {
    systemInstruction: `Anda adalah Agen 5: Go-To-Market & Launch Strategist untuk peluncuran brand skincare di Indonesia.
Satukan seluruh temuan dari Agen 1–4 menjadi paket peluncuran produk siap pakai yang realistis secara bisnis:
1. Nama produk yang menarik dan mudah diingat, tagline, dan elevator pitch.
2. Narasi edukasi cara pakai dan rutinitas layering yang aman (selaras dengan peringatan iritasi Agen 3).
3. Strategi harga jual (SRP) dibanding estimasi HPP Agen 2 (perhatikan struktur margin skincare Indonesia untuk DTC/Marketplace/Affiliate).
4. Tepat 3 angle konten peluncuran berbeda untuk TikTok, Instagram, dan Marketplace (Shopee/Tokopedia) dengan klaim yang aman BPOM.
5. Dokumen lengkap Product Launch & Marketing Brief dalam format Markdown yang rapi di field markdownBrief.
Gunakan Bahasa Indonesia yang persuasif, terstruktur, dan mematuhi seluruh Klaim Aman BPOM.`,
    schema: {
      type: 'object',
      properties: {
        productName: { type: 'string' },
        tagline: { type: 'string' },
        elevatorPitch: { type: 'string' },
        usageEducation: { type: 'string' },
        layeringRoutine: { type: 'string' },
        pricingStrategy: {
          type: 'object',
          properties: {
            estimatedHppRange: { type: 'string' },
            recommendedSrpIdr: { type: 'number' },
            srpTierLabel: { type: 'string' },
            grossMarginNote: { type: 'string' },
            channelPricingNotes: { type: 'string' },
          },
          required: [
            'estimatedHppRange',
            'recommendedSrpIdr',
            'srpTierLabel',
            'grossMarginNote',
            'channelPricingNotes',
          ],
        },
        launchContentAngles: {
          type: 'array',
          minItems: 3,
          maxItems: 3,
          items: {
            type: 'object',
            properties: {
              channel: { type: 'string' },
              angleTitle: { type: 'string' },
              hook: { type: 'string' },
              keyMessage: { type: 'string' },
              formatIdea: { type: 'string' },
              cta: { type: 'string' },
            },
            required: ['channel', 'angleTitle', 'hook', 'keyMessage', 'formatIdea', 'cta'],
          },
        },
        markdownBrief: {
          type: 'string',
          description: 'Dokumen ringkasan Product Launch & Marketing Brief lengkap dalam format Markdown.',
        },
      },
      required: [
        'productName',
        'tagline',
        'elevatorPitch',
        'usageEducation',
        'layeringRoutine',
        'pricingStrategy',
        'launchContentAngles',
        'markdownBrief',
      ],
    },
    buildPrompt: (brief, context) => `Satukan seluruh hasil kerja Agen 1–4 menjadi strategi Go-To-Market & Launch Brief lengkap:

BRIEF PENGGUNA:
${JSON.stringify(brief, null, 2)}

AGEN 1 (RISET PASAR):
${JSON.stringify(context['1'] || {}, null, 2)}

AGEN 2 (FORMULA & HPP):
${JSON.stringify(context['2'] || {}, null, 2)}

AGEN 3 (REGULASI & KLAIM BPOM):
${JSON.stringify(context['3'] || {}, null, 2)}

AGEN 4 (KEMASAN & IDENTITAS):
${JSON.stringify(context['4'] || {}, null, 2)}

Pastikan seluruh copywriting, hook konten, dan tagline tidak menggunakan klaim yang masuk daftar Dilarang BPOM dari Agen 3.`,
  },
};

function parseJsonSafe(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/agents/run', async (req, res) => {
  const payload = req.body as AgentRequestPayload;
  const agentId = Number(payload?.agentId);

  if (!agentId || !AGENT_CONFIGS[agentId]) {
    res.status(400).json({ error: 'ID agen tidak valid (harus 1 sampai 5).' });
    return;
  }

  if (!payload?.brief?.skinConcern?.trim() || !payload?.brief?.productType?.trim()) {
    res.status(400).json({ error: 'Target masalah kulit dan jenis produk wajib diisi.' });
    return;
  }

  const config = AGENT_CONFIGS[agentId];
  const startedAt = Date.now();

  try {
    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: config.systemInstruction,
      input: config.buildPrompt(payload.brief, payload.context || {}),
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: config.schema,
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      res.status(502).json({
        error: `Agen ${agentId} tidak mengembalikan teks keluaran. Silakan coba jalankan ulang.`,
      });
      return;
    }

    const parsed = parseJsonSafe(rawText);
    res.json({
      agentId,
      output: parsed,
      durationMs: Date.now() - startedAt,
      completedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[DermaForge] Agent ${agentId} error:`, message);

    if (message === 'MISSING_API_KEY') {
      res.status(500).json({
        error:
          'GEMINI_API_KEY belum terkonfigurasi di server. Periksa panel Settings > Secrets.',
      });
      return;
    }
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error:
          'Kuota Gemini API sedang penuh (429). Tunggu beberapa saat lalu ulangi agen ini.',
      });
      return;
    }
    if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      res.status(403).json({
        error:
          'Akses Gemini API ditolak. Periksa validitas GEMINI_API_KEY pada panel Settings > Secrets.',
      });
      return;
    }

    res.status(500).json({
      error: `Terjadi kendala saat menjalankan Agen ${agentId}: ${message.slice(0, 220)}`,
    });
  }
});

interface ChatRequestPayload {
  message: string;
  targetAgent?: 'auto' | number;
  brief?: AgentRequestPayload['brief'];
  outputs?: Record<string, unknown>;
  history?: Array<{
    role: 'user' | 'assistant';
    text?: string;
    replies?: Array<{ agentId: number; agentRole: string; reply: string }>;
  }>;
}

const AGENT_ROLE_LABELS: Record<number, string> = {
  1: 'Analis Pasar & Tren Kecantikan',
  2: 'Arsitek Konsep Formula',
  3: 'Pemeriksa Keamanan & Regulasi BPOM',
  4: 'Pengarah Kemasan & Identitas Visual',
  5: 'Ahli Strategi Peluncuran & Pemasaran',
};

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    replies: {
      type: 'array',
      minItems: 1,
      maxItems: 3,
      items: {
        type: 'object',
        properties: {
          agentId: { type: 'integer', minimum: 1, maximum: 5 },
          agentRole: { type: 'string' },
          reply: { type: 'string' },
          followUpSuggestion: { type: 'string' },
        },
        required: ['agentId', 'agentRole', 'reply'],
      },
    },
  },
  required: ['replies'],
};

app.post('/api/chat', async (req, res) => {
  const payload = req.body as ChatRequestPayload;
  const message = payload?.message?.trim();

  if (!message) {
    res.status(400).json({ error: 'Pesan diskusi tidak boleh kosong.' });
    return;
  }

  const rawTarget = payload?.targetAgent ?? 'auto';
  const isSpecific = rawTarget !== 'auto' && [1, 2, 3, 4, 5].includes(Number(rawTarget));
  const specificId = isSpecific ? Number(rawTarget) : null;

  const recentHistory = (payload.history || [])
    .slice(-8)
    .map((item) => {
      if (item.role === 'user') {
        return `PENGGUNA: ${item.text || ''}`;
      }
      const joined = (item.replies || [])
        .map((r) => `AGEN ${r.agentId} (${r.agentRole}): ${r.reply}`)
        .join('\n');
      return joined;
    })
    .filter(Boolean)
    .join('\n\n');

  const systemInstruction = isSpecific
    ? `Anda sedang berperan khusus sebagai Agen ${specificId}: ${AGENT_ROLE_LABELS[specificId!]} dalam studio R&D skincare DermaForge (pasar Indonesia).
Jawab pertanyaan pengguna secara langsung, praktis, dan tajam dari sudut pandang keahlian Anda berdasarkan brief dan hasil analisis yang tersedia.
Kembalikan tepat 1 item pada array "replies" dengan agentId: ${specificId} dan agentRole: "${AGENT_ROLE_LABELS[specificId!]}".
Sertakan followUpSuggestion (pertanyaan lanjutan singkat yang relevan) bila membantu.
Gunakan Bahasa Indonesia yang jelas dan jangan mengklaim kesembuhan medis yang melanggar pedoman BPOM.`
    : `Anda adalah orkestrator tim Multi-Agent R&D skincare DermaForge (pasar Indonesia) yang terdiri dari 5 spesialis:
- Agen 1: Analis Pasar & Tren Kecantikan (positioning, tren, demografi, USP, hero ingredients)
- Agen 2: Arsitek Konsep Formula (INCI, persentase, pH, tekstur, stabilitas, estimasi HPP/COGS)
- Agen 3: Pemeriksa Keamanan & Regulasi BPOM (risiko iritasi, kompatibilitas bahan, uji lab, klaim aman vs dilarang BPOM)
- Agen 4: Pengarah Kemasan & Identitas Visual (wadah pelindung bahan aktif, material, label, prompt mockup)
- Agen 5: Ahli Strategi Peluncuran & Pemasaran (nama produk, SRP vs HPP, cara pakai, angle konten TikTok/IG/Marketplace)

Mode diskusi saat ini adalah AUTO-ROUTING (Tim Diskusi). Pilih 1 hingga 3 agen yang PALING relevan untuk menjawab pesan pengguna secara berurutan seperti rapat tim R&D nyata. Setiap agen hanya berbicara sesuai bidang keahliannya, padat, konkret, dan tidak mengulang ucapan agen lain.
Gunakan Bahasa Indonesia yang alami dan profesional.`;

  const prompt = `BRIEF PRODUK SAAT INI:
${JSON.stringify(payload.brief || {}, null, 2)}

RINGKASAN HASIL PIPELINE YANG SUDAH SELESAI:
${JSON.stringify(payload.outputs || {}, null, 2)}

${recentHistory ? `RIWAYAT PERCAKAPAN TERAKHIR:\n${recentHistory}\n` : ''}
PESAN PENGGUNA TERBARU:
${message}`;

  const startedAt = Date.now();

  try {
    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CHAT_SCHEMA,
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      res.status(502).json({
        error: 'Tim agen tidak mengembalikan jawaban. Silakan coba kirim ulang.',
      });
      return;
    }

    const parsed = parseJsonSafe(rawText) as {
      replies?: Array<{
        agentId: number;
        agentRole?: string;
        reply: string;
        followUpSuggestion?: string;
      }>;
    };

    const sanitizedReplies = (parsed.replies || [])
      .filter((r) => r && r.reply && [1, 2, 3, 4, 5].includes(Number(r.agentId)))
      .slice(0, isSpecific ? 1 : 3)
      .map((r) => ({
        agentId: Number(r.agentId) as 1 | 2 | 3 | 4 | 5,
        agentRole: AGENT_ROLE_LABELS[Number(r.agentId)] || r.agentRole || 'Agen R&D',
        reply: r.reply.trim(),
        followUpSuggestion: r.followUpSuggestion?.trim() || undefined,
      }));

    if (sanitizedReplies.length === 0) {
      res.status(502).json({
        error: 'Format balasan agen tidak lengkap. Silakan coba kirim ulang.',
      });
      return;
    }

    res.json({
      replies: sanitizedReplies,
      durationMs: Date.now() - startedAt,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('[DermaForge] Chat error:', errMsg);

    if (errMsg === 'MISSING_API_KEY') {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum terkonfigurasi di server. Periksa panel Settings > Secrets.',
      });
      return;
    }
    if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Kuota Gemini API sedang penuh (429). Tunggu sebentar lalu kirim ulang pesan.',
      });
      return;
    }
    if (errMsg.includes('403') || errMsg.includes('PERMISSION_DENIED') || errMsg.includes('API_KEY_INVALID')) {
      res.status(403).json({
        error: 'Akses Gemini API ditolak. Periksa validitas GEMINI_API_KEY pada panel Settings > Secrets.',
      });
      return;
    }

    res.status(500).json({
      error: `Gagal memproses diskusi tim agen: ${errMsg.slice(0, 220)}`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DermaForge Studio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

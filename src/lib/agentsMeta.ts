import type { AgentId, AgentOutputs, ProductBrief, ProductType, PriceTier } from '../types';

export interface AgentDefinition {
  id: AgentId;
  shortLabel: string;
  title: string;
  englishRole: string;
  description: string;
  deliverableSummary: string;
  workingMessage: string;
}

export const AGENTS: AgentDefinition[] = [
  {
    id: 1,
    shortLabel: 'Riset Pasar',
    title: 'Analis Pasar & Tren Kecantikan',
    englishRole: 'Beauty Market & Trend Researcher',
    description:
      'Memetakan peluang pasar skincare Indonesia, segmen demografi, positioning, USP, dan memilih 2–3 bahan aktif utama yang realistis secara bisnis.',
    deliverableSummary: 'Positioning, USP, demografi target, dan 2–3 hero ingredients.',
    workingMessage: 'Menganalisis peluang pasar Indonesia dan kandidat bahan aktif utama...',
  },
  {
    id: 2,
    shortLabel: 'Formula R&D',
    title: 'Arsitek Konsep Formula',
    englishRole: 'Cosmetic Formulation & R&D Architect',
    description:
      'Menyusun kerangka formula awal untuk pabrik maklon lengkap dengan persentase bahan, bahan pendukung, target pH, profil tekstur, dan estimasi HPP.',
    deliverableSummary: 'Tabel kerangka formula INCI, target pH, tekstur, dan estimasi COGS/HPP.',
    workingMessage: 'Menyusun tabel kerangka formula R&D, target pH, dan estimasi HPP...',
  },
  {
    id: 3,
    shortLabel: 'Regulasi BPOM',
    title: 'Pemeriksa Keamanan & Regulasi BPOM',
    englishRole: 'Regulatory & Safety Compliance Reviewer',
    description:
      'Mengevaluasi potensi iritasi kulit sensitif/berjerawat, kompatibilitas bahan aktif, persyaratan uji stabilitas, serta batasan klaim iklan BPOM.',
    deliverableSummary: 'Catatan keamanan, uji wajib lab, serta klaim aman vs. dilarang BPOM.',
    workingMessage: 'Meninjau keamanan formula, kompatibilitas bahan, dan aturan klaim BPOM...',
  },
  {
    id: 4,
    shortLabel: 'Kemasan & Visual',
    title: 'Pengarah Kemasan & Identitas Visual',
    englishRole: 'Packaging & Visual Identity Director',
    description:
      'Menentukan kemasan pelindung stabilitas bahan aktif, konsep label depan-belakang, palet visual, serta prompt mockup AI siap pakai.',
    deliverableSummary: 'Spesifikasi kemasan fungsional, draf teks label, dan prompt mockup AI.',
    workingMessage: 'Merancang spesifikasi kemasan fungsional, teks label, dan prompt visual...',
  },
  {
    id: 5,
    shortLabel: 'Strategi Launch',
    title: 'Ahli Strategi Peluncuran & Pemasaran',
    englishRole: 'Go-To-Market & Launch Strategist',
    description:
      'Menyatukan seluruh riset menjadi identitas produk final, strategi harga jual (SRP) vs HPP, narasi cara pakai, dan 3 angle konten peluncuran.',
    deliverableSummary: 'Nama produk, SRP vs HPP, panduan pakai, dan 3 angle konten peluncuran.',
    workingMessage: 'Menyusun dokumen peluncuran, strategi SRP, dan 3 angle konten kanal...',
  },
];

export const SKIN_CONCERN_PRESETS = [
  'Jerawat & Kemerahan',
  'Skin Barrier Rusak',
  'Flek Hitam & Kusam',
  'Anti-Aging & Garis Halus',
  'Kulit Kering & Dehidrasi',
  'Pori Besar & Sebum Berlebih',
];

export const PRODUCT_TYPES: ProductType[] = [
  'Serum',
  'Moisturizer',
  'Cleanser',
  'Toner',
  'Sunscreen',
  'Essence',
  'Eye Cream',
];

export const PRICE_TIERS: Array<{
  value: PriceTier;
  shortLabel: string;
  rangeHint: string;
}> = [
  {
    value: 'Ekonomis / Mass Market',
    shortLabel: 'Ekonomis',
    rangeHint: 'SRP Rp35.000 – Rp79.000',
  },
  {
    value: 'Menengah / Masstige',
    shortLabel: 'Menengah',
    rangeHint: 'SRP Rp80.000 – Rp185.000',
  },
  {
    value: 'Premium',
    shortLabel: 'Premium',
    rangeHint: 'SRP Rp190.000 – Rp450.000+',
  },
];

export const CONSTRAINT_OPTIONS = [
  'Fragrance-free',
  'Alcohol-free',
  'Bumil-friendly',
  'Non-comedogenic',
  'Silicone-free',
  'Fungal-acne safe',
  'Vegan-friendly',
  'Tanpa Essential Oil',
];

export const DEFAULT_BRIEF: ProductBrief = {
  skinConcern: 'Jerawat & Kemerahan',
  productType: 'Serum',
  priceTier: 'Menengah / Masstige',
  volumeMl: '20',
  targetCogsIdr: '22000',
  specialNotes: 'Aman untuk kulit sensitif tropis Indonesia, tidak terasa lengket di siang hari.',
  constraints: ['Fragrance-free', 'Alcohol-free', 'Non-comedogenic'],
};

export interface SampleBriefPreset {
  label: string;
  brief: ProductBrief;
}

export const SAMPLE_BRIEFS: SampleBriefPreset[] = [
  {
    label: 'Serum Jerawat Masstige',
    brief: {
      skinConcern: 'Jerawat & Kemerahan',
      productType: 'Serum',
      priceTier: 'Menengah / Masstige',
      volumeMl: '20',
      targetCogsIdr: '22000',
      specialNotes: 'Cepat meresap di cuaca lembap Indonesia, cocok dipakai pagi dan malam.',
      constraints: ['Fragrance-free', 'Alcohol-free', 'Non-comedogenic'],
    },
  },
  {
    label: 'Moisturizer Barrier Ekonomis',
    brief: {
      skinConcern: 'Skin Barrier Rusak',
      productType: 'Moisturizer',
      priceTier: 'Ekonomis / Mass Market',
      volumeMl: '30',
      targetCogsIdr: '16500',
      specialNotes: 'Tekstur gel-cream ringan, nyaman untuk pelajar dan pekerja komuter.',
      constraints: ['Fragrance-free', 'Alcohol-free', 'Bumil-friendly'],
    },
  },
  {
    label: 'Serum Flek Hitam Premium',
    brief: {
      skinConcern: 'Flek Hitam & Kusam',
      productType: 'Serum',
      priceTier: 'Premium',
      volumeMl: '30',
      targetCogsIdr: '48000',
      specialNotes: 'Fokus pencerah bertahap tanpa sensasi perih, target usia 28–45 tahun.',
      constraints: ['Fragrance-free', 'Silicone-free', 'Vegan-friendly'],
    },
  },
];

export interface ReferenceIngredient {
  name: string;
  inci: string;
  category: string;
  typicalRange: string;
  idealPh: string;
  notes: string;
}

export const REFERENCE_INGREDIENTS: ReferenceIngredient[] = [
  {
    name: 'Niacinamide',
    inci: 'Niacinamide',
    category: 'Brightening & Barrier',
    typicalRange: '2% – 5%',
    idealPh: '5.0 – 6.5',
    notes: 'Multifungsi, stabil, dan efektif di 4–5% tanpa memicu iritasi berlebih dibanding konsentrasi >10%.',
  },
  {
    name: 'Centella Asiatica Extract',
    inci: 'Centella Asiatica Extract',
    category: 'Soothing & Repair',
    typicalRange: '1% – 5%',
    idealPh: '5.0 – 7.0',
    notes: 'Sangat diminati pasar Indonesia untuk menenangkan kemerahan dan mendukung pemulihan barrier.',
  },
  {
    name: 'Panthenol (Vitamin B5)',
    inci: 'Panthenol',
    category: 'Humectant & Soothing',
    typicalRange: '1% – 5%',
    idealPh: '4.5 – 7.0',
    notes: 'Membantu hidrasi mendalam sekaligus mengurangi potensi perih pada kulit sensitif.',
  },
  {
    name: 'Ceramide NP / AP / EOP',
    inci: 'Ceramide NP',
    category: 'Barrier Lipid',
    typicalRange: '0.1% – 1.0%',
    idealPh: '5.0 – 6.5',
    notes: 'Perlu sistem emulsi/solubilisasi yang tepat agar tetap stabil dalam gel-cream atau serum emulsi.',
  },
  {
    name: 'Azelaic Acid Derivative (PAD)',
    inci: 'Potassium Azeloyl Diglycinate',
    category: 'Acne & Brightening',
    typicalRange: '3% – 10%',
    idealPh: '5.0 – 6.5',
    notes: 'Lebih lembut di kulit sensitif dan mudah larut dalam air dibanding azelaic acid murni.',
  },
  {
    name: 'Salicylic Acid (BHA)',
    inci: 'Salicylic Acid',
    category: 'Exfoliant & Anti-Acne',
    typicalRange: '0.5% – 2.0%',
    idealPh: '3.2 – 4.0',
    notes: 'Wajib cek batas konsentrasi regulasi BPOM dan edukasi penggunaan bagi kulit kering/bumil.',
  },
  {
    name: 'Alpha Arbutin',
    inci: 'Alpha-Arbutin',
    category: 'Hyper-pigmentation',
    typicalRange: '1% – 2%',
    idealPh: '5.0 – 6.5',
    notes: 'Sensitif terhadap pH ekstrem; hindari pH terlalu asam agar tidak terhidrolisis.',
  },
  {
    name: 'Tranexamic Acid',
    inci: 'Tranexamic Acid',
    category: 'Brightening & PIH',
    typicalRange: '2% – 3%',
    idealPh: '5.0 – 7.0',
    notes: 'Populer untuk noda bekas jerawat (PIH) dan aman dikombinasikan dengan Niacinamide.',
  },
];

export const STUDIO_IMAGES = {
  heroLab: '/src/assets/images/hero_formulation_lab_1797729301172.jpg',
  packagingMockup: '/src/assets/images/packaging_serum_mockup_1797729302018.jpg',
  ingredientMacro: '/src/assets/images/ingredient_botanical_macro_1797729300915.jpg',
};

export function formatIdr(value?: number | string): string {
  const num = typeof value === 'string' ? Number(value.replace(/[^\d]/g, '')) : value;
  if (!num || Number.isNaN(num)) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function buildFullMarkdownBrief(brief: ProductBrief, outputs: AgentOutputs): string {
  const lines: string[] = [];
  const productTitle = outputs[5]?.productName || `${brief.productType} ${brief.skinConcern}`;

  lines.push(`# DermaForge Product Brief — ${productTitle}`);
  lines.push('');
  lines.push(`> **Tanggal Penyusunan:** ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`);
  lines.push('');
  lines.push('## Parameter Brief Produk');
  lines.push(`- **Target Masalah Kulit:** ${brief.skinConcern}`);
  lines.push(`- **Jenis Produk:** ${brief.productType}`);
  lines.push(`- **Target Segmen Harga:** ${brief.priceTier}`);
  if (brief.volumeMl) lines.push(`- **Estimasi Volume Netto:** ${brief.volumeMl} ml/g`);
  if (brief.targetCogsIdr) lines.push(`- **Target HPP / Unit:** ${formatIdr(brief.targetCogsIdr)}`);
  if (brief.constraints.length > 0) {
    lines.push(`- **Batasan Formulasi:** ${brief.constraints.join(', ')}`);
  }
  if (brief.specialNotes.trim()) {
    lines.push(`- **Catatan Khusus:** ${brief.specialNotes.trim()}`);
  }
  lines.push('');

  if (outputs[1]) {
    const a1 = outputs[1];
    lines.push('---');
    lines.push('');
    lines.push('## 1. Riset Pasar & Tren Kecantikan');
    lines.push(`**${a1.headline}**`);
    lines.push('');
    lines.push(`- **Product Positioning:** ${a1.productPositioning}`);
    lines.push(`- **Unique Selling Proposition (USP):** ${a1.usp}`);
    lines.push(`- **Demografi Target:** ${a1.targetDemographics}`);
    lines.push(`- **Insight Pasar Indonesia:** ${a1.indonesiaMarketInsight}`);
    lines.push(`- **Kelayakan Bisnis:** ${a1.businessViabilityNote}`);
    lines.push('');
    lines.push('### Rekomendasi Bahan Aktif Utama (Hero Ingredients)');
    a1.heroIngredients.forEach((ing) => {
      lines.push(
        `- **${ing.name}** (*${ing.inciName}*, ${ing.recommendedRange}): ${ing.clinicalBenefit} Daya tarik pasar: ${ing.marketAppeal}`
      );
    });
    lines.push('');
  }

  if (outputs[2]) {
    const a2 = outputs[2];
    lines.push('---');
    lines.push('');
    lines.push('## 2. Kerangka Formula R&D (Draft untuk Tim Maklon)');
    lines.push(`- **Jenis Sediaan:** ${a2.dosageForm}`);
    lines.push(`- **Target pH:** ${a2.targetPh}`);
    lines.push(`- **Profil Tekstur:** ${a2.textureProfile}`);
    lines.push(`- **Profil Aroma:** ${a2.scentProfile}`);
    lines.push(`- **Tampilan / Warna:** ${a2.appearanceColor}`);
    lines.push(`- **Kompleksitas Produksi:** ${a2.productionComplexity} — ${a2.complexityReason}`);
    lines.push(
      `- **Estimasi HPP / COGS:** ${formatIdr(a2.estimatedCogsMinIdr)} – ${formatIdr(a2.estimatedCogsMaxIdr)} / unit`
    );
    lines.push(`- **Catatan Struktur Biaya:** ${a2.cogsBreakdownNote}`);
    lines.push('');
    lines.push('### Tabel Kerangka Formula R&D');
    lines.push('| Fase | Bahan | INCI Name | Fungsi | Rentang % | Catatan |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    a2.formulaTable.forEach((row) => {
      lines.push(
        `| ${row.phase} | ${row.ingredient} | ${row.inciName} | ${row.functionRole} | ${row.percentageRange} | ${row.notes} |`
      );
    });
    lines.push('');
    if (a2.rdManufacturingNotes.length > 0) {
      lines.push('### Catatan Teknis R&D & Manufaktur');
      a2.rdManufacturingNotes.forEach((n) => lines.push(`- ${n}`));
      lines.push('');
    }
  }

  if (outputs[3]) {
    const a3 = outputs[3];
    lines.push('---');
    lines.push('');
    lines.push('## 3. Tinjauan Keamanan & Regulasi BPOM');
    lines.push(`- **Tingkat Risiko Formulasi:** ${a3.overallRiskLevel}`);
    lines.push(`- **Ringkasan Keamanan:** ${a3.safetySummary}`);
    lines.push('');
    lines.push('### Potensi Risiko Iritasi');
    a3.irritationRisks.forEach((r) => lines.push(`- ${r}`));
    lines.push('');
    lines.push('### Kompatibilitas Antar-Bahan Aktif');
    a3.ingredientCompatibility.forEach((c) => {
      lines.push(`- **${c.pair}** [${c.status}]: ${c.detail}`);
    });
    lines.push('');
    lines.push('### Catatan Regulasi BPOM');
    a3.bpomRegulatoryNotes.forEach((n) => lines.push(`- ${n}`));
    lines.push('');
    lines.push('### Rekomendasi Pengujian Wajib');
    a3.requiredTests.forEach((t) => lines.push(`- ${t}`));
    lines.push('');
    lines.push('### Klaim Pemasaran yang Aman (Sesuai BPOM)');
    a3.safeClaims.forEach((c) => lines.push(`- [Aman] ${c}`));
    lines.push('');
    lines.push('### Klaim Pemasaran yang Dilarang / Berisiko BPOM');
    a3.prohibitedClaims.forEach((c) => lines.push(`- [Dilarang] ${c}`));
    lines.push('');
  }

  if (outputs[4]) {
    const a4 = outputs[4];
    lines.push('---');
    lines.push('');
    lines.push('## 4. Spesifikasi Kemasan & Identitas Visual');
    lines.push(`- **Jenis Kemasan:** ${a4.containerType}`);
    lines.push(`- **Spesifikasi Material:** ${a4.materialSpec}`);
    lines.push(`- **Alasan Perlindungan Bahan:** ${a4.protectionRationale}`);
    lines.push(`- **Kapasitas & Dimensi:** ${a4.capacityAndDimensions}`);
    lines.push(`- **Arahan Tipografi:** ${a4.typographyDirection}`);
    lines.push(
      `- **Palet Warna:** ${a4.colorPalette.map((p) => `${p.name} (${p.hex} - ${p.role})`).join(', ')}`
    );
    lines.push('');
    lines.push('### Draf Teks Kemasan Depan');
    lines.push(`- **Nama Produk:** ${a4.frontLabelCopy.productTitle}`);
    lines.push(`- **Subjudul:** ${a4.frontLabelCopy.subtitle}`);
    lines.push(`- **Klaim Utama:** ${a4.frontLabelCopy.keyClaims.join(' · ')}`);
    lines.push(`- **Netto:** ${a4.frontLabelCopy.netto}`);
    lines.push('');
    lines.push('### Draf Teks Kemasan Belakang');
    lines.push(`- **Deskripsi:** ${a4.backLabelCopy.description}`);
    lines.push(`- **Cara Pakai:** ${a4.backLabelCopy.howToUse}`);
    lines.push(`- **Peringatan:** ${a4.backLabelCopy.cautionNote}`);
    lines.push(`- **Penyimpanan:** ${a4.backLabelCopy.storageNote}`);
    lines.push(`- **Preview INCI:** ${a4.backLabelCopy.inciPreview}`);
    lines.push('');
    lines.push('### Prompt Visualisasi Mockup AI (Imagen / Nano Banana)');
    lines.push('```text');
    lines.push(a4.mockupImagePrompt);
    lines.push('```');
    lines.push(`*Catatan gaya visual: ${a4.mockupStyleNotes}*`);
    lines.push('');
  }

  if (outputs[5]) {
    const a5 = outputs[5];
    lines.push('---');
    lines.push('');
    lines.push('## 5. Strategi Peluncuran & Go-To-Market');
    lines.push(`- **Nama Produk Final:** ${a5.productName}`);
    lines.push(`- **Tagline:** ${a5.tagline}`);
    lines.push(`- **Elevator Pitch:** ${a5.elevatorPitch}`);
    lines.push(`- **Narasi Edukasi Cara Pakai:** ${a5.usageEducation}`);
    lines.push(`- **Rutinitas Layering:** ${a5.layeringRoutine}`);
    lines.push('');
    lines.push('### Strategi Harga Jual (SRP vs. HPP)');
    lines.push(`- **Estimasi HPP:** ${a5.pricingStrategy.estimatedHppRange}`);
    lines.push(
      `- **Rekomendasi SRP:** ${formatIdr(a5.pricingStrategy.recommendedSrpIdr)} (${a5.pricingStrategy.srpTierLabel})`
    );
    lines.push(`- **Catatan Margin Kotor:** ${a5.pricingStrategy.grossMarginNote}`);
    lines.push(`- **Strategi Kanal:** ${a5.pricingStrategy.channelPricingNotes}`);
    lines.push('');
    lines.push('### 3 Angle Konten Peluncuran');
    a5.launchContentAngles.forEach((angle, idx) => {
      lines.push(`#### ${idx + 1}. ${angle.channel} — ${angle.angleTitle}`);
      lines.push(`- **Hook:** ${angle.hook}`);
      lines.push(`- **Pesan Utama:** ${angle.keyMessage}`);
      lines.push(`- **Format Konten:** ${angle.formatIdea}`);
      lines.push(`- **CTA:** ${angle.cta}`);
      lines.push('');
    });
  }

  lines.push('---');
  lines.push('');
  lines.push('## Disclaimer Klinis & Laboratorium');
  lines.push(
    'Dokumen ini merupakan draf konsep produk dan kerangka formulasi awal yang dihasilkan oleh tim simulasi AI untuk tujuan riset dan komunikasi awal dengan pabrik maklon. Seluruh persentase bahan, target pH, kompatibilitas, stabilitas, dan keamanan wajib diuji coba secara fisik di laboratorium oleh apoteker atau formulator kosmetik bersertifikat serta melalui proses evaluasi dan notifikasi resmi BPOM sebelum diproduksi secara massal.'
  );

  return lines.join('\n');
}

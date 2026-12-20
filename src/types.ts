export type PriceTier =
  | 'Ekonomis / Mass Market'
  | 'Menengah / Masstige'
  | 'Premium';

export type ProductType =
  | 'Serum'
  | 'Moisturizer'
  | 'Cleanser'
  | 'Toner'
  | 'Sunscreen'
  | 'Essence'
  | 'Eye Cream';

export type AgentId = 1 | 2 | 3 | 4 | 5;

export type AgentStatus = 'idle' | 'running' | 'done' | 'error';

export interface ProductBrief {
  skinConcern: string;
  productType: ProductType;
  priceTier: PriceTier;
  volumeMl: string;
  targetCogsIdr: string;
  specialNotes: string;
  constraints: string[];
}

export interface HeroIngredient {
  name: string;
  inciName: string;
  recommendedRange: string;
  clinicalBenefit: string;
  marketAppeal: string;
}

export interface MarketResearchOutput {
  headline: string;
  productPositioning: string;
  usp: string;
  targetDemographics: string;
  indonesiaMarketInsight: string;
  heroIngredients: HeroIngredient[];
  businessViabilityNote: string;
}

export interface FormulaRow {
  phase: string;
  ingredient: string;
  inciName: string;
  functionRole: string;
  percentageRange: string;
  notes: string;
}

export interface FormulationOutput {
  dosageForm: string;
  targetPh: string;
  textureProfile: string;
  scentProfile: string;
  appearanceColor: string;
  formulaTable: FormulaRow[];
  productionComplexity: 'Rendah' | 'Menengah' | 'Tinggi';
  complexityReason: string;
  estimatedCogsMinIdr: number;
  estimatedCogsMaxIdr: number;
  cogsBreakdownNote: string;
  rdManufacturingNotes: string[];
}

export interface CompatibilityNote {
  pair: string;
  status: 'Aman' | 'Perlu Penyesuaian' | 'Hindari';
  detail: string;
}

export interface RegulatoryOutput {
  overallRiskLevel: 'Rendah' | 'Sedang' | 'Tinggi';
  safetySummary: string;
  irritationRisks: string[];
  ingredientCompatibility: CompatibilityNote[];
  bpomRegulatoryNotes: string[];
  requiredTests: string[];
  safeClaims: string[];
  prohibitedClaims: string[];
}

export interface PackagingOutput {
  containerType: string;
  materialSpec: string;
  protectionRationale: string;
  capacityAndDimensions: string;
  colorPalette: Array<{ name: string; hex: string; role: string }>;
  typographyDirection: string;
  frontLabelCopy: {
    brandPlaceholder: string;
    productTitle: string;
    subtitle: string;
    keyClaims: string[];
    netto: string;
  };
  backLabelCopy: {
    description: string;
    howToUse: string;
    cautionNote: string;
    storageNote: string;
    inciPreview: string;
  };
  mockupImagePrompt: string;
  mockupStyleNotes: string;
}

export interface LaunchContentAngle {
  channel: string;
  angleTitle: string;
  hook: string;
  keyMessage: string;
  formatIdea: string;
  cta: string;
}

export interface LaunchStrategyOutput {
  productName: string;
  tagline: string;
  elevatorPitch: string;
  usageEducation: string;
  layeringRoutine: string;
  pricingStrategy: {
    estimatedHppRange: string;
    recommendedSrpIdr: number;
    srpTierLabel: string;
    grossMarginNote: string;
    channelPricingNotes: string;
  };
  launchContentAngles: LaunchContentAngle[];
  markdownBrief: string;
}

export interface AgentOutputs {
  1?: MarketResearchOutput;
  2?: FormulationOutput;
  3?: RegulatoryOutput;
  4?: PackagingOutput;
  5?: LaunchStrategyOutput;
}

export interface AgentRunMeta {
  status: AgentStatus;
  error?: string;
  completedAt?: string;
  durationMs?: number;
}

export interface SavedSession {
  id: string;
  createdAt: string;
  title: string;
  brief: ProductBrief;
  outputs: AgentOutputs;
}

export type ChatTarget = 'auto' | AgentId;

export interface ChatReplyItem {
  agentId: AgentId;
  agentRole: string;
  reply: string;
  followUpSuggestion?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  createdAt: string;
  text?: string;
  target?: ChatTarget;
  replies?: ChatReplyItem[];
}


export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  data: any[];
  headers: string[];
  uploadedAt: Date;
}

export interface DataInsight {
  columnName: string;
  type: 'numeric' | 'text' | 'date' | 'unknown';
  stats?: {
    min?: number;
    max?: number;
    mean?: number;
    median?: number;
    sum?: number;
    stdDev?: number;
    count: number;
    uniqueCount: number;
  };
  sampleValues: any[];
  distribution?: Array<{ value: any; count: number; percentage: number }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AnalysisResult {
  insights: DataInsight[];
  summary: {
    totalRows: number;
    totalColumns: number;
    numericColumns: number;
    textColumns: number;
    dateColumns: number;
  };
  recommendations: string[];
  correlations?: Array<{ col1: string; col2: string; correlation: number }>;
  topCategories?: Array<{ column: string; values: Array<{ value: any; count: number }> }>;
  qualityMetrics?: {
    completeness: number;
    duplicates: number;
    nullValues: number;
  };
}

export type ChartType = 
  | 'bar' 
  | 'line' 
  | 'pie' 
  | 'scatter' 
  | 'area' 
  | 'histogram' 
  | 'heatmap' 
  | 'boxplot'
  | 'violin'
  | 'waterfall'
  | 'funnel'
  | 'gauge'
  | 'treemap'
  | 'sunburst';

export type DashboardType = 
  | 'executive' 
  | 'analytical' 
  | 'operational' 
  | 'financial' 
  | 'performance'
  | 'comparative'
  | 'predictive'
  | 'custom';

export interface DashboardConfig {
  type: DashboardType;
  charts: ChartType[];
  title: string;
  description: string;
  columns: string[];
  refreshRate?: number;
}

export interface PPTXReport {
  fileName: string;
  createdAt: Date;
  totalPages: number;
  status: 'generating' | 'ready' | 'error';
  downloadUrl?: string;
  error?: string;
}

export interface PPTXContent {
  title: string;
  subtitle: string;
  content: string;
  type: 'cover' | 'section' | 'data' | 'chart' | 'summary' | 'recommendation';
  data?: any;
}

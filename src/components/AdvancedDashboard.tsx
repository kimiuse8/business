import { useState, useCallback } from 'react';
import {
  BarChart3,
  LineChart,
  PieChart,
  TrendingUp,
  Grid2x2,
  Grid3x2,
  LayoutList,
  Settings,
  Zap,
  Eye,
  EyeOff,
  RefreshCw,
  ChevronDown,
  FileText,
  Loader2,
  Share2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import type { AnalysisResult, UploadedFile, DashboardType, ChartType } from '@/types';
import { PPTXGenerator } from '@/lib/pptxGenerator';
import { Button } from '@/components/ui/button';

interface AdvancedDashboardProps {
  analysis: AnalysisResult;
  uploadedFile: UploadedFile;
  onBack: () => void;
}

interface ChartConfig {
  id: string;
  type: ChartType;
  column: string;
  title: string;
  visible: boolean;
}

const CHART_TYPES: { value: ChartType; label: string; icon: any }[] = [
  { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { value: 'line', label: 'Line Chart', icon: LineChart },
  { value: 'pie', label: 'Pie Chart', icon: PieChart },
  { value: 'area', label: 'Area Chart', icon: TrendingUp },
];

const DASHBOARD_TYPES: { value: DashboardType; label: string; description: string }[] = [
  { value: 'executive', label: '📊 Executive', description: 'High-level KPIs and summaries' },
  { value: 'analytical', label: '📈 Analytical', description: 'Detailed statistical analysis' },
  { value: 'operational', label: '⚙️ Operational', description: 'Daily operations metrics' },
  { value: 'financial', label: '💰 Financial', description: 'revenue, costs, profitability' },
  { value: 'performance', label: '🎯 Performance', description: 'KPIs and targets' },
  { value: 'comparative', label: '⚡ Comparative', description: 'Category comparisons' },
];

export function AdvancedDashboard({ analysis, uploadedFile, onBack }: AdvancedDashboardProps) {
  const [dashboardType, setDashboardType] = useState<DashboardType>('analytical');
  const [selectedCharts, setSelectedCharts] = useState<ChartConfig[]>([
    { id: '1', type: 'bar', column: '', title: 'Top Metrics', visible: true },
    { id: '2', type: 'line', column: '', title: 'Trend Analysis', visible: true },
  ]);
  const [layout, setLayout] = useState<'2x2' | '3x2' | 'list'>('2x2');
  const [isPptxGenerating, setIsPptxGenerating] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>('controls');

  const { insights, summary } = analysis;
  const numericInsights = insights.filter((i) => i.type === 'numeric');

  // Prepare chart data
  const prepareChartData = (columnName: string, type: 'numeric' | 'text' = 'numeric') => {
    const insight = insights.find((i) => i.columnName === columnName);
    if (!insight) return [];

    if (type === 'numeric' && insight.distribution) {
      return insight.distribution.slice(0, 10).map((d) => ({
        name: typeof d.value === 'number' ? d.value.toFixed(2) : String(d.value),
        value: d.count,
      }));
    }

    if (type === 'text' && insight.distribution) {
      return insight.distribution.slice(0, 8).map((d) => ({
        name: String(d.value),
        value: d.count,
      }));
    }

    return [];
  };

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const renderChart = (config: ChartConfig) => {
    const column = config.column || numericInsights[0]?.columnName;
    if (!column) return <div className="text-white/50 text-center py-8">No data available</div>;

    const data = prepareChartData(column);
    const height = layout === 'list' ? 400 : 300;

    switch (config.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Bar dataKey="value" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <RechartsLineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
            </RechartsLineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <RechartsPieChart>
              <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Area type="monotone" dataKey="value" fill="#8b5cf6" stroke="#8b5cf6" />
            </AreaChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  const handleGeneratePPTX = useCallback(async () => {
    setIsPptxGenerating(true);
    try {
      const generator = new PPTXGenerator();
      const blob = generator.generate(uploadedFile, analysis);
      const fileName = `Report_${uploadedFile.name}_${new Date().toISOString().split('T')[0]}.pptx`;
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating PPTX:', error);
    } finally {
      setIsPptxGenerating(false);
    }
  }, [uploadedFile, analysis]);

  const addChart = () => {
    setSelectedCharts([
      ...selectedCharts,
      {
        id: Date.now().toString(),
        type: 'bar',
        column: numericInsights[0]?.columnName || '',
        title: 'New Chart',
        visible: true,
      },
    ]);
  };

  const removeChart = (id: string) => {
    setSelectedCharts(selectedCharts.filter((c) => c.id !== id));
  };

  const toggleChartVisibility = (id: string) => {
    setSelectedCharts(
      selectedCharts.map((c) =>
        c.id === id ? { ...c, visible: !c.visible } : c
      )
    );
  };

  const updateChart = (id: string, updates: Partial<ChartConfig>) => {
    setSelectedCharts(
      selectedCharts.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      )
    );
  };

  const getGridClass = () => {
    switch (layout) {
      case '3x2':
        return 'grid-cols-3 gap-4';
      case 'list':
        return 'grid-cols-1 gap-4';
      default:
        return 'grid-cols-2 gap-4';
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                ← Back
              </Button>
              <div>
                <h1 className="font-bold text-lg">Advanced Dashboard</h1>
                <p className="text-xs text-white/50">{uploadedFile.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleGeneratePPTX}
                disabled={isPptxGenerating}
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 px-4"
              >
                {isPptxGenerating && <Loader2 className="w-4 h-4 animate-spin" />}
                <FileText className="w-4 h-4" />
                {isPptxGenerating ? 'Generating...' : 'Export PPTX (15 Pages)'}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Controls Section */}
          <div
            className="glass rounded-xl mb-6 cursor-pointer hover:bg-white/5 transition-colors"
            onClick={() => setExpandedSection(expandedSection === 'controls' ? null : 'controls')}
          >
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Settings className="w-5 h-5 text-emerald-400" />
                <span className="font-semibold text-white">Dashboard Controls</span>
              </div>
              <ChevronDown className={`w-5 h-5 transition-transform ${expandedSection === 'controls' ? 'rotate-180' : ''}`} />
            </div>

            {expandedSection === 'controls' && (
              <div className="px-4 pb-4 border-t border-white/10 pt-4 space-y-4">
                {/* Dashboard Type Selection */}
                <div>
                  <p className="text-sm text-white/60 mb-2">Dashboard Type:</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {DASHBOARD_TYPES.map((dtype) => (
                      <button
                        key={dtype.value}
                        onClick={() => setDashboardType(dtype.value)}
                        className={`p-2 rounded-lg text-sm text-center transition-all ${
                          dashboardType === dtype.value
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }`}
                      >
                        {dtype.label}
                        <p className="text-xs text-white/50 mt-0.5">{dtype.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layout Selection */}
                <div>
                  <p className="text-sm text-white/60 mb-2">Layout:</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setLayout('2x2')}
                      className={`p-3 rounded-lg transition-all ${layout === '2x2' ? 'bg-emerald-600' : 'bg-white/10 hover:bg-white/20'}`}
                    >
                      <Grid2x2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setLayout('3x2')}
                      className={`p-3 rounded-lg transition-all ${layout === '3x2' ? 'bg-emerald-600' : 'bg-white/10 hover:bg-white/20'}`}
                    >
                      <Grid3x2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setLayout('list')}
                      className={`p-3 rounded-lg transition-all ${layout === 'list' ? 'bg-emerald-600' : 'bg-white/10 hover:bg-white/20'}`}
                    >
                      <LayoutList className="w-5 h-5" />
                    </button>
                    <button
                      onClick={addChart}
                      className="ml-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white text-sm flex items-center gap-2"
                    >
                      <Zap className="w-4 h-4" />
                      Add Chart
                    </button>
                  </div>
                </div>

                {/* Chart Configuration */}
                <div>
                  <p className="text-sm text-white/60 mb-2">Charts ({selectedCharts.length}):</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedCharts.map((chart, idx) => (
                      <div key={chart.id} className="flex items-center gap-2 bg-white/5 p-2 rounded-lg">
                        <span className="text-xs text-white/50 w-6">{idx + 1}</span>
                        <select
                          value={chart.type}
                          onChange={(e) => updateChart(chart.id, { type: e.target.value as ChartType })}
                          className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm flex-1"
                        >
                          {CHART_TYPES.map((ct) => (
                            <option key={ct.value} value={ct.value}>
                              {ct.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={chart.column}
                          onChange={(e) => updateChart(chart.id, { column: e.target.value })}
                          className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm flex-1"
                        >
                          <option value="">Select column...</option>
                          {numericInsights.map((ni) => (
                            <option key={ni.columnName} value={ni.columnName}>
                              {ni.columnName}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => toggleChartVisibility(chart.id)}
                          className="p-1 hover:bg-white/10 rounded"
                        >
                          {chart.visible ? (
                            <Eye className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-white/40" />
                          )}
                        </button>
                        <button
                          onClick={() => removeChart(chart.id)}
                          className="p-1 hover:bg-red-500/20 rounded text-red-400"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Charts Grid */}
          <div className={`grid ${getGridClass()}`}>
            {selectedCharts.map((chart) => (
              chart.visible && (
                <div key={chart.id} className="glass rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-white text-sm">{chart.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-white/50 bg-white/10 px-2 py-1 rounded">
                        {chart.column || 'No column'}
                      </span>
                      <RefreshCw className="w-4 h-4 text-white/50 hover:text-white cursor-pointer" />
                    </div>
                  </div>
                  {renderChart(chart)}
                </div>
              )
            ))}
          </div>

          {/* Dashboard Summary */}
          <div className="glass rounded-xl p-6 mt-6 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Dashboard Summary</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <p className="text-xs text-white/50 mb-1">Dashboard Type</p>
                <p className="text-lg font-bold text-emerald-400 capitalize">{dashboardType}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <p className="text-xs text-white/50 mb-1">Active Charts</p>
                <p className="text-lg font-bold text-white">{selectedCharts.filter((c) => c.visible).length}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <p className="text-xs text-white/50 mb-1">Layout</p>
                <p className="text-lg font-bold text-white capitalize">{layout}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <p className="text-xs text-white/50 mb-1">Data Rows</p>
                <p className="text-lg font-bold text-white">{summary.totalRows.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

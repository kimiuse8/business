import { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Hash, 
  Calendar, 
  Lightbulb,
  Download,
  Share2,
  Settings,
  X,
  ChevronDown,
  Activity,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import type { AnalysisResult, UploadedFile } from '@/types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { Button } from '@/components/ui/button';

interface DashboardProps {
  analysis: AnalysisResult;
  uploadedFile: UploadedFile;
  onBack: () => void;
}

export function Dashboard({ analysis, uploadedFile, onBack }: DashboardProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>('overview');
  const { summary, insights, recommendations, correlations, topCategories, qualityMetrics } = analysis;

  const numericInsights = insights.filter(i => i.type === 'numeric');
  const textInsights = insights.filter(i => i.type === 'text');

  // Prepare chart data
  const statsChartData = numericInsights.slice(0, 8).map(insight => ({
    name: insight.columnName.length > 12 ? insight.columnName.substring(0, 12) + '...' : insight.columnName,
    fullName: insight.columnName,
    min: insight.stats?.min || 0,
    max: insight.stats?.max || 0,
    mean: insight.stats?.mean || 0,
    median: insight.stats?.median || 0
  }));

  const distributionData = numericInsights.length > 0 && numericInsights[0].distribution
    ? numericInsights[0].distribution.map(d => ({
        value: typeof d.value === 'number' ? Math.round(d.value) : String(d.value).substring(0, 10),
        count: d.count
      }))
    : [];

  const formatValue = (value: any) => {
    if (typeof value === 'number') {
      return value.toLocaleString();
    }
    return String(value);
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="font-bold text-lg">Detailed Analysis</h1>
                <p className="text-xs text-white/50">{uploadedFile.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <Download className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <Share2 className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <section className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Key Metrics Overview */}
          <div 
            className="glass rounded-xl mb-6 cursor-pointer hover:bg-white/5 transition-colors"
            onClick={() => setExpandedSection(expandedSection === 'overview' ? null : 'overview')}
          >
            <div className="p-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white mb-1">Overview</h2>
                <p className="text-sm text-white/50">Key metrics about your dataset</p>
              </div>
              <ChevronDown 
                className={`w-5 h-5 transition-transform ${expandedSection === 'overview' ? 'rotate-180' : ''}`}
              />
            </div>

            {expandedSection === 'overview' && (
              <div className="px-6 pb-6 border-t border-white/10 pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="glass-strong rounded-lg p-4">
                    <div className="flex items-center gap-2 text-white/60 mb-2">
                      <BarChart3 className="w-4 h-4" />
                      <span className="text-xs uppercase">Total Rows</span>
                    </div>
                    <p className="text-2xl font-bold">{summary.totalRows.toLocaleString()}</p>
                  </div>
                  <div className="glass-strong rounded-lg p-4">
                    <div className="flex items-center gap-2 text-white/60 mb-2">
                      <Hash className="w-4 h-4" />
                      <span className="text-xs uppercase">Columns</span>
                    </div>
                    <p className="text-2xl font-bold">{summary.totalColumns}</p>
                  </div>
                  <div className="glass-strong rounded-lg p-4">
                    <div className="flex items-center gap-2 text-white/60 mb-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-xs uppercase">Numeric</span>
                    </div>
                    <p className="text-2xl font-bold">{summary.numericColumns}</p>
                  </div>
                  <div className="glass-strong rounded-lg p-4">
                    <div className="flex items-center gap-2 text-white/60 mb-2">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs uppercase">Text Fields</span>
                    </div>
                    <p className="text-2xl font-bold">{summary.textColumns}</p>
                  </div>
                </div>

                {/* Data Quality */}
                {qualityMetrics && (
                  <div className="glass-strong rounded-lg p-4">
                    <h3 className="font-semibold text-white mb-4">Data Quality</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          {qualityMetrics.completeness >= 90 ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-yellow-400" />
                          )}
                          <span className="text-sm text-white/70">Completeness</span>
                        </div>
                        <p className="text-xl font-bold">{qualityMetrics.completeness}%</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Activity className="w-4 h-4 text-blue-400" />
                          <span className="text-sm text-white/70">Null Values</span>
                        </div>
                        <p className="text-xl font-bold">{qualityMetrics.nullValues.toLocaleString()}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="w-4 h-4 text-orange-400" />
                          <span className="text-sm text-white/70">Duplicates</span>
                        </div>
                        <p className="text-xl font-bold">{qualityMetrics.duplicates}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Statistics Charts */}
          {numericInsights.length > 0 && (
            <div 
              className="glass rounded-xl mb-6 cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => setExpandedSection(expandedSection === 'statistics' ? null : 'statistics')}
            >
              <div className="p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-1">Statistical Analysis</h2>
                  <p className="text-sm text-white/50">Min, max, average and median values</p>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 transition-transform ${expandedSection === 'statistics' ? 'rotate-180' : ''}`}
                />
              </div>

              {expandedSection === 'statistics' && (
                <div className="px-6 pb-6 border-t border-white/10 pt-6">
                  <div className="h-80 mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statsChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis 
                          dataKey="name" 
                          stroke="rgba(255,255,255,0.5)"
                          tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                        />
                        <YAxis 
                          stroke="rgba(255,255,255,0.5)"
                          tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'rgba(0,0,0,0.9)', 
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px'
                          }}
                          labelStyle={{ color: 'white' }}
                        />
                        <Bar dataKey="min" fill="rgba(255,255,255,0.3)" name="Min" />
                        <Bar dataKey="mean" fill="rgba(16,185,129,0.7)" name="Average" />
                        <Bar dataKey="max" fill="rgba(255,255,255,0.9)" name="Max" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Numeric Column Details */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-white mb-4">Detailed Stats by Column</h3>
                    {numericInsights.map((insight) => (
                      <div key={insight.columnName} className="glass-strong rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <p className="font-medium text-white">{insight.columnName}</p>
                          <span className="text-xs bg-white/10 px-2 py-1 rounded text-white/70">
                            {insight.stats?.count} values
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                          <div>
                            <p className="text-xs text-white/50">Min</p>
                            <p className="font-semibold text-white">{insight.stats?.min}</p>
                          </div>
                          <div>
                            <p className="text-xs text-white/50">Max</p>
                            <p className="font-semibold text-white">{insight.stats?.max}</p>
                          </div>
                          <div>
                            <p className="text-xs text-white/50">Average</p>
                            <p className="font-semibold text-white">{insight.stats?.mean}</p>
                          </div>
                          <div>
                            <p className="text-xs text-white/50">Median</p>
                            <p className="font-semibold text-white">{insight.stats?.median}</p>
                          </div>
                          <div>
                            <p className="text-xs text-white/50">Std Dev</p>
                            <p className="font-semibold text-white">{insight.stats?.stdDev || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs text-white/50">Sum</p>
                            <p className="font-semibold text-white">{insight.stats?.sum?.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Distribution Analysis */}
          {distributionData.length > 0 && (
            <div 
              className="glass rounded-xl mb-6 cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => setExpandedSection(expandedSection === 'distribution' ? null : 'distribution')}
            >
              <div className="p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-1">Distribution Analysis</h2>
                  <p className="text-sm text-white/50">Value frequency and distribution patterns</p>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 transition-transform ${expandedSection === 'distribution' ? 'rotate-180' : ''}`}
                />
              </div>

              {expandedSection === 'distribution' && (
                <div className="px-6 pb-6 border-t border-white/10 pt-6">
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={distributionData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                          <XAxis 
                            dataKey="value" 
                            stroke="rgba(255,255,255,0.5)"
                            tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                            angle={-45}
                            textAnchor="end"
                            height={100}
                          />
                          <YAxis 
                            stroke="rgba(255,255,255,0.5)"
                            tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(0,0,0,0.9)', 
                              border: '1px solid rgba(255,255,255,0.2)',
                              borderRadius: '8px'
                            }}
                            labelStyle={{ color: 'white' }}
                          />
                          <Bar dataKey="count" fill="rgba(16,185,129,0.7)" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {textInsights.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-white mb-4">Top Categories</h3>
                        <div className="space-y-3">
                          {topCategories?.map(category => (
                            <div key={category.column}>
                              <p className="text-sm text-white/70 mb-2">{category.column}</p>
                              {category.values.slice(0, 5).map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between mb-2">
                                  <span className="text-sm text-white/80">{formatValue(item.value)}</span>
                                  <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full bg-emerald-500" 
                                        style={{ width: `${(item.count / (category.values[0]?.count || 1)) * 100}%` }}
                                      />
                                    </div>
                                    <span className="text-xs text-white/60 w-8">{item.count}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Correlations */}
          {correlations && correlations.length > 0 && (
            <div 
              className="glass rounded-xl mb-6 cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => setExpandedSection(expandedSection === 'correlations' ? null : 'correlations')}
            >
              <div className="p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-1">Column Correlations</h2>
                  <p className="text-sm text-white/50">{correlations.length} strong correlations found</p>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 transition-transform ${expandedSection === 'correlations' ? 'rotate-180' : ''}`}
                />
              </div>

              {expandedSection === 'correlations' && (
                <div className="px-6 pb-6 border-t border-white/10 pt-6">
                  <div className="space-y-3">
                    {correlations.map((corr, idx) => (
                      <div key={idx} className="glass-strong rounded-lg p-4 flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{corr.col1} ↔ {corr.col2}</p>
                          <p className="text-xs text-white/50">Correlation coefficient</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-emerald-400">{(corr.correlation * 100).toFixed(0)}%</p>
                          <p className="text-xs text-white/50">
                            {Math.abs(corr.correlation) > 0.7 ? 'Strong' : 'Moderate'} Correlation
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div 
              className="glass rounded-xl cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => setExpandedSection(expandedSection === 'recommendations' ? null : 'recommendations')}
            >
              <div className="p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-1 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    AI Recommendations
                  </h2>
                  <p className="text-sm text-white/50">{recommendations.length} insights and suggestions</p>
                </div>
                <ChevronDown 
                  className={`w-5 h-5 transition-transform ${expandedSection === 'recommendations' ? 'rotate-180' : ''}`}
                />
              </div>

              {expandedSection === 'recommendations' && (
                <div className="px-6 pb-6 border-t border-white/10 pt-6">
                  <div className="space-y-3">
                    {recommendations.map((rec, idx) => (
                      <div key={idx} className="glass-strong rounded-lg p-4 flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <p className="text-white/80 text-sm">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

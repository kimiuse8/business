import { BarChart3, TrendingUp, Hash, Calendar, Lightbulb, ArrowRight } from 'lucide-react';
import type { AnalysisResult, DataInsight } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/ui/button';

interface DataInsightsProps {
  analysis: AnalysisResult;
  onViewFullDashboard?: () => void;
  onViewAdvancedDashboard?: () => void;
}

export function DataInsights({ analysis, onViewFullDashboard, onViewAdvancedDashboard }: DataInsightsProps) {
  const { summary, insights, recommendations, qualityMetrics } = analysis;

  const getTypeIcon = (type: DataInsight['type']) => {
    switch (type) {
      case 'numeric':
        return <Hash className="w-4 h-4" />;
      case 'date':
        return <Calendar className="w-4 h-4" />;
      default:
        return <BarChart3 className="w-4 h-4" />;
    }
  };

  const numericInsights = insights.filter(i => i.type === 'numeric');
  const chartData = numericInsights.slice(0, 5).map(insight => ({
    name: insight.columnName.length > 15 
      ? insight.columnName.substring(0, 15) + '...' 
      : insight.columnName,
    min: insight.stats?.min || 0,
    max: insight.stats?.max || 0,
    mean: insight.stats?.mean || 0,
    fullName: insight.columnName
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* View Full Dashboard Button */}
      {onViewFullDashboard && (
        <Button
          onClick={onViewFullDashboard}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center justify-center gap-2 mb-3"
        >
          <span>View Full Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}

      {/* View Advanced Dashboard Button */}
      {onViewAdvancedDashboard && (
        <Button
          onClick={onViewAdvancedDashboard}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2 mb-3"
        >
          <span>🚀 Advanced Dashboard (Interactive)</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <BarChart3 className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Rows</span>
          </div>
          <p className="text-2xl font-bold text-white">{summary.totalRows.toLocaleString()}</p>
        </div>
        
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <BarChart3 className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Columns</span>
          </div>
          <p className="text-2xl font-bold text-white">{summary.totalColumns}</p>
        </div>
        
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <Hash className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Numeric</span>
          </div>
          <p className="text-2xl font-bold text-white">{summary.numericColumns}</p>
        </div>
        
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Text</span>
          </div>
          <p className="text-2xl font-bold text-white">{summary.textColumns}</p>
        </div>
      </div>

      {/* Data Quality Badges */}
      {qualityMetrics && (
        <div className="glass rounded-xl p-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-white/50 mb-1">Completeness</p>
              <p className="text-lg font-bold text-emerald-400">{qualityMetrics.completeness}%</p>
              <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div 
                  className="h-full bg-emerald-500" 
                  style={{ width: `${qualityMetrics.completeness}%` }}
                />
              </div>
            </div>
            <div>
              <p className="text-xs text-white/50 mb-1">Null Values</p>
              <p className="text-lg font-bold text-orange-400">{qualityMetrics.nullValues}</p>
              <p className="text-xs text-white/40 mt-2">Missing</p>
            </div>
            <div>
              <p className="text-xs text-white/50 mb-1">Duplicates</p>
              <p className="text-lg font-bold text-blue-400">{qualityMetrics.duplicates}</p>
              <p className="text-xs text-white/40 mt-2">Found</p>
            </div>
          </div>
        </div>
      )}

      {/* Chart Section */}
      {numericInsights.length > 0 && (
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Numeric Column Statistics
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                <Bar dataKey="mean" fill="rgba(255,255,255,0.6)" name="Average" />
                <Bar dataKey="max" fill="rgba(255,255,255,0.9)" name="Max" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Column Details */}
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Column Analysis</h3>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {insights.map((insight) => (
            <div 
              key={insight.columnName} 
              className="glass rounded-lg p-4 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white/70">
                    {getTypeIcon(insight.type)}
                  </div>
                  <div>
                    <p className="font-medium text-white">{insight.columnName}</p>
                    <p className="text-xs text-white/50 capitalize">{insight.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-white/70">
                    {insight.stats?.count.toLocaleString()} values
                  </p>
                  <p className="text-xs text-white/50">
                    {insight.stats?.uniqueCount} unique
                  </p>
                </div>
              </div>
              
              {insight.type === 'numeric' && insight.stats && (
                <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-white/50">Min</p>
                    <p className="text-sm text-white">{insight.stats.min}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Max</p>
                    <p className="text-sm text-white">{insight.stats.max}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Avg</p>
                    <p className="text-sm text-white">{insight.stats.mean}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Sum</p>
                    <p className="text-sm text-white">{insight.stats.sum?.toLocaleString()}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="glass rounded-xl p-6 border-l-4 border-l-white/50">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            AI Recommendations
          </h3>
          <ul className="space-y-2">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3 text-white/80">
                <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span className="text-sm">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

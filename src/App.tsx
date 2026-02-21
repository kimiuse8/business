import { useCallback, useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { DataInsights } from '@/components/DataInsights';
import { Dashboard } from '@/components/Dashboard';
import { AdvancedDashboard } from '@/components/AdvancedDashboard';
import { AdvancedChat } from '@/components/AdvancedChat';
import { Footer } from '@/components/Footer';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useAdvancedChat } from '@/hooks/useAdvancedChat';
import { 
  BarChart3, 
  Brain,
  FileText, 
  Upload, 
  Sparkles,
  Shield,
  Zap,
  LineChart,
  TrendingUp
} from 'lucide-react';

function App() {
  const [showFullDashboard, setShowFullDashboard] = useState(false);
  const [showAdvancedDashboard, setShowAdvancedDashboard] = useState(false);
  const { 
    uploadedFile, 
    isUploading, 
    analysis, 
    error, 
    uploadFile, 
    clearFile 
  } = useFileUpload();

  const { messages, isTyping, sendMessage, clearChat } = useAdvancedChat(uploadedFile, analysis);

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      await uploadFile(file);
    } catch (err) {
      // Error is handled in the hook
    }
  }, [uploadFile]);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Show Advanced Dashboard if requested */}
      {showAdvancedDashboard && uploadedFile && analysis && (
        <AdvancedDashboard 
          analysis={analysis}
          uploadedFile={uploadedFile}
          onBack={() => setShowAdvancedDashboard(false)}
        />
      )}

      {/* Show Full Dashboard if requested */}
      {showFullDashboard && uploadedFile && analysis && (
        <Dashboard 
          analysis={analysis}
          uploadedFile={uploadedFile}
          onBack={() => setShowFullDashboard(false)}
        />
      )}

      {/* Show Main UI if not in full dashboard mode */}
      {!showFullDashboard && !showAdvancedDashboard && (
        <>
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-lg">DataInsight AI</span>
                <span className="hidden sm:inline text-white/50 text-sm ml-2">Business Analytics Platform</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm text-white/60">AI Ready</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <Sparkles className="w-4 h-4 text-white/70" />
              <span className="text-sm text-white/70">AI-Powered Business Intelligence</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              <span className="text-gradient">Transform Your Excel Data Into</span>
              <br />
              <span className="text-white">Actionable Insights</span>
            </h1>
            
            <p className="text-lg text-white/60 max-w-2xl mx-auto mb-8">
              Upload your business data and let our AI analyze it deeply. 
              Get interactive dashboards, detailed reports, and strategic recommendations.
            </p>

            {/* Features */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {[
                { icon: Brain, text: 'AI Analysis' },
                { icon: LineChart, text: 'Interactive Dashboard' },
                { icon: FileText, text: 'Report Generation' }
              ].map((feature, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-2 px-4 py-2 glass rounded-full"
                >
                  <feature.icon className="w-4 h-4 text-white/70" />
                  <span className="text-sm text-white/70">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Upload Section */}
          <div className="max-w-2xl mx-auto mb-16">
            <div className="glass-strong rounded-2xl p-8 glow">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Upload Your Data</h2>
                  <p className="text-sm text-white/50">Supported formats: .xlsx, .xls, .csv (max 50MB)</p>
                </div>
              </div>
              
              <FileUpload
                onFileUpload={handleFileUpload}
                uploadedFile={uploadedFile}
                isUploading={isUploading}
                error={error}
                onClear={clearFile}
              />
            </div>
          </div>

          {/* How It Works */}
          {!uploadedFile && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your Excel file', icon: Upload },
                { step: '2', title: 'AI Analysis', desc: 'Our AI analyzes your data', icon: Brain },
                { step: '3', title: 'Dashboard', desc: 'View interactive charts', icon: LineChart },
                { step: '4', title: 'Export', desc: 'Download reports', icon: FileText }
              ].map((item, index) => (
                <div key={index} className="glass rounded-xl p-6 text-center group hover:bg-white/5 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-white/20 transition-colors">
                    <item.icon className="w-6 h-6 text-white/70" />
                  </div>
                  <p className="text-xs text-white/40 mb-1">Step {item.step}</p>
                  <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                  <p className="text-sm text-white/50">{item.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Content - Split View */}
      {uploadedFile && analysis && (
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Left Column - Data Insights */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <LineChart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">Data Insights</h2>
                    <p className="text-sm text-white/50">AI-powered analysis of {uploadedFile.name}</p>
                  </div>
                </div>
                <DataInsights 
                  analysis={analysis}
                  onViewFullDashboard={() => setShowFullDashboard(true)}
                  onViewAdvancedDashboard={() => setShowAdvancedDashboard(true)}
                />
              </div>

              {/* Right Column - Chat */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">AI Assistant</h2>
                    <p className="text-sm text-white/50">Ask questions about your data</p>
                  </div>
                </div>
                <AdvancedChat
                  messages={messages}
                  isTyping={isTyping}
                  onSendMessage={sendMessage}
                  onClearChat={clearChat}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      {!uploadedFile && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">Deep AI Analysis</h2>
              <p className="text-white/60 max-w-2xl mx-auto">
                Our AI engine automatically detects patterns, calculates statistics, and provides actionable insights from your data.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Zap, title: 'Automatic Data Type Detection', desc: 'Smart recognition of numeric, text, and date columns' },
                { icon: LineChart, title: 'Revenue & Expense Analysis', desc: 'Identify financial trends and patterns automatically' },
                { icon: BarChart3, title: 'Profit Margin Calculations', desc: 'Calculate margins and profitability metrics' },
                { icon: TrendingUp, title: 'Growth Trend Identification', desc: 'Spot growth patterns and seasonal trends' },
                { icon: Sparkles, title: 'Top Performer Analysis', desc: 'Identify best-performing categories and segments' },
                { icon: Shield, title: 'Anomaly Detection', desc: 'Automatically flag unusual data points and outliers' }
              ].map((feature, index) => (
                <div key={index} className="glass rounded-xl p-6 hover:bg-white/5 transition-colors group">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-white/70" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-white/50">{feature.desc}</p>
                </div>
              ))}
            </div>

            {/* Trust Badges */}
            <div className="mt-16 flex flex-wrap justify-center gap-6">
              {[
                { icon: Zap, text: 'Lightning-fast processing' },
                { icon: Shield, text: '100% secure - data never leaves your browser' },
                { icon: Sparkles, text: 'AI-powered recommendations' }
              ].map((badge, index) => (
                <div key={index} className="flex items-center gap-2 text-white/50">
                  <badge.icon className="w-4 h-4" />
                  <span className="text-sm">{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer with Owner Information */}
      <Footer />
        </>
      )}
    </div>
  );
}

export default App;

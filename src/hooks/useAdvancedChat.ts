import { useState, useCallback } from 'react';
import type { ChatMessage, UploadedFile, AnalysisResult } from '@/types';

type AgentMode = 'analysis' | 'insights' | 'recommendations' | 'query';

export function useAdvancedChat(uploadedFile: UploadedFile | null, analysis: AnalysisResult | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "🚀 **Advanced AI Agent Ready!**\n\nI'm your intelligent data analysis companion with multi-mode capabilities:\n\n- **Analysis Mode:** Deep statistical analysis and data profiling\n- **Insights Mode:** Pattern discovery and anomaly detection\n- **Recommendations Mode:** Actionable advice based on data\n- **Query Mode:** Answer your custom questions about the dataset\n\nUpload a file or select a mode to get started!",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const extractAgentMode = (message: string): AgentMode => {
    if (message.startsWith('[ANALYSIS]')) return 'analysis';
    if (message.startsWith('[INSIGHTS]')) return 'insights';
    if (message.startsWith('[RECOMMENDATIONS]')) return 'recommendations';
    return 'query';
  };

  const cleanMessage = (message: string): string => {
    return message.replace(/^\[(ANALYSIS|INSIGHTS|RECOMMENDATIONS|QUERY)\]\s*/, '').trim();
  };

  const generateAnalysisResponse = useCallback((): string => {
    if (!uploadedFile || !analysis) {
      return 'Please upload a file first for detailed analysis.';
    }

    const { summary, insights, qualityMetrics } = analysis;
    const { totalRows, totalColumns, numericColumns, textColumns, dateColumns } = summary;

    let response = `**📊 Comprehensive Data Analysis: ${uploadedFile.name}**\n\n`;

    response += `**Dataset Overview:**\n`;
    response += `- Rows: ${totalRows.toLocaleString()} | Columns: ${totalColumns}\n`;
    response += `- Numeric: ${numericColumns} | Text: ${textColumns} | Dates: ${dateColumns}\n`;
    response += `- File Size: ${(uploadedFile.size / 1024).toFixed(2)} KB\n\n`;

    // Data Quality
    if (qualityMetrics) {
      response += `**Data Quality Report:**\n`;
      response += `- Completeness: ${qualityMetrics.completeness}%\n`;
      response += `- Null Values: ${qualityMetrics.nullValues.toLocaleString()}\n`;
      response += `- Duplicates: ${qualityMetrics.duplicates}\n\n`;
    }

    // Numeric Analysis
    const numericInsights = insights.filter((i) => i.type === 'numeric');
    if (numericInsights.length > 0) {
      response += `**Numeric Columns Analysis (${numericInsights.length} columns):**\n`;
      numericInsights.slice(0, 3).forEach((insight) => {
        if (insight.stats) {
          response += `\n📈 **${insight.columnName}**\n`;
          response += `  - Range: ${insight.stats.min} → ${insight.stats.max}\n`;
          response += `  - Average: ${insight.stats.mean} | Median: ${insight.stats.median}\n`;
          response += `  - Std Dev: ${insight.stats.stdDev} | Sum: ${insight.stats.sum?.toLocaleString()}\n`;
          response += `  - Unique: ${insight.stats.uniqueCount}/${insight.stats.count}\n`;
        }
      });
    }

    // Text Analysis
    const textInsights = insights.filter((i) => i.type === 'text');
    if (textInsights.length > 0) {
      response += `\n\n**Text/Category Columns (${textInsights.length} columns):**\n`;
      textInsights.slice(0, 2).forEach((insight) => {
        response += `- **${insight.columnName}:** ${insight.stats?.uniqueCount} unique values\n`;
      });
    }

    return response;
  }, [uploadedFile, analysis]);

  const generateInsightsResponse = useCallback((): string => {
    if (!uploadedFile || !analysis) {
      return 'Upload a file to discover insights!';
    }

    const { insights, correlations } = analysis;
    const numericInsights = insights.filter((i) => i.type === 'numeric');

    let response = `**💡 Key Data Insights & Patterns**\n\n`;

    // High Variance Detection
    const highVariance = numericInsights.filter((i) => i.stats && i.stats.stdDev && i.stats.mean && i.stats.stdDev > i.stats.mean * 0.5);
    if (highVariance.length > 0) {
      response += `**🔍 High Variability Detected:**\n`;
      highVariance.slice(0, 3).forEach((insight) => {
        response += `- "${insight.columnName}" shows significant variation (σ: ${insight.stats?.stdDev})\n`;
      });
      response += '\n';
    }

    // Distribution Insights
    const skewedData = numericInsights.filter(
      (i) => i.stats && Math.abs((i.stats.mean || 0) - (i.stats.median || 0)) > (i.stats.max || 0) * 0.1
    );
    if (skewedData.length > 0) {
      response += `**📊 Asymmetric Distributions:**\n`;
      response += `Found ${skewedData.length} columns with skewed data - likely outliers present\n\n`;
    }

    // Correlations
    if (correlations && correlations.length > 0) {
      response += `**🔗 Strong Correlations Found:**\n`;
      correlations.slice(0, 3).forEach((corr) => {
        const strength = Math.abs(corr.correlation) > 0.7 ? 'Very Strong' : 'Strong';
        response += `- "${corr.col1}" ↔ "${corr.col2}": ${strength} (${(corr.correlation * 100).toFixed(0)}%)\n`;
      });
      response += '\n';
    }

    // Categorical Insights
    const topCategories = analysis.topCategories;
    if (topCategories && topCategories.length > 0) {
      response += `**🏆 Top Categories:**\n`;
      topCategories.forEach((cat) => {
        response += `- **${cat.column}:** "${cat.values[0]?.value}" (${cat.values[0]?.count} occurrences)\n`;
      });
    }

    return response;
  }, [uploadedFile, analysis]);

  const generateRecommendationsResponse = useCallback((): string => {
    if (!uploadedFile || !analysis) {
      return 'Upload a file to get recommendations.';
    }

    const { recommendations, summary, qualityMetrics } = analysis;
    const { numericColumns, textColumns } = summary;

    let response = `**✨ AI-Generated Recommendations**\n\n`;

    // Data Quality Recommendations
    if (qualityMetrics && qualityMetrics.completeness < 95) {
      response += `**🛠️ Data Improvement:**\n`;
      response += `- Data completeness is ${qualityMetrics.completeness}%\n`;
      response += `- Consider handling ${qualityMetrics.nullValues} null values\n`;
      response += `- ${qualityMetrics.duplicates} duplicate records detected\n\n`;
    }

    // Analysis Recommendations
    if (numericColumns > 0) {
      response += `**📈 Analysis Suggestions:**\n`;
      response += `- Create statistical summary of ${numericColumns} numeric columns\n`;
      response += `- Generate correlation matrix to find relationships\n`;
      response += `- Build trend analysis or forecasting models\n\n`;
    }

    if (textColumns > 0) {
      response += `**📝 Categorization:**\n`;
      response += `- Analyze ${textColumns} categorical columns for patterns\n`;
      response += `- Create frequency distributions\n`;
      response += `- Identify dominant categories\n\n`;
    }

    // AI Recommendations
    if (recommendations && recommendations.length > 0) {
      response += `**💡 From AI Analysis:**\n`;
      recommendations.forEach((rec, i) => {
        response += `${i + 1}. ${rec}\n`;
      });
    }

    response += `\n**📋 Next Steps:**\n`;
    response += `- Generate detailed report\n`;
    response += `- Create custom visualizations\n`;
    response += `- Export processed data\n`;
    response += `- Share insights with team\n`;

    return response;
  }, [uploadedFile, analysis]);

  const generateQueryResponse = useCallback((userQuery: string): string => {
    if (!uploadedFile || !analysis) {
      if (userQuery.toLowerCase().includes('help') || userQuery.toLowerCase().includes('what can')) {
        return `**How to Use the AI Agent:**\n\n- **Analysis Mode:** Get detailed statistical breakdown\n- **Insights Mode:** Discover patterns and anomalies\n- **Recommendations Mode:** Get actionable advice\n- **Query Mode:** Ask custom questions\n\nTry asking: "What are the top values?" or "Analyze column X"`;
      }
      return 'Please upload a file first to ask questions about your data.';
    }

    const lowerQuery = userQuery.toLowerCase();
    const { insights, summary } = analysis;

    // Column-specific queries
    const mentionedColumn = uploadedFile.headers.find(
      (h) => lowerQuery.includes(h.toLowerCase()) || lowerQuery.includes(h.toLowerCase().replace(/_/g, ' '))
    );

    if (mentionedColumn) {
      const columnInsight = insights.find((i) => i.columnName === mentionedColumn);
      if (columnInsight) {
        let response = `**Column Analysis: "${mentionedColumn}"**\n\n`;
        response += `- **Type:** ${columnInsight.type.toUpperCase()}\n`;
        response += `- **Non-null Values:** ${columnInsight.stats?.count}\n`;
        response += `- **Unique Values:** ${columnInsight.stats?.uniqueCount}\n`;

        if (columnInsight.type === 'numeric' && columnInsight.stats) {
          response += `- **Range:** ${columnInsight.stats.min} to ${columnInsight.stats.max}\n`;
          response += `- **Mean:** ${columnInsight.stats.mean}\n`;
          response += `- **Median:** ${columnInsight.stats.median}\n`;
          response += `- **Distribution:** `;
          if (columnInsight.distribution && columnInsight.distribution.length > 0) {
            response += columnInsight.distribution.map((d) => `${d.value}(${d.count})`).join(', ');
          }
          response += '\n';
        }

        return response;
      }
    }

    // Summary queries
    if (lowerQuery.includes('how many') || lowerQuery.includes('total')) {
      return `**Dataset Summary:**\n\n- **Total Rows:** ${summary.totalRows.toLocaleString()}\n- **Total Columns:** ${summary.totalColumns}\n- **Numeric Columns:** ${summary.numericColumns}\n- **Text Columns:** ${summary.textColumns}\n- **Date Columns:** ${summary.dateColumns}`;
    }

    // Default response
    return `I can help you analyze "${uploadedFile.name}". Try asking:\n\n- "Tell me about [column name]"\n- "How many rows?"\n- "What's the average of [numeric column]?"\n- "Show me correlations"\n- "Analyze patterns"\n\nWhat would you like to know?`;
  }, [uploadedFile, analysis]);

  const generateResponse = useCallback(
    (message: string): string => {
      const mode = extractAgentMode(message);
      const cleanedMsg = cleanMessage(message);

      switch (mode) {
        case 'analysis':
          return generateAnalysisResponse();
        case 'insights':
          return generateInsightsResponse();
        case 'recommendations':
          return generateRecommendationsResponse();
        case 'query':
        default:
          return generateQueryResponse(cleanedMsg);
      }
    },
    [generateAnalysisResponse, generateInsightsResponse, generateRecommendationsResponse, generateQueryResponse]
  );

  const sendMessage = useCallback(
    async (content: string) => {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: cleanMessage(content),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsTyping(true);

      // Simulate AI thinking with variable delay
      await new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 800));

      const response = generateResponse(content);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);
    },
    [generateResponse]
  );

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          uploadedFile
            ? `🚀 **Ready to Analyze "${uploadedFile.name}"!**\n\nSelect a mode:\n- **Analysis:** Statistical deep dive\n- **Insights:** Pattern discovery\n- **Recommendations:** Actionable advice\n- **Query:** Custom questions`
            : "🚀 **Advanced AI Agent Ready!**\n\nI'm your intelligent data analysis companion with multi-mode capabilities:\n\n- **Analysis Mode:** Deep statistical analysis and data profiling\n- **Insights Mode:** Pattern discovery and anomaly detection\n- **Recommendations Mode:** Actionable advice based on data\n- **Query Mode:** Answer your custom questions about the dataset\n\nUpload a file or select a mode to get started!",
        timestamp: new Date(),
      },
    ]);
  }, [uploadedFile]);

  return {
    messages,
    isTyping,
    sendMessage,
    clearChat,
  };
}

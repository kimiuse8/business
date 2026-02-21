import { useState, useCallback } from 'react';
import type { ChatMessage, UploadedFile, AnalysisResult } from '@/types';

export function useChat(uploadedFile: UploadedFile | null, analysis: AnalysisResult | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your AI data assistant. Upload an Excel or CSV file and I'll help you analyze it, answer questions about your data, and provide insights. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const generateResponse = useCallback((userMessage: string): string => {
    const lowerMsg = userMessage.toLowerCase();
    
    if (!uploadedFile || !analysis) {
      if (lowerMsg.includes('upload') || lowerMsg.includes('file')) {
        return "Please upload an Excel (.xlsx, .xls) or CSV file using the upload area above. I'll analyze it and help you understand your data!";
      }
      if (lowerMsg.includes('help') || lowerMsg.includes('what can you do')) {
        return "I can help you analyze your data! Once you upload a file, I can:\n\n- Summarize your data\n- Answer questions about specific columns\n- Identify trends and patterns\n- Suggest visualizations\n- Provide statistical insights\n- Recommend actions based on the data";
      }
      return "I'm ready to help analyze your data! Please upload an Excel or CSV file first, then ask me anything about it.";
    }

    const { summary, insights, recommendations } = analysis;
    const { totalRows, totalColumns, numericColumns, textColumns } = summary;

    // Greeting and general questions
    if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
      return `Hello! I can see you've uploaded "${uploadedFile.name}" with ${totalRows.toLocaleString()} rows and ${totalColumns} columns. How can I help you analyze this data?`;
    }

    // File summary questions
    if (lowerMsg.includes('summary') || lowerMsg.includes('overview') || lowerMsg.includes('what is in')) {
      let response = `**File Summary: ${uploadedFile.name}**\n\n`;
      response += `- **Total Rows:** ${totalRows.toLocaleString()}\n`;
      response += `- **Total Columns:** ${totalColumns}\n`;
      response += `- **Numeric Columns:** ${numericColumns}\n`;
      response += `- **Text Columns:** ${textColumns}\n`;
      response += `- **Date Columns:** ${summary.dateColumns}\n\n`;
      response += `**Columns:** ${uploadedFile.headers.join(', ')}`;
      return response;
    }

    // Column-specific questions
    const mentionedColumn = uploadedFile.headers.find(h => 
      lowerMsg.includes(h.toLowerCase()) || 
      lowerMsg.includes(h.toLowerCase().replace(/_/g, ' '))
    );

    if (mentionedColumn) {
      const columnInsight = insights.find(i => i.columnName === mentionedColumn);
      if (columnInsight) {
        let response = `**Analysis for "${mentionedColumn}":**\n\n`;
        response += `- **Type:** ${columnInsight.type}\n`;
        response += `- **Non-null Values:** ${columnInsight.stats?.count}\n`;
        response += `- **Unique Values:** ${columnInsight.stats?.uniqueCount}\n`;
        
        if (columnInsight.type === 'numeric' && columnInsight.stats) {
          response += `- **Min:** ${columnInsight.stats.min}\n`;
          response += `- **Max:** ${columnInsight.stats.max}\n`;
          response += `- **Average:** ${columnInsight.stats.mean}\n`;
          response += `- **Median:** ${columnInsight.stats.median}\n`;
          response += `- **Sum:** ${columnInsight.stats.sum?.toLocaleString()}\n`;
        }
        
        response += `\n**Sample Values:** ${columnInsight.sampleValues.slice(0, 5).join(', ')}`;
        return response;
      }
    }

    // Statistics questions
    if (lowerMsg.includes('statistic') || lowerMsg.includes('number') || lowerMsg.includes('count')) {
      const numericInsights = insights.filter(i => i.type === 'numeric');
      if (numericInsights.length === 0) {
        return "Your dataset doesn't have any numeric columns for statistical analysis.";
      }
      
      let response = `**Statistical Overview**\n\nYour dataset has ${numericInsights.length} numeric columns:\n\n`;
      numericInsights.slice(0, 5).forEach(insight => {
        if (insight.stats) {
          response += `**${insight.columnName}:**\n`;
          response += `  - Range: ${insight.stats.min} to ${insight.stats.max}\n`;
          response += `  - Average: ${insight.stats.mean}\n`;
          response += `  - Sum: ${insight.stats.sum?.toLocaleString()}\n\n`;
        }
      });
      return response;
    }

    // Recommendations
    if (lowerMsg.includes('recommend') || lowerMsg.includes('suggest') || lowerMsg.includes('what should')) {
      if (recommendations.length > 0) {
        return `**Recommendations:**\n\n${recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n\n')}`;
      }
      return 'Based on your data, I recommend exploring the numeric columns for trends and using text columns for categorization. Would you like me to analyze any specific aspect?';
    }

    // Chart/Visualization questions
    if (lowerMsg.includes('chart') || lowerMsg.includes('graph') || lowerMsg.includes('visual') || lowerMsg.includes('plot')) {
      const numericCols = insights.filter(i => i.type === 'numeric').map(i => i.columnName);
      const textCols = insights.filter(i => i.type === 'text').map(i => i.columnName);
      
      let response = '**Visualization Suggestions:**\n\n';
      
      if (numericCols.length >= 2) {
        response += `- **Scatter Plot:** Compare "${numericCols[0]}" vs "${numericCols[1]}"\n`;
      }
      if (numericCols.length > 0 && textCols.length > 0) {
        response += `- **Bar Chart:** Show "${numericCols[0]}" by "${textCols[0]}"\n`;
      }
      if (numericCols.length > 0) {
        response += `- **Line Chart:** Trend of "${numericCols[0]}" over time/sequence\n`;
        response += `- **Histogram:** Distribution of "${numericCols[0]}"\n`;
      }
      
      return response;
    }

    // Trend questions
    if (lowerMsg.includes('trend') || lowerMsg.includes('pattern') || lowerMsg.includes('insight')) {
      const numericInsights = insights.filter(i => i.type === 'numeric');
      if (numericInsights.length > 0) {
        const firstNumeric = numericInsights[0];
        return `I notice your dataset has ${numericInsights.length} numeric columns. "${firstNumeric.columnName}" has values ranging from ${firstNumeric.stats?.min} to ${firstNumeric.stats?.max} with an average of ${firstNumeric.stats?.mean}. Would you like me to analyze specific trends or compare columns?`;
      }
      return 'Your dataset appears to be primarily text-based. I can help you analyze categories, frequencies, and relationships between text columns.';
    }

    // Thank you responses
    if (lowerMsg.includes('thank')) {
      return "You're welcome! Feel free to ask if you have more questions about your data or if you'd like to upload another file.";
    }

    // Default response with context
    return `I can help you analyze "${uploadedFile.name}". Here are some things you can ask:\n\n- "Give me a summary"\n- "What are the statistics?"\n- "Tell me about [column name]"\n- "What visualizations should I create?"\n- "What trends do you see?"\n- "Give me recommendations"\n\nWhat would you like to know?`;
  }, [uploadedFile, analysis]);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    
    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));
    
    const response = generateResponse(content);
    
    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, assistantMessage]);
    setIsTyping(false);
  }, [generateResponse]);

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: uploadedFile 
          ? `I'm ready to help you analyze "${uploadedFile.name}". What would you like to know about your data?`
          : "Hello! I'm your AI data assistant. Upload an Excel or CSV file and I'll help you analyze it, answer questions about your data, and provide insights.",
        timestamp: new Date()
      }
    ]);
  }, [uploadedFile]);

  return {
    messages,
    isTyping,
    sendMessage,
    clearChat
  };
}

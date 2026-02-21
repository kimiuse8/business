import { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import type { UploadedFile, DataInsight, AnalysisResult } from '@/types';

export function useFileUpload() {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const detectColumnType = (values: any[]): DataInsight['type'] => {
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
    if (nonNullValues.length === 0) return 'unknown';
    
    const sample = nonNullValues.slice(0, 10);
    const numericCount = sample.filter(v => typeof v === 'number' || !isNaN(Number(v))).length;
    const dateCount = sample.filter(v => !isNaN(Date.parse(String(v)))).length;
    
    if (numericCount / sample.length > 0.7) return 'numeric';
    if (dateCount / sample.length > 0.7) return 'date';
    return 'text';
  };

  const calculateStats = (values: any[], type: DataInsight['type']): DataInsight['stats'] => {
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
    const uniqueValues = [...new Set(nonNullValues)];
    
    if (type === 'numeric') {
      const nums = nonNullValues.map(v => Number(v)).filter(n => !isNaN(n));
      if (nums.length === 0) return { count: nonNullValues.length, uniqueCount: uniqueValues.length };
      
      const sorted = nums.sort((a, b) => a - b);
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const median = sorted.length % 2 === 0 
        ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2 
        : sorted[Math.floor(sorted.length / 2)];
      
      const variance = nums.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / nums.length;
      const stdDev = Math.sqrt(variance);
      
      return {
        min: Math.min(...nums),
        max: Math.max(...nums),
        mean: Math.round(mean * 100) / 100,
        median: Math.round(median * 100) / 100,
        sum: Math.round(sum * 100) / 100,
        stdDev: Math.round(stdDev * 100) / 100,
        count: nonNullValues.length,
        uniqueCount: uniqueValues.length
      };
    }
    
    return {
      count: nonNullValues.length,
      uniqueCount: uniqueValues.length
    };
  };

  const calculateDistribution = (values: any[]): Array<{ value: any; count: number; percentage: number }> => {
    const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
    const distribution = new Map<any, number>();
    
    nonNullValues.forEach(v => {
      distribution.set(v, (distribution.get(v) || 0) + 1);
    });
    
    const sorted = Array.from(distribution.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    
    return sorted.map(([value, count]) => ({
      value,
      count,
      percentage: Math.round((count / nonNullValues.length) * 100)
    }));
  };

  const analyzeData = (data: any[], headers: string[]): AnalysisResult => {
    const insights: DataInsight[] = headers.map(header => {
      const values = data.map(row => row[header]);
      const type = detectColumnType(values);
      const stats = calculateStats(values, type);
      const distribution = calculateDistribution(values);
      
      return {
        columnName: header,
        type,
        stats,
        sampleValues: values.slice(0, 5),
        distribution
      };
    });

    const numericColumns = insights.filter(i => i.type === 'numeric').length;
    const textColumns = insights.filter(i => i.type === 'text').length;
    const dateColumns = insights.filter(i => i.type === 'date').length;

    // Calculate correlations between numeric columns
    const numericInsights = insights.filter(i => i.type === 'numeric');
    const correlations: Array<{ col1: string; col2: string; correlation: number }> = [];
    
    if (numericInsights.length > 1) {
      for (let i = 0; i < numericInsights.length; i++) {
        for (let j = i + 1; j < numericInsights.length; j++) {
          const col1 = numericInsights[i];
          const col2 = numericInsights[j];
          const values1 = data.map(row => Number(row[col1.columnName])).filter(v => !isNaN(v));
          const values2 = data.map(row => Number(row[col2.columnName])).filter(v => !isNaN(v));
          
          if (values1.length > 0 && values2.length > 0) {
            const mean1 = values1.reduce((a, b) => a + b, 0) / values1.length;
            const mean2 = values2.reduce((a, b) => a + b, 0) / values2.length;
            
            let covariance = 0;
            let variance1 = 0;
            let variance2 = 0;
            
            for (let k = 0; k < values1.length && k < values2.length; k++) {
              covariance += (values1[k] - mean1) * (values2[k] - mean2);
              variance1 += Math.pow(values1[k] - mean1, 2);
              variance2 += Math.pow(values2[k] - mean2, 2);
            }
            
            const correlation = covariance / Math.sqrt(variance1 * variance2);
            if (Math.abs(correlation) > 0.3) {
              correlations.push({
                col1: col1.columnName,
                col2: col2.columnName,
                correlation: Math.round(correlation * 100) / 100
              });
            }
          }
        }
      }
    }

    // Calculate top categories for text columns
    const topCategories: Array<{ column: string; values: Array<{ value: any; count: number }> }> = [];
    const textInsights = insights.filter(i => i.type === 'text');
    
    textInsights.slice(0, 3).forEach(insight => {
      const distribution = insight.distribution?.slice(0, 5) || [];
      if (distribution.length > 0) {
        topCategories.push({
          column: insight.columnName,
          values: distribution.map(d => ({ value: d.value, count: d.count }))
        });
      }
    });

    // Calculate data quality metrics
    let totalNulls = 0;
    let duplicateRows = 0;
    
    headers.forEach(header => {
      data.forEach(row => {
        if (row[header] === null || row[header] === undefined || row[header] === '') {
          totalNulls++;
        }
      });
    });

    const uniqueRows = new Set(data.map(row => JSON.stringify(row)));
    duplicateRows = data.length - uniqueRows.size;

    const qualityMetrics = {
      completeness: Math.round(((data.length * headers.length - totalNulls) / (data.length * headers.length)) * 100),
      duplicates: duplicateRows,
      nullValues: totalNulls
    };

    const recommendations: string[] = [];
    
    if (numericInsights.length > 0) {
      recommendations.push(`Found ${numericInsights.length} numeric columns suitable for statistical analysis and charting.`);
    }
    
    if (data.length > 1000) {
      recommendations.push('Large dataset detected. Consider filtering or aggregating data for better performance.');
    }
    
    const highCardinalityCols = insights.filter(i => i.stats && i.stats.uniqueCount / i.stats.count > 0.8);
    if (highCardinalityCols.length > 0) {
      recommendations.push(`Columns like "${highCardinalityCols[0].columnName}" have high uniqueness - may be suitable as identifiers.`);
    }

    if (qualityMetrics.completeness < 90) {
      recommendations.push(`Data quality: ${qualityMetrics.completeness}% complete. Consider handling missing values.`);
    }

    if (correlations.length > 0) {
      recommendations.push(`Found ${correlations.length} strong correlations between columns. These may be good indicators for predictive modeling.`);
    }

    return {
      insights,
      summary: {
        totalRows: data.length,
        totalColumns: headers.length,
        numericColumns,
        textColumns,
        dateColumns
      },
      recommendations,
      correlations: correlations.length > 0 ? correlations : undefined,
      topCategories: topCategories.length > 0 ? topCategories : undefined,
      qualityMetrics
    };
  };

  const parseFile = async (file: File): Promise<{ data: any[]; headers: string[] }> => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension === 'csv') {
      const text = await file.text();
      return new Promise((resolve, reject) => {
        Papa.parse(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            if (results.data && results.data.length > 0) {
              const headers = Object.keys(results.data[0] as object);
              resolve({ data: results.data as any[], headers });
            } else {
              reject(new Error('No data found in CSV file'));
            }
          },
          error: (error: Error) => reject(error)
        });
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[];
      
      if (data.length < 2) {
        throw new Error('Excel file must have at least a header row and one data row');
      }
      
      const headers = data[0].map((h: any) => String(h));
      const rows = data.slice(1).map(row => {
        const obj: any = {};
        headers.forEach((header: string, index: number) => {
          obj[header] = row[index];
        });
        return obj;
      }).filter(row => Object.values(row).some(v => v !== undefined && v !== null && v !== ''));
      
      return { data: rows, headers };
    } else {
      throw new Error('Unsupported file format. Please upload .xlsx, .xls, or .csv files.');
    }
  };

  const uploadFile = useCallback(async (file: File) => {
    setIsUploading(true);
    setError(null);
    
    try {
      if (file.size > 50 * 1024 * 1024) {
        throw new Error('File size exceeds 50MB limit');
      }
      
      const { data, headers } = await parseFile(file);
      
      const newUploadedFile: UploadedFile = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        size: file.size,
        type: file.type,
        data,
        headers,
        uploadedAt: new Date()
      };
      
      setUploadedFile(newUploadedFile);
      
      const analysisResult = analyzeData(data, headers);
      setAnalysis(analysisResult);
      
      return { file: newUploadedFile, analysis: analysisResult };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
      setError(errorMessage);
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const clearFile = useCallback(() => {
    setUploadedFile(null);
    setAnalysis(null);
    setError(null);
  }, []);

  return {
    uploadedFile,
    isUploading,
    analysis,
    error,
    uploadFile,
    clearFile
  };
}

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
      
      return {
        min: Math.min(...nums),
        max: Math.max(...nums),
        mean: Math.round(mean * 100) / 100,
        median: Math.round(median * 100) / 100,
        sum: Math.round(sum * 100) / 100,
        count: nonNullValues.length,
        uniqueCount: uniqueValues.length
      };
    }
    
    return {
      count: nonNullValues.length,
      uniqueCount: uniqueValues.length
    };
  };

  const analyzeData = (data: any[], headers: string[]): AnalysisResult => {
    const insights: DataInsight[] = headers.map(header => {
      const values = data.map(row => row[header]);
      const type = detectColumnType(values);
      const stats = calculateStats(values, type);
      
      return {
        columnName: header,
        type,
        stats,
        sampleValues: values.slice(0, 5)
      };
    });

    const numericColumns = insights.filter(i => i.type === 'numeric').length;
    const textColumns = insights.filter(i => i.type === 'text').length;
    const dateColumns = insights.filter(i => i.type === 'date').length;

    const recommendations: string[] = [];
    
    const numericInsights = insights.filter(i => i.type === 'numeric');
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

    return {
      insights,
      summary: {
        totalRows: data.length,
        totalColumns: headers.length,
        numericColumns,
        textColumns,
        dateColumns
      },
      recommendations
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

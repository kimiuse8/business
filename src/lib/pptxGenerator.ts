import PptxGenJs from 'pptxgenjs';
import type { AnalysisResult, UploadedFile } from '@/types';

export class PPTXGenerator {
  private prs: any;

  constructor() {
    this.prs = new PptxGenJs();
  }

  private addSlide() {
    return this.prs.addSlide();
  }

  private addTitle(slide: PptxGenJs.Slide, text: string, subtitle?: string) {
    slide.background = { color: '1a1a2e' };
    slide.addText(text, {
      x: 0.5,
      y: 1,
      w: 9,
      h: 1,
      fontSize: 44,
      bold: true,
      color: 'ffffff',
      align: 'center',
    });

    if (subtitle) {
      slide.addText(subtitle, {
        x: 0.5,
        y: 2.2,
        w: 9,
        h: 0.5,
        fontSize: 18,
        color: 'a0a0a0',
        align: 'center',
      });
    }
  }

  private formatNumber(num: number | undefined): string {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(2) + 'K';
    return num.toFixed(2);
  }

  private createTableCell(text: string): { text: string; options?: any } {
    return { text };
  }

  public generate(uploadedFile: UploadedFile, analysis: AnalysisResult): Blob {
    // Set presentation properties
    this.prs.defineLayout({ name: 'MASTER', width: 10, height: 7.5 });
    this.prs.defineLayout({ name: 'TITLE_SLIDE', width: 10, height: 7.5 });

    // Page 1: Cover Slide
    this.generateCoverSlide(uploadedFile);

    // Page 2: Executive Summary
    this.generateExecutiveSummary(uploadedFile, analysis);

    // Page 3: Data Overview
    this.generateDataOverview(analysis);

    // Page 4: Data Quality
    this.generateDataQuality(analysis);

    // Page 5: Numeric Analysis
    this.generateNumericAnalysis(analysis);

    // Page 6: Column Statistics Table
    this.generateStatisticsTable(analysis);

    // Page 7: Distribution Analysis
    this.generateDistributionAnalysis(analysis);

    // Page 8: Text Columns Analysis
    this.generateTextAnalysis(analysis);

    // Page 9: Correlations
    this.generateCorrelations(analysis);

    // Page 10: Top Categories
    this.generateTopCategories(analysis);

    // Page 11: Key Findings
    this.generateKeyFindings(analysis);

    // Page 12: Data Quality Details
    this.generateQualityDetails(analysis);

    // Page 13: Recommendations Part 1
    this.generateRecommendations1(analysis);

    // Page 14: Recommendations Part 2
    this.generateRecommendations2(analysis);

    // Page 15: Conclusion
    this.generateConclusion(uploadedFile, analysis);

    // Save and return as Blob
    return this.prs.saveAsBlob();
  }

  private generateCoverSlide(uploadedFile: UploadedFile) {
    const slide = this.addSlide();
    slide.background = { color: '0f3460' };

    // Main title
    slide.addText('Data Analysis Report', {
      x: 0.5,
      y: 2,
      w: 9,
      h: 1,
      fontSize: 54,
      bold: true,
      color: '00d4ff',
      align: 'center',
    });

    // File name
    slide.addText(uploadedFile.name, {
      x: 0.5,
      y: 3.2,
      w: 9,
      h: 0.6,
      fontSize: 28,
      color: 'ffffff',
      align: 'center',
    });

    // Date
    slide.addText(`Generated: ${new Date().toLocaleDateString()}`, {
      x: 0.5,
      y: 4.2,
      w: 9,
      h: 0.5,
      fontSize: 14,
      color: 'a0a0a0',
      align: 'center',
    });

    // Decorative line
    slide.addShape(this.prs.ShapeType.rect, {
      x: 3.5,
      y: 5,
      w: 3,
      h: 0.05,
      fill: { color: '00d4ff' },
      line: { type: 'none' },
    });
  }

  private generateExecutiveSummary(uploadedFile: UploadedFile, analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Executive Summary');

    const { summary, qualityMetrics } = analysis;
    const y = 1.5;

    // Key metrics boxes
    const metrics = [
      { label: 'Total Records', value: summary.totalRows.toLocaleString() },
      { label: 'Attributes', value: summary.totalColumns.toString() },
      { label: 'Data Quality', value: qualityMetrics?.completeness + '%' || 'N/A' },
      { label: 'File Size', value: (uploadedFile.size / 1024).toFixed(2) + ' KB' },
    ];

    metrics.forEach((metric, idx) => {
      const x = 0.7 + idx * 2.2;
      slide.addShape(this.prs.ShapeType.rect, {
        x,
        y: y + 1,
        w: 2,
        h: 1.2,
        fill: { color: '16c784' },
        line: { color: '00d4ff', width: 2 },
      });

      slide.addText(metric.value, {
        x,
        y: y + 1.15,
        w: 2,
        h: 0.6,
        fontSize: 24,
        bold: true,
        color: 'ffffff',
        align: 'center',
      });

      slide.addText(metric.label, {
        x,
        y: y + 1.75,
        w: 2,
        h: 0.3,
        fontSize: 11,
        color: 'f0f0f0',
        align: 'center',
      });
    });

    // Summary text
    slide.addText('Dataset Overview:', {
      x: 0.7,
      y: 3,
      w: 8.6,
      h: 0.3,
      fontSize: 14,
      bold: true,
      color: '00d4ff',
    });

    const summaryText =
      `This report presents a comprehensive analysis of ${uploadedFile.name}. ` +
      `The dataset contains ${summary.totalRows.toLocaleString()} records with ${summary.totalColumns} columns. ` +
      `Analysis reveals ${summary.numericColumns} numeric and ${summary.textColumns} text columns, ` +
      `providing a rich foundation for insights and recommendations.`;

    slide.addText(summaryText, {
      x: 0.7,
      y: 3.5,
      w: 8.6,
      h: 1.5,
      fontSize: 12,
      color: 'ffffff',
      align: 'left',
    });
  }

  private generateDataOverview(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Data Overview');

    const { summary } = analysis;

    const tableData: any[] = [
      [
        { text: 'Metric', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Count', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Percentage', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
      ],
      [
        this.createTableCell('Total Records'),
        this.createTableCell(summary.totalRows.toLocaleString()),
        this.createTableCell('100%'),
      ],
      [
        this.createTableCell('Total Columns'),
        this.createTableCell(summary.totalColumns.toString()),
        this.createTableCell('100%'),
      ],
      [
        this.createTableCell('Numeric Columns'),
        this.createTableCell(summary.numericColumns.toString()),
        this.createTableCell(((summary.numericColumns / summary.totalColumns) * 100).toFixed(1) + '%'),
      ],
      [
        this.createTableCell('Text Columns'),
        this.createTableCell(summary.textColumns.toString()),
        this.createTableCell(((summary.textColumns / summary.totalColumns) * 100).toFixed(1) + '%'),
      ],
      [
        this.createTableCell('Date Columns'),
        this.createTableCell(summary.dateColumns.toString()),
        this.createTableCell(((summary.dateColumns / summary.totalColumns) * 100).toFixed(1) + '%'),
      ],
    ];

    slide.addTable(tableData, {
      x: 0.7,
      y: 1.5,
      w: 8.6,
      h: 3,
      border: { pt: 1, color: '00d4ff' },
      fill: { color: '16384d' },
      color: 'ffffff',
      rowH: 0.45,
      fontSize: 11,
    });
  }

  private generateDataQuality(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Data Quality Assessment');

    const { qualityMetrics, summary } = analysis;

    if (!qualityMetrics) return;

    // Quality score visualization
    slide.addShape(this.prs.ShapeType.rect, {
      x: 1.5,
      y: 1.8,
      w: 7,
      h: 0.5,
      fill: { color: '16384d' },
      line: { color: '00d4ff', width: 1 },
    });

    slide.addShape(this.prs.ShapeType.rect, {
      x: 1.5,
      y: 1.8,
      w: (7 * qualityMetrics.completeness) / 100,
      h: 0.5,
      fill: { color: '00d4ff' },
      line: { type: 'none' },
    });

    slide.addText('Data Completeness', {
      x: 1.5,
      y: 1.4,
      w: 7,
      h: 0.3,
      fontSize: 12,
      bold: true,
      color: 'ffffff',
    });

    slide.addText(qualityMetrics.completeness + '%', {
      x: 8.8,
      y: 1.8,
      w: 1,
      h: 0.5,
      fontSize: 14,
      bold: true,
      color: '00d4ff',
      align: 'center',
      valign: 'middle',
    });

    // Quality metrics
    const metricsText = [
      `Total Cells: ${(summary.totalRows * summary.totalColumns).toLocaleString()}`,
      `Null Values: ${qualityMetrics.nullValues.toLocaleString()}`,
      `Duplicate Rows: ${qualityMetrics.duplicates}`,
      `Data Integrity: ${((1 - qualityMetrics.duplicates / summary.totalRows) * 100).toFixed(1)}%`,
    ];

    metricsText.forEach((text, idx) => {
      slide.addText(text, {
        x: 1.5,
        y: 2.8 + idx * 0.5,
        w: 7,
        h: 0.4,
        fontSize: 12,
        color: 'ffffff',
      });
    });
  }

  private generateNumericAnalysis(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Numeric Columns Analysis');

    const numericInsights = analysis.insights.filter((i) => i.type === 'numeric');

    const tableData: any[] = [
      [
        { text: 'Column', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Min', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Max', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Mean', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
      ],
    ];

    numericInsights.slice(0, 8).forEach((insight) => {
      tableData.push([
        this.createTableCell(insight.columnName.length > 15 ? insight.columnName.substring(0, 12) + '...' : insight.columnName),
        this.createTableCell((insight.stats?.min ?? 'N/A').toString()),
        this.createTableCell((insight.stats?.max ?? 'N/A').toString()),
        this.createTableCell((insight.stats?.mean ?? 'N/A').toString()),
      ]);
    });

    slide.addTable(tableData, {
      x: 0.7,
      y: 1.5,
      w: 8.6,
      h: 4.5,
      border: { pt: 1, color: '00d4ff' },
      fill: { color: '16384d' },
      color: 'ffffff',
      rowH: 0.48,
      fontSize: 10,
    });
  }

  private generateStatisticsTable(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Detailed Statistics');

    const numericInsights = analysis.insights.filter((i) => i.type === 'numeric').slice(0, 4);

    const tableData: any[] = [
      [
        { text: 'Statistic', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        ...numericInsights.map((i) => ({
          text: i.columnName.length > 10 ? i.columnName.substring(0, 8) + '.' : i.columnName,
          options: { bold: true, color: 'ffffff', fill: '0f3460' },
        })),
      ],
      [
        this.createTableCell('Count'),
        ...numericInsights.map((i) => this.createTableCell((i.stats?.count ?? 0).toString())),
      ],
      [
        this.createTableCell('Mean'),
        ...numericInsights.map((i) => this.createTableCell((i.stats?.mean ?? 'N/A').toString())),
      ],
      [
        this.createTableCell('Median'),
        ...numericInsights.map((i) => this.createTableCell((i.stats?.median ?? 'N/A').toString())),
      ],
      [
        this.createTableCell('Std Dev'),
        ...numericInsights.map((i) => this.createTableCell((i.stats?.stdDev ?? 'N/A').toString())),
      ],
      [
        this.createTableCell('Sum'),
        ...numericInsights.map((i) => this.createTableCell(this.formatNumber(i.stats?.sum))),
      ],
      [
        this.createTableCell('Min'),
        ...numericInsights.map((i) => this.createTableCell((i.stats?.min ?? 'N/A').toString())),
      ],
      [
        this.createTableCell('Max'),
        ...numericInsights.map((i) => this.createTableCell((i.stats?.max ?? 'N/A').toString())),
      ],
    ];

    slide.addTable(tableData, {
      x: 0.5,
      y: 1.5,
      w: 9,
      h: 4.5,
      border: { pt: 1, color: '00d4ff' },
      fill: { color: '16384d' },
      color: 'ffffff',
      rowH: 0.5,
      fontSize: 9,
    });
  }

  private generateDistributionAnalysis(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Distribution Patterns');

    const numericInsights = analysis.insights.filter((i) => i.type === 'numeric').slice(0, 2);

    numericInsights.forEach((insight, idx) => {
      const y = 1.8 + idx * 2.2;

      slide.addText(`${insight.columnName} - Distribution`, {
        x: 0.7,
        y: y - 0.3,
        w: 8.6,
        h: 0.3,
        fontSize: 12,
        bold: true,
        color: '00d4ff',
      });

      if (insight.distribution && insight.distribution.length > 0) {
        const maxCount = Math.max(...insight.distribution.map((d) => d.count));
        insight.distribution.slice(0, 5).forEach((dist, distIdx) => {
          const barWidth = (6 * dist.count) / maxCount;
          slide.addShape(this.prs.ShapeType.rect, {
            x: 0.7,
            y: y + distIdx * 0.35,
            w: barWidth,
            h: 0.25,
            fill: { color: '00d4ff' },
          });

          slide.addText(`${dist.value} (${dist.count})`, {
            x: barWidth + 0.8,
            y: y + distIdx * 0.35,
            w: 2,
            h: 0.25,
            fontSize: 9,
            color: 'ffffff',
            valign: 'middle',
          });
        });
      }
    });
  }

  private generateTextAnalysis(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Text Columns Analysis');

    const textInsights = analysis.insights.filter((i) => i.type === 'text');

    const tableData: any[] = [
      [
        { text: 'Column', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Unique Values', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Total Values', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Uniqueness', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
      ],
    ];

    textInsights.slice(0, 8).forEach((insight) => {
      const uniqueness = ((insight.stats?.uniqueCount ?? 0) / (insight.stats?.count ?? 1)) * 100;
      tableData.push([
        this.createTableCell(insight.columnName),
        this.createTableCell((insight.stats?.uniqueCount ?? 0).toString()),
        this.createTableCell((insight.stats?.count ?? 0).toString()),
        this.createTableCell(uniqueness.toFixed(1) + '%'),
      ]);
    });

    slide.addTable(tableData, {
      x: 0.7,
      y: 1.5,
      w: 8.6,
      h: 4.5,
      border: { pt: 1, color: '00d4ff' },
      fill: { color: '16384d' },
      color: 'ffffff',
      rowH: 0.48,
      fontSize: 10,
    });
  }

  private generateCorrelations(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Column Correlations');

    if (!analysis.correlations || analysis.correlations.length === 0) {
      slide.addText('No significant correlations found in the dataset.', {
        x: 0.7,
        y: 2,
        w: 8.6,
        h: 1,
        fontSize: 14,
        color: 'a0a0a0',
        align: 'center',
      });
      return;
    }

    const tableData: any[] = [
      [
        { text: 'Column 1', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Column 2', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Correlation', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
        { text: 'Strength', options: { bold: true, color: 'ffffff', fill: '0f3460' } },
      ],
    ];

    analysis.correlations.slice(0, 8).forEach((corr) => {
      const strength = Math.abs(corr.correlation) > 0.7 ? 'Very Strong' : 'Strong';
      tableData.push([
        this.createTableCell(corr.col1.length > 12 ? corr.col1.substring(0, 10) + '..' : corr.col1),
        this.createTableCell(corr.col2.length > 12 ? corr.col2.substring(0, 10) + '..' : corr.col2),
        this.createTableCell((corr.correlation * 100).toFixed(1) + '%'),
        this.createTableCell(strength),
      ]);
    });

    slide.addTable(tableData, {
      x: 0.7,
      y: 1.5,
      w: 8.6,
      h: 4.5,
      border: { pt: 1, color: '00d4ff' },
      fill: { color: '16384d' },
      color: 'ffffff',
      rowH: 0.48,
      fontSize: 10,
    });
  }

  private generateTopCategories(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Top Categories');

    if (!analysis.topCategories || analysis.topCategories.length === 0) {
      slide.addText('No category data found.', {
        x: 0.7,
        y: 2,
        w: 8.6,
        h: 1,
        fontSize: 14,
        color: 'a0a0a0',
      });
      return;
    }

    analysis.topCategories.forEach((cat, catIdx) => {
      const y = 1.8 + catIdx * 2;

      slide.addText(`Top values in ${cat.column}:`, {
        x: 0.7,
        y: y - 0.3,
        w: 8.6,
        h: 0.3,
        fontSize: 11,
        bold: true,
        color: '00d4ff',
      });

      cat.values.slice(0, 3).forEach((val, valIdx) => {
        slide.addText(`${valIdx + 1}. ${val.value} - ${val.count} occurrences`, {
          x: 1,
          y: y + valIdx * 0.35,
          w: 8.3,
          h: 0.3,
          fontSize: 10,
          color: 'ffffff',
        });
      });
    });
  }

  private generateKeyFindings(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Key Findings');

    const findings: string[] = [];

    const { insights, qualityMetrics } = analysis;

    if (qualityMetrics && qualityMetrics.completeness >= 95) {
      findings.push('✓ High data completeness (' + qualityMetrics.completeness + '%) indicates reliable dataset');
    }

    const numericInsights = insights.filter((i) => i.type === 'numeric');
    if (numericInsights.length > 0) {
      findings.push('✓ ' + numericInsights.length + ' numeric columns available for statistical analysis');
    }

    if (analysis.correlations && analysis.correlations.length > 0) {
      findings.push(
        '✓ ' + analysis.correlations.length + ' significant correlations detected between columns'
      );
    }

    const textInsights = insights.filter((i) => i.type === 'text');
    if (textInsights.length > 0) {
      findings.push('✓ ' + textInsights.length + ' categorical columns suitable for segmentation');
    }

    if (qualityMetrics && qualityMetrics.duplicates === 0) {
      findings.push('✓ No duplicate records found - data integrity verified');
    }

    findings.forEach((finding, idx) => {
      slide.addText(finding, {
        x: 0.7,
        y: 1.8 + idx * 0.6,
        w: 8.6,
        h: 0.5,
        fontSize: 12,
        color: 'ffffff',
        valign: 'top',
      });
    });
  }

  private generateQualityDetails(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Data Quality Deep Dive');

    const { summary, qualityMetrics } = analysis;

    if (!qualityMetrics) return;

    const missingValueRate = (qualityMetrics.nullValues / (summary.totalRows * summary.totalColumns)) * 100;

    const details = [
      {
        label: 'Data Completeness',
        value: qualityMetrics.completeness + '%',
        status: qualityMetrics.completeness >= 95 ? 'Excellent' : 'Good',
      },
      {
        label: 'Missing Values',
        value: qualityMetrics.nullValues.toLocaleString(),
        status: missingValueRate < 5 ? 'Acceptable' : 'Needs Attention',
      },
      {
        label: 'Data Integrity',
        value: ((1 - qualityMetrics.duplicates / summary.totalRows) * 100).toFixed(1) + '%',
        status: qualityMetrics.duplicates === 0 ? 'Perfect' : 'Good',
      },
      {
        label: 'Duplicate Rows',
        value: qualityMetrics.duplicates.toString(),
        status: qualityMetrics.duplicates === 0 ? 'None' : 'Found',
      },
    ];

    details.forEach((detail, idx) => {
      const y = 1.8 + idx * 1.1;

      slide.addShape(this.prs.ShapeType.rect, {
        x: 0.7,
        y: y,
        w: 4.3,
        h: 0.9,
        fill: { color: '16384d' },
        line: { color: '00d4ff', width: 1 },
      });

      slide.addText(detail.label, {
        x: 0.9,
        y: y + 0.05,
        w: 4,
        h: 0.35,
        fontSize: 11,
        bold: true,
        color: '00d4ff',
      });

      slide.addText(detail.value, {
        x: 0.9,
        y: y + 0.45,
        w: 4,
        h: 0.35,
        fontSize: 14,
        bold: true,
        color: 'ffffff',
      });

      slide.addShape(this.prs.ShapeType.rect, {
        x: 5.2,
        y: y,
        w: 4.1,
        h: 0.9,
        fill: { color: '16384d' },
        line: { color: '16c784', width: 1 },
      });

      slide.addText('Status', {
        x: 5.4,
        y: y + 0.05,
        w: 3.7,
        h: 0.35,
        fontSize: 11,
        bold: true,
        color: '16c784',
      });

      slide.addText(detail.status, {
        x: 5.4,
        y: y + 0.45,
        w: 3.7,
        h: 0.35,
        fontSize: 13,
        bold: true,
        color: 'ffffff',
      });
    });
  }

  private generateRecommendations1(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Recommendations - Part 1');

    const { recommendations } = analysis;

    if (recommendations && recommendations.length > 0) {
      recommendations.slice(0, 5).forEach((rec, idx) => {
        slide.addText(`${idx + 1}. ${rec}`, {
          x: 0.7,
          y: 1.8 + idx * 0.9,
          w: 8.6,
          h: 0.85,
          fontSize: 11,
          color: 'ffffff',
          wrap: true,
          valign: 'top',
        });
      });
    }
  }

  private generateRecommendations2(analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '1a1a2e' };

    this.addTitle(slide, 'Recommendations - Part 2');

    const { recommendations } = analysis;

    if (recommendations && recommendations.length > 5) {
      recommendations.slice(5).forEach((rec, idx) => {
        slide.addText(`${idx + 6}. ${rec}`, {
          x: 0.7,
          y: 1.8 + idx * 0.9,
          w: 8.6,
          h: 0.85,
          fontSize: 11,
          color: 'ffffff',
          wrap: true,
          valign: 'top',
        });
      });
    } else {
      slide.addText('Additional recommendations based on your specific use case and business objectives.', {
        x: 0.7,
        y: 2,
        w: 8.6,
        h: 2,
        fontSize: 12,
        color: 'a0a0a0',
        align: 'center',
      });
    }
  }

  private generateConclusion(uploadedFile: UploadedFile, analysis: AnalysisResult) {
    const slide = this.addSlide();
    slide.background = { color: '0f3460' };

    slide.addText('Conclusion', {
      x: 0.5,
      y: 1.5,
      w: 9,
      h: 0.8,
      fontSize: 40,
      bold: true,
      color: '00d4ff',
      align: 'center',
    });

    const conclusionText =
      `This comprehensive analysis of ${uploadedFile.name} reveals a well-structured ` +
      `dataset with ${analysis.summary.totalRows.toLocaleString()} records and ${analysis.summary.totalColumns} dimensions. ` +
      `The data quality assessment indicates ${analysis.qualityMetrics?.completeness}% completeness, ` +
      `supporting reliable analysis and decision-making. ` +
      `Implementation of the provided recommendations will enhance data-driven insights and business outcomes.`;

    slide.addText(conclusionText, {
      x: 0.7,
      y: 2.8,
      w: 8.6,
      h: 2.5,
      fontSize: 13,
      color: 'ffffff',
      align: 'center',
      valign: 'middle',
      wrap: true,
    });

    slide.addText('End of Report', {
      x: 0.5,
      y: 6.5,
      w: 9,
      h: 0.5,
      fontSize: 12,
      color: '16c784',
      align: 'center',
    });
  }
}

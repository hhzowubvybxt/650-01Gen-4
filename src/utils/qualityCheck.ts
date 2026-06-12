import type { Violation, QualityCheckRules, Severity } from '@/types';

function generateId(): string {
  return `v-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function determineSeverity(keyword: string, type: string): Severity {
  const highSeverityKeywords = ['100%赔付', '什么都赔', '肯定赔', '一定赔', '保证理赔', '没有等待期'];
  if (highSeverityKeywords.some(k => keyword.includes(k))) {
    return 'high';
  }
  const mediumSeverityKeywords = ['绝对', '全部报销', '全额赔付', '毫无例外'];
  if (mediumSeverityKeywords.some(k => keyword.includes(k))) {
    return 'medium';
  }
  return 'low';
}

interface LineInfo {
  text: string;
  lineIndex: number;
  startOffset: number;
}

function splitIntoLines(content: string): LineInfo[] {
  const lines: LineInfo[] = [];
  let currentOffset = 0;
  const splitLines = content.split('\n');
  
  splitLines.forEach((text, index) => {
    lines.push({
      text,
      lineIndex: index,
      startOffset: currentOffset,
    });
    currentOffset += text.length + 1;
  });
  
  return lines;
}

export function checkExaggeration(
  content: string,
  callRecordId: string,
  rules: QualityCheckRules
): Violation[] {
  const violations: Violation[] = [];
  const lines = splitIntoLines(content);
  
  lines.forEach((line) => {
    rules.exaggerationKeywords.forEach((keyword) => {
      const index = line.text.indexOf(keyword);
      if (index !== -1) {
        violations.push({
          id: generateId(),
          callRecordId,
          type: 'exaggeration',
          description: `使用绝对化表述"${keyword}"，涉嫌夸大保障范围`,
          startIndex: line.startOffset + index,
          endIndex: line.startOffset + index + keyword.length,
          severity: determineSeverity(keyword, 'exaggeration'),
          lineIndex: line.lineIndex,
          text: keyword,
        });
      }
    });
  });
  
  return violations;
}

export function checkOmission(
  content: string,
  callRecordId: string,
  rules: QualityCheckRules
): Violation[] {
  const violations: Violation[] = [];
  const lowerContent = content.toLowerCase();
  
  const hasDisclaimerMention = rules.omissionKeywords.some(keyword => 
    lowerContent.includes(keyword.toLowerCase())
  );
  
  if (!hasDisclaimerMention) {
    const lines = splitIntoLines(content);
    const lastLine = lines[lines.length - 1];
    
    violations.push({
      id: generateId(),
      callRecordId,
      type: 'omission',
      description: '通话全程未提及免责条款/免赔额/等待期等重要提示信息',
      startIndex: lastLine.startOffset,
      endIndex: lastLine.startOffset + lastLine.text.length,
      severity: 'high',
      lineIndex: lastLine.lineIndex,
      text: '（未提及免责）',
    });
  }
  
  return violations;
}

export function checkWaitingPeriodError(
  content: string,
  callRecordId: string,
  rules: QualityCheckRules
): Violation[] {
  const violations: Violation[] = [];
  const lines = splitIntoLines(content);
  
  lines.forEach((line) => {
    rules.waitingPeriodErrorPatterns.forEach((pattern) => {
      const index = line.text.indexOf(pattern);
      if (index !== -1) {
        violations.push({
          id: generateId(),
          callRecordId,
          type: 'waiting_period_error',
          description: `错误描述等待期："${pattern}"，正确等待期应为${rules.waitingPeriodDays}天`,
          startIndex: line.startOffset + index,
          endIndex: line.startOffset + index + pattern.length,
          severity: determineSeverity(pattern, 'waiting_period_error'),
          lineIndex: line.lineIndex,
          text: pattern,
        });
      }
    });
    
    const dayMatch = line.text.match(/等待期\s*(\d+)\s*天/);
    if (dayMatch) {
      const days = parseInt(dayMatch[1], 10);
      if (days !== rules.waitingPeriodDays) {
        const matchIndex = line.text.indexOf(dayMatch[0]);
        violations.push({
          id: generateId(),
          callRecordId,
          type: 'waiting_period_error',
          description: `错误描述等待期天数：${days}天，正确应为${rules.waitingPeriodDays}天`,
          startIndex: line.startOffset + matchIndex,
          endIndex: line.startOffset + matchIndex + dayMatch[0].length,
          severity: Math.abs(days - rules.waitingPeriodDays) > 30 ? 'high' : 'medium',
          lineIndex: line.lineIndex,
          text: dayMatch[0],
        });
      }
    }
  });
  
  return violations;
}

export function runQualityCheck(
  content: string,
  callRecordId: string,
  rules: QualityCheckRules
): Violation[] {
  const exaggerationViolations = checkExaggeration(content, callRecordId, rules);
  const omissionViolations = checkOmission(content, callRecordId, rules);
  const waitingPeriodViolations = checkWaitingPeriodError(content, callRecordId, rules);
  
  const allViolations = [
    ...exaggerationViolations,
    ...omissionViolations,
    ...waitingPeriodViolations,
  ];
  
  allViolations.sort((a, b) => a.startIndex - b.startIndex);
  
  return allViolations;
}

export function getViolationTypeColor(type: string): string {
  switch (type) {
    case 'exaggeration':
      return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'omission':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'waiting_period_error':
      return 'bg-sky-100 text-sky-700 border-sky-200';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200';
  }
}

export function getViolationBgColor(type: string): string {
  switch (type) {
    case 'exaggeration':
      return 'bg-rose-50 border-rose-300';
    case 'omission':
      return 'bg-amber-50 border-amber-300';
    case 'waiting_period_error':
      return 'bg-sky-50 border-sky-300';
    default:
      return 'bg-gray-50 border-gray-300';
  }
}

export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'high':
      return 'text-rose-600';
    case 'medium':
      return 'text-amber-600';
    case 'low':
      return 'text-emerald-600';
    default:
      return 'text-gray-600';
  }
}

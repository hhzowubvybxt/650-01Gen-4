import type {
  CallRecord,
  InsuranceTypeStat,
  AgentStat,
  ViolationTypeStat,
  TrendDataPoint,
  ViolationType,
  Agent,
  InsuranceType,
} from '@/types';

function initViolationBreakdown(): Record<ViolationType, number> {
  return {
    exaggeration: 0,
    omission: 0,
    waiting_period_error: 0,
  };
}

export function calculateByInsuranceType(
  records: CallRecord[],
  insuranceTypes: InsuranceType[]
): InsuranceTypeStat[] {
  const statsMap = new Map<string, InsuranceTypeStat>();
  
  insuranceTypes.forEach((it) => {
    statsMap.set(it.id, {
      id: it.id,
      name: it.name,
      totalRecords: 0,
      violationCount: 0,
      violationRate: 0,
      violationTypeBreakdown: initViolationBreakdown(),
    });
  });
  
  records.forEach((record) => {
    const stat = statsMap.get(record.insuranceTypeId);
    if (stat) {
      stat.totalRecords += 1;
      
      if (record.violations.length > 0) {
        stat.violationCount += 1;
      }
      
      record.violations.forEach((v) => {
        stat.violationTypeBreakdown[v.type] += 1;
      });
    }
  });
  
  statsMap.forEach((stat) => {
    stat.violationRate = stat.totalRecords > 0 
      ? Math.round((stat.violationCount / stat.totalRecords) * 100) 
      : 0;
  });
  
  return Array.from(statsMap.values()).sort((a, b) => b.violationRate - a.violationRate);
}

export function calculateByAgent(
  records: CallRecord[],
  agents: Agent[]
): AgentStat[] {
  const statsMap = new Map<string, AgentStat>();
  
  agents.forEach((agent) => {
    statsMap.set(agent.id, {
      id: agent.id,
      name: agent.name,
      department: agent.department,
      totalRecords: 0,
      violationCount: 0,
      violationRate: 0,
      violationTypeBreakdown: initViolationBreakdown(),
    });
  });
  
  records.forEach((record) => {
    const stat = statsMap.get(record.agentId);
    if (stat) {
      stat.totalRecords += 1;
      
      if (record.violations.length > 0) {
        stat.violationCount += 1;
      }
      
      record.violations.forEach((v) => {
        stat.violationTypeBreakdown[v.type] += 1;
      });
    }
  });
  
  statsMap.forEach((stat) => {
    stat.violationRate = stat.totalRecords > 0 
      ? Math.round((stat.violationCount / stat.totalRecords) * 100) 
      : 0;
  });
  
  return Array.from(statsMap.values()).sort((a, b) => b.violationRate - a.violationRate);
}

export function calculateByViolationType(records: CallRecord[]): ViolationTypeStat {
  const stat: ViolationTypeStat = {
    exaggeration: 0,
    omission: 0,
    waiting_period_error: 0,
  };
  
  records.forEach((record) => {
    record.violations.forEach((v) => {
      stat[v.type] += 1;
    });
  });
  
  return stat;
}

export function calculateTrendData(records: CallRecord[], days: number = 7): TrendDataPoint[] {
  const dataMap = new Map<string, TrendDataPoint>();
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    dataMap.set(dateStr, {
      date: dateStr,
      totalRecords: 0,
      violationCount: 0,
      violationTypeBreakdown: initViolationBreakdown(),
    });
  }
  
  records.forEach((record) => {
    const dateStr = record.createdAt.split('T')[0];
    const stat = dataMap.get(dateStr);
    
    if (stat) {
      stat.totalRecords += 1;
      
      if (record.violations.length > 0) {
        stat.violationCount += 1;
      }
      
      record.violations.forEach((v) => {
        stat.violationTypeBreakdown[v.type] += 1;
      });
    }
  });
  
  return Array.from(dataMap.values());
}

export function getOverallStats(records: CallRecord[]) {
  const totalRecords = records.length;
  const recordsWithViolations = records.filter(r => r.violations.length > 0).length;
  const totalViolations = records.reduce((sum, r) => sum + r.violations.length, 0);
  const reviewedCount = records.filter(r => r.status === 'reviewed').length;
  const pendingReviewCount = records.filter(r => r.status === 'submitted').length;
  
  return {
    totalRecords,
    recordsWithViolations,
    totalViolations,
    violationRate: totalRecords > 0 ? Math.round((recordsWithViolations / totalRecords) * 100) : 0,
    reviewedCount,
    pendingReviewCount,
  };
}

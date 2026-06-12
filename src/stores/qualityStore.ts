import { create } from 'zustand';
import type { CallRecord, Agent, InsuranceType, QualityCheckRules, ReviewComment } from '@/types';
import { mockCallRecords, mockAgents, mockInsuranceTypes, defaultQualityRules } from '@/data/mockData';
import { runQualityCheck } from '@/utils/qualityCheck';

interface QualityStore {
  callRecords: CallRecord[];
  agents: Agent[];
  insuranceTypes: InsuranceType[];
  qualityRules: QualityCheckRules;
  currentRecord: CallRecord | null;
  isInitialized: boolean;

  initializeData: () => void;
  setCurrentRecord: (id: string | null) => void;
  
  addCallRecord: (record: Omit<CallRecord, 'id' | 'violations' | 'reviewComments'>) => CallRecord;
  updateCallRecord: (id: string, updates: Partial<CallRecord>) => void;
  deleteCallRecord: (id: string) => void;
  
  submitForReview: (id: string) => void;
  completeReview: (id: string) => void;
  
  addReviewComment: (callRecordId: string, comment: Omit<ReviewComment, 'id' | 'createdAt'>) => void;
  updateReviewComment: (commentId: string, content: string) => void;
  deleteReviewComment: (commentId: string) => void;
  
  runQualityCheckOnRecord: (recordId: string) => void;
  
  updateQualityRules: (rules: Partial<QualityCheckRules>) => void;
  
  addAgent: (agent: Omit<Agent, 'id'>) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;
  
  addInsuranceType: (insurance: Omit<InsuranceType, 'id'>) => void;
  updateInsuranceType: (id: string, updates: Partial<InsuranceType>) => void;
  deleteInsuranceType: (id: string) => void;
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const useQualityStore = create<QualityStore>((set, get) => ({
  callRecords: [],
  agents: [],
  insuranceTypes: [],
  qualityRules: defaultQualityRules,
  currentRecord: null,
  isInitialized: false,

  initializeData: () => {
    if (get().isInitialized) return;
    
    const recordsWithViolations = mockCallRecords.map(record => ({
      ...record,
      violations: runQualityCheck(record.content, record.id, defaultQualityRules),
    }));
    
    set({
      callRecords: recordsWithViolations,
      agents: mockAgents,
      insuranceTypes: mockInsuranceTypes,
      qualityRules: defaultQualityRules,
      isInitialized: true,
    });
  },

  setCurrentRecord: (id) => {
    if (!id) {
      set({ currentRecord: null });
      return;
    }
    const record = get().callRecords.find(r => r.id === id);
    set({ currentRecord: record || null });
  },

  addCallRecord: (recordData) => {
    const newId = generateId('call');
    const newRecord: CallRecord = {
      ...recordData,
      id: newId,
      violations: [],
      reviewComments: [],
    };
    
    const violations = runQualityCheck(newRecord.content, newId, get().qualityRules);
    newRecord.violations = violations;
    
    set(state => ({
      callRecords: [newRecord, ...state.callRecords],
    }));
    
    return newRecord;
  },

  updateCallRecord: (id, updates) => {
    set(state => ({
      callRecords: state.callRecords.map(r => 
        r.id === id ? { ...r, ...updates } : r
      ),
      currentRecord: state.currentRecord?.id === id 
        ? { ...state.currentRecord, ...updates } 
        : state.currentRecord,
    }));
  },

  deleteCallRecord: (id) => {
    set(state => ({
      callRecords: state.callRecords.filter(r => r.id !== id),
      currentRecord: state.currentRecord?.id === id ? null : state.currentRecord,
    }));
  },

  submitForReview: (id) => {
    set(state => ({
      callRecords: state.callRecords.map(r => 
        r.id === id 
          ? { ...r, status: 'submitted' as const, submittedAt: new Date().toISOString() } 
          : r
      ),
    }));
  },

  completeReview: (id) => {
    set(state => ({
      callRecords: state.callRecords.map(r => 
        r.id === id 
          ? { ...r, status: 'reviewed' as const, reviewedAt: new Date().toISOString() } 
          : r
      ),
    }));
  },

  addReviewComment: (callRecordId, commentData) => {
    const newComment: ReviewComment = {
      ...commentData,
      id: generateId('comment'),
      createdAt: new Date().toISOString(),
    };
    
    set(state => ({
      callRecords: state.callRecords.map(r => 
        r.id === callRecordId 
          ? { ...r, reviewComments: [...r.reviewComments, newComment] } 
          : r
      ),
    }));
  },

  updateReviewComment: (commentId, content) => {
    set(state => ({
      callRecords: state.callRecords.map(record => ({
        ...record,
        reviewComments: record.reviewComments.map(c => 
          c.id === commentId ? { ...c, content } : c
        ),
      })),
    }));
  },

  deleteReviewComment: (commentId) => {
    set(state => ({
      callRecords: state.callRecords.map(record => ({
        ...record,
        reviewComments: record.reviewComments.filter(c => c.id !== commentId),
      })),
    }));
  },

  runQualityCheckOnRecord: (recordId) => {
    const record = get().callRecords.find(r => r.id === recordId);
    if (!record) return;
    
    const violations = runQualityCheck(record.content, recordId, get().qualityRules);
    get().updateCallRecord(recordId, { violations });
  },

  updateQualityRules: (rules) => {
    set(state => ({
      qualityRules: { ...state.qualityRules, ...rules },
    }));
  },

  addAgent: (agent) => {
    const newAgent: Agent = {
      ...agent,
      id: generateId('agent'),
    };
    
    set(state => ({
      agents: [...state.agents, newAgent],
    }));
  },

  updateAgent: (id, updates) => {
    set(state => ({
      agents: state.agents.map(a => 
        a.id === id ? { ...a, ...updates } : a
      ),
    }));
  },

  deleteAgent: (id) => {
    set(state => ({
      agents: state.agents.filter(a => a.id !== id),
    }));
  },

  addInsuranceType: (insurance) => {
    const newInsurance: InsuranceType = {
      ...insurance,
      id: generateId('ins'),
    };
    
    set(state => ({
      insuranceTypes: [...state.insuranceTypes, newInsurance],
    }));
  },

  updateInsuranceType: (id, updates) => {
    set(state => ({
      insuranceTypes: state.insuranceTypes.map(i => 
        i.id === id ? { ...i, ...updates } : i
      ),
    }));
  },

  deleteInsuranceType: (id) => {
    set(state => ({
      insuranceTypes: state.insuranceTypes.filter(i => i.id !== id),
    }));
  },
}));

import { VERIFICATION_LEVEL_INFO } from '../mock';
import {
  DocumentReviewItem,
  FieldVisitTask,
  VerificationLevel,
  VideoReviewItem,
} from '../types/marketplace';

export const verificationService = {
  getVerificationInfo(level: VerificationLevel) {
    return VERIFICATION_LEVEL_INFO[level];
  },

  getAllVerificationTiers() {
    return (['L0', 'L1', 'L2', 'L3', 'L4'] as VerificationLevel[]).map(
      (lvl) => VERIFICATION_LEVEL_INFO[lvl]
    );
  },

  getPendingDocReviews(docs: DocumentReviewItem[]): DocumentReviewItem[] {
    return docs.filter((d) => d.status === 'Pending');
  },

  getPendingVideoReviews(videos: VideoReviewItem[]): VideoReviewItem[] {
    return videos.filter((v) => v.status === 'Pending');
  },

  getFieldVisitsForAgent(tasks: FieldVisitTask[], agentId?: string): FieldVisitTask[] {
    if (!agentId) return tasks;
    const assigned = tasks.filter((t) => t.agentId === agentId);
    return assigned.length > 0 ? assigned : tasks;
  },
};

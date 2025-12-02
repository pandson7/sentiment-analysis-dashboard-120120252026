const API_BASE_URL = 'https://xfq0ztbjb1.execute-api.us-east-1.amazonaws.com/prod';

export interface FeedbackItem {
  feedbackId: string;
  text: string;
  timestamp: string;
  sentiment?: string;
  confidence?: number;
  status: string;
}

export interface DashboardStats {
  totalFeedback: number;
  sentimentDistribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
  recentFeedback: FeedbackItem[];
}

export const apiService = {
  async submitFeedback(text: string): Promise<{ feedbackId: string; status: string }> {
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit feedback');
    }

    return response.json();
  },

  async getFeedback(limit: number = 20): Promise<{ items: FeedbackItem[] }> {
    const response = await fetch(`${API_BASE_URL}/feedback?limit=${limit}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch feedback');
    }

    return response.json();
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch dashboard stats');
    }

    return response.json();
  },
};

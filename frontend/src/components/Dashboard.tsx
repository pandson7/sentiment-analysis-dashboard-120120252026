import React, { useState, useEffect } from 'react';
import { apiService, DashboardStats } from '../services/api';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await apiService.getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <p>Error: {error}</p>
        <button onClick={fetchStats}>Retry</button>
      </div>
    );
  }

  if (!stats || stats.totalFeedback === 0) {
    return (
      <div className="empty-state">
        <h2>Dashboard</h2>
        <p>No feedback data available yet. Submit some feedback to see analytics!</p>
      </div>
    );
  }

  const { sentimentDistribution, totalFeedback, recentFeedback } = stats;
  
  const getPercentage = (count: number) => 
    totalFeedback > 0 ? Math.round((count / totalFeedback) * 100) : 0;

  return (
    <div className="dashboard">
      <h2>Sentiment Analysis Dashboard</h2>
      
      <div className="stats-overview">
        <div className="stat-card">
          <h3>Total Feedback</h3>
          <div className="stat-value">{totalFeedback}</div>
        </div>
      </div>

      <div className="sentiment-distribution">
        <h3>Sentiment Distribution</h3>
        <div className="sentiment-bars">
          <div className="sentiment-bar positive">
            <div className="bar-label">
              <span>Positive</span>
              <span>{sentimentDistribution.positive} ({getPercentage(sentimentDistribution.positive)}%)</span>
            </div>
            <div className="bar-fill" style={{ width: `${getPercentage(sentimentDistribution.positive)}%` }}></div>
          </div>
          
          <div className="sentiment-bar neutral">
            <div className="bar-label">
              <span>Neutral</span>
              <span>{sentimentDistribution.neutral} ({getPercentage(sentimentDistribution.neutral)}%)</span>
            </div>
            <div className="bar-fill" style={{ width: `${getPercentage(sentimentDistribution.neutral)}%` }}></div>
          </div>
          
          <div className="sentiment-bar negative">
            <div className="bar-label">
              <span>Negative</span>
              <span>{sentimentDistribution.negative} ({getPercentage(sentimentDistribution.negative)}%)</span>
            </div>
            <div className="bar-fill" style={{ width: `${getPercentage(sentimentDistribution.negative)}%` }}></div>
          </div>
        </div>
      </div>

      <div className="recent-feedback">
        <h3>Recent Feedback</h3>
        {recentFeedback.length === 0 ? (
          <p>No processed feedback available yet.</p>
        ) : (
          <div className="feedback-items">
            {recentFeedback.map((item) => (
              <div key={item.feedbackId} className={`feedback-item ${item.sentiment}`}>
                <div className="feedback-text">{item.text}</div>
                <div className="feedback-meta">
                  <span className="sentiment">{item.sentiment}</span>
                  {item.confidence && (
                    <span className="confidence">Confidence: {Math.round(item.confidence * 100)}%</span>
                  )}
                  <span className="timestamp">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={fetchStats} className="refresh-btn">
        Refresh Data
      </button>
    </div>
  );
};

export default Dashboard;

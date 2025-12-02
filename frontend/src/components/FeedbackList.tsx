import React, { useState, useEffect } from 'react';
import { apiService, FeedbackItem } from '../services/api';

const FeedbackList: React.FC = () => {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<string>('all');

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const data = await apiService.getFeedback(50);
      setFeedback(data.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const filteredFeedback = feedback.filter(item => {
    const matchesSearch = item.text.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSentiment = sentimentFilter === 'all' || item.sentiment === sentimentFilter;
    return matchesSearch && matchesSentiment;
  });

  if (loading) {
    return <div className="loading">Loading feedback...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <p>Error: {error}</p>
        <button onClick={fetchFeedback}>Retry</button>
      </div>
    );
  }

  return (
    <div className="feedback-list">
      <h2>Feedback Management</h2>
      
      <div className="filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search feedback..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="sentiment-filter">
          <select 
            value={sentimentFilter} 
            onChange={(e) => setSentimentFilter(e.target.value)}
          >
            <option value="all">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
        </div>
        
        <button onClick={fetchFeedback} className="refresh-btn">
          Refresh
        </button>
      </div>

      <div className="feedback-count">
        Showing {filteredFeedback.length} of {feedback.length} feedback items
      </div>

      {filteredFeedback.length === 0 ? (
        <div className="empty-state">
          <p>No feedback items match your criteria.</p>
        </div>
      ) : (
        <div className="feedback-items">
          {filteredFeedback.map((item) => (
            <div key={item.feedbackId} className={`feedback-item ${item.sentiment || 'pending'}`}>
              <div className="feedback-header">
                <span className="feedback-id">ID: {item.feedbackId}</span>
                <span className="feedback-status">{item.status}</span>
                <span className="feedback-timestamp">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>
              
              <div className="feedback-text">{item.text}</div>
              
              <div className="feedback-analysis">
                {item.sentiment ? (
                  <>
                    <span className={`sentiment-badge ${item.sentiment}`}>
                      {item.sentiment.toUpperCase()}
                    </span>
                    {item.confidence && (
                      <span className="confidence-score">
                        Confidence: {Math.round(item.confidence * 100)}%
                      </span>
                    )}
                  </>
                ) : (
                  <span className="pending-analysis">Analysis pending...</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackList;

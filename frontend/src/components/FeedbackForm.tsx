import React, { useState } from 'react';
import { apiService } from '../services/api';

const FeedbackForm: React.FC = () => {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      setMessage({ type: 'error', text: 'Feedback text is required' });
      return;
    }

    if (text.length > 5000) {
      setMessage({ type: 'error', text: 'Feedback text exceeds 5000 characters' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const result = await apiService.submitFeedback(text);
      setMessage({ type: 'success', text: `Feedback submitted successfully! ID: ${result.feedbackId}` });
      setText('');
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to submit feedback' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="feedback-form">
      <h2>Submit Customer Feedback</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="feedback-text">Customer Feedback:</label>
          <textarea
            id="feedback-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter customer feedback here..."
            rows={6}
            maxLength={5000}
            disabled={isSubmitting}
          />
          <div className="character-count">
            {text.length}/5000 characters
          </div>
        </div>

        {message && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <button type="submit" disabled={isSubmitting || !text.trim()}>
          {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
};

export default FeedbackForm;

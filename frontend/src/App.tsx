import React, { useState } from 'react';
import './App.css';
import FeedbackForm from './components/FeedbackForm';
import Dashboard from './components/Dashboard';
import FeedbackList from './components/FeedbackList';

function App() {
  const [activeTab, setActiveTab] = useState<'submit' | 'dashboard' | 'feedback'>('submit');

  return (
    <div className="App">
      <header className="App-header">
        <h1>Sentiment Analysis Dashboard</h1>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'submit' ? 'active' : ''}
            onClick={() => setActiveTab('submit')}
          >
            Submit Feedback
          </button>
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'feedback' ? 'active' : ''}
            onClick={() => setActiveTab('feedback')}
          >
            View Feedback
          </button>
        </nav>
      </header>

      <main className="App-main">
        {activeTab === 'submit' && <FeedbackForm />}
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'feedback' && <FeedbackList />}
      </main>
    </div>
  );
}

export default App;

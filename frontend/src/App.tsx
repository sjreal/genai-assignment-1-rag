import React, { useState } from 'react';
import './App.css';
import SettingsPanel from './components/SettingsPanel';
import DocumentUpload from './components/DocumentUpload';
import ChatBox from './components/ChatBox';

function App() {
  const [config, setConfig] = useState({
    vector_db: 'chroma',
    embedding_model: 'all-MiniLM-L6-v2',
    llm_model: 'llama-3.1-8b-instant',
    chunk_size: 500,
    chunk_overlap: 50
  });

  return (
    <div className="app-container">
      <div className="sidebar">
        <SettingsPanel config={config} setConfig={setConfig} />
        <DocumentUpload config={config} />
      </div>
      <ChatBox config={config} />
    </div>
  );
}

export default App;

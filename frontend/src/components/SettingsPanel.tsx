import React from 'react';
import { Database, Cpu, Settings, SplitSquareVertical } from 'lucide-react';

interface SettingsProps {
  config: any;
  setConfig: (config: any) => void;
}

export default function SettingsPanel({ config, setConfig }: SettingsProps) {
  const handleChange = (key: string, value: any) => {
    setConfig({ ...config, [key]: value });
  };

  return (
    <div className="glass-panel sidebar" style={{ height: 'auto' }}>
      <div className="panel-header" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Settings size={20} style={{color: 'var(--accent-color)'}}/>
        <span>Configuration</span>
      </div>
      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        <div>
          <label style={{display: 'flex', gap: '6px', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
            <Database size={16}/> Vector Database
          </label>
          <select 
            className="input-field" 
            value={config.vector_db}
            onChange={(e) => handleChange('vector_db', e.target.value)}
          >
            <option value="milvus">Milvus Database</option>
            <option value="chroma">ChromaDB</option>
          </select>
        </div>

        <div>
          <label style={{display: 'flex', gap: '6px', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
            <Cpu size={16}/> Embedding Model
          </label>
          <select 
            className="input-field" 
            value={config.embedding_model}
            onChange={(e) => handleChange('embedding_model', e.target.value)}
          >
            <option value="all-MiniLM-L6-v2">all-MiniLM-L6-v2 (384d)</option>
            <option value="intfloat/e5-base-v2">e5-base-v2 (768d)</option>
            <option value="BAAI/bge-small-en-v1.5">bge-small-en-v1.5 (384d)</option>
          </select>
        </div>

        <div>
           <label style={{display: 'flex', gap: '6px', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
            <SplitSquareVertical size={16}/> Chunk Size
          </label>
          <input 
            type="number" 
            className="input-field" 
            value={config.chunk_size} 
            onChange={(e) => handleChange('chunk_size', Number(e.target.value))}
            step="100" min="100" max="2000"
          />
        </div>

        <div>
           <label style={{display: 'flex', gap: '6px', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
            <SplitSquareVertical size={16}/> Chunk Overlap
          </label>
          <input 
            type="number" 
            className="input-field" 
            value={config.chunk_overlap} 
            onChange={(e) => handleChange('chunk_overlap', Number(e.target.value))}
            step="10" min="0" max="500"
          />
        </div>

        <div>
          <label style={{display: 'flex', gap: '6px', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
            <Cpu size={16}/> Generation Model (Groq)
          </label>
          <select 
            className="input-field" 
            value={config.llm_model}
            onChange={(e) => handleChange('llm_model', e.target.value)}
          >
            <option value="llama-3.1-8b-instant">LLaMA 3.1 8B (Groq)</option>
            <option value="llama-3.1-70b-versatile">LLaMA 3.1 70B (Groq)</option>
            <option value="gemma2-9b-it">Gemma 2 9B (Groq)</option>
            <option value="mixtral-8x7b-32768">Mixtral 8x7B (Groq)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

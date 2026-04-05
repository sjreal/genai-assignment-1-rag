import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import axios from 'axios';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
}

export default function ChatBox({ config }: { config: any }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!query.trim()) return;
    
    const userMsg: Message = { role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/chat', {
        query: userMsg.content,
        vector_db: config.vector_db,
        embedding_model: config.embedding_model,
        llm_model: config.llm_model,
        chunk_size: config.chunk_size,
        chunk_overlap: config.chunk_overlap
      });

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.answer,
        sources: response.data.sources 
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error to the backend running at localhost:8000.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel main-content">
      <div className="panel-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Sparkles size={20} style={{ color: 'var(--accent-color)' }} />
        <span>Intelligence Answer Engine</span>
      </div>
      
      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: '20vh', color: 'var(--text-secondary)' }} className="animate-fade-in">
            <Bot size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }}/>
            <h2 style={{fontWeight: 500, fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '8px'}}>Hi, I am your RAG Assistant.</h2>
            <p style={{fontSize: '0.95rem'}}>Upload a document via the sidebar and start asking questions.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className="animate-fade-in" style={{ 
            display: 'flex', gap: '16px', 
            flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' 
          }}>
            <div style={{ 
              width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user' ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none'
            }}>
              {msg.role === 'user' ? <User size={18}/> : <Bot size={18}/>}
            </div>
            <div style={{ 
              background: msg.role === 'user' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              padding: msg.role === 'user' ? '16px 20px' : '0 10px', 
              borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '0',
              maxWidth: '85%',
              alignSelf: 'center'
            }}>
              <p style={{ lineHeight: '1.6', fontSize: '0.95rem' }}>{msg.content}</p>
              
              {msg.sources && msg.sources.length > 0 && (
                <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', borderLeft: '3px solid var(--accent-color)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Retrieval Sources:</span>
                  <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {msg.sources.map((src, j) => (
                      <li key={j}>
                        <span style={{color: 'var(--accent-color)', fontSize: '0.75rem', marginRight: '6px'}}>[Score {(src.score || 0).toFixed(2)}]</span> 
                        {src.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="animate-fade-in" style={{ display: 'flex', gap: '16px' }}>
             <div style={{ 
              width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
              background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--border-color)'
            }}>
              <Bot size={18}/>
            </div>
            <div style={{ padding: '8px 10px', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.95rem' }}>
              Computing embeddings and searching Vector DB...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px', background: 'rgba(15, 23, 42, 0.4)' }}>
        <input 
          type="text" 
          className="input-field" 
          placeholder="Ask a question about your documents..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button className="btn-primary" onClick={handleSend} disabled={loading}>
          <Send size={18}/>
        </button>
      </div>
    </div>
  );
}

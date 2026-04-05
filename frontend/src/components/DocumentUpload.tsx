import React, { useState } from 'react';
import { UploadCloud, File as FileIcon, CheckCircle2, Database } from 'lucide-react';
import axios from 'axios';

export default function DocumentUpload({ config }: { config: any }) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  
  const [dataset, setDataset] = useState('mteb/scifact');
  const [datasetLimit, setDatasetLimit] = useState<number>(500);
  const [dsStatus, setDsStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setStatus('idle');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setStatus('uploading');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('vector_db', config.vector_db);
      formData.append('embedding_model', config.embedding_model);
      formData.append('chunk_size', String(config.chunk_size));
      formData.append('chunk_overlap', String(config.chunk_overlap));

      await axios.post('http://localhost:8000/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const handleDatasetUpload = async () => {
    setDsStatus('uploading');
    try {
      await axios.post('http://localhost:8000/ingest_dataset', {
        dataset_name: dataset,
        vector_db: config.vector_db,
        embedding_model: config.embedding_model,
        chunk_size: config.chunk_size,
        chunk_overlap: config.chunk_overlap,
        limit: datasetLimit
      });
      setDsStatus('success');
      setTimeout(() => setDsStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setDsStatus('error');
    }
  };

  const [evalStatus, setEvalStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [evalResult, setEvalResult] = useState<any>(null);

  const handleEvaluate = async () => {
    setEvalStatus('running');
    try {
      const res = await axios.post('http://localhost:8000/evaluate_dataset', {
        dataset_name: dataset,
        vector_db: config.vector_db,
        embedding_model: config.embedding_model,
        limit: datasetLimit,
        top_k: 5
      });
      setEvalResult(res.data);
      setEvalStatus('success');
    } catch(err) {
      console.error(err);
      setEvalStatus('error');
    }
  }

  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <h3 style={{ fontSize: '1.05rem', marginBottom: '16px', fontWeight: 600 }}>Ingest Document</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <input 
          type="file" 
          id="file-upload" 
          style={{ display: 'none' }} 
          onChange={onFileChange}
          accept=".txt,.pdf,.md,.csv"
        />
        <label htmlFor="file-upload" className="btn-outline animate-fade-in" style={{ textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '8px' }}>
          <UploadCloud size={18}/> {file ? 'Change File' : 'Choose File'}
        </label>
        
        {file && (
          <div className="animate-fade-in" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '8px', borderRadius: '6px' }}>
            <FileIcon size={16} style={{color: 'var(--accent-color)'}}/> 
            <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{file.name}</span>
          </div>
        )}

        <button 
          className="btn-primary" 
          onClick={handleUpload} 
          disabled={!file || status === 'uploading'}
          style={{ opacity: (!file || status === 'uploading') ? 0.6 : 1 }}
        >
          {status === 'uploading' ? 'Ingesting...' : status === 'success' ? <><CheckCircle2 size={16}/> Saved to DB</> : status === 'error' ? 'Connection Error' : 'Upload & Process'}
        </button>
      </div>

      <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '16px', fontWeight: 600 }}>Or Import BEIR Dataset</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <select 
            className="input-field" 
            value={dataset}
            onChange={(e) => setDataset(e.target.value)}
          >
            <option value="mteb/scifact">SciFact</option>
            <option value="mteb/nfcorpus">NFCorpus</option>
            <option value="mteb/trec-covid">TREC-COVID</option>
            <option value="mteb/fiqa">FiQA</option>
          </select>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1 }}>Docs to ingest (0 for all):</label>
            <input 
              type="number" 
              className="input-field" 
              style={{ width: '100px', padding: '8px' }}
              value={datasetLimit}
              onChange={(e) => setDatasetLimit(Number(e.target.value))}
              min="0"
            />
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className="btn-primary" 
              onClick={handleDatasetUpload} 
              disabled={dsStatus === 'uploading'}
              style={{ flex: 1, opacity: (dsStatus === 'uploading') ? 0.6 : 1, background: 'var(--success-color)' }}
            >
              {dsStatus === 'uploading' ? 'Ingesting...' : dsStatus === 'success' ? <><CheckCircle2 size={16}/> Done</> : <><Database size={16}/> Import DB</>}
            </button>
            <button 
              className="btn-outline" 
              onClick={handleEvaluate} 
              disabled={evalStatus === 'running'}
              style={{ flex: 1, opacity: (evalStatus === 'running') ? 0.6 : 1 }}
            >
              {evalStatus === 'running' ? 'Evaluating...' : 'Auto-Test'}
            </button>
          </div>
          
          {evalResult && (
            <div className="animate-fade-in" style={{ marginTop: '10px', fontSize: '0.85rem', color: 'var(--text-primary)', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '6px' }}>
              <strong>Recall@5 Score: {(evalResult.recall_at_k * 100).toFixed(1)}%</strong><br/>
              <span style={{color: 'var(--text-secondary)'}}>Correctly matched {evalResult.correct_retrievals} out of {evalResult.total_queries_evaluated} evaluated queries.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

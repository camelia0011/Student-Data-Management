import { useState, useEffect, useRef } from 'react';
import {
  Upload, Download, Plus, Trash2, Search, X,
  RefreshCw, CheckCircle, AlertCircle, ChevronRight,
  Users, Database, FileText, Loader2
} from 'lucide-react';
import { api } from './api';
import './App.css';

function Toast({ toasts, remove }) {
  return (
    <div className="toast-stack">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          {t.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          <span>{t.msg}</span>
          <button onClick={() => remove(t.id)}><X size={13} /></button>
        </div>
      ))}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [students, setStudents]   = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [search, setSearch]       = useState('');
  const [toasts, setToasts]       = useState([]);
  const [modal, setModal]         = useState(null);
  const [selected, setSelected]   = useState(null);
  const [deleting, setDeleting]   = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver]   = useState(false);
  const [form, setForm]           = useState({ firstName: '', lastName: '', age: '' });
  const fileRef = useRef();

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getAll();
      setStudents(data);
      setFiltered(data);
    } catch {
      toast('Failed to connect to backend. Is Spring Boot running on :8080?', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      q ? students.filter(s =>
        `${s.firstName} ${s.lastName} ${s.id}`.toLowerCase().includes(q)
      ) : students
    );
  }, [search, students]);

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.age) {
      toast('All fields required', 'error'); return;
    }
    try {
      await api.save({ ...form, age: parseInt(form.age) });
      toast('Student added successfully');
      setModal(null);
      setForm({ firstName: '', lastName: '', age: '' });
      load();
    } catch {
      toast('Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await api.delete(id);
      toast('Student deleted');
      setStudents(p => p.filter(s => s.id !== id));
    } catch {
      toast('Delete failed', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const handleUpload = async (file) => {
    if (!file || !file.name.endsWith('.csv')) {
      toast('Please select a valid .csv file', 'error'); return;
    }
    setUploading(true);
    try {
      const count = await api.upload(file);
      toast(`${count} records imported from CSV`);
      setModal(null);
      load();
    } catch {
      toast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    handleUpload(e.dataTransfer.files[0]);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo"><Database size={18} /></div>
          <div>
            <h1 className="header-title">StudentBase</h1>
            <p className="header-sub">CSV Data Management System</p>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-chip">
            <Users size={13} />
            <span className="stat-num">{students.length}</span>
            <span className="stat-label">records</span>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <Search size={14} className="search-icon" />
          <input
            className="search-input"
            placeholder="Search by name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>
              <X size={13} />
            </button>
          )}
        </div>
        <div className="toolbar-actions">
          <button className="btn btn--ghost" onClick={load}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn btn--ghost" onClick={() => setModal('upload')}>
            <Upload size={14} /><span>Import CSV</span>
          </button>
          <button className="btn btn--ghost" onClick={api.exportCsv}>
            <Download size={14} /><span>Export CSV</span>
          </button>
          <button className="btn btn--accent" onClick={() => setModal('add')}>
            <Plus size={14} /><span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">
            <Loader2 size={28} className="spin" style={{ color: 'var(--accent)' }} />
            <p>Loading records...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <FileText size={32} style={{ color: 'var(--muted)' }} />
            <p>{search ? 'No results found' : 'No student records yet'}</p>
            {!search && (
              <button className="btn btn--accent" style={{ marginTop: 16 }} onClick={() => setModal('add')}>
                <Plus size={14} /> Add First Student
              </button>
            )}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Age</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id} className="table-row" style={{ animationDelay: `${i * 25}ms` }}>
                  <td><span className="id-badge">#{s.id}</span></td>
                  <td className="name-cell">{s.firstName}</td>
                  <td className="name-cell">{s.lastName}</td>
                  <td><span className="age-chip">{s.age}</span></td>
                  <td className="action-cell">
                    <button className="row-btn row-btn--view"
                      onClick={() => { setSelected(s); setModal('view'); }}>
                      <ChevronRight size={14} />
                    </button>
                    <button className="row-btn row-btn--delete"
                      onClick={() => handleDelete(s.id)}
                      disabled={deleting === s.id}>
                      {deleting === s.id
                        ? <Loader2 size={13} className="spin" />
                        : <Trash2 size={13} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      <footer className="footer">
        <span>Spring Boot · Spring Security · OpenCSV · Spring Data JPA · MySQL</span>
        <span>{filtered.length} of {students.length} records shown</span>
      </footer>

      {/* Add Student Modal */}
      {modal === 'add' && (
        <Modal title="Add Student" onClose={() => setModal(null)}>
          <div className="modal-body">
            {['firstName', 'lastName', 'age'].map(key => (
              <div className="field" key={key}>
                <label>{key === 'firstName' ? 'First Name' : key === 'lastName' ? 'Last Name' : 'Age'}</label>
                <input
                  className="input"
                  type={key === 'age' ? 'number' : 'text'}
                  placeholder={key === 'firstName' ? 'e.g. Camelia' : key === 'lastName' ? 'e.g. Chowdhury' : 'e.g. 21'}
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleSave()}
                />
              </div>
            ))}
            <div className="modal-footer">
              <button className="btn btn--ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn--accent" onClick={handleSave}>
                <Plus size={14} /> Save Student
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Upload CSV Modal */}
      {modal === 'upload' && (
        <Modal title="Import CSV" onClose={() => setModal(null)}>
          <div className="modal-body">
            <div
              className={`drop-zone ${dragOver ? 'drop-zone--over' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current.click()}
            >
              {uploading
                ? <Loader2 size={28} className="spin" style={{ color: 'var(--accent)' }} />
                : <Upload size={28} style={{ color: dragOver ? 'var(--accent)' : 'var(--muted)' }} />
              }
              <p className="drop-title">{uploading ? 'Uploading...' : 'Drop CSV file here'}</p>
              <p className="drop-sub">or click to browse — max 3MB</p>
              <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }}
                onChange={e => handleUpload(e.target.files[0])} />
            </div>
            <div className="csv-hint">
              <p className="csv-hint-title">Expected CSV format:</p>
              <code className="csv-example">fname,lname,age<br />Camelia,Chowdhury,21<br />John,Doe,22</code>
            </div>
          </div>
        </Modal>
      )}

      {/* View Student Modal */}
      {modal === 'view' && selected && (
        <Modal title="Student Details" onClose={() => setModal(null)}>
          <div className="modal-body">
            <div className="detail-grid">
              {[
                { label: 'ID', value: `#${selected.id}` },
                { label: 'First Name', value: selected.firstName },
                { label: 'Last Name', value: selected.lastName },
                { label: 'Age', value: selected.age },
                { label: 'Full Name', value: `${selected.firstName} ${selected.lastName}` },
              ].map(({ label, value }) => (
                <div className="detail-row" key={label}>
                  <span className="detail-label">{label}</span>
                  <span className="detail-value">{value}</span>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn--ghost" onClick={() => setModal(null)}>Close</button>
              <button className="btn btn--danger"
                onClick={() => { handleDelete(selected.id); setModal(null); }}>
                <Trash2 size={14} /> Delete Record
              </button>
            </div>
          </div>
        </Modal>
      )}

      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />
    </div>
  );
}

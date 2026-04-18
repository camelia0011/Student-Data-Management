const BASE = '/api/v1/students';

export const api = {
  getAll: () =>
    fetch(`${BASE}/get_all_students`).then(r => r.json()),

  getById: (id) =>
    fetch(`${BASE}/get_student_by_id/${id}`).then(r => r.json()),

  save: (student) =>
    fetch(`${BASE}/save_student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(student),
    }).then(r => r.json()),

  delete: (id) =>
    fetch(`${BASE}/delete_student_by_id/${id}`, { method: 'DELETE' }).then(r => r.text()),

  upload: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return fetch(`${BASE}/upload`, { method: 'POST', body: fd }).then(r => r.json());
  },

  exportCsv: () => {
    const a = document.createElement('a');
    a.href = `${BASE}/export`;
    a.download = 'Std-List.csv';
    a.click();
  },
};

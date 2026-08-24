import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { toast } from 'react-toastify';
import { FilePlus, Paperclip, Send, ArrowLeft } from 'lucide-react';

const CreateComplaint = () => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error('Title and description are required');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('description', description);
      files.forEach((file) => {
        formData.append('attachments', file);
      });

      await API.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Complaint registered successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-4">
      <button className="btn btn-link text-decoration-none p-0 mb-3 text-secondary d-flex align-items-center gap-1" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} />
        <span>Back to Dashboard</span>
      </button>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4 rounded-4">
            <div className="d-flex align-items-center gap-3 mb-4 border-bottom pb-3">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle">
                <FilePlus size={28} />
              </div>
              <div>
                <h4 className="fw-bold mb-0">Submit New Complaint</h4>
                <p className="text-muted small mb-0">Provide accurate details to speed up resolution</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Complaint Title *</label>
                <input
                  type="text"
                  className="form-control bg-light"
                  placeholder="e.g., Payment gateway timeout on checkout"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Category *</label>
                <select
                  className="form-select bg-light"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="General">General</option>
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Service">Service</option>
                  <option value="Security">Security</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Detailed Description *</label>
                <textarea
                  className="form-control bg-light"
                  rows="5"
                  placeholder="Explain the steps to reproduce the issue, error messages, or context..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold d-flex align-items-center gap-1">
                  <Paperclip size={16} />
                  <span>Attachments (Max 3 files, PNG/JPG/PDF)</span>
                </label>
                <input
                  type="file"
                  className="form-control bg-light"
                  multiple
                  onChange={handleFileChange}
                  accept="image/*,.pdf,.doc,.docx"
                />
                {files.length > 0 && (
                  <div className="mt-2 text-muted small">
                    Selected {files.length} file(s): {files.map((f) => f.name).join(', ')}
                  </div>
                )}
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-light" onClick={() => navigate('/dashboard')}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={loading}>
                  {loading ? (
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  ) : (
                    <Send size={18} />
                  )}
                  <span>Submit Complaint</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateComplaint;

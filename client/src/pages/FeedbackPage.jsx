import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { toast } from 'react-toastify';
import { Star, Send, ArrowLeft, CheckCircle } from 'lucide-react';

const FeedbackPage = () => {
  const { complaintId } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const response = await API.get(`/complaints/${complaintId}`);
        setComplaint(response.data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to fetch complaint details');
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [complaintId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/feedback', {
        complaintId,
        rating,
        comment,
      });
      toast.success('Thank you for your valuable feedback!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <button className="btn btn-link text-decoration-none p-0 mb-3 text-secondary d-flex align-items-center gap-1" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>

      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="card border-0 shadow-sm p-4 rounded-4 text-center">
            <div className="bg-success bg-opacity-10 text-success rounded-circle mx-auto p-3 mb-3" style={{ width: '64px', height: '64px' }}>
              <CheckCircle size={36} />
            </div>
            <h4 className="fw-bold mb-1">Rate Your Experience</h4>
            <p className="text-muted small mb-3">
              Complaint: <strong>{complaint?.title}</strong>
            </p>

            <form onSubmit={handleSubmit}>
              {/* Star Rating Control */}
              <div className="mb-4">
                <label className="form-label fw-semibold d-block">Overall Satisfaction</label>
                <div className="d-flex justify-content-center gap-2 my-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="btn btn-link p-0 text-warning"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <Star
                        size={36}
                        fill={(hoverRating || rating) >= star ? '#ffc107' : 'none'}
                        color="#ffc107"
                      />
                    </button>
                  ))}
                </div>
                <span className="badge bg-light text-dark border fw-semibold">
                  {rating === 5 ? 'Excellent ⭐⭐⭐⭐⭐' : rating === 4 ? 'Very Good ⭐⭐⭐⭐' : rating === 3 ? 'Good ⭐⭐⭐' : rating === 2 ? 'Fair ⭐⭐' : 'Poor ⭐'}
                </span>
              </div>

              {/* Feedback Comment */}
              <div className="mb-4 text-start">
                <label className="form-label fw-semibold">Comments & Suggestions (Optional)</label>
                <textarea
                  className="form-control bg-light"
                  rows="4"
                  placeholder="Share details regarding agent response time, resolution accuracy, or service..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>
              </div>

              <button type="submit" className="btn btn-success w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2" disabled={submitting}>
                {submitting ? (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                ) : (
                  <Send size={18} />
                )}
                <span>Submit Feedback</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackPage;

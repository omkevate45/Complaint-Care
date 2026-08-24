import React, { createContext, useState, useCallback } from 'react';
import API from '../services/api';

export const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchComplaints = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get('/complaints', { params });
      setComplaints(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        pagination,
        loading,
        error,
        fetchComplaints,
        setComplaints,
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};

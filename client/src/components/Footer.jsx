import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white text-muted py-5 mt-auto border-top">
      <div className="container text-center">
        <p className="mb-2 small fw-medium">
          &copy; {new Date().getFullYear()} ComplaintCare. All rights reserved.
        </p>
        <p className="mb-0 small">
          <a href="/privacy" className="text-decoration-none text-muted">Privacy Policy</a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;

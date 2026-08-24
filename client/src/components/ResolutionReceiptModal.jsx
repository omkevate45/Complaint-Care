import React, { useRef, useState } from 'react';
import {
  Printer,
  Download,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  User,
  Building,
  FileText,
  Copy,
  Check,
  X,
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'react-toastify';

const ResolutionReceiptModal = ({ complaint, receiptData, onClose }) => {
  const receiptRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Extract receipt fields from receiptData or fallback to complaint
  const data = receiptData || {
    receiptNumber: `REC-${(complaint?._id || '').slice(-8).toUpperCase()}-${new Date(complaint?.resolvedAt || Date.now()).getFullYear()}`,
    verificationCode: `VERIFY-${(complaint?._id || '').slice(-6).toUpperCase()}-PASS`,
    complaintId: complaint?._id,
    title: complaint?.title,
    description: complaint?.description,
    category: complaint?.category,
    status: complaint?.status || 'Resolved',
    createdAt: complaint?.createdAt,
    resolvedAt: complaint?.resolvedAt || complaint?.updatedAt || new Date(),
    customer: {
      name: complaint?.createdBy?.name || 'Valued Customer',
      email: complaint?.createdBy?.email || 'N/A',
      phone: complaint?.createdBy?.phone || 'N/A',
    },
    assignedDepartment: complaint?.assignedTo?.user?.department || complaint?.category || 'Customer Support',
    resolvedByAgent: complaint?.assignedTo?.user?.name || 'ComplaintCare Resolution Officer',
    agentEmail: complaint?.assignedTo?.user?.email || 'support@complaintcare.com',
    resolutionNotes:
      complaint?.comments?.filter((c) => c.senderRole === 'AGENT' || c.senderRole === 'ADMIN')?.slice(-1)[0]?.message ||
      'This complaint has been fully investigated, verified, and successfully resolved in accordance with service quality standards.',
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!receiptRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Resolution_Receipt_${data.receiptNumber}.pdf`);
      toast.success('Resolution receipt downloaded successfully!');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to generate PDF. Please try the Print option.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyReceiptNumber = () => {
    navigator.clipboard.writeText(data.receiptNumber);
    setCopied(true);
    toast.info('Receipt number copied to clipboard');
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div
      className="modal fade show d-block receipt-modal-backdrop"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
          {/* Modal Header Controls (Hidden during print) */}
          <div className="modal-header bg-light border-0 px-4 py-3 d-print-none">
            <div className="d-flex align-items-center gap-2">
              <div className="bg-success text-white p-2 rounded-3 d-flex align-items-center justify-content-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0">Official Resolution Receipt</h5>
                <small className="text-muted">Verified Proof of Complaint Resolution</small>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
                onClick={handleCopyReceiptNumber}
                title="Copy Receipt No"
              >
                {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                <span className="d-none d-sm-inline">{copied ? 'Copied' : 'Copy No.'}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                onClick={handlePrint}
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm d-flex align-items-center gap-1"
                onClick={handleDownloadPDF}
                disabled={downloading}
              >
                <Download size={14} />
                <span>{downloading ? 'Exporting...' : 'Download PDF'}</span>
              </button>
              <button
                type="button"
                className="btn-close ms-2"
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>
          </div>

          {/* Printable Receipt Body */}
          <div className="modal-body p-4 p-md-5 bg-white printable-receipt-container">
            <div
              ref={receiptRef}
              className="receipt-paper border rounded-4 p-4 p-md-5 bg-white position-relative shadow-sm"
              style={{
                borderColor: '#e2e8f0',
                background: 'linear-gradient(to bottom right, #ffffff, #fafcff)',
              }}
            >
              {/* Watermark Seal */}
              <div
                className="position-absolute d-flex flex-column align-items-center justify-content-center pointer-events-none user-select-none"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%) rotate(-25deg)',
                  opacity: 0.04,
                  zIndex: 0,
                }}
              >
                <ShieldCheck size={280} />
              </div>

              <div className="position-relative" style={{ zIndex: 1 }}>
                {/* Receipt Header */}
                <div className="d-flex flex-wrap justify-content-between align-items-start border-bottom pb-4 mb-4 gap-3">
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <div className="bg-primary text-white p-2 rounded-3">
                        <FileText size={22} />
                      </div>
                      <div>
                        <h4 className="fw-bold text-primary mb-0" style={{ letterSpacing: '-0.5px' }}>
                          ComplaintCare
                        </h4>
                        <span className="badge bg-primary bg-opacity-10 text-primary fw-normal fs-xs">
                          Centralized Dispute & Grievance Portal
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-md-end">
                    <div className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill fw-bold fs-6 mb-1 d-inline-flex align-items-center gap-1">
                      <CheckCircle2 size={16} />
                      <span>OFFICIALLY RESOLVED</span>
                    </div>
                    <div className="text-muted small mt-1">
                      Receipt No: <strong className="text-dark font-monospace">{data.receiptNumber}</strong>
                    </div>
                    <div className="text-muted small">
                      Issued On: <strong>{new Date(data.resolvedAt).toLocaleDateString()}</strong>
                    </div>
                  </div>
                </div>

                {/* Sub-Header Banner */}
                <div className="bg-light bg-opacity-75 border rounded-3 p-3 mb-4">
                  <div className="row g-2 align-items-center">
                    <div className="col-sm-6">
                      <small className="text-muted text-uppercase fw-semibold d-block fs-xs">Ticket Reference</small>
                      <span className="fw-bold text-dark font-monospace fs-6">
                        #{(data.complaintId || '').slice(-6).toUpperCase()}
                      </span>
                    </div>
                    <div className="col-sm-6 text-sm-end">
                      <small className="text-muted text-uppercase fw-semibold d-block fs-xs">Digital Verification Code</small>
                      <span className="badge bg-secondary font-monospace">{data.verificationCode}</span>
                    </div>
                  </div>
                </div>

                {/* Complainant & Handler Info Grid */}
                <div className="row g-4 mb-4">
                  <div className="col-md-6">
                    <div className="border rounded-3 p-3 h-100 bg-white shadow-xs">
                      <h6 className="fw-bold text-secondary mb-2 d-flex align-items-center gap-1 fs-xs text-uppercase">
                        <User size={14} className="text-primary" />
                        <span>Complainant Details</span>
                      </h6>
                      <div className="fw-bold text-dark fs-6">{data.customer.name}</div>
                      <div className="text-muted small">{data.customer.email}</div>
                      {data.customer.phone && data.customer.phone !== 'N/A' && (
                        <div className="text-muted small">Phone: {data.customer.phone}</div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="border rounded-3 p-3 h-100 bg-white shadow-xs">
                      <h6 className="fw-bold text-secondary mb-2 d-flex align-items-center gap-1 fs-xs text-uppercase">
                        <Building size={14} className="text-success" />
                        <span>Resolving Authority</span>
                      </h6>
                      <div className="fw-bold text-dark fs-6">{data.resolvedByAgent}</div>
                      <div className="text-muted small">Department: {data.assignedDepartment}</div>
                      <div className="text-muted small">{data.agentEmail}</div>
                    </div>
                  </div>
                </div>

                {/* Complaint Details Breakdown */}
                <div className="mb-4">
                  <h6 className="fw-bold text-dark mb-3 border-bottom pb-2">Grievance Summary</h6>
                  <table className="table table-bordered align-middle mb-0 bg-white">
                    <tbody>
                      <tr>
                        <td className="bg-light fw-semibold text-secondary" style={{ width: '28%' }}>
                          Category
                        </td>
                        <td className="fw-semibold">
                          <span className="badge bg-light text-primary border">{data.category}</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-semibold text-secondary">Complaint Title</td>
                        <td className="fw-bold text-dark">{data.title}</td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-semibold text-secondary">Description Logged</td>
                        <td className="text-muted small" style={{ whiteSpace: 'pre-line' }}>
                          {data.description}
                        </td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-semibold text-secondary">Date Submitted</td>
                        <td className="text-dark small">
                          <Calendar size={13} className="me-1 text-muted" />
                          {new Date(data.createdAt).toLocaleString()}
                        </td>
                      </tr>
                      <tr>
                        <td className="bg-light fw-semibold text-secondary">Date Resolved</td>
                        <td className="text-success fw-semibold small">
                          <CheckCircle2 size={13} className="me-1" />
                          {new Date(data.resolvedAt).toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Resolution Summary & Notes */}
                <div className="bg-success bg-opacity-10 border border-success border-opacity-25 rounded-3 p-3 mb-4">
                  <h6 className="fw-bold text-success mb-2 d-flex align-items-center gap-1">
                    <ShieldCheck size={16} />
                    <span>Official Resolution Summary</span>
                  </h6>
                  <p className="text-dark mb-0 small" style={{ lineHeight: '1.6' }}>
                    {data.resolutionNotes}
                  </p>
                </div>

                {/* Digital Verification & Stamp Signatures */}
                <div className="row pt-3 border-top g-3 align-items-end">
                  <div className="col-sm-7">
                    <div className="d-flex align-items-center gap-2">
                      <div className="p-2 border rounded bg-light text-center font-monospace fs-xs" style={{ width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        [QR PASS]
                      </div>
                      <div>
                        <small className="text-muted d-block fs-xs">Electronically Authenticated Record</small>
                        <small className="text-dark fw-bold d-block">ComplaintCare System Gateway</small>
                        <small className="text-muted fs-xs font-monospace">HASH: {data.verificationCode}</small>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-5 text-sm-end">
                    <div className="d-inline-block text-center border-top border-dark pt-2 px-3">
                      <span className="fw-bold text-dark d-block small">{data.resolvedByAgent}</span>
                      <small className="text-muted fs-xs d-block">Authorized Resolution Officer</small>
                      <small className="text-success fw-semibold fs-xs">Digitally Signed & Validated</small>
                    </div>
                  </div>
                </div>

                {/* Footer Disclaimer */}
                <div className="text-center mt-4 pt-3 border-top">
                  <small className="text-muted fs-xs">
                    This official resolution certificate confirms the settlement and closure of Complaint ticket #
                    {(data.complaintId || '').slice(-6).toUpperCase()}. Keep this receipt for your records.
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Controls */}
          <div className="modal-footer bg-light border-0 px-4 py-3 d-print-none d-flex justify-content-between">
            <small className="text-muted">Need further assistance? Contact support@complaintcare.com</small>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Close
              </button>
              <button type="button" className="btn btn-success btn-sm d-flex align-items-center gap-1" onClick={handleDownloadPDF} disabled={downloading}>
                <Download size={14} />
                <span>{downloading ? 'Downloading...' : 'Save Receipt PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResolutionReceiptModal;

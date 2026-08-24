const getResolutionReceiptHtml = (complaint, receiptNo, ticketRef, agentName, department) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background: #ffffff;">
      <div style="background: #198754; color: #ffffff; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 24px; letter-spacing: 0.5px;">Official Resolution Receipt</h2>
        <p style="margin: 6px 0 0 0; opacity: 0.9; font-size: 14px;">ComplaintCare Management System</p>
      </div>
      
      <div style="padding: 24px;">
        <div style="background: #f8f9fa; border-left: 4px solid #198754; padding: 14px 18px; margin-bottom: 20px; border-radius: 4px;">
          <p style="margin: 0; color: #198754; font-weight: bold; font-size: 16px;">✓ Status: RESOLVED</p>
          <p style="margin: 4px 0 0 0; color: #555555; font-size: 13px;">Receipt No: <strong>${receiptNo}</strong></p>
        </div>

        <p style="color: #333333; font-size: 15px;">Dear <strong>${complaint.createdBy.name}</strong>,</p>
        <p style="color: #666666; font-size: 14px; line-height: 1.6;">
          We are pleased to notify you that your registered complaint has been officially investigated and marked as <strong>Resolved</strong>.
        </p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
          <tr style="border-bottom: 1px solid #eeeeee;">
            <td style="padding: 10px 0; color: #777777;">Ticket ID:</td>
            <td style="padding: 10px 0; font-weight: bold; color: #222222; text-align: right;">${ticketRef}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eeeeee;">
            <td style="padding: 10px 0; color: #777777;">Category:</td>
            <td style="padding: 10px 0; font-weight: 500; color: #222222; text-align: right;">${complaint.category}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eeeeee;">
            <td style="padding: 10px 0; color: #777777;">Complaint Title:</td>
            <td style="padding: 10px 0; font-weight: 500; color: #222222; text-align: right;">${complaint.title}</td>
          </tr>
          <tr style="border-bottom: 1px solid #eeeeee;">
            <td style="padding: 10px 0; color: #777777;">Resolved By:</td>
            <td style="padding: 10px 0; font-weight: 500; color: #222222; text-align: right;">${agentName} (${department})</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: #777777;">Resolution Date:</td>
            <td style="padding: 10px 0; font-weight: 500; color: #222222; text-align: right;">${new Date().toLocaleString()}</td>
          </tr>
        </table>

        <div style="text-align: center; margin-top: 28px;">
          <p style="color: #666666; font-size: 13px; margin-bottom: 16px;">You can view and print your formal resolution receipt directly from your dashboard.</p>
        </div>
      </div>

      <div style="background: #f1f3f5; padding: 14px; text-align: center; font-size: 12px; color: #888888;">
        © ${new Date().getFullYear()} ComplaintCare — Centralized Complaint Management System. All rights reserved.
      </div>
    </div>
  `;
};

module.exports = {
  getResolutionReceiptHtml,
};

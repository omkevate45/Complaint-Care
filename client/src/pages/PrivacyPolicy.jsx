import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const PrivacyPolicy = () => {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Privacy Policy
      </Typography>
      <Typography variant="body1" paragraph color="text.secondary">
        Last updated: {new Date().toLocaleDateString()}
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          1. Information We Collect
        </Typography>
        <Typography variant="body1" paragraph>
          When you register for an account on ComplaintCare, we collect personally identifiable information (PII) including your name, email address, and phone number. When you submit a complaint, we collect the details of the complaint, including any attachments provided.
        </Typography>
        
        <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mt: 3 }}>
          2. How We Use Your Information
        </Typography>
        <Typography variant="body1" paragraph>
          We use your information exclusively to provide customer support services. This includes investigating your complaints, assigning them to our agents, and communicating status updates or resolution receipts to your registered email address.
        </Typography>
        
        <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mt: 3 }}>
          3. Data Retention
        </Typography>
        <Typography variant="body1" paragraph>
          Your account data and complaint history are retained indefinitely to ensure a complete historical record of service interactions. If you wish to have your account or data deleted, please contact the administrative team directly. We are actively working on an automated data retention and anonymization policy.
        </Typography>
        
        <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mt: 3 }}>
          4. Third-Party Sharing
        </Typography>
        <Typography variant="body1" paragraph>
          We do not sell your data. Your email address may be processed by our trusted third-party email service provider (SMTP) solely for the purpose of sending you system notifications.
        </Typography>
      </Box>
    </Container>
  );
};

export default PrivacyPolicy;

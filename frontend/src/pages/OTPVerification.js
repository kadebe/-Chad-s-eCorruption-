import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  TextField, 
  Button, 
  Typography, 
  Box, 
  CircularProgress, 
  Alert 
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Shield, Mail } from 'lucide-react';
import api from '../services/api';

const VerificationContainer = styled('div')(() => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#f7f9fcff',
  padding: '24px',
}));

const VerificationBox = styled('div')(() => ({
  backgroundColor: '#ffffff',
  padding: '32px',
  borderRadius: '16px',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  maxWidth: '400px',
  width: '100%',
}));

const StyledTextField = styled(TextField)(() => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    backgroundColor: '#ffffffff',
    '& fieldset': {
      borderColor: '#b0b0b0',
      borderRadius: '14px',
    },
    '&:hover fieldset': {
      borderColor: '#9a9a9a',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#3b82f6',
      boxShadow: '0 0 5px rgba(59, 130, 246, 0.5)',
    },
  },
}));

const PrimaryButton = styled(Button)(() => ({
  backgroundColor: '#21727fff',
  color: '#ffffff',
  padding: '8px 16px',
  fontSize: '14px',
  fontWeight: 500,
  textTransform: 'none',
  borderRadius: '9px',
  '&:hover': {
    backgroundColor: '#06b6d4',
  },
  '&:disabled': {
    backgroundColor: '#cccccc',
  },
}));

function OTPVerification() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const navigate = useNavigate();
  const location = useLocation();

  // Get user data from navigation state
  const userData = location.state?.userData;

  React.useEffect(() => {
    if (!userData) {
      navigate('/signup');
      return;
    }

    // Countdown timer for resend OTP
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, userData, navigate]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      const verificationData = {
        email: userData.email,
        otp: otp,
        password: userData.password,
        first_name: userData.first_name,
        last_name: userData.last_name,
        organization: userData.organization,
        role: userData.role
      };

      const response = await api.post('/verify-otp/', verificationData);
      
      if (response.data.message === 'Account created successfully') {
        // Show success message and redirect to login
        alert('Account created successfully! Please login.');
        navigate('/login');
      }
    } catch (error) {
      setError(error.response?.data?.detail || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResendLoading(true);
    setError('');

    try {
      const response = await api.post('/resend-otp/', { email: userData.email });
      if (response.data.message === 'OTP resent successfully') {
        setCountdown(60); // Reset countdown
        alert('New OTP sent to your email!');
      }
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <VerificationContainer>
      <VerificationBox>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
            <Shield style={{ width: '32px', height: '32px', color: '#000000' }} />
            <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000' }}>
              e-Corruption
            </Typography>
          </div>
          
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#000000', marginBottom: '8px' }}>
            Verify Your Email
          </Typography>
          
          <Typography variant="body2" sx={{ color: '#6b7280', marginBottom: '16px' }}>
            We've sent a 6-digit OTP to {userData?.email}
          </Typography>
        </div>

        {error && (
          <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleVerify} sx={{ width: '100%' }}>
          <div style={{ marginBottom: '16px' }}>
            <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
              Enter OTP
            </Typography>
            <StyledTextField
              type="text"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              fullWidth
              variant="outlined"
              size="small"
              inputProps={{ maxLength: 6 }}
            />
          </div>

          <PrimaryButton
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading || otp.length !== 6}
            sx={{ height: '40px', marginBottom: '16px' }}
          >
            {loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Verify OTP'
            )}
          </PrimaryButton>

          <div style={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#6b7280', marginBottom: '8px' }}>
              Didn't receive the code?
            </Typography>
            
            <Button
              onClick={handleResendOTP}
              disabled={resendLoading || countdown > 0}
              sx={{ 
                color: '#3b82f6', 
                textTransform: 'none',
                fontSize: '14px'
              }}
            >
              {resendLoading ? (
                <CircularProgress size={16} />
              ) : countdown > 0 ? (
                `Resend in ${countdown}s`
              ) : (
                'Resend OTP'
              )}
            </Button>
          </div>
        </Box>

        <Typography variant="caption" sx={{ color: '#6b7280', textAlign: 'center', display: 'block', marginTop: '16px' }}>
          Secure by default. Your account will be activated after verification.
        </Typography>
      </VerificationBox>
    </VerificationContainer>
  );
}

export default OTPVerification;
// Login.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Typography, Box, CircularProgress, Alert } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Shield, User, Mail, CreditCard, ArrowRight } from 'lucide-react';
import { login } from '../services/api';
import financeImage from '../assets/finance-analytics.jpg';

const LoginContainer = styled('div')(() => ({
  minHeight: '100vh',
  display: 'flex',
  background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
}));

const LeftPanel = styled('div')(({ theme }) => ({
  flex: 1,
  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
  padding: theme.spacing(4),
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  color: 'white',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'url("data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.05\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"2\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
  }
}));

const RightPanel = styled('div')(({ theme }) => ({
  flex: 1,
  backgroundColor: '#ffffff',
  padding: theme.spacing(4),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const BrandBadge = styled('div')(() => ({
  backgroundColor: 'rgba(255, 255, 255, 0.2)',
  color: '#ffffff',
  padding: '8px 20px',
  borderRadius: '20px',
  display: 'inline-block',
  fontSize: '12px',
  fontWeight: 500,
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    backgroundColor: '#f8fafc',
    '& fieldset': {
      borderColor: '#e2e8f0',
      borderRadius: '12px',
      borderWidth: '2px',
    },
    '&:hover fieldset': {
      borderColor: '#cbd5e1',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#3b82f6',
      boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
    },
  },
  '& .MuiInputLabel-root': {
    color: '#64748b',
    fontWeight: 500,
  },
}));

const PrimaryButton = styled(Button)(() => ({
  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
  color: '#ffffff',
  padding: '12px 24px',
  fontSize: '14px',
  fontWeight: 600,
  textTransform: 'none',
  borderRadius: '12px',
  boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.3)',
  border: 'none',
  '&:hover': {
    background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
    transform: 'translateY(-1px)',
  },
  '&:disabled': {
    background: '#cbd5e1',
    boxShadow: 'none',
  },
  transition: 'all 0.2s ease-in-out',
}));

const SecondaryButton = styled(Button)(() => ({
  backgroundColor: 'transparent',
  color: '#475569',
  border: '2px solid #e2e8f0',
  padding: '10px 16px',
  fontSize: '14px',
  fontWeight: 500,
  textTransform: 'none',
  borderRadius: '10px',
  '&:hover': {
    backgroundColor: '#f8fafc',
    borderColor: '#3b82f6',
    color: '#3b82f6',
  },
  transition: 'all 0.2s ease-in-out',
}));

const GlassCard = styled('div')(() => ({
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
  borderRadius: '16px',
  padding: '24px',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
}));

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      const response = await login(formData);
      localStorage.setItem('token', response.access_token);
      
      // Store user information for reports
      localStorage.setItem('userName', response.user_name || email);
      localStorage.setItem('userEmail', response.user_email || email);
      localStorage.setItem('userId', response.user_id);
      
      // Try multiple possible locations for role
      const userRole = response.role || 
                      response.user_role || 
                      response.data?.role || 
                      response.data?.user_role || 
                      'user';
      localStorage.setItem('userRole', userRole);
      console.log("Stored userId:", response.user_id);
      console.log("Stored userName:", response.user_name || email);
      // Redirect based on role
      switch(userRole.toLowerCase()) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'ministry':
          navigate('/ministry-dashboard');
          break;
        case 'controller':
          navigate('/controller-dashboard');
          break;
        case 'user':
        default:
          navigate('/user-dashboard');
      }
    } catch (error) {
      setError(error.response?.data?.detail || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <LoginContainer>
      {/* Left Side - Brand Panel */}
      <LeftPanel>
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                background: 'rgba(255, 255, 255, 0.2)', 
                borderRadius: '10px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }}>
                <Shield style={{ width: '24px', height: '24px', color: '#ffffff' }} />
              </div>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#ffffff' }}>
                eCorruption
              </Typography>
            </div>
            <BrandBadge>
              Public Finance Integrity Platform
            </BrandBadge>
          </div>

          {/* Main Content */}
          <div style={{ marginBottom: '32px' }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#ffffff', marginBottom: '16px', lineHeight: 1.2 }}>
              Fight Corruption with AI-Powered Transparency
            </Typography>
            <Typography variant="h6" sx={{ 
              color: 'rgba(255, 255, 255, 0.9)', 
              marginBottom: '32px', 
              maxWidth: '480px',
              fontWeight: 400,
              lineHeight: 1.6
            }}>
              Advanced fraud detection and real-time monitoring for government transactions and procurement processes.
            </Typography>
          </div>

          {/* Features Card */}
          <GlassCard style={{ marginBottom: '32px', maxWidth: '400px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                background: 'rgba(255, 255, 255, 0.2)', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                <Shield style={{ width: '16px', height: '16px', color: '#ffffff' }} />
              </div>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#ffffff' }}>
                Secure & Compliant
              </Typography>
            </div>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.6 }}>
              Enterprise-grade security with role-based access control. Fully compliant with government security standards.
            </Typography>
          </GlassCard>
        </div>

        {/* Footer */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Trusted by 200+ government institutions worldwide
          </Typography>
        </div>
      </LeftPanel>

      {/* Right Side - Login Form */}
      <RightPanel>
        <div style={{ maxWidth: '400px', width: '100%' }}>
          {/* Form Header */}
          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
              Welcome Back
            </Typography>
            <Typography variant="body1" sx={{ color: '#64748b' }}>
              Sign in to your eCorruption account
            </Typography>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                width: '100%', 
                mb: 3, 
                borderRadius: '12px',
                '& .MuiAlert-icon': {
                  color: '#dc2626'
                }
              }}
            >
              {error}
            </Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Email */}
            <div>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                Email Address
              </Typography>
              <StyledTextField
                type="email"
                placeholder="jane.doe@gov.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                variant="outlined"
                size="medium"
              />
            </div>

            {/* Password */}
            <div>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                Password
              </Typography>
              <StyledTextField
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                fullWidth
                variant="outlined"
                size="medium"
              />
            </div>

            {/* Submit Button */}
            <PrimaryButton
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{ height: '48px', mt: 2 }}
            >
              {loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <>
                  <User style={{ width: '18px', height: '18px', marginRight: '8px' }} />
                  Sign In
                  <ArrowRight style={{ width: '16px', height: '16px', marginLeft: '8px' }} />
                </>
              )}
            </PrimaryButton>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', margin: '16px 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
              <Typography variant="body2" sx={{ color: '#64748b', mx: 2, fontWeight: 500 }}>
                OR
              </Typography>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
            </div>

            {/* Alternative Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <SecondaryButton
                variant="outlined"
                fullWidth
                sx={{ height: '44px' }}
              >
                <Mail style={{ width: '18px', height: '18px', marginRight: '8px' }} />
                Continue with SSO
              </SecondaryButton>
              <SecondaryButton
                variant="outlined"
                fullWidth
                sx={{ height: '44px' }}
              >
                <CreditCard style={{ width: '18px', height: '18px', marginRight: '8px' }} />
                Government ID
              </SecondaryButton>
            </div>

            {/* Sign Up Link */}
            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Don't have an account?{' '}
                <Button 
                  sx={{ 
                    color: '#3b82f6', 
                    fontWeight: 600, 
                    textTransform: 'none', 
                    padding: 0,
                    minWidth: 'auto',
                    '&:hover': {
                      color: '#2563eb',
                      background: 'none'
                    }
                  }}
                  onClick={() => navigate('/signup')}
                >
                  Create account
                </Button>
              </Typography>
            </div>

            {/* Footer Text */}
            <Typography variant="caption" sx={{ 
              color: '#94a3b8', 
              textAlign: 'center', 
              marginTop: '16px', 
              display: 'block',
              lineHeight: 1.4
            }}>
              Secure by default. Role-based access control ensures appropriate permissions for all users.
            </Typography>
          </Box>
        </div>
      </RightPanel>
    </LoginContainer>
  );
}

export default Login;
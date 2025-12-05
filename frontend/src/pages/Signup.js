import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TextField, 
  Button, 
  Typography, 
  Box, 
  CircularProgress, 
  Alert, 
  MenuItem, 
  Checkbox,
  FormControlLabel 
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Shield, User, Mail, CreditCard } from 'lucide-react';
import { createUser } from '../services/api';
import financeImage from '../assets/finance-analytics.jpg';

const SignupContainer = styled('div')(() => ({
  minHeight: '100vh',
  display: 'flex',
}));

const LeftPanel = styled('div')(() => ({
  flex: 1,
  backgroundColor: '#ffffff',
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
}));

const RightPanel = styled('div')(() => ({
  flex: 1,
  backgroundColor: '#f7f9fcff',
  padding: '24px',
}));

const BrandBadge = styled('div')(() => ({
  backgroundColor: '#000000',
  color: '#ffffff',
  padding: '8px 16px',
  borderRadius: '9999px',
  display: 'inline-block',
  fontSize: '12px',
  fontWeight: 500,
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
}));

const SecondaryButton = styled(Button)(() => ({
  backgroundColor: 'transparent',
  color: '#000000',
  border: '1px solid #e5e7eb',
  padding: '8px 16px',
  fontSize: '14px',
  fontWeight: 500,
  textTransform: 'none',
  borderRadius: '4px',
  '&:hover': {
    backgroundColor: '#f9fafb',
  },
}));

function Signup() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('');
  const [agreeToUpdates, setAgreeToUpdates] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Use the original roles that match your backend schema
  const roles = ['admin', 'ministry', 'controller', 'user'];

  // Function to safely extract error messages from API responses
  const extractErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    
    // Handle error objects from API responses
    if (error.response?.data) {
      const data = error.response.data;
      
      // Handle different error response formats
      if (typeof data.detail === 'string') {
        return data.detail;
      } else if (Array.isArray(data.detail)) {
        // Handle array of validation errors
        return data.detail.map(err => {
          if (typeof err === 'string') return err;
          if (err.msg) return err.msg;
          if (err.loc && err.msg) {
            return `${err.loc.join('.')}: ${err.msg}`;
          }
          return JSON.stringify(err);
        }).join(', ');
      } else if (data.message) {
        return data.message;
      } else if (typeof data === 'string') {
        return data;
      } else {
        return 'Validation error occurred';
      }
    }
    
    if (error.message) return error.message;
    
    return 'Signup failed. Please try again.';
  };

  const validateForm = () => {
    if (!firstName.trim()) { 
      setError('First name is required'); 
      return false; 
    }
    if (!lastName.trim()) { 
      setError('Last name is required'); 
      return false; 
    }
    if (!email.trim()) { 
      setError('Email is required'); 
      return false; 
    }
    if (password.length < 4) { 
      setError('Password must be at least 4 characters'); 
      return false; 
    }
    if (password !== confirmPassword) { 
      setError('Passwords do not match'); 
      return false; 
    }
    if (!organization.trim()) { 
      setError('Organization is required'); 
      return false; 
    }
    if (!role) { 
      setError('Role is required'); 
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

    const userData = {
      email: email.trim(),
      password: password.trim(),
      role: role,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      organization: organization.trim(),
    };
    
    console.log('Sending signup request:', userData);

    try {
      const response = await createUser(userData);
      console.log('OTP sent successfully:', response.data);
      
      // Navigate to OTP verification page with user data
      navigate('/verify-otp', { state: { userData } });
    } catch (error) {
      console.error('Signup error details:', error);
      const errorMessage = extractErrorMessage(error);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Function to format role display names
  const formatRoleDisplay = (role) => {
    const roleMap = {
      'admin': 'Admin',
      'ministry': 'Ministry Officials',
      'financial_controller': 'Financial Controller',
      'user': 'User'
    };
    return roleMap[role] || role;
  };

  return (
    <SignupContainer>
      <LeftPanel>
        <div>
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', marginLeft: '24px' }}>
              <Shield style={{ width: '24px', height: '24px', color: '#000000' }} />
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000' }}>
                e-Corruption
              </Typography>
            </div>
            <BrandBadge style={{ paddingRight: '390px' }}>
              Public Finance Integrity
            </BrandBadge>
          </div>
          <div style={{ marginBottom: '24px' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#000000', marginBottom: '12px' }}>
              Create your account
            </Typography>
            <Typography variant="body1" sx={{ color: '#6b7280', marginBottom: '24px', maxWidth: '540px' }}>
              Monitor transactions, detect irregularities, and drive accountability across your Organisation.
            </Typography>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <img 
              src={financeImage} 
              alt="Financial analytics dashboard" 
              style={{ width: '100%', maxWidth: '384px', borderRadius: '12px', objectFit: 'cover' }}
            />
          </div>
        </div>
        <Typography variant="caption" sx={{ color: '#6b7280' }}>
          By creating an account, you agree to our Terms and Privacy Policy.
        </Typography>
      </LeftPanel>
      <RightPanel>
        <div style={{ maxWidth: '350px', margin: '0 auto' }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#000000' }}>
                Sign up
              </Typography>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                Already have an account?{" "}
                <Button 
                  sx={{ color: '#3b82f6', textDecoration: 'underline', fontWeight: 500, textTransform: 'none', padding: 0, minWidth: 'auto' }}
                  onClick={() => navigate('/login')}
                >
                  Sign in
                </Button>
              </div>
            </div>
          </div>
          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                  First name
                </Typography>
                <StyledTextField
                  placeholder="Jane"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                  required
                />
              </div>
              <div>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                  Last name
                </Typography>
                <StyledTextField
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                  required
                />
              </div>
            </div>
            <div>
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                Work email
              </Typography>
              <StyledTextField
                type="email"
                placeholder="jane.doe@gov.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                fullWidth
                variant="outlined"
                size="small"
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                  Password
                </Typography>
                <StyledTextField
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                  required
                  inputProps={{ minLength: 4 }}
                />
              </div>
              <div>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                  Confirm password
                </Typography>
                <StyledTextField
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                  required
                  inputProps={{ minLength: 4 }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                  Organization
                </Typography>
                <StyledTextField
                  placeholder="Ministry of Finance"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                  required
                />
              </div>
              <div>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#000000', marginBottom: '4px' }}>
                  Role
                </Typography>
                <StyledTextField
                  select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                  required
                >
                  {roles.map((r) => (
                    <MenuItem key={r} value={r}>
                      {formatRoleDisplay(r)}
                    </MenuItem>
                  ))}
                </StyledTextField>
              </div>
            </div>
            <FormControlLabel
              control={
                <Checkbox
                  checked={agreeToUpdates}
                  onChange={(e) => setAgreeToUpdates(e.target.checked)}
                  size="small"
                />
              }
              label={
                <Typography variant="body2" sx={{ color: '#6b7280', fontSize: '12px' }}>
                  I agree to receive security alerts and product updates.
                </Typography>
              }
            />
            <PrimaryButton
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{ height: '36px' }}
            >
              {loading ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <>
                  <User style={{ width: '14px', height: '14px', marginRight: '6px' }} />
                  Create account
                </>
              )}
            </PrimaryButton>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <SecondaryButton
                variant="outlined"
                fullWidth
                sx={{ height: '36px' }}
              >
                <Mail style={{ width: '14px', height: '14px', marginRight: '6px' }} />
                Continue with SSO
              </SecondaryButton>
              <SecondaryButton
                variant="outlined"
                fullWidth
                sx={{ height: '36px' }}
              >
                <CreditCard style={{ width: '14px', height: '14px', marginRight: '6px' }} />
                Government ID
              </SecondaryButton>
            </div>
            <Typography variant="caption" sx={{ color: '#6b7280', textAlign: 'center', marginTop: '12px', fontSize: '10px' }}>
              Secure by default. Role-based access will be configured after signup.
            </Typography>
          </Box>
        </div>
      </RightPanel>
    </SignupContainer>
  );
}

export default Signup;
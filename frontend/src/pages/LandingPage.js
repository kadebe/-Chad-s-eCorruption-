// Landing.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, 
  Box, 
  Button, 
  Card, 
  CardContent, 
  Chip,
  Container,
  Grid
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  Shield, 
  Eye, 
  TrendingDown, 
  FileText, 
  BarChart3, 
  Lock, 
  AlertTriangle, 
  CheckCircle, 
  ArrowRight, 
  Bell
} from 'lucide-react';
import businessBackground from '../assets/business-background.jpg';
import dashboardPreview from '../assets/dashboard-preview.jpg';
import transparencyGraphic from '../assets/transparency-graphic.jpg';

const LandingContainer = styled('div')(() => ({
  minHeight: '100vh',
  backgroundColor: '#f8fafc',
}));

const Header = styled('header')(({ theme }) => ({
  borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
  backgroundColor: 'rgba(30, 64, 175, 0.95)',
  backdropFilter: 'blur(10px)',
  position: 'sticky',
  top: 0,
  zIndex: 50,
  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  padding: theme.spacing(1, 0),
}));

const HeroSection = styled('section')(() => ({
  position: 'relative',
  overflow: 'hidden',
  padding: '80px 0',
  minHeight: '600px',
  display: 'flex',
  alignItems: 'center',
}));

const HeroBackground = styled('div')(() => ({
  position: 'absolute',
  inset: 0,
  zIndex: 0,
}));

const HeroImage = styled('img')(() => ({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  objectPosition: 'center',
}));

const HeroOverlay = styled('div')(() => ({
  position: 'absolute',
  inset: 0,
  background: 'linear-gradient(135deg, rgba(30, 64, 175, 0.7) 0%, rgba(30, 64, 175, 0.6) 50%, rgba(220, 38, 38, 0.5) 100%)',
  zIndex: 1,
}));

const FeatureCard = styled(Card)(({ theme }) => ({
  padding: theme.spacing(3),
  transition: 'all 0.3s ease-in-out',
  border: '1px solid',
  borderColor: theme.palette.divider,
  backgroundColor: 'rgba(255, 255, 255, 0.8)',
  backdropFilter: 'blur(10px)',
  '&:hover': {
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    transform: 'translateY(-4px)',
  },
}));

const StatsCard = styled('div')(() => ({
  textAlign: 'center',
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    transform: 'scale(1.05)',
  },
}));

const PrimaryButton = styled(Button)(() => ({
  background: 'linear-gradient(135deg, #d4af37 0%, #b8941f 100%)',
  color: '#1e40af',
  padding: '12px 32px',
  fontSize: '16px',
  fontWeight: 700,
  textTransform: 'none',
  borderRadius: '12px',
  boxShadow: '0 8px 20px rgba(212, 175, 55, 0.3)',
  border: 'none',
  '&:hover': {
    background: 'linear-gradient(135deg, #b8941f 0%, #9c7c1b 100%)',
    boxShadow: '0 12px 25px rgba(212, 175, 55, 0.4)',
    transform: 'translateY(-2px)',
  },
  transition: 'all 0.2s ease-in-out',
}));

const SecondaryButton = styled(Button)(() => ({
  backgroundColor: 'transparent',
  color: '#ffffff',
  border: '2px solid rgba(255, 255, 255, 0.5)',
  padding: '12px 32px',
  fontSize: '16px',
  fontWeight: 600,
  textTransform: 'none',
  borderRadius: '12px',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: '#ffffff',
  },
  transition: 'all 0.2s ease-in-out',
}));

const BrandBadge = styled(Chip)(() => ({
  backgroundColor: 'rgba(212, 175, 55, 0.9)',
  color: '#1e40af',
  fontWeight: 600,
  border: 'none',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  padding: '8px 16px',
  height: 'auto',
  fontSize: '14px',
}));

const GlassCard = styled(Card)(() => ({
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(10px)',
  borderRadius: '16px',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
}));

const AnimatedBox = styled(Box)(() => ({
  animation: 'fadeIn 0.6s ease-out',
  '@keyframes fadeIn': {
    from: {
      opacity: 0,
      transform: 'translateY(20px)',
    },
    to: {
      opacity: 1,
      transform: 'translateY(0)',
    },
  },
}));

function Landing() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: <Eye style={{ width: '32px', height: '32px' }} />,
      title: "Real-Time Monitoring",
      description: "Track all public financial transactions and procurement activities as they happen with instant visibility."
    },
    {
      icon: <AlertTriangle style={{ width: '32px', height: '32px' }} />,
      title: "AI Anomaly Detection",
      description: "Advanced algorithms identify suspicious patterns, duplicate payments, and over-invoicing automatically."
    },
    {
      icon: <BarChart3 style={{ width: '32px', height: '32px' }} />,
      title: "Analytics Dashboard",
      description: "Comprehensive data visualization and reporting tools for auditors and financial controllers."
    },
    {
      icon: <Lock style={{ width: '32px', height: '32px' }} />,
      title: "Secure & Compliant",
      description: "Role-based access control with complete audit trails ensuring data security and compliance."
    },
    {
      icon: <FileText style={{ width: '32px', height: '32px' }} />,
      title: "Procurement Oversight",
      description: "Monitor tenders, contracts, and vendor activities with full transparency and verification."
    },
    {
      icon: <Bell style={{ width: '32px', height: '32px' }} />,
      title: "Instant Alerts",
      description: "Get notified immediately when the system detects potential corruption or irregularities."
    }
  ];

  const stats = [
    { value: "99.9%", label: "Transaction Visibility", icon: <Eye style={{ width: '24px', height: '24px' }} /> },
    { value: "85%", label: "Fraud Detection Rate", icon: <Shield style={{ width: '24px', height: '24px' }} /> },
    { value: "50%", label: "Processing Time Reduction", icon: <TrendingDown style={{ width: '24px', height: '24px' }} /> },
    { value: "100%", label: "Audit Trail Coverage", icon: <FileText style={{ width: '24px', height: '24px' }} /> }
  ];

  const userRoles = [
    { role: "Financial Controllers", description: "Monitor and approve transactions with real-time oversight" },
    { role: "Auditors", description: "Investigate anomalies and generate comprehensive audit reports" },
    { role: "Ministry Officials", description: "Access departmental data and oversee procurement processes" },
    { role: "System Administrators", description: "Manage users, configure alerts, and maintain system integrity" }
  ];

  return (
    <LandingContainer>
      {/* Header */}
      <Header>
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '10px', 
                background: 'linear-gradient(135deg, #d4af37 0%, #b8941f 100%)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}>
                <Shield style={{ width: '24px', height: '24px', color: '#1e40af' }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#ffffff' }}>
                  e-Corruption
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(212, 175, 55, 0.9)', fontSize: '12px' }}>
                  Ministère des Finances et du Budget
                </Typography>
              </Box>
            </Box>
            <PrimaryButton onClick={() => navigate('/system')}>
              Accéder au Système
              <ArrowRight style={{ width: '16px', height: '16px', marginLeft: '8px' }} />
            </PrimaryButton>
          </Box>
        </Container>
      </Header>

      {/* Hero Section */}
      <HeroSection>
        <HeroBackground>
          <HeroImage 
            src={businessBackground} 
            alt="Professional business meeting representing transparency and governance"
            style={{ 
              transform: `translateY(${scrollY * 0.3}px) scale(1.1)`,
            }}
          />
          <HeroOverlay />
        </HeroBackground>
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 10 }}>
          <AnimatedBox sx={{ textAlign: 'center', maxWidth: '800px', mx: 'auto' }}>
            <BrandBadge 
              label="République du Tchad - Initiative de Gouvernance Numérique"
              sx={{ mb: 4 }}
            />
            <Typography 
              variant="h2" 
              sx={{ 
                fontWeight: 700, 
                color: '#ffffff', 
                mb: 4,
                fontSize: { xs: '2.5rem', md: '3.75rem' },
                lineHeight: 1.2,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
              }}
            >
              Transformer les Finances Publiques par la{' '}
              <Typography 
                component="span" 
                variant="h2" 
                sx={{ 
                  color: '#d4af37',
                  fontSize: 'inherit',
                  fontWeight: 'inherit'
                }}
              >
                Transparence
              </Typography>
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'rgba(255, 255, 255, 0.9)', 
                mb: 6,
                maxWidth: '600px',
                mx: 'auto',
                lineHeight: 1.6,
                fontSize: { xs: '1rem', md: '1.25rem' },
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
              }}
            >
              Une plateforme numérique innovante conçue pour renforcer la responsabilité et lutter contre la corruption 
              dans la gestion des finances publiques grâce à la surveillance en temps réel, l'analyse IA et le reporting complet.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <PrimaryButton 
                onClick={() => navigate('/system')} 
                size="large"
                className="hover-scale"
              >
                Accéder au Système
                <ArrowRight style={{ width: '20px', height: '20px', marginLeft: '8px' }} />
              </PrimaryButton>
              <SecondaryButton size="large" className="hover-scale">
                Voir la Démo
              </SecondaryButton>
            </Box>
          </AnimatedBox>
        </Container>
      </HeroSection>

      {/* Stats Section */}
      <Box sx={{ 
        py: 8, 
        background: 'linear-gradient(135deg, #1e40af 0%, rgba(30, 64, 175, 0.95) 50%, rgba(220, 38, 38, 0.8) 100%)',
        borderTop: '1px solid rgba(212, 175, 55, 0.3)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {stats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <AnimatedBox style={{ animationDelay: `${index * 0.1}s` }}>
                  <StatsCard>
                    <Box sx={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(212, 175, 55, 0.2)',
                      color: '#d4af37',
                      mb: 2,
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      backdropFilter: 'blur(10px)'
                    }}>
                      {stat.icon}
                    </Box>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: '#d4af37', mb: 1, textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' }}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>
                      {stat.label}
                    </Typography>
                  </StatsCard>
                </AnimatedBox>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: 10, background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Chip 
              label="Capacités Essentielles" 
              sx={{ 
                mb: 2,
                backgroundColor: 'rgba(30, 64, 175, 0.1)',
                color: '#1e40af',
                border: '1px solid rgba(30, 64, 175, 0.2)',
                fontSize: '14px',
                padding: '8px 16px',
                height: 'auto'
              }}
            />
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b', mb: 2, fontSize: { xs: '2rem', md: '2.5rem' } }}>
              Outils Anti-Corruption Complets
            </Typography>
            <Typography variant="h6" sx={{ color: '#64748b', maxWidth: '600px', mx: 'auto', fontSize: '1.125rem' }}>
              Fonctionnalités avancées conçues pour détecter, prévenir et signaler la corruption dans la gestion des finances publiques
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {features.map((feature, index) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <AnimatedBox style={{ animationDelay: `${index * 0.1}s` }}>
                  <FeatureCard>
                    <CardContent sx={{ p: 0 }}>
                      <Box sx={{ 
                        width: '56px', 
                        height: '56px', 
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #1e40af 0%, rgba(30, 64, 175, 0.8) 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#d4af37',
                        mb: 3,
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}>
                        {feature.icon}
                      </Box>
                      <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b', mb: 2, fontSize: '1.25rem' }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#64748b', lineHeight: 1.6 }}>
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </FeatureCard>
                </AnimatedBox>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* User Roles Section */}
      <Box sx={{ py: 10, backgroundColor: 'rgba(241, 245, 249, 0.3)' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Chip 
              label="Accès Basé sur les Rôles" 
              sx={{ 
                mb: 2,
                backgroundColor: 'rgba(30, 64, 175, 0.1)',
                color: '#1e40af',
                border: '1px solid rgba(30, 64, 175, 0.2)',
                fontSize: '14px',
                padding: '8px 16px',
                height: 'auto'
              }}
            />
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b', mb: 2, fontSize: { xs: '2rem', md: '2.5rem' } }}>
              Conçu pour Chaque Partie Prenante
            </Typography>
            <Typography variant="h6" sx={{ color: '#64748b', maxWidth: '600px', mx: 'auto', fontSize: '1.125rem' }}>
              Interfaces et permissions adaptées aux différents rôles dans l'écosystème de surveillance financière
            </Typography>
          </Box>

          <Grid container spacing={3} sx={{ maxWidth: '800px', mx: 'auto' }}>
            {userRoles.map((role, index) => (
              <Grid item xs={12} md={6} key={index}>
                <AnimatedBox style={{ animationDelay: `${index * 0.1}s` }}>
                  <FeatureCard>
                    <CardContent sx={{ p: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                        <Box sx={{ 
                          width: '40px', 
                          height: '40px', 
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1e40af 0%, rgba(30, 64, 175, 0.8) 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          <CheckCircle style={{ width: '20px', height: '20px', color: '#d4af37' }} />
                        </Box>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mb: 1, fontSize: '1.125rem' }}>
                            {role.role}
                          </Typography>
                          <Typography variant="body1" sx={{ color: '#64748b', lineHeight: 1.6 }}>
                            {role.description}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </FeatureCard>
                </AnimatedBox>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Benefits Section */}
      <Box sx={{ py: 10, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ 
          position: 'absolute', 
          inset: 0, 
          zIndex: 0,
          backgroundImage: `url(${transparencyGraphic})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.1,
        }} />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <AnimatedBox>
                <Chip 
                  label="Résultats Attendus" 
                  sx={{ 
                    mb: 2,
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    color: '#16a34a',
                    border: '1px solid rgba(34, 197, 94, 0.2)',
                    fontSize: '14px',
                    padding: '8px 16px',
                    height: 'auto'
                  }}
                />
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b', mb: 4, fontSize: { xs: '2rem', md: '2.5rem' } }}>
                  Promouvoir la Transparence et la Responsabilité
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {[
                    {
                      title: "Transparence Financière Améliorée",
                      description: "Toutes les activités financières deviennent visibles et traçables en temps réel"
                    },
                    {
                      title: "Risques de Corruption Réduits",
                      description: "Détection précoce et dissuasion grâce à la surveillance automatisée"
                    },
                    {
                      title: "Responsabilité Gouvernementale Renforcée",
                      description: "Renforce la confiance du public dans la gouvernance financière"
                    },
                    {
                      title: "Soutien aux Politiques Basées sur les Données",
                      description: "Les analyses éclairent les stratégies et réformes anti-corruption"
                    }
                  ].map((benefit, index) => (
                    <AnimatedBox key={index} style={{ animationDelay: `${0.1 + index * 0.1}s` }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <Box sx={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%',
                          backgroundColor: 'rgba(212, 175, 55, 0.2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          mt: 0.5,
                          border: '1px solid rgba(212, 175, 55, 0.3)'
                        }}>
                          <CheckCircle style={{ width: '16px', height: '16px', color: '#1e40af' }} />
                        </Box>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mb: 0.5, fontSize: '1rem' }}>
                            {benefit.title}
                          </Typography>
                          <Typography variant="body1" sx={{ color: '#64748b' }}>
                            {benefit.description}
                          </Typography>
                        </Box>
                      </Box>
                    </AnimatedBox>
                  ))}
                </Box>
              </AnimatedBox>
            </Grid>

            <Grid item xs={12} md={6}>
              <AnimatedBox style={{ animationDelay: '0.2s' }}>
                <Box sx={{ position: 'relative' }}>
                  <Box sx={{ 
                    position: 'absolute', 
                    inset: -16, 
                    background: 'linear-gradient(135deg, rgba(30, 64, 175, 0.2) 0%, rgba(220, 38, 38, 0.2) 100%)',
                    borderRadius: '24px',
                    filter: 'blur(32px)',
                  }} />
                  <Card sx={{ 
                    position: 'relative',
                    borderRadius: '16px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    overflow: 'hidden',
                    transition: 'transform 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'scale(1.02)',
                    }
                  }}>
                    <Box
                      component="img"
                      src={dashboardPreview}
                      alt="Dashboard preview"
                      sx={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                  </Card>
                  <AnimatedBox style={{ animationDelay: '0.5s' }}>
                    <GlassCard sx={{ 
                      position: 'absolute', 
                      bottom: -24, 
                      right: -24,
                      p: 3
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ 
                          width: '48px', 
                          height: '48px', 
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #1e40af 0%, #dc2626 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Shield style={{ width: '24px', height: '24px', color: '#d4af37' }} />
                        </Box>
                        <Box>
                          <Typography variant="h4" sx={{ fontWeight: 700, color: '#ffffff' }}>
                            85%
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                            Taux de Détection
                          </Typography>
                        </Box>
                      </Box>
                    </GlassCard>
                  </AnimatedBox>
                </Box>
              </AnimatedBox>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box sx={{ 
        py: 10, 
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #1e40af 0%, rgba(30, 64, 175, 0.95) 50%, #dc2626 100%)',
      }}>
        <Box sx={{ 
          position: 'absolute', 
          inset: 0,
          opacity: 0.1,
          background: 'radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.1), transparent 50%)'
        }} />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ textAlign: 'center', maxWidth: '600px', mx: 'auto' }}>
            <AnimatedBox>
              <Box sx={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(212, 175, 55, 0.2)',
                color: '#d4af37',
                mb: 3,
                border: '1px solid rgba(212, 175, 55, 0.3)',
                backdropFilter: 'blur(10px)'
              }}>
                <Shield style={{ width: '32px', height: '32px' }} />
              </Box>
            </AnimatedBox>
            <AnimatedBox style={{ animationDelay: '0.1s' }}>
              <Typography variant="h3" sx={{ fontWeight: 700, color: '#ffffff', mb: 2, fontSize: { xs: '2rem', md: '2.5rem' }, textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)' }}>
                Prêt à Combattre la Corruption?
              </Typography>
            </AnimatedBox>
            <AnimatedBox style={{ animationDelay: '0.2s' }}>
              <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 4, fontSize: '1.125rem', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                Rejoignez la révolution de la gouvernance numérique et contribuez à bâtir un système financier public plus transparent et responsable
              </Typography>
            </AnimatedBox>
            <AnimatedBox style={{ animationDelay: '0.3s' }}>
              <PrimaryButton 
                onClick={() => navigate('/system')} 
                size="large"
                className="hover-scale"
              >
                Accéder au Système
                <ArrowRight style={{ width: '20px', height: '20px', marginLeft: '8px' }} />
              </PrimaryButton>
            </AnimatedBox>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ 
        py: 6, 
        backgroundColor: '#1e40af',
        borderTop: '1px solid rgba(212, 175, 55, 0.2)'
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Box sx={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #d4af37 0%, #b8941f 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <Shield style={{ width: '20px', height: '20px', color: '#1e40af' }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#ffffff' }}>
                  e-Corruption
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', lineHeight: 1.6, fontSize: '14px' }}>
                Plateforme numérique pour la gestion transparente des finances publiques et la surveillance anti-corruption.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#ffffff', mb: 2, fontSize: '1rem' }}>
                Liens Rapides
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {['À Propos', 'Fonctionnalités', 'Documentation', 'Support'].map((link) => (
                  <Button
                    key={link}
                    sx={{ 
                      justifyContent: 'flex-start',
                      color: 'rgba(255, 255, 255, 0.7)',
                      '&:hover': {
                        color: '#d4af37',
                        backgroundColor: 'transparent'
                      },
                      textTransform: 'none',
                      padding: 0,
                      minWidth: 'auto',
                      fontSize: '14px'
                    }}
                  >
                    {link}
                  </Button>
                ))}
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#ffffff', mb: 2, fontSize: '1rem' }}>
                Contact
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 2, lineHeight: 1.6, fontSize: '14px' }}>
                Ministère des Finances et du Budget<br />
                République du Tchad
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', lineHeight: 1.6, fontSize: '14px' }}>
                Pour l'accès au système ou les demandes de support, contactez l'administrateur de votre département.
              </Typography>
            </Grid>
          </Grid>
          
          <Box sx={{ 
            borderTop: '1px solid rgba(212, 175, 55, 0.2)', 
            mt: 4, 
            pt: 4, 
            textAlign: 'center' 
          }}>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)', mb: 1, fontSize: '14px' }}>
              © 2025 Système de Surveillance e-Corruption. Tous droits réservés. Développé en partenariat avec le Ministère des Finances et du Budget du Tchad.
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '12px' }}>
              Ceci est un système de démonstration. Toutes les données sont simulées à des fins de formation et de développement.
            </Typography>
          </Box>
        </Container>
      </Box>

      <style jsx>{`
        .hover-scale {
          transition: transform 0.2s ease-in-out;
        }
        .hover-scale:hover {
          transform: scale(1.05);
        }
      `}</style>
    </LandingContainer>
  );
}

export default Landing;
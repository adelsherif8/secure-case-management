import { Link } from 'react-router-dom';
import { 
  Container, Box, Typography, Button, Grid, Paper,
  AppBar, Toolbar, Stack
} from '@mui/material';
import { ShieldCheck, Lock, FileText, CheckCircle } from 'lucide-react';

export const LandingPage = () => {
  return (
    <Box sx={{ flexGrow: 1, bgcolor: '#f5f7fa', minHeight: '100vh' }}>
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'white', color: 'text.primary', borderBottom: '1px solid #eee' }}>
        <Toolbar>
          <ShieldCheck color="#1976d2" style={{ marginRight: '10px' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            SecureLegal
          </Typography>
          <Stack direction="row" spacing={2}>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button color="primary">Login</Button>
            </Link>
            <Link to="/signup" style={{ textDecoration: 'none' }}>
              <Button variant="contained" color="primary">Get Started</Button>
            </Link>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg">
        <Box sx={{ pt: 12, pb: 8, textAlign: 'center' }}>
          <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 800, color: '#1a237e' }}>
            Secure Legal Document Management
          </Typography>
          <Typography variant="h5" color="text.secondary" paragraph sx={{ mb: 4, maxWidth: '800px', mx: 'auto' }}>
            A state-of-the-art platform for lawyers and clients to manage cases and documents with end-to-end security and integrity verification.
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Link to="/signup" style={{ textDecoration: 'none' }}>
              <Button variant="contained" size="large" sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}>
                Create Free Account
              </Button>
            </Link>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Button variant="outlined" size="large" sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}>
                Member Login
              </Button>
            </Link>
          </Stack>
        </Box>

        <Grid container spacing={4} sx={{ mb: 12 }}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 4, height: '100%', textAlign: 'center', transition: '0.3s', '&:hover': { transform: 'translateY(-10px)', boxShadow: 6 } }}>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                <Lock size={48} color="#1976d2" />
              </Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>Zero-Knowledge Security</Typography>
              <Typography color="text.secondary">Your documents are encrypted and managed with strict access controls, ensuring only authorized personnel can view them.</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 4, height: '100%', textAlign: 'center', transition: '0.3s', '&:hover': { transform: 'translateY(-10px)', boxShadow: 6 } }}>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                <CheckCircle size={48} color="#2e7d32" />
              </Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>Integrity Verification</Typography>
              <Typography color="text.secondary">Every document is hashed upon upload. Our system detects any unauthorized modifications instantly using SHA-256 verification.</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 4, height: '100%', textAlign: 'center', transition: '0.3s', '&:hover': { transform: 'translateY(-10px)', boxShadow: 6 } }}>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                <FileText size={48} color="#7b1fa2" />
              </Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>Case Management</Typography>
              <Typography color="text.secondary">Organize documents by case, track versions, and maintain a complete audit trail for compliance and legal standards.</Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <Box sx={{ bgcolor: '#1a237e', color: 'white', py: 6, textAlign: 'center' }}>
        <Typography variant="body1">© 2024 SecureLegal Systems. All rights reserved.</Typography>
        <Typography variant="body2" sx={{ opacity: 0.7, mt: 1 }}>Built with Advanced Security Protocols</Typography>
      </Box>
    </Box>
  );
};

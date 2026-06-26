import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Container, Typography, Box, Button, Paper,
  TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableHead, TableRow, TableCell, TableBody, Chip,
  Alert, CircularProgress, Divider, MenuItem, Select,
  InputLabel, FormControl, Tabs, Tab, Snackbar
} from '@mui/material';
import { LogOut, Plus, Briefcase, FileText, RefreshCw, Download } from 'lucide-react';

const API = 'http://localhost:3000';

interface Case {
  id: string;
  title: string;
  description: string;
  caseNumber: string;
  status: string;
  createdAt: string;
}

interface Document {
  id: string;
  title: string;
  originalFilename: string;
  fileHash: string;
  version: number;
  createdAt: string;
}

const statusColor = (status: string): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 'Active') return 'success';
  if (status === 'Pending') return 'warning';
  if (status === 'Closed') return 'error';
  return 'default';
};

export const Dashboard = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role') || '';
  const token = localStorage.getItem('token') || '';

  const [tab, setTab] = useState(0);
  const [cases, setCases] = useState<Case[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [snack, setSnack] = useState('');

  const [openCase, setOpenCase] = useState(false);
  const [caseForm, setCaseForm] = useState({ title: '', description: '', caseNumber: '' });
  const [caseLoading, setCaseLoading] = useState(false);

  const [openDoc, setOpenDoc] = useState(false);
  const [docForm, setDocForm] = useState({ title: '', caseId: '' });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docLoading, setDocLoading] = useState(false);

  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchCases();
    fetchDocuments();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/api/cases`, authHeader);
      setCases(res.data.cases || []);
    } catch {
      setError('Failed to load cases. Make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await axios.get(`${API}/api/documents`, authHeader);
      setDocuments(res.data.documents || []);
    } catch {
      // silent
    }
  };

  const handleCreateCase = async () => {
    if (!caseForm.title || !caseForm.caseNumber) return;
    try {
      setCaseLoading(true);
      await axios.post(`${API}/api/cases`, caseForm, authHeader);
      setOpenCase(false);
      setCaseForm({ title: '', description: '', caseNumber: '' });
      setSnack('Case created successfully!');
      fetchCases();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to create case');
    } finally {
      setCaseLoading(false);
    }
  };

  const handleUploadDoc = async () => {
    if (!docFile || !docForm.caseId) return;
    try {
      setDocLoading(true);
      const fd = new FormData();
      fd.append('document', docFile);
      fd.append('title', docForm.title || docFile.name);
      fd.append('caseId', docForm.caseId);
      await axios.post(`${API}/api/documents/upload`, fd, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      setOpenDoc(false);
      setDocForm({ title: '', caseId: '' });
      setDocFile(null);
      setSnack('Document uploaded successfully!');
      fetchDocuments();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to upload document');
    } finally {
      setDocLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  const handleDownloadDoc = async (docId: string, filename: string) => {
    try {
      const res = await axios.get(`${API}/api/documents/${docId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setSnack('Download successful. Hash verified securely.');
    } catch (e: any) {
      if (e.response && e.response.status === 403) {
         setError('SECURITY ALERT: The file has been tampered with or corrupted!');
      } else {
         setError('Failed to securely download document');
      }
    }
  };

  const canCreateCase = ['admin', 'lawyer', 'ADMIN', 'LAWYER'].includes(role);

  const stats = [
    { label: 'Total Cases', value: cases.length, color: '#1976d2' },
    { label: 'Active Cases', value: cases.filter(c => c.status === 'Active').length, color: '#2e7d32' },
    { label: 'Documents', value: documents.length, color: '#7b1fa2' },
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f0f4f8' }}>
      <Box sx={{ bgcolor: 'primary.main', color: 'white', px: 4, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Briefcase size={24} />
          <Typography variant="h6" fontWeight="bold">Secure Legal Portal</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip label={role as string} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 'bold' }} />
          <Button variant="outlined" size="small" color="inherit" onClick={handleLogout} startIcon={<LogOut size={16} />}>
            Logout
          </Button>
        </Box>
      </Box>

      <Container maxWidth="xl" sx={{ mt: 4, pb: 6 }}>
        <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
          {stats.map((stat) => (
            <Paper key={stat.label} sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2, borderLeft: `5px solid ${stat.color}`, flex: '1 1 200px' }}>
              <Box>
                <Typography variant="h4" fontWeight="bold" color={stat.color}>{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
              </Box>
            </Paper>
          ))}
        </Box>

        {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, flexWrap: 'wrap', gap: 1, py: 0.5 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)}>
              <Tab label="Cases" />
              <Tab label="Documents" />
            </Tabs>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {tab === 0 && canCreateCase && (
                <Button size="small" variant="contained" startIcon={<Plus size={16} />} onClick={() => setOpenCase(true)}>
                  New Case
                </Button>
              )}
              {tab === 1 && (
                <Button size="small" variant="contained" color="secondary" startIcon={<Plus size={16} />} onClick={() => setOpenDoc(true)} disabled={cases.length === 0}>
                  Upload Document
                </Button>
              )}
              <Button size="small" onClick={() => { fetchCases(); fetchDocuments(); }} startIcon={<RefreshCw size={14} />}>
                Refresh
              </Button>
            </Box>
          </Box>

          {tab === 0 && (
            <Box sx={{ p: 2 }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
              ) : cases.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <FileText size={48} color="#ccc" />
                  <Typography color="text.secondary" sx={{ mt: 2 }}>
                    No cases yet.{canCreateCase ? ' Click "New Case" to get started.' : ''}
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ overflowX: 'auto' }}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                        <TableCell><strong>Case #</strong></TableCell>
                        <TableCell><strong>Title</strong></TableCell>
                        <TableCell><strong>Description</strong></TableCell>
                        <TableCell><strong>Status</strong></TableCell>
                        <TableCell><strong>Created</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cases.map(c => (
                        <TableRow key={c.id} hover>
                          <TableCell><code>{c.caseNumber}</code></TableCell>
                          <TableCell><strong>{c.title}</strong></TableCell>
                          <TableCell sx={{ maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.description}</TableCell>
                          <TableCell><Chip label={c.status} color={statusColor(c.status)} size="small" /></TableCell>
                          <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </Box>
          )}

          {tab === 1 && (
            <Box sx={{ p: 2 }}>
              {documents.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <FileText size={48} color="#ccc" />
                  <Typography color="text.secondary" sx={{ mt: 2 }}>
                    No documents yet. {cases.length === 0 ? 'Create a case first.' : 'Click "Upload Document" to add one.'}
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ overflowX: 'auto' }}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                        <TableCell><strong>Title</strong></TableCell>
                        <TableCell><strong>Filename</strong></TableCell>
                        <TableCell><strong>SHA-256 Hash</strong></TableCell>
                        <TableCell><strong>Ver.</strong></TableCell>
                        <TableCell><strong>Uploaded</strong></TableCell>
                        <TableCell align="center"><strong>Actions</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {documents.map(d => (
                        <TableRow key={d.id} hover>
                          <TableCell><strong>{d.title}</strong></TableCell>
                          <TableCell>{d.originalFilename}</TableCell>
                          <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.7rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.fileHash}</TableCell>
                          <TableCell><Chip label={`v${d.version}`} size="small" /></TableCell>
                          <TableCell>{new Date(d.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell align="center">
                            <Button size="small" variant="text" color="primary" onClick={() => handleDownloadDoc(d.id, d.originalFilename)} title="Download Securely">
                              <Download size={18} />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </Box>
          )}
        </Paper>
      </Container>

      <Dialog open={openCase} onClose={() => setOpenCase(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Case</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3 }}>
          <TextField fullWidth label="Case Number *" value={caseForm.caseNumber}
            onChange={e => setCaseForm({ ...caseForm, caseNumber: e.target.value })} sx={{ mb: 2 }} />
          <TextField fullWidth label="Case Title *" value={caseForm.title}
            onChange={e => setCaseForm({ ...caseForm, title: e.target.value })} sx={{ mb: 2 }} />
          <TextField fullWidth label="Description" multiline rows={3} value={caseForm.description}
            onChange={e => setCaseForm({ ...caseForm, description: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenCase(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateCase}
            disabled={caseLoading || !caseForm.title || !caseForm.caseNumber}>
            {caseLoading ? <CircularProgress size={20} /> : 'Create Case'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDoc} onClose={() => setOpenDoc(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Secure Document</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3 }}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Select Case *</InputLabel>
            <Select value={docForm.caseId} label="Select Case *"
              onChange={e => setDocForm({ ...docForm, caseId: e.target.value })}>
              {cases.map(c => (
                <MenuItem key={c.id} value={c.id}>{c.caseNumber} — {c.title}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField fullWidth label="Document Title" value={docForm.title}
            onChange={e => setDocForm({ ...docForm, title: e.target.value })} sx={{ mb: 2 }} />
          <Button variant="outlined" component="label" fullWidth sx={{ py: 1.5 }}>
            {docFile ? `📎 ${docFile.name}` : 'Choose File *'}
            <input type="file" hidden onChange={e => setDocFile(e.target.files?.[0] || null)} />
          </Button>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDoc(false)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={handleUploadDoc}
            disabled={docLoading || !docFile || !docForm.caseId}>
            {docLoading ? <CircularProgress size={20} /> : 'Upload & Secure'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={4000} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
};

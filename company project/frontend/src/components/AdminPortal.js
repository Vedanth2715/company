import React, { useState, useEffect, useRef } from 'react';
import { adminAPI } from '../api';
import {
  Bar, Line, ComposedChart, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart
} from 'recharts';

// Employee Detail Modal Component
const EmployeeDetailModal = ({ employee, details, onClose, onApprove, onReject, onDownload }) => {
  const [buttonLoading, setButtonLoading] = React.useState(null);
  const [actionMessage, setActionMessage] = React.useState('');

  const handleApprove = async () => {
    try {
      setButtonLoading('approve');
      console.log('Marking as verified...');
      await onApprove();
      setActionMessage('✓ Employee verified successfully');
      setTimeout(() => setActionMessage(''), 2000);
    } catch (err) {
      console.error('Verify error:', err);
      setActionMessage('✗ Failed to verify');
    } finally {
      setButtonLoading(null);
    }
  };

  const handleReject = async () => {
    try {
      setButtonLoading('reject');
      console.log('Marking as not verified...');
      await onReject();
      setActionMessage('✓ Employee marked as not verified');
      setTimeout(() => setActionMessage(''), 2000);
    } catch (err) {
      console.error('Not verified error:', err);
      setActionMessage('✗ Failed to mark as not verified');
    } finally {
      setButtonLoading(null);
    }
  };


  if (!employee || !details) return null;

  const COLORS = ['#0099cc', '#28a745', '#ff9800', '#e74c3c'];
  
  // Calculate project status distribution
  const statusCounts = {
    'In Progress': (details.projects || []).filter(p => p.status === 'In Progress').length,
    'Completed': (details.projects || []).filter(p => p.status === 'Completed').length,
    'Pending': (details.projects || []).filter(p => p.status === 'Pending').length
  };
  
  const statusData = Object.entries(statusCounts).filter(([_, count]) => count > 0).map(([status, count]) => ({
    name: status,
    value: count
  }));

  // Calculate days remaining for each project
  const projectsWithDeadline = (details.projects || []).map(p => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let daysLeft = null;
    let statusColor = '#999';
    let statusText = 'No deadline';
    
    if (p.end_date) {
      const deadline = new Date(p.end_date);
      deadline.setHours(0, 0, 0, 0);
      daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
      
      if (daysLeft < 0) {
        statusColor = '#e74c3c';
        statusText = `⏰ Overdue by ${Math.abs(daysLeft)} days`;
      } else if (daysLeft === 0) {
        statusColor = '#ff9800';
        statusText = `⏰ Due today`;
      } else if (daysLeft <= 7) {
        statusColor = '#ff9800';
        statusText = `⏰ ${daysLeft} days left`;
      } else {
        statusColor = '#28a745';
        statusText = `⏰ ${daysLeft} days left`;
      }
    }
    
    return { ...p, daysLeft, statusColor, statusText };
  });

  // Feedback rating distribution
  const ratingDistribution = {};
  (details.feedbacks || []).forEach(f => {
    const rating = Math.round(f.rating);
    ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
  });
  
  const ratingData = Array.from({ length: 5 }, (_, i) => ({
    rating: i + 1,
    count: ratingDistribution[i + 1] || 0
  })).filter(d => d.count > 0);

  // Average metrics
  const avgRating = (details.feedbacks || []).length > 0 
    ? (details.feedbacks.reduce((sum, f) => sum + f.rating, 0) / details.feedbacks.length).toFixed(1)
    : 'N/A';
    
  const avgProgress = (details.projects || []).length > 0
    ? (details.projects.reduce((sum, p) => sum + p.completion_percentage, 0) / details.projects.length).toFixed(1)
    : 'N/A';

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '12px',
        maxWidth: '1100px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: '0 5px 40px rgba(0, 0, 0, 0.3)',
        padding: '0'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #366092 0%, #0099cc 100%)',
          color: '#fff',
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderRadius: '12px 12px 0 0'
        }}>
          <div>
            <h2 style={{ margin: '0 0 5px 0', fontSize: '24px' }}>👤 {employee.first_name} {employee.last_name}</h2>
            <div style={{ fontSize: '13px', opacity: 0.9 }}>{employee.employee_id} • {employee.department} • {employee.position}</div>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            color: '#fff',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '0 10px',
            borderRadius: '4px',
            width: '40px',
            height: '40px'
          }}>✕</button>
        </div>

        {/* Content */}
        <div style={{ padding: '25px' }}>
          {/* Key Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '25px' }}>
            <div style={{ background: 'linear-gradient(135deg, #0099cc 0%, #00bcd4 100%)', color: '#fff', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{details.projects?.length || 0}</div>
              <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.9 }}>Total Projects</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #28a745 0%, #56c041 100%)', color: '#fff', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{avgProgress}%</div>
              <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.9 }}>Avg Progress</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #ff9800 0%, #ffb700 100%)', color: '#fff', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{avgRating}</div>
              <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.9 }}>Avg Rating ⭐</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #9c27b0 0%, #d32f2f 100%)', color: '#fff', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{details.feedbacks?.length || 0}</div>
              <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.9 }}>Feedbacks</div>
            </div>
          </div>

          {/* Projects Section */}
          <div style={{ marginBottom: '25px' }}>
            <h3 style={{ color: '#366092', marginTop: 0, marginBottom: '12px', borderBottom: '2px solid #0099cc', paddingBottom: '8px' }}>📌 Projects with Deadlines</h3>
            {projectsWithDeadline.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
                {projectsWithDeadline.map(p => (
                  <div key={p.id} style={{
                    background: '#f8f9fa',
                    border: `2px solid ${p.statusColor}`,
                    borderRadius: '8px',
                    padding: '12px'
                  }}>
                    <div style={{ fontWeight: '600', color: '#366092', marginBottom: '8px' }}>{p.project_name}</div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', lineHeight: '1.6' }}>
                      <div><strong>Status:</strong> {p.status}</div>
                      <div><strong>Progress:</strong> {p.completion_percentage}%</div>
                    </div>
                    <div style={{
                      background: '#e0e0e0',
                      height: '6px',
                      marginBottom: '8px',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        background: p.completion_percentage > 75 ? '#28a745' : p.completion_percentage > 50 ? '#0099cc' : '#ff9800',
                        height: '100%',
                        width: `${p.completion_percentage}%`
                      }}></div>
                    </div>
                    <div style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      color: p.statusColor,
                      background: 'rgba(0,0,0,0.02)',
                      padding: '6px 8px',
                      borderRadius: '4px',
                      textAlign: 'center'
                    }}>
                      {p.statusText}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: '#999', fontSize: '13px', padding: '15px', background: '#f5f5f5', borderRadius: '6px' }}>No projects assigned</div>
            )}
          </div>

          {/* Charts Section */}
          <div style={{ marginBottom: '25px' }}>
            <h3 style={{ color: '#366092', marginTop: 0, marginBottom: '12px', borderBottom: '2px solid #9c27b0', paddingBottom: '8px' }}>📊 Analytics & Visualizations</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
              {/* Project Status Distribution */}
              {statusData.length > 0 && (
                <div style={{
                  background: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '15px'
                }}>
                  <h4 style={{ color: '#366092', marginTop: 0, marginBottom: '12px' }}>📋 Project Status Distribution</h4>
                  <div style={{ height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Feedback Rating Distribution */}
              {ratingData.length > 0 && (
                <div style={{
                  background: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '15px'
                }}>
                  <h4 style={{ color: '#366092', marginTop: 0, marginBottom: '12px' }}>⭐ Feedback Rating Distribution</h4>
                  <div style={{ height: '250px' }}>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={ratingData} margin={{ top: 10, right: 15, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="rating" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0099cc" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Project Progress Overview */}
              {(details.projects || []).length > 0 && (
                <div style={{
                  background: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '15px'
                }}>
                  <h4 style={{ color: '#366092', marginTop: 0, marginBottom: '12px' }}>🎯 Individual Project Progress</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {(details.projects || []).map(p => (
                      <div key={p.id} style={{ padding: '10px', background: '#f8f9fa', borderRadius: '6px' }}>
                        <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '5px', color: '#366092' }}>{p.project_name}</div>
                        <div style={{ background: '#e0e0e0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ background: p.completion_percentage > 75 ? '#28a745' : p.completion_percentage > 50 ? '#0099cc' : '#ff9800', height: '100%', width: `${p.completion_percentage}%` }}></div>
                        </div>
                        <div style={{ fontSize: '11px', color: '#666', marginTop: '3px' }}>{p.completion_percentage}% Complete</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Performance Summary */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '8px',
                padding: '15px',
                color: '#fff'
              }}>
                <h4 style={{ marginTop: 0, marginBottom: '12px' }}>💼 Performance Summary</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{(details.projects || []).length}</div>
                    <div style={{ fontSize: '11px', marginTop: '3px', opacity: 0.9 }}>Total Projects</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{(details.projects || []).filter(p => p.status === 'completed').length}</div>
                    <div style={{ fontSize: '11px', marginTop: '3px', opacity: 0.9 }}>Completed</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{avgRating}⭐</div>
                    <div style={{ fontSize: '11px', marginTop: '3px', opacity: 0.9 }}>Avg Rating</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{(details.feedbacks || []).length}</div>
                    <div style={{ fontSize: '11px', marginTop: '3px', opacity: 0.9 }}>Feedbacks</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feedbacks Section */}
          {(details.feedbacks || []).length > 0 && (
            <div style={{ marginBottom: '25px' }}>
              <h3 style={{ color: '#366092', marginTop: 0, marginBottom: '12px', borderBottom: '2px solid #ff9800', paddingBottom: '8px' }}>💬 Recent Feedback</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                {(details.feedbacks || []).slice(0, 6).map(f => (
                  <div key={f.id} style={{
                    background: '#fff8f0',
                    border: '1px solid #ffe0cc',
                    borderRadius: '8px',
                    padding: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontWeight: '600', color: '#366092' }}>{f.feedback_type}</span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#ff9800' }}>⭐ {f.rating}/5</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.5' }}>{f.feedback_text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approval Status */}
          {details.approval && (
            <div style={{
              background: '#f5f5f5',
              border: `2px solid ${details.approval.status === 'approved' ? '#28a745' : details.approval.status === 'rejected' ? '#e74c3c' : '#ffc107'}`,
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '20px'
            }}>
              <strong style={{ color: '#366092' }}>✓ Review Status:</strong> 
              <span style={{
                marginLeft: '8px',
                textTransform: 'capitalize',
                fontWeight: '600',
                color: details.approval.status === 'approved' ? '#28a745' : details.approval.status === 'rejected' ? '#e74c3c' : '#ffc107'
              }}>
                {details.approval.status}
              </span>
              {details.approval.status === 'to be reviewed' && (
                <span style={{ marginLeft: '12px', fontSize: '12px', color: '#666' }}>
                  (Employee has new or updated projects; previous verified progress is still shown but changes are awaiting review.)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{
          background: '#f5f5f5',
          borderTop: '1px solid #e0e0e0',
          padding: '15px 25px',
          borderRadius: '0 0 12px 12px'
        }}>
          {actionMessage && (
            <div style={{
              marginBottom: '12px',
              padding: '10px',
              borderRadius: '4px',
              background: actionMessage.includes('✓') ? '#d4edda' : '#f8d7da',
              color: actionMessage.includes('✓') ? '#155724' : '#721c24',
              fontSize: '13px',
              fontWeight: '600',
              textAlign: 'center'
            }}>
              {actionMessage}
            </div>
          )}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button onClick={handleReject} disabled={buttonLoading !== null} style={{
              padding: '10px 20px',
              background: buttonLoading === 'reject' ? '#ccc' : '#e74c3c',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: buttonLoading !== null ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '13px',
              opacity: buttonLoading !== null && buttonLoading !== 'reject' ? 0.6 : 1
            }}>✗ {buttonLoading === 'reject' ? 'Processing...' : 'Not Verified'}</button>
            <button onClick={handleApprove} disabled={buttonLoading !== null} style={{
              padding: '10px 20px',
              background: buttonLoading === 'approve' ? '#ccc' : '#28a745',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: buttonLoading !== null ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '13px',
              opacity: buttonLoading !== null && buttonLoading !== 'approve' ? 0.6 : 1
            }}>✓ {buttonLoading === 'approve' ? 'Processing...' : 'Verified'}</button>
            <button onClick={onClose} disabled={buttonLoading !== null} style={{
              padding: '10px 20px',
              background: '#999',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: buttonLoading !== null ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '13px',
              opacity: buttonLoading !== null ? 0.6 : 1
            }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminPortal = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('employees');
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeDetails, setEmployeeDetails] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({});
  const [feedbackFactors, setFeedbackFactors] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [ffDateFrom, setFfDateFrom] = useState('');
  const [ffDateTo, setFfDateTo] = useState('');
  const [ffDept, setFfDept] = useState('');

  const fileInputRef = useRef();
  const sseRef = useRef(null);
  const activeTabRef = useRef('employees');
  const selectedEmployeeRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState('');

  useEffect(() => { loadEmployees(); }, []);
  useEffect(() => { if (activeTab === 'company') loadDashboardStats(); }, [activeTab]);
  useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);
  useEffect(() => { selectedEmployeeRef.current = selectedEmployee; }, [selectedEmployee]);

  useEffect(() => {
    try {
      sseRef.current = adminAPI.subscribeToApprovalUpdates(evt => {
        if (evt.type === 'approval_updated') {
          loadEmployees();
          if (selectedEmployeeRef.current) loadEmployeeDetails(selectedEmployeeRef.current);
          if (activeTabRef.current === 'company') {
            loadDashboardStats();
          }
        }
      }, err => console.warn('SSE', err));
    } catch (err) { /* ignore */ }
    return () => { if (sseRef.current) sseRef.current.close(); };
  }, []);

  async function loadEmployees() {
    try {
      console.log('Loading employees...');
      const res = await adminAPI.getAllEmployees();
      console.log('Employees loaded:', res.data);
      setEmployees(res.data || []);
      const depts = Array.from(new Set((res.data || []).map(e => e.department).filter(Boolean))).sort();
      setDepartments(depts);
    } catch (err) { 
      console.error('Error loading employees:', err);
      console.error('Error response:', err.response);
    }
  }

  async function loadEmployeeDetails(id) {
    try {
      console.log('Loading details for employee ID:', id, 'type:', typeof id);
      if (!id) {
        console.error('No employee ID provided');
        return;
      }
      const res = await adminAPI.getEmployeeDetails(id);
      console.log('Employee details response:', res.data);
      if (res.data) {
        setEmployeeDetails(res.data);
        setSelectedEmployee(id);
      } else {
        console.error('No data in response');
      }
    } catch (err) { 
      console.error('Error loading employee details:', err.message);
      if (err.response) {
        console.error('Response status:', err.response.status);
        console.error('Response data:', err.response.data);
      }
    }
  }

  const handleViewDetails = (empId) => {
    console.log('View Details clicked for employee:', empId);
    loadEmployeeDetails(empId);
  };

  async function loadDashboardStats() {
    try {
      const res = await adminAPI.getDashboardStats();
      setDashboardStats(res.data || {});
      const ff = await adminAPI.getFeedbackFactors();
      setFeedbackFactors(ff.data?.stats || []);
    } catch (err) { console.error(err); }
  }

  async function handleFileUpload() {
    const file = fileInputRef.current?.files?.[0];
    if (!file) { setImportMsg('No file selected'); return; }
    setImporting(true);
    setImportMsg('Uploading...');
    try {
      const res = await adminAPI.importEmployees(file);
      setImportMsg(`✓ Imported ${res.data?.processed || 0} employees`);
      await loadEmployees();
      fileInputRef.current.value = '';
      setTimeout(() => setImportMsg(''), 3000);
    } catch (err) { 
      console.error(err); 
      setImportMsg('✗ Import failed');
    }
    finally { setImporting(false); }
  }

  function applyFfFilters() {
    const params = {};
    if (ffDateFrom) params.start_date = ffDateFrom;
    if (ffDateTo) params.end_date = ffDateTo;
    if (ffDept) params.department = ffDept;
    adminAPI.getFeedbackFactors(params).then(r => setFeedbackFactors(r.data?.stats || [])).catch(() => setFeedbackFactors([]));
  }

  function downloadFeedbackFactorsCSV() {
    if (!feedbackFactors.length) return;
    const rows = [['factor','count','avg_rating']];
    feedbackFactors.forEach(r => rows.push([r.factor, r.count, r.avg_rating || '']));
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `feedback_factors_${new Date().toISOString().slice(0,10)}.csv`; a.click();
  }

  async function downloadFile(requestFactory, filename) {
    try {
      const res = await requestFactory();
      const data = res?.data ?? res;
      const blob = data instanceof Blob ? data : new Blob([data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
    }
  }

  const containerStyle = { padding: '20px', background: '#f5f7fa', minHeight: '100vh' };
  const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' };
  const tabButtonStyle = (isActive) => ({ padding: '10px 16px', border: 'none', borderRadius: '6px', background: isActive ? '#366092' : '#fff', color: isActive ? '#fff' : '#333', cursor: 'pointer', fontWeight: isActive ? 'bold' : 'normal', marginRight: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' });
  const tableContainerStyle = { background: '#fff', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' };
  const tableStyle = { width: '100%', borderCollapse: 'collapse' };
  const theadStyle = { background: 'linear-gradient(135deg, #366092 0%, #0099cc 100%)', color: '#fff' };
  const thStyle = { padding: '12px', textAlign: 'left', fontWeight: '600' };
  const tdStyle = { padding: '12px', borderBottom: '1px solid #eee' };
  const tbodyRowStyle = (idx) => ({ background: idx % 2 === 0 ? '#fff' : '#f9fbfc' });
  const btnViewStyle = { padding: '6px 12px', background: '#0099cc', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2 style={{ margin: 0, color: '#366092' }}>👨‍💼 Admin Portal</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ color: '#666', fontWeight: '500' }}>{user?.email}</div>
          <button onClick={onLogout} style={{ padding: '8px 16px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <button onClick={() => { setActiveTab('employees'); setSelectedEmployee(null); setEmployeeDetails(null); }} style={tabButtonStyle(activeTab === 'employees')}>👥 Employees</button>
        <button onClick={() => setActiveTab('company')} style={tabButtonStyle(activeTab === 'company')}>📊 Company Dashboard</button>
      </div>

      {activeTab === 'employees' && (
        <div>
          <div style={tableContainerStyle}>
            <table style={tableStyle}>
              <thead style={theadStyle}>
                <tr>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Department</th>
                  <th style={thStyle}>Projects</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr><td style={{...tdStyle, textAlign: 'center', color: '#999'}} colSpan="4">No employees found. Try importing data.</td></tr>
                ) : (
                  employees.map((emp, idx) => (
                    <tr key={emp.id} style={tbodyRowStyle(idx)}>
                      <td style={tdStyle}><strong>{emp.employee_id}</strong></td>
                      <td style={tdStyle}>{emp.first_name} {emp.last_name}</td>
                      <td style={tdStyle}><span style={{ background: '#e0e8f0', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>{emp.department || 'N/A'}</span></td>
                      <td style={tdStyle}>
                        {Array.isArray(emp.projects) && emp.projects.length > 0
                          ? emp.projects.join(', ')
                          : 'No projects'}
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          textTransform: 'capitalize',
                          background: emp.approval_status === 'approved'
                            ? '#d4edda'
                            : emp.approval_status === 'rejected'
                            ? '#f8d7da'
                            : '#fff3cd',
                          color: emp.approval_status === 'approved'
                            ? '#155724'
                            : emp.approval_status === 'rejected'
                            ? '#721c24'
                            : '#856404'
                        }}>
                          {emp.approval_status || 'N/A'}
                        </span>
                      </td>
                      <td style={tdStyle}><button onClick={() => handleViewDetails(emp.id)} style={btnViewStyle}>👁️ View Details</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Modal */}
          {selectedEmployee && employeeDetails && (
            <EmployeeDetailModal 
              employee={employeeDetails.employee}
              details={employeeDetails}
              onClose={() => { setSelectedEmployee(null); setEmployeeDetails(null); }}
              onApprove={() => adminAPI.approveEmployee(selectedEmployee, { status: 'approved' }).then(() => { loadEmployeeDetails(selectedEmployee); loadEmployees(); if (activeTab === 'company') loadDashboardStats(); }).catch(() => {})}
              onReject={() => adminAPI.approveEmployee(selectedEmployee, { status: 'rejected' }).then(() => { loadEmployeeDetails(selectedEmployee); loadEmployees(); if (activeTab === 'company') loadDashboardStats(); }).catch(() => {})}
            />
          )}
        </div>
      )}

      {activeTab === 'company' && (
        <div>
          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
            <div style={{ background: 'linear-gradient(135deg, #366092 0%, #0099cc 100%)', color: '#fff', padding: '20px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dashboardStats?.total_employees || 0}</div>
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.95 }}>Total Employees</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #0099cc 0%, #00bcd4 100%)', color: '#fff', padding: '20px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dashboardStats?.total_projects || 0}</div>
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.95 }}>Total Projects</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #28a745 0%, #56c041 100%)', color: '#fff', padding: '20px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dashboardStats?.completed_projects || 0}</div>
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.95 }}>Completed Projects</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #ff9800 0%, #ffb700 100%)', color: '#fff', padding: '20px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dashboardStats?.total_projects > 0 ? ((dashboardStats?.completed_projects / dashboardStats?.total_projects) * 100).toFixed(1) : 0}%</div>
              <div style={{ fontSize: '13px', marginTop: '8px', opacity: 0.95 }}>Success Rate</div>
            </div>
          </div>

          {/* Charts Section - Row 1 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '15px', marginBottom: '20px' }}>
            {/* Project Status Distribution */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #0099cc' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>📊 Project Status Distribution</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Completed', value: dashboardStats?.completed_projects || 0 },
                        { name: 'In Progress', value: (dashboardStats?.total_projects || 0) - (dashboardStats?.completed_projects || 0) }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={2}
                      dataKey="value"
                      label
                    >
                      <Cell fill="#28a745" />
                      <Cell fill="#0099cc" />
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Deadline Statistics */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #ff9800' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>📅 Deadline Statistics</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ background: '#f0f8ff', border: '2px solid #0099cc', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#0099cc' }}>{dashboardStats?.deadline_stats?.projects_with_deadline || 0}</div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>With Deadline</div>
                </div>
                <div style={{ background: '#fff0f0', border: '2px solid #e74c3c', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#e74c3c' }}>{dashboardStats?.deadline_stats?.overdue_projects || 0}</div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>⏰ Overdue</div>
                </div>
                <div style={{ background: '#fff5e6', border: '2px solid #ff9800', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#ff9800' }}>{dashboardStats?.deadline_stats?.due_soon_projects || 0}</div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>Due Soon (≤7d)</div>
                </div>
                <div style={{ background: '#f0f8f5', border: '2px solid #28a745', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#28a745' }}>{dashboardStats?.deadline_stats?.on_track_projects || 0}</div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>On Track</div>
                </div>
                <div style={{ background: '#f5f5f5', border: '2px solid #999', borderRadius: '8px', padding: '12px', textAlign: 'center', gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#999' }}>{dashboardStats?.deadline_stats?.projects_without_deadline || 0}</div>
                  <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>No Deadline</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section - Row 2 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '15px', marginBottom: '20px' }}>
            {/* Department-wise Analysis */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #28a745' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>🏢 Department-wise Analysis</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardStats?.department_stats || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="employee_count" fill="#0099cc" name="Employees" />
                    <Bar dataKey="project_count" fill="#ff9800" name="Projects" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Feedback Analysis */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #9c27b0' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>⭐ Feedback Rating Distribution</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardStats?.feedback_stats || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="rating" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#9c27b0" name="Feedback Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Section - Row 3 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '15px', marginBottom: '20px' }}>
            {/* Role-wise Avg Progress */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #e91e63' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>👔 Role-wise Avg Progress</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardStats?.role_stats || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="role" angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avg_progress" fill="#e91e63" name="Avg Progress %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Role-wise Employee Count */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #00bcd4' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>👔 Role-wise Employee Count</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardStats?.role_stats || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="role" angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#00bcd4" name="Employee Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Overall Progress Trend */}
            <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #4caf50' }}>
              <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>📈 Overall Performance Metrics</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={dashboardStats?.performance_metrics || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="metric" angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#4caf50" name="Value" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Verified Employees Reports Section */}
          <div style={{ background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: 'top 4px solid #366092', marginBottom: '20px' }}>
            <h3 style={{ color: '#366092', margin: '0 0 15px 0' }}>📋 Verified Employees Reports</h3>
            <p style={{ color: '#666', margin: '0 0 15px 0', fontSize: '13px' }}>Download comprehensive reports for all employees whose progress has been verified</p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button onClick={() => downloadFile(
                () => adminAPI.exportVerifiedEmployeesReport('csv'),
                `verified_employees_${new Date().toISOString().slice(0, 10)}.csv`
              )} 
                style={{ padding: '12px 20px', background: '#0099cc', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
                📄 Download CSV Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortal;


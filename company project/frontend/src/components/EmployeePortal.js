import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../api';

const EmployeePortal = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadEmployeeData();
  }, [user]);

  const loadEmployeeData = async () => {
    setLoading(true);
    try {
      const profileResponse = await employeeAPI.getProfile();
      setProfile(profileResponse.data);

      const projectsResponse = await employeeAPI.getProjects(profileResponse.data.id);
      setProjects(projectsResponse.data);

      const feedbackResponse = await employeeAPI.getFeedback(profileResponse.data.id);
      setFeedbacks(feedbackResponse.data);
    } catch (err) {
      console.error('Error loading employee data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      if (profile?.id) {
        await employeeAPI.updateProfile(data);
        setMessage('Profile updated successfully');
      } else {
        await employeeAPI.createProfile(data);
        setMessage('Profile created successfully');
      }
      setTimeout(() => setMessage(''), 3000);
      loadEmployeeData();
    } catch (err) {
      console.error('Profile submit error:', err);
      const resp = err.response?.data;
      const errText = resp?.message || resp?.msg || (resp ? JSON.stringify(resp) : err.message) || 'Unknown error';
      setMessage('Error: ' + errText);
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    data.start_date = new Date(data.start_date).toISOString();
    data.end_date = new Date(data.end_date).toISOString();

    try {
      await employeeAPI.createProject(data);
      setMessage('Project created successfully');
      setTimeout(() => setMessage(''), 3000);
      loadEmployeeData();
      e.target.reset();
    } catch (err) {
      console.error('Project submit error:', err);
      const resp = err.response?.data;
      const errText = resp?.message || resp?.msg || (resp ? JSON.stringify(resp) : err.message) || 'Unknown error';
      setMessage('Error: ' + errText);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    // Support multi-select feedback factors: if the form has a multi-select named 'feedback_factors',
    // serialize it into the `feedback_type` field as a comma-separated string so backend can store it.
    try {
      const factorsEl = e.target.elements['feedback_factors'];
      if (factorsEl) {
        const selected = Array.from(factorsEl.selectedOptions || []).map(o => o.value).filter(Boolean);
        if (selected.length > 0) {
          data.feedback_type = selected.join(',');
        }
      }
    } catch (err) {
      // ignore if element not present
    }

    try {
      await employeeAPI.createFeedback(data);
      setMessage('Feedback submitted successfully');
      setTimeout(() => setMessage(''), 3000);
      loadEmployeeData();
      e.target.reset();
    } catch (err) {
      console.error('Feedback submit error:', err);
      const resp = err.response?.data;
      const errText = resp?.message || resp?.msg || (resp ? JSON.stringify(resp) : err.message) || 'Unknown error';
      setMessage('Error: ' + errText);
    }
  };

  return (
    <div className="employee-portal">
      <style>{`
        .employee-portal {
          min-height: 100vh;
          background-color: #f5f5f5;
        }

        .header-bar {
          background: linear-gradient(135deg, #366092 0%, #2a4a72 100%);
          color: white;
          padding: 20px 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .header-bar .container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .user-info span {
          font-size: 14px;
        }

        .logout-btn {
          background: white;
          color: #366092;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
        }

        .logout-btn:hover {
          background: #f0f0f0;
        }

        .tabs {
          display: flex;
          gap: 0;
          border-bottom: 2px solid #ddd;
          background: white;
          padding: 0 20px;
          margin-bottom: 30px;
        }

        .tab {
          padding: 15px 25px;
          border: none;
          background: none;
          cursor: pointer;
          font-weight: 600;
          color: #666;
          position: relative;
          transition: color 0.3s;
        }

        .tab.active {
          color: #366092;
        }

        .tab.active::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 2px;
          background-color: #366092;
        }

        .tab-content {
          display: none;
        }

        .tab-content.active {
          display: block;
        }

        .form-card {
          background: white;
          border-radius: 8px;
          padding: 30px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          margin-bottom: 30px;
        }

        .form-card h2 {
          color: #366092;
          margin-bottom: 20px;
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 20px;
        }

        .form-row.full {
          grid-template-columns: 1fr;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #333;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }

        .form-group textarea {
          resize: vertical;
          min-height: 100px;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #366092;
          box-shadow: 0 0 0 3px rgba(54, 96, 146, 0.1);
        }

        .submit-btn {
          background-color: #366092;
          color: white;
          border: none;
          padding: 12px 30px;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
        }

        .submit-btn:hover {
          background-color: #2a4a72;
        }

        .message {
          padding: 15px;
          border-radius: 4px;
          margin-bottom: 20px;
        }

        .message.success {
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .message.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        .projects-list,
        .feedbacks-list {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .project-item,
        .feedback-item {
          border-bottom: 1px solid #eee;
          padding: 20px;
        }

        .project-item:last-child,
        .feedback-item:last-child {
          border-bottom: none;
        }

        .project-item h3,
        .feedback-item h3 {
          color: #366092;
          margin-bottom: 10px;
        }

        .project-status {
          display: inline-block;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          margin-top: 10px;
        }

        .project-status.pending {
          background-color: #fff3cd;
          color: #856404;
        }

        .project-status.in_progress {
          background-color: #d1ecf1;
          color: #0c5460;
        }

        .project-status.completed {
          background-color: #d4edda;
          color: #155724;
        }

        .progress-bar {
          width: 100%;
          height: 8px;
          background-color: #e0e0e0;
          border-radius: 4px;
          overflow: hidden;
          margin: 10px 0;
        }

        .progress-bar-fill {
          height: 100%;
          background-color: #366092;
          transition: width 0.3s;
        }

        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #999;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }
      `}</style>

      <div className="header-bar">
        <div className="container">
          <h1>Employee Portal</h1>
          <div className="user-info">
            <span>{user?.email}</span>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        {message && (
          <div className={`message ${message.startsWith('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button
            className={`tab ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            Projects
          </button>
          <button
            className={`tab ${activeTab === 'feedback' ? 'active' : ''}`}
            onClick={() => setActiveTab('feedback')}
          >
            Feedback
          </button>
        </div>

        {/* Profile Tab */}
        <div className={`tab-content ${activeTab === 'profile' ? 'active' : ''}`}>
          <div className="form-card">
            <h2>Employee Profile</h2>
            {profile ? (
              <form onSubmit={handleProfileSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      defaultValue={profile.first_name}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      defaultValue={profile.last_name}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Employee ID</label>
                    <input
                      type="text"
                      name="employee_id"
                      defaultValue={profile.employee_id}
                      readOnly
                    />
                  </div>
                  <div className="form-group">
                    <label>Department</label>
                    <input
                      type="text"
                      name="department"
                      defaultValue={profile.department || ''}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Position</label>
                    <input
                      type="text"
                      name="position"
                      defaultValue={profile.position || ''}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      defaultValue={profile.phone || ''}
                    />
                  </div>
                </div>
                <div className="form-row full">
                  <div className="form-group">
                    <label>Address</label>
                    <input
                      type="text"
                      name="address"
                      defaultValue={profile.address || ''}
                    />
                  </div>
                </div>
                <button type="submit" className="submit-btn">
                  Update Profile
                </button>
              </form>
            ) : (
              <form onSubmit={handleProfileSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input type="text" name="first_name" required />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input type="text" name="last_name" required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Employee ID</label>
                    <input type="text" name="employee_id" required />
                  </div>
                  <div className="form-group">
                    <label>Department</label>
                    <input type="text" name="department" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Position</label>
                    <input type="text" name="position" />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" name="phone" />
                  </div>
                </div>
                <div className="form-row full">
                  <div className="form-group">
                    <label>Address</label>
                    <input type="text" name="address" />
                  </div>
                </div>
                <button type="submit" className="submit-btn">
                  Create Profile
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Projects Tab */}
        <div className={`tab-content ${activeTab === 'projects' ? 'active' : ''}`}>
          <div className="form-card">
            <h2>Add New Project</h2>
            <form onSubmit={handleProjectSubmit}>
              <div className="form-row full">
                <div className="form-group">
                  <label>Project Name</label>
                  <input type="text" name="project_name" required />
                </div>
              </div>
              <div className="form-row full">
                <div className="form-group">
                  <label>Description</label>
                  <textarea name="description"></textarea>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select name="status">
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Completion %</label>
                  <input
                    type="number"
                    name="completion_percentage"
                    min="0"
                    max="100"
                    defaultValue="0"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input type="datetime-local" name="start_date" />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input type="datetime-local" name="end_date" />
                </div>
              </div>
              <button type="submit" className="submit-btn">
                Add Project
              </button>
            </form>
          </div>

          <div className="projects-list">
            <h2 style={{ padding: '20px' }}>My Projects</h2>
            {projects.length > 0 ? (
              projects.map((project) => (
                <div key={project.id} className="project-item">
                  <h3>{project.project_name}</h3>
                  <p>{project.description}</p>
                  <div className="progress-bar">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${project.completion_percentage}%`,
                      }}
                    ></div>
                  </div>
                  <p>Completion: {project.completion_percentage}%</p>
                  <span className={`project-status ${project.status}`}>
                    {project.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty-state">No projects yet</div>
            )}
          </div>
        </div>

        {/* Feedback Tab */}
        <div className={`tab-content ${activeTab === 'feedback' ? 'active' : ''}`}>
          <div className="form-card">
            <h2>Submit Feedback</h2>
            <form onSubmit={handleFeedbackSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Type / Factors (hold Ctrl/Cmd to multi-select)</label>
                  <select name="feedback_factors" multiple style={{ minHeight: 120 }}>
                    <option value="general">General</option>
                    <option value="performance">Performance</option>
                    <option value="project">Project</option>
                    <option value="peers">Peers / Team</option>
                    <option value="communication">Communication</option>
                    <option value="documentation">Documentation</option>
                    <option value="tools">Tools / Software</option>
                    <option value="hardware">Hardware</option>
                    <option value="monitors">Monitors</option>
                    <option value="power_supply">Power Supply</option>
                    <option value="network">Network</option>
                    <option value="security">Security</option>
                    <option value="ergonomics">Ergonomics</option>
                    <option value="dependencies">External Dependencies</option>
                    <option value="timeline">Timeline / Deadlines</option>
                    <option value="blockers">Blockers</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rating (1-5)</label>
                  <input
                    type="number"
                    name="rating"
                    min="1"
                    max="5"
                  />
                </div>
              </div>
              <div className="form-row full">
                <div className="form-group">
                  <label>Feedback</label>
                  <textarea name="feedback_text" required></textarea>
                </div>
              </div>
              <button type="submit" className="submit-btn">
                Submit Feedback
              </button>
            </form>
          </div>

          <div className="feedbacks-list">
            <h2 style={{ padding: '20px' }}>Submitted Feedback</h2>
            {feedbacks.length > 0 ? (
              feedbacks.map((feedback) => (
                <div key={feedback.id} className="feedback-item">
                  <h3>
                    {(feedback.feedback_type || 'general').toString().split(',').map((t, i) => (
                      <span key={i} style={{ marginRight: 8, display: 'inline-block', background: '#eef', padding: '4px 8px', borderRadius: 12, fontSize: 12 }}>{t}</span>
                    ))}
                  </h3>
                  <p>{feedback.feedback_text}</p>
                  {feedback.rating && <p>Rating: {feedback.rating}/5</p>}
                  <small>Submitted: {new Date(feedback.created_at).toLocaleDateString()}</small>
                </div>
              ))
            ) : (
              <div className="empty-state">No feedback submitted yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeePortal;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [jobs, setJobs] = useState([]);
  const [newJob, setNewJob] = useState({ title: '', company: '', description: '' });
  const [resume, setResume] = useState(null);
  const [matchResults, setMatchResults] = useState({});

  // 1. Get jobs from backend when page loads
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    const response = await axios.get('http://localhost:5000/api/jobs');
    setJobs(response.data);
  };

  // 2. Post a new Job
  const handlePostJob = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/jobs', newJob);
    alert('Job Posted Successfully!');
    setNewJob({ title: '', company: '', description: '' }); // clear typing boxes
    fetchJobs(); // refresh the job list
  };

  // 3. Upload Resume & Match!
  const handleApply = async (jobId) => {
    if (!resume) {
      alert("Please upload a PDF resume first!");
      return;
    }

    const formData = new FormData();
    formData.append('resume', resume);
    formData.append('jobId', jobId);

    try {
      // Send the PDF to the backend
      const response = await axios.post('http://localhost:5000/api/match', formData);
      // Save the match score for this specific job
      setMatchResults({ ...matchResults, [jobId]: response.data.matchPercentage });
    } catch (error) {
      alert("Error calculating match.");
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial', maxWidth: '800px', margin: 'auto' }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>🚀 Smart Job Portal</h1>

      {/* --- EMPLOYER SECTION --- */}
      <div style={{ background: '#e3f2fd', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
        <h2>Employer: Post a Job</h2>
        <form onSubmit={handlePostJob} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input type="text" placeholder="Job Title (e.g., Software Engineer)" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} required style={{ padding: '8px' }} />
          <input type="text" placeholder="Company Name" value={newJob.company} onChange={e => setNewJob({...newJob, company: e.target.value})} required style={{ padding: '8px' }} />
          <textarea placeholder="Job Description (Put keywords here! e.g., We need React, Node, and JavaScript)" value={newJob.description} onChange={e => setNewJob({...newJob, description: e.target.value})} required rows="3" style={{ padding: '8px' }} />
          <button type="submit" style={{ cursor: 'pointer', padding: '10px', background: '#0277bd', color: 'white', border: 'none', fontWeight: 'bold' }}>Post Job</button>
        </form>
      </div>

      {/* --- CANDIDATE SECTION --- */}
      <div>
        <h2>Candidate: Available Jobs</h2>
        <div style={{ marginBottom: '20px', padding: '15px', border: '2px dashed #0277bd', borderRadius: '8px', background: '#f9f9f9' }}>
          <strong>Step 1: Upload Resume (PDF only): </strong>
          <input type="file" accept="application/pdf" onChange={(e) => setResume(e.target.files[0])} />
        </div>
        
        {jobs.length === 0 ? <p>No jobs posted yet. Be the first to post one above!</p> : null}

        {/* List out all the jobs */}
        {jobs.map(job => (
          <div key={job._id} style={{ border: '1px solid #ccc', padding: '15px', marginBottom: '15px', borderRadius: '8px', boxShadow: '2px 2px 5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 5px 0', color: '#0277bd' }}>{job.title}</h3>
            <h5 style={{ margin: '0 0 10px 0', color: '#555' }}>Company: {job.company}</h5>
            <p style={{ background: '#f1f1f1', padding: '10px', borderRadius: '5px' }}>{job.description}</p>
            
            <button onClick={() => handleApply(job._id)} style={{ cursor: 'pointer', padding: '10px', background: '#2e7d32', color: 'white', border: 'none', fontWeight: 'bold', borderRadius: '4px' }}>
              Step 2: Apply & Calculate Match %
            </button>
            
            {/* Show the Match Percentage if it has been calculated */}
            {matchResults[job._id] !== undefined && (
              <h2 style={{ color: matchResults[job._id] > 50 ? '#2e7d32' : '#c62828', marginTop: '15px' }}>
                AI Match Score: {matchResults[job._id]}%
              </h2>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
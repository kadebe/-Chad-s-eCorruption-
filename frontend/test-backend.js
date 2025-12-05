// test-backend.js
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

async function testBackend() {
  try {
    console.log('Testing backend connection...');
    
    // Test health endpoint
    const healthResponse = await axios.get(`${API_BASE}/health`);
    console.log('✓ Health endpoint:', healthResponse.data);
    
    // Test data status
    const dataStatus = await axios.get(`${API_BASE}/data-status`);
    console.log('✓ Data status:', dataStatus.data);
    
    // Test dashboard endpoint
    const dashboardResponse = await axios.get(`${API_BASE}/dashboard-stats`);
    console.log('✓ Dashboard stats:', dashboardResponse.data);
    
  } catch (error) {
    console.error('✗ Backend error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testBackend();
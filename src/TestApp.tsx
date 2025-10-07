import React from 'react';

// Simple test component to verify React is working
function TestApp() {
  return (
    <div style={{ 
      backgroundColor: 'black', 
      color: 'white', 
      minHeight: '100vh', 
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: 'cyan', fontSize: '48px' }}>🚀 Test Page</h1>
      <p style={{ fontSize: '18px' }}>If you can see this, React is working!</p>
      <div style={{ 
        backgroundColor: '#1a1a1a', 
        padding: '20px', 
        borderRadius: '8px',
        margin: '20px 0'
      }}>
        <h2 style={{ color: 'lime' }}>✅ Debugging Info:</h2>
        <ul style={{ color: '#ccc' }}>
          <li>React: ✅ Working</li>
          <li>CSS: ✅ Inline styles working</li>
          <li>Components: ✅ Rendering</li>
        </ul>
      </div>
      <button 
        style={{
          backgroundColor: 'cyan',
          color: 'black',
          padding: '10px 20px',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '16px'
        }}
        onClick={() => alert('Button works!')}
      >
        Test Button
      </button>
    </div>
  );
}

export default TestApp;
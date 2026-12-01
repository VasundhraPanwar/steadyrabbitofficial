import React from 'react';

function DocumentCenter() {
  const documents = [
    { title: 'Documents', icon: '📄', count: '12 Files' },
    { title: 'Payslips', icon: '💳', count: 'Latest: Mar 2026' },
    { title: 'Form 16', icon: '📑', count: 'AY 2025-26' },
    { title: 'Company Policies', icon: '📋', count: 'Leave & Attendance' },
    { title: 'Forms', icon: '📝', count: 'Investment Proof' },
  ];

  return (
    <div className="document-center-page">
      {/* Top Banner matching Image 5 */}
      <div className="doc-top-hero-banner">
        <div className="hero-text-content">
          <h2 className="hero-title">We've got it sorted for you!</h2>
          <p className="hero-subtext">All Documents are now in one place..</p>
          <p className="hero-subtext">You can now request a new letter if you don't find the one you were looking for..</p>
        </div>
        <div className="hero-illustration">
          <div className="illus-avatar">👨‍💼</div>
          <div className="illus-easel">📊</div>
        </div>
      </div>

      {/* Documents Section */}
      <div className="doc-category-section">
        <h3 className="section-label-title">Documents</h3>
        <div className="doc-cards-row">
          {documents.map((doc, idx) => (
            <div key={idx} className="doc-feature-card">
              <div className="doc-card-top">
                <span className="doc-category-icon">{doc.icon}</span>
                <span className="doc-card-name">{doc.title}</span>
              </div>
              <div className="doc-card-meta">{doc.count}</div>
              <div className="doc-card-action">
                <button className="link-view-all" onClick={() => alert(`Opening ${doc.title} folder...`)}>View All</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Request Section */}
      <div className="doc-category-section">
        <h3 className="section-label-title">Request</h3>
        <div className="doc-cards-row">
          <div className="doc-feature-card request-card">
            <div className="doc-card-top">
              <span className="doc-category-icon">✉️</span>
              <span className="doc-card-name">Letters</span>
            </div>
            <div className="request-stats-line">
              <span>Pending: <strong>0</strong></span>
              <span className="divider-bar">|</span>
              <span>Closed: <strong>0</strong></span>
            </div>
            <div className="doc-card-action">
              <button className="link-view-all" onClick={() => alert('Letters request portal: No active requests.')}>View All</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DocumentCenter;

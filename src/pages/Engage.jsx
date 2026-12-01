import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function Engage() {
  const { token, user } = useAuth();
  const [data, setData] = useState({ today: [], upcoming: [], recent: [], wishes: [], todayCount: 0 });
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'birthday' | 'anniversary' | 'wishes'
  const [wishText, setWishText] = useState('');
  const [wishTarget, setWishTarget] = useState(null);
  const [posting, setPosting] = useState(false);

  const fetchEngage = () => {
    fetch('/api/engage', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setData(d || { today: [], upcoming: [], recent: [], wishes: [], todayCount: 0 }))
      .catch(console.error);
  };

  useEffect(() => {
    fetchEngage();
  }, [token]);

  const handleSendWish = async (e) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    setPosting(true);
    try {
      const res = await fetch('/api/engage/wish', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          targetEmployeeId: wishTarget?.employee_id || null,
          targetName: wishTarget?.name || null,
          eventType: wishTarget?.type || 'shoutout',
          message: wishText
        })
      });
      if (res.ok) {
        setWishText('');
        setWishTarget(null);
        fetchEngage();
      }
    } finally {
      setPosting(false);
    }
  };

  const handleQuickWish = (eventItem) => {
    setWishTarget(eventItem);
    const defaultMsg = eventItem.type === 'birthday'
      ? `Happy Birthday ${eventItem.name}! Wishing you a wonderful year ahead! 🎂🎉`
      : `Congratulations ${eventItem.name} on completing ${eventItem.years} year${eventItem.years > 1 ? 's' : ''} at SteadyRabbit! 🏆👏`;
    setWishText(defaultMsg);
  };

  const handleToggleLike = async (wishId) => {
    const res = await fetch(`/api/engage/wish/${wishId}/like`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchEngage();
  };

  const filterList = (list) => {
    if (activeFilter === 'birthday') return list.filter(i => i.type === 'birthday');
    if (activeFilter === 'anniversary') return list.filter(i => i.type === 'anniversary');
    return list;
  };

  const todayList = filterList(data.today || []);
  const upcomingList = filterList(data.upcoming || []);
  const recentList = filterList(data.recent || []);

  const renderAvatar = (item) => (
    <div className={`engage-avatar ${item.type === 'birthday' ? 'bday-av' : 'anniv-av'}`}>
      {item.photo ? (
        <img src={item.photo} alt={item.name} className="thumb-img" />
      ) : (
        item.name?.charAt(0).toUpperCase()
      )}
    </div>
  );

  return (
    <div className="engage-page-wrap">
      {/* Header */}
      <div className="engage-top-strip">
        <div className="engage-title-box">
          <span className="purple-indicator-square"></span>
          <h2>Engage — Celebrations &amp; Milestones</h2>
          {data.todayCount > 0 && (
            <span className="engage-today-pill">{data.todayCount} Today</span>
          )}
        </div>

        <div className="reg-tab-pills">
          <button
            className={`pill-btn ${activeFilter === 'all' ? 'active-pill' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All Celebrations
          </button>
          <button
            className={`pill-btn ${activeFilter === 'birthday' ? 'active-pill' : ''}`}
            onClick={() => setActiveFilter('birthday')}
          >
            Birthdays 🎂
          </button>
          <button
            className={`pill-btn ${activeFilter === 'anniversary' ? 'active-pill' : ''}`}
            onClick={() => setActiveFilter('anniversary')}
          >
            Work Anniversaries 🏆
          </button>
          <button
            className={`pill-btn ${activeFilter === 'wishes' ? 'active-pill' : ''}`}
            onClick={() => setActiveFilter('wishes')}
          >
            Wish Feed ({data.wishes?.length || 0})
          </button>
        </div>
      </div>

      <div className="engage-split-grid">
        {/* Left Column: Notifications & Milestones */}
        <div className="engage-left-col">
          {activeFilter !== 'wishes' && (
            <>
              {/* TODAY'S CELEBRATIONS */}
              <div className="engage-section-card today-highlight-box">
                <div className="engage-section-header">
                  <h3>🎉 Happening Today</h3>
                  <span className="section-count-tag">{todayList.length} notification(s)</span>
                </div>

                {todayList.length === 0 ? (
                  <div className="engage-empty-mini">
                    No birthdays or work anniversaries today. Check upcoming milestones below!
                  </div>
                ) : (
                  <div className="engage-cards-stack">
                    {todayList.map(item => (
                      <div key={item.event_id} className={`engage-event-card today-card ${item.type}`}>
                        <div className="event-card-left">
                          {renderAvatar(item)}
                          <div>
                            <div className="event-badge-line">
                              <span className={`event-type-chip ${item.type}`}>
                                {item.type === 'birthday' ? '🎂 Birthday Today' : `🏆 ${item.years} Yr Anniversary Today`}
                              </span>
                              <span className="event-emp-id">#{item.employee_id}</span>
                            </div>
                            <h4 className="event-title">{item.title}</h4>
                            <p className="event-desc">{item.description}</p>
                            <div className="event-role-line">{item.designation} · {item.department}</div>
                          </div>
                        </div>
                        <button className="btn-send-wish" onClick={() => handleQuickWish(item)}>
                          ✨ Send Wish
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* UPCOMING CELEBRATIONS */}
              <div className="engage-section-card">
                <div className="engage-section-header">
                  <h3>📅 Upcoming (Next 30 Days)</h3>
                  <span className="section-count-tag">{upcomingList.length} upcoming</span>
                </div>

                {upcomingList.length === 0 ? (
                  <div className="engage-empty-mini">No upcoming celebrations in the next 30 days.</div>
                ) : (
                  <div className="engage-cards-stack">
                    {upcomingList.map(item => (
                      <div key={item.event_id} className={`engage-event-card ${item.type}`}>
                        <div className="event-card-left">
                          {renderAvatar(item)}
                          <div>
                            <div className="event-badge-line">
                              <span className={`event-type-chip ${item.type}`}>
                                {item.type === 'birthday' ? `🎂 ${item.dateLabel}` : `🏆 ${item.years} Yr${item.years > 1 ? 's' : ''} · ${item.dateLabel}`}
                              </span>
                              <span className="event-days-away">In {item.daysOffset} day{item.daysOffset === 1 ? '' : 's'}</span>
                            </div>
                            <h4 className="event-title">{item.title}</h4>
                            <p className="event-desc">{item.description}</p>
                          </div>
                        </div>
                        <button className="btn-send-wish outline" onClick={() => handleQuickWish(item)}>
                          Wish Early
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RECENT CELEBRATIONS */}
              {recentList.length > 0 && (
                <div className="engage-section-card">
                  <div className="engage-section-header">
                    <h3>🕒 Recent (Last 14 Days)</h3>
                    <span className="section-count-tag">{recentList.length}</span>
                  </div>
                  <div className="engage-cards-stack">
                    {recentList.map(item => (
                      <div key={item.event_id} className={`engage-event-card ${item.type}`}>
                        <div className="event-card-left">
                          {renderAvatar(item)}
                          <div>
                            <div className="event-badge-line">
                              <span className={`event-type-chip ${item.type}`}>
                                {item.type === 'birthday' ? `🎂 ${item.dateLabel}` : `🏆 ${item.years} Yr${item.years > 1 ? 's' : ''} · ${item.dateLabel}`}
                              </span>
                            </div>
                            <h4 className="event-title">{item.title}</h4>
                            <p className="event-desc">{item.description}</p>
                          </div>
                        </div>
                        <button className="btn-send-wish outline" onClick={() => handleQuickWish(item)}>
                          Send Belated Wish
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {activeFilter === 'wishes' && (
            <div className="engage-section-card">
              <div className="engage-section-header">
                <h3>💬 Team Wishes &amp; Shoutouts</h3>
              </div>
              {(!data.wishes || data.wishes.length === 0) ? (
                <div className="engage-empty-mini">No wishes posted yet. Be the first to send one!</div>
              ) : (
                <div className="wishes-feed-list">
                  {data.wishes.map(w => {
                    const liked = w.likes?.includes(user?.employee_id || user?.employeeId);
                    return (
                      <div key={w.id} className="wish-post-card">
                        <div className="wish-post-header">
                          <strong>{w.from_name}</strong>
                          {w.target_name && (
                            <span className="wish-target-arrow"> → <strong>{w.target_name}</strong></span>
                          )}
                          <span className="wish-time">{new Date(w.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                        </div>
                        <p className="wish-message-body">{w.message}</p>
                        <button
                          className={`btn-like-wish ${liked ? 'liked' : ''}`}
                          onClick={() => handleToggleLike(w.id)}
                        >
                          👍 {w.likes?.length || 0} {liked ? 'Liked' : 'Like'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Post a Wish / Feed */}
        <div className="engage-right-col">
          <div className="engage-section-card">
            <h3 style={{ fontSize: '14px', marginBottom: '10px', color: '#172b4d' }}>
              {wishTarget ? `Send Wish to ${wishTarget.name}` : 'Post a Celebration Wish or Shoutout'}
            </h3>
            {wishTarget && (
              <div className="wish-target-chip">
                <span>
                  {wishTarget.type === 'birthday' ? '🎂 Birthday' : `🏆 ${wishTarget.years} Yr Anniversary`} — <strong>{wishTarget.name}</strong>
                </span>
                <button type="button" onClick={() => { setWishTarget(null); setWishText(''); }}>✕</button>
              </div>
            )}
            <form onSubmit={handleSendWish} className="wish-composer-form">
              <textarea
                rows={3}
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Write a birthday wish, anniversary congratulations, or team appreciation..."
                className="reg-textarea"
                required
              />
              <button type="submit" className="greythr-blue-btn" disabled={posting} style={{ marginTop: '10px', width: '100%' }}>
                {posting ? 'Posting...' : '🎉 Post to Engage'}
              </button>
            </form>
          </div>

          <div className="engage-section-card" style={{ marginTop: '16px' }}>
            <div className="engage-section-header">
              <h3>💬 Recent Wishes</h3>
              <span className="section-count-tag">{data.wishes?.length || 0}</span>
            </div>
            {(!data.wishes || data.wishes.length === 0) ? (
              <div className="engage-empty-mini">No wishes posted yet.</div>
            ) : (
              <div className="wishes-feed-list">
                {data.wishes.slice(0, 6).map(w => {
                  const liked = w.likes?.includes(user?.employee_id || user?.employeeId);
                  return (
                    <div key={w.id} className="wish-post-card">
                      <div className="wish-post-header">
                        <strong>{w.from_name}</strong>
                        {w.target_name && (
                          <span className="wish-target-arrow"> → <strong>{w.target_name}</strong></span>
                        )}
                      </div>
                      <p className="wish-message-body">{w.message}</p>
                      <button
                        className={`btn-like-wish ${liked ? 'liked' : ''}`}
                        onClick={() => handleToggleLike(w.id)}
                      >
                        👍 {w.likes?.length || 0}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Engage;

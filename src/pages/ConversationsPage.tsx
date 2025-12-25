import React, { useEffect, useState } from "react";
import { fetchConversations, fetchConversationStats } from "../supabaseClient";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";






const ConversationsPage: React.FC = () => {
  const [allRows, setAllRows] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [reportType, setReportType] = useState<'all' | 'daily' | 'yesterday' | 'weekly' | 'monthly'>('all');
  const [reportStats, setReportStats] = useState<{ label: string, count: number }[]>([]);
  const [error, setError] = useState<string | null>(null);



  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line
  }, [reportType]);

  useEffect(() => {
    loadReportStats();
    // eslint-disable-next-line
  }, []);


  async function loadConversations() {
    setLoading(true);
    setError(null);
    const { data, error } = await fetchConversations();
    if (error) {
      setAllRows([]);
      setError(error.message || String(error));
      setLoading(false);
      return;
    }
    setAllRows(data || []);
    setLoading(false);
  }

  async function loadReportStats() {
    const stats = await fetchConversationStats();
    setReportStats(stats);
  }

  // Fetch report stats for quick summary


  // Filter, sort, and paginate
  let filtered = allRows;
  if (search) {
    filtered = filtered.filter(row =>
      (row.session_id && row.session_id.toLowerCase().includes(search.toLowerCase())) ||
      (row.message && JSON.stringify(row.message).toLowerCase().includes(search.toLowerCase()))
    );
  }
  if (reportType !== 'all') {
    const now = new Date();
    let fromDate: Date | null = null, toDate: Date | null = null;
    if (reportType === 'daily') {
      fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (reportType === 'yesterday') {
      fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      toDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (reportType === 'weekly') {
      const day = now.getDay();
      fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
    } else if (reportType === 'monthly') {
      fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    filtered = filtered.filter(row => {
      const created = new Date(row.created_at);
      if (fromDate && toDate) return created >= fromDate && created < toDate;
      if (fromDate) return created >= fromDate;
      return true;
    });
  }
  filtered = filtered.sort((a, b) => {
    const aTime = new Date(a.created_at).getTime();
    const bTime = new Date(b.created_at).getTime();
    return sort === 'asc' ? aTime - bTime : bTime - aTime;
  });
  const totalFiltered = filtered.length;




  // Group all filtered rows by session_id for the session list
  const allGrouped: Record<string, any[]> = filtered.reduce((acc: Record<string, any[]>, row: any) => {
    const sid = row.session_id;
    if (!acc[sid]) acc[sid] = [];
    acc[sid].push(row);
    return acc;
  }, {});

  // For session list pagination
  const sessionIds = Object.keys(allGrouped).sort((a, b) => {
    // Sort by most recent message in session
    const aTime = new Date(allGrouped[a][allGrouped[a].length - 1]?.created_at || 0).getTime();
    const bTime = new Date(allGrouped[b][allGrouped[b].length - 1]?.created_at || 0).getTime();
    return sort === 'asc' ? aTime - bTime : bTime - aTime;
  });
  const totalSessions = sessionIds.length;
  const sessionPageSize = 10;
  const sessionTotalPages = Math.max(1, Math.ceil(totalSessions / sessionPageSize));
  const sessionPage = Math.min(page, sessionTotalPages);
  const paginatedSessionIds = sessionIds.slice((sessionPage - 1) * sessionPageSize, sessionPage * sessionPageSize);

  // When a session is selected, show its messages
  const chatRows: any[] = selectedSession ? allGrouped[selectedSession] || [] : [];

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: 'var(--background-main, linear-gradient(120deg, #f8fafc 0%, #e9eafc 100%))',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, Segoe UI, Arial, sans-serif',
        overflowX: 'hidden',
        color: 'var(--text-main, #232946)'
      }}
    >
      {/* Fixed Header */}
      <header style={{ width: '100%', background: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 16px 0 rgba(108,99,255,0.07)', marginLeft:20, marginRight:20,
        borderRadius: 8,
        padding: 0, height: 70, display: 'flex', alignItems: 'center', zIndex: 10, position: 'sticky', top: 0, borderBottom: '1.5px solid #e6e8f0', backdropFilter: 'blur(4px)',
        background: 'var(--background-header, rgba(255,255,255,0.95))',
        color: 'var(--text-header, #232946)'
      }}>
        <div style={{ marginLeft: 36, display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: 'var(--background-accent, linear-gradient(135deg, #e0e7ff 0%, #f4f6fa 100%))', fontSize: 20, color: 'var(--primary, #6C63FF)', fontWeight: 700, boxShadow: '0 1px 6px #e0e0e0' }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="14" cy="10" r="6" fill="#b3bcf5" />
              <ellipse cx="14" cy="22" rx="9" ry="5" fill="#b3bcf5" />
              <circle cx="14" cy="10" r="5" fill="#6C63FF" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search session or message..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ padding: '8px 14px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 14, minWidth: 180, background: 'var(--background-input, #f7f8fa)', outline: 'none', boxShadow: '0 1px 4px #f0f0f0', transition: 'border 0.2s', fontWeight: 500, color: 'var(--text-main, #232946)' }}
          />
          <select value={sort} onChange={e => { setSort(e.target.value as "asc" | "desc"); setPage(1); }} style={{ padding: '8px 10px', borderRadius: 8, fontSize: 13, background: 'var(--background-input, #f7f8fa)', border: '1.5px solid #e0e0e0', fontWeight: 500, outline: 'none', boxShadow: '0 1px 4px #f0f0f0', color: 'var(--text-main, #232946)' }}>
            <option value="desc">Newest</option>
            <option value="asc">Oldest</option>
          </select>
          <select value={reportType} onChange={e => { setReportType(e.target.value as any); setPage(1); }} style={{ padding: '8px 10px', borderRadius: 8, fontSize: 13, background: 'var(--background-input, #f7f8fa)', border: '1.5px solid #e0e0e0', fontWeight: 500, outline: 'none', boxShadow: '0 1px 4px #f0f0f0', color: 'var(--text-main, #232946)' }}>
            <option value="all">All</option>
            <option value="daily">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
          </select>
          <button
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: 'none',
              background: 'var(--primary-gradient, linear-gradient(90deg, #6C63FF 0%, #7C7BFF 100%))',
              color: 'var(--button-text, #fff)',
              fontWeight: 700,
              fontSize: 14,
              cursor: (!selectedSession || chatRows.length === 0 || pdfLoading) ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 12px #e0e0e0',
              transition: 'background 0.2s',
              opacity: (!selectedSession || chatRows.length === 0 || pdfLoading) ? 0.6 : 1,
              position: 'relative',
              marginLeft: 8
            }}
            disabled={!selectedSession || chatRows.length === 0 || pdfLoading}
            title={!selectedSession ? 'Select a session to enable' : chatRows.length === 0 ? 'No messages to export' : pdfLoading ? 'Generating PDF...' : 'Download PDF'}
            onClick={async () => {
              if (!selectedSession || chatRows.length === 0 || pdfLoading) return;
              setPdfLoading(true);
              try {
                const doc = new jsPDF();
                doc.setFontSize(18);
                doc.text(`Session: ${selectedSession}`, 14, 18);
                doc.setFontSize(12);
                const rows = chatRows.map((row: any) => [
                  row.message.type === 'ai' ? 'AI' : 'User',
                  row.message.content,
                  new Date(row.created_at).toLocaleString()
                ]);
                autoTable(doc, {
                  head: [['Sender', 'Message', 'Time']],
                  body: rows,
                  startY: 26,
                  styles: { fontSize: 11, cellPadding: 2 },
                  headStyles: { fillColor: [108, 99, 255] },
                  margin: { left: 6, right: 6 },
                  theme: 'striped',
                  tableWidth: 'auto',
                });
                // Add footer text at the bottom
                const pageCount = doc.getNumberOfPages();
                for (let i = 1; i <= pageCount; i++) {
                  doc.setPage(i);
                  doc.setFontSize(10);
                  doc.setTextColor(120);
                  doc.text('Powered by ZenSoftLab — https://zensoftlab.com/', doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
                }
                doc.save(`session_${selectedSession}.pdf`);
              } finally {
                setPdfLoading(false);
              }
            }}
          >
            {pdfLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="pdf-spinner" style={{ width: 18, height: 18, border: '2.5px solid #fff', borderTop: '2.5px solid #6C63FF', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
                Generating...
              </span>
            ) : (
              'Generate PDF'
            )}
          </button>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
        <div style={{ flex: 1 }} />
      </header>
      {/* Main Content */}
      <main style={{ flex: 1, width: '100%', maxWidth: 1600, margin: '36px auto 0 auto', display: 'flex', gap: 36, padding: '0 18px', overflowX: 'hidden' }}>
        {/* Sidebar: Session List */}
        <aside style={{ width: 320, minWidth: 0, background: 'var(--background-sidebar, rgba(255,255,255,0.98))', borderRadius: 14, boxShadow: '0 4px 32px 0 rgba(108,99,255,0.08)', padding: 0, display: 'flex', flexDirection: 'column', minHeight: 500, maxHeight: '80vh', overflow: 'hidden', marginLeft: 16, border: '1.5px solid #e6e8f0', color: 'var(--text-sidebar, #232946)' }}>
          <div style={{ padding: '18px 18px 10px 18px', fontWeight: 800, fontSize: 16, color: 'var(--primary, #6C63FF)', letterSpacing: 1, borderBottom: '1.5px solid #ececec', textAlign: 'center', background: 'var(--background-header, rgba(245,247,255,0.95))' }}>Sessions</div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, background: 'rgba(250,251,255,0.97)' }}>
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 0 12px 0' }}>
              {paginatedSessionIds.length === 0 ? (
                <div style={{ color: '#888', textAlign: 'center', marginTop: 40 }}>No sessions found.</div>
              ) : (
                <>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {paginatedSessionIds.map(sid => (
                      <li key={sid} style={{ marginBottom: 4 }}>
                        <button
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '10px 12px',
                            borderRadius: 8,
                            border: selectedSession === sid ? '2px solid var(--primary, #6C63FF)' : '1px solid #e0e0e0',
                            background: selectedSession === sid ? 'var(--background-selected, linear-gradient(90deg, #f0f3ff 0%, #f7f8fa 100%))' : 'var(--background-sidebar, #fff)',
                            fontWeight: selectedSession === sid ? 800 : 500,
                            color: selectedSession === sid ? 'var(--primary, #6C63FF)' : 'var(--text-sidebar, #232946)',
                            cursor: 'pointer',
                            fontSize: 13,
                            transition: 'all 0.15s',
                            boxShadow: selectedSession === sid ? '0 2px 12px #e0e0e0' : 'none',
                            marginBottom: 4,
                            letterSpacing: 0.01,
                            outline: 'none',
                            borderLeft: selectedSession === sid ? '4px solid var(--primary, #6C63FF)' : 'none',
                          }}
                          onClick={() => setSelectedSession(sid)}
                        >
                          <span style={{ fontWeight: 700, fontSize: 13 }}>{sid}</span>
                          <span style={{ float: 'right', color: '#888', fontWeight: 400, fontSize: 11 }}>
                            {allGrouped[sid][allGrouped[sid].length - 1]?.created_at ? new Date(allGrouped[sid][allGrouped[sid].length - 1].created_at).toLocaleString() : ''}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div style={{ display: "flex", gap: 8, alignItems: 'center', justifyContent: 'center', padding: '8px 0 12px 0', borderTop: '1px solid #ececec', background: 'var(--background-sidebar, #fafbff)' }}>
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={sessionPage === 1} style={{ padding: '4px 12px', borderRadius: 6, border: '1px solid #ccc', background: 'var(--background-input, #f6f7fb)', fontWeight: 600, fontSize: 12 }}>Prev</button>
                    <span style={{ fontSize: 12, color: 'var(--primary, #6C63FF)', fontWeight: 600 }}>Page {sessionPage} of {sessionTotalPages}</span>
                    <button onClick={() => setPage(p => Math.min(sessionTotalPages, p + 1))} disabled={sessionPage === sessionTotalPages} style={{ padding: '4px 12px', borderRadius: 6, border: '1px solid #ccc', background: 'var(--background-input, #f6f7fb)', fontWeight: 600, fontSize: 12 }}>Next</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>
        {/* Main Chat Area */}
        <section style={{ flex: '0 1 50%', maxWidth: '50%', minWidth: 0, background: 'var(--background-chat, #fff)', borderRadius: 14, boxShadow: '0 4px 32px 0 rgba(108,99,255,0.08)', minHeight: 500, maxHeight: '80vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1.5px solid #e6e8f0', color: 'var(--text-main, #232946)' }}>
          <div style={{ padding: '16px 24px 0 24px', fontWeight: 800, fontSize: 15, color: 'var(--primary, #6C63FF)', borderBottom: '1.5px solid #ececec', minHeight: 44, display: 'flex', alignItems: 'center', background: 'var(--background-header, rgba(245,247,255,0.95))' }}>
            {selectedSession ? `Session: ${selectedSession}` : 'Select a session'}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 0, background: 'var(--background-chat, #fafbff)' }}>
            {!selectedSession ? (
              <div style={{ color: '#888', fontSize: 13, textAlign: 'center', marginTop: 40 }}>Select a session to view chat history.</div>
            ) : chatRows.length === 0 ? (
              <div style={{ color: '#888', fontSize: 13, textAlign: 'center', marginTop: 40 }}>No messages in this session.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {/* WhatsApp-style date grouping and bubbles */}
                {(() => {
                  // Group messages by date
                  const groups: { date: string, messages: any[] }[] = [];
                  chatRows.forEach((row: any) => {
                    const date = new Date(row.created_at).toLocaleDateString();
                    if (!groups.length || groups[groups.length - 1].date !== date) {
                      groups.push({ date, messages: [row] });
                    } else {
                      groups[groups.length - 1].messages.push(row);
                    }
                  });
                  return groups.map(group => [
                    <div key={group.date} style={{ display: 'flex', justifyContent: 'center', margin: '12px 0 8px 0' }}>
                      <span style={{ background: 'var(--background-date, #e2e2e2)', color: 'var(--text-date, #555)', borderRadius: 8, padding: '2px 10px', fontSize: 11, fontWeight: 500 }}>{group.date}</span>
                    </div>,
                    ...group.messages.map((row: any) => (
                      <div
                        key={row.id}
                        style={{
                          display: 'flex',
                          justifyContent: row.message.type === 'ai' ? 'flex-end' : 'flex-start',
                          marginBottom: 8,
                        }}
                      >
                        <div
                          style={{
                            background: row.message.type === 'ai' ? 'var(--background-bubble-ai, linear-gradient(135deg, #e6ffe6 0%, #d1f7c4 100%))' : 'var(--background-bubble-user, #fff)',
                            color: 'var(--text-main, #232946)',
                            borderRadius: row.message.type === 'ai' ? '14px 14px 5px 14px' : '14px 14px 14px 5px',
                            padding: '10px 16px',
                            boxShadow: '0 2px 8px #e0e0e0',
                            fontSize: 13,
                            maxWidth: '68%',
                            minWidth: 36,
                            wordBreak: 'break-word',
                            position: 'relative',
                            marginLeft: row.message.type === 'ai' ? 32 : 0,
                            marginRight: row.message.type === 'ai' ? 0 : 32,
                            border: row.message.type === 'ai' ? '2px solid var(--border-bubble-ai, #b2e7a7)' : '2px solid #ececec',
                            fontWeight: 500,
                            letterSpacing: 0.01,
                            transition: 'box-shadow 0.2s',
                          }}
                        >
                          <div style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>{row.message.content}</div>
                          <div style={{ fontSize: 11, color: '#888', marginTop: 6, textAlign: 'right', fontWeight: 400 }}>{new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </div>
                    ))
                  ]);
                })()}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default ConversationsPage;

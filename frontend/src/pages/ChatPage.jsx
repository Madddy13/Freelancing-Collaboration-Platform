import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import API from '../api/axiosInstance';
import Card from '../components/common/Card';

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function getDateLabel(messages, index) {
  if (index === 0) return formatDate(messages[0].sentAt || messages[0].timestamp);
  const prev = new Date(messages[index - 1].sentAt || messages[index - 1].timestamp);
  const curr = new Date(messages[index].sentAt || messages[index].timestamp);
  if (prev.toDateString() !== curr.toDateString()) return formatDate(messages[index].sentAt || messages[index].timestamp);
  return null;
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.substring(0, 2).toUpperCase();
}

export default function ChatPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [myProjects, setMyProjects]               = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(projectId || null);
  const [currentProject, setCurrentProject]       = useState(null);
  const [teamMembers, setTeamMembers]             = useState([]);
  const [messages, setMessages]                   = useState([]);
  const [newMessage, setNewMessage]               = useState('');
  const [connected, setConnected]                 = useState(false);
  const [authorized, setAuthorized]               = useState(null);
  const [loading, setLoading]                     = useState(true);
  const [uploading, setUploading]                 = useState(false);
  const [sending, setSending]                     = useState(false);
  const [dragOver, setDragOver]                   = useState(false);

  const stompClient = useRef(null);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const isClient = user.role === 'ROLE_CLIENT';
  const isFreelancer = user.role === 'ROLE_FREELANCER';

  const rawId = user.userId || user.id;
  const userId = rawId ? String(rawId) : null;

  const displayName = user.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user.name || user.email?.split('@')[0] || 'You';

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);
  const loadChatHistory = useCallback(async (pId) => {
    if (!pId || !userId) return;
    try {
      const chatRes = await API.get(`/chat/history/${pId}?userId=${userId}`);
      if (Array.isArray(chatRes.data)) {
        setMessages(chatRes.data);
      }
    } catch {
      try {
        const fallbackRes = await API.get(`/chat/project/${pId}?userId=${userId}`);
        if (Array.isArray(fallbackRes.data)) {
          setMessages(fallbackRes.data);
        }
      } catch {} 
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    const fetchUserProjects = async () => {
      try {
        let list = [];
        if (isClient) {
          try {
            const res = await API.get(`/projects/my-projects?clientId=${userId}`);
            list = Array.isArray(res.data) ? res.data : [];
          } catch {}

          if (list.length === 0) {
            try {
              const res = await API.get(`/projects/client/${userId}`);
              list = Array.isArray(res.data) ? res.data : [];
            } catch {}
          }

          if (list.length === 0) {
            try {
              const res = await API.get('/projects');
              if (Array.isArray(res.data)) {
                list = res.data.filter(p => String(p.clientId) === userId);
              }
            } catch {}
          }
        } else if (isFreelancer) {
          try {
            const res = await API.get(`/projects/freelancer/${userId}`);
            list = Array.isArray(res.data) ? res.data : [];
          } catch {}
        }

        setMyProjects(list);

        if (!projectId && list.length > 0) {
          setSelectedProjectId(String(list[0].id));
          navigate(`/chat/${list[0].id}`, { replace: true });
        } else if (projectId) {
          setSelectedProjectId(String(projectId));
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchUserProjects();
  }, [projectId, isClient, isFreelancer, userId, navigate]);

  useEffect(() => {
    if (!selectedProjectId || !userId) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setAuthorized(null);

    const checkAuthAndLoad = async () => {
      try {
        const projRes = await API.get(`/projects/${selectedProjectId}`);
        const proj = projRes.data;

        let apps = [];
        try {
          const appsRes = await API.get(`/projects/${selectedProjectId}/applications`);
          apps = Array.isArray(appsRes.data) ? appsRes.data : [];
        } catch {}

        let members = [];
        try {
          const teamRes = await API.get(`/projects/${selectedProjectId}/team`);
          if (teamRes.data?.id) {
            const memRes = await API.get(`/projects/teams/${teamRes.data.id}/members`);
            members = Array.isArray(memRes.data) ? memRes.data : [];
          }
        } catch {}

        if (!isMounted) return;

        setCurrentProject(proj);
        setTeamMembers(members);

        const isOwner = String(proj.clientId) === userId;
        const isAcceptedApp = apps.some(a => String(a.freelancerId) === userId && a.status === 'ACCEPTED');
        const isTeamMember  = members.some(m => String(m.userId) === userId);

        if (isOwner || isAcceptedApp || isTeamMember) {
          setAuthorized(true);
          await loadChatHistory(selectedProjectId);
        } else {
          setAuthorized(false);
        }
      } catch (err) {
        if (isMounted) setAuthorized(false);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    checkAuthAndLoad();

    return () => { isMounted = false; };
  }, [selectedProjectId, userId, loadChatHistory]);

  useEffect(() => {
    if (!authorized || !selectedProjectId) return;

    const interval = setInterval(() => {
      loadChatHistory(selectedProjectId);
    }, 3000);

    return () => clearInterval(interval);
  }, [authorized, selectedProjectId, loadChatHistory]);

  useEffect(() => {
    if (!authorized || !selectedProjectId) return;

    const wsUrl = `${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}/ws`;
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/chat/${selectedProjectId}`, (msg) => {
          try {
            const parsed = JSON.parse(msg.body);
            setMessages(prev => {
              if (prev.some(m => m.id && m.id === parsed.id)) return prev;
              return [...prev, parsed];
            });
          } catch {}
        });
      },
      onDisconnect: () => setConnected(false),
      reconnectDelay: 5000,
    });

    client.activate();
    stompClient.current = client;

    return () => {
      client.deactivate();
    };
  }, [authorized, selectedProjectId]);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const isCompleted = currentProject?.status === 'COMPLETED' || currentProject?.status === 'CLOSED';

  const handleDownload = async (e, fileUrl, fileName) => {
    e.preventDefault();
    const encodedUrl = encodeURI(`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${fileUrl}`);
    try {
      const res = await fetch(encodedUrl);
      if (!res.ok) throw new Error('Network response was not ok');
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download failed via fetch, falling back to window.open', err);
      window.open(encodedUrl, '_blank');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedProjectId || isCompleted || sending) return;

    const msgText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    const msgPayload = {
      projectId: parseInt(selectedProjectId),
      senderId: parseInt(userId),
      senderName: displayName,
      message: msgText,
      content: msgText,
      messageType: 'TEXT',
      sentAt: new Date().toISOString(),
    };

    try {
      await API.post(`/chat?userId=${userId}`, msgPayload);
      await loadChatHistory(selectedProjectId);
    } catch {
      if (stompClient.current?.connected) {
        stompClient.current.publish({
          destination: `/app/chat/${selectedProjectId}`,
          body: JSON.stringify(msgPayload),
        });
      }
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file || !selectedProjectId || isCompleted) return;
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) { alert('File size limit is 10MB.'); return; }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', selectedProjectId);

      const res = await API.post('/chat/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const isImage = file.type.startsWith('image/');
      const fileContent = isImage ? '📷 Image' : `📎 ${file.name}`;
      const msgPayload = {
        projectId: parseInt(selectedProjectId),
        senderId: parseInt(userId),
        senderName: displayName,
        message: fileContent,
        content: fileContent,
        messageType: isImage ? 'IMAGE' : 'FILE',
        fileUrl: res.data.fileUrl,
        fileName: file.name,
        fileSize: file.size,
        sentAt: new Date().toISOString(),
      };

      await API.post(`/chat?userId=${userId}`, msgPayload);
      await loadChatHistory(selectedProjectId);
    } catch {
      alert('File upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const isOwnMessage = (msg) =>
    msg.senderId?.toString() === userId?.toString() ||
    msg.senderName === displayName;

  if (authorized === false) {
    return (
      <div className="py-10 w-full max-w-[800px] mx-auto font-sans">
        <Card padding="60px" className="text-center">
          <div className="text-[56px] mb-4">🔒</div>
          <h2 className="text-[#F9FAFB] m-0 mb-2 text-[22px]">Chat Channel Restricted</h2>
          <p className="text-[#9CA3AF] m-0 mb-6 leading-[1.6] text-[14px]">
            This chat channel is isolated for Project #{selectedProjectId}. Only the Client owner and hired team members can access messages.
          </p>
          <button
            onClick={() => navigate(isClient ? '/my-projects' : '/projects')}
            className="py-2.5 px-[22px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-white rounded-[10px] border-0 font-bold cursor-pointer"
          >
            {isClient ? '← Return to My Projects' : '← Return to Projects'}
          </button>
        </Card>
      </div>
    );
  }

  if (!loading && !selectedProjectId && myProjects.length === 0) {
    return (
      <div className="py-10 w-full max-w-[800px] mx-auto font-sans">
        <Card padding="60px" className="text-center">
          <div className="text-[56px] mb-4">💬</div>
          <h2 className="text-[#F9FAFB] m-0 mb-2 text-[22px]">No Active Project Chats</h2>
          <p className="text-[#9CA3AF] m-0 mb-6 leading-[1.6] text-[14px]">
            {isClient ? 'Post a project to unlock dedicated per-project team chat rooms.' : 'Join a project team to access team chat channels.'}
          </p>
          {isClient ? (
            <Link
              to="/create-project"
              className="py-[11px] px-[22px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-white rounded-[10px] no-underline font-bold inline-block"
            >
              ✚ Post a Project
            </Link>
          ) : (
            <Link
              to="/projects"
              className="py-[11px] px-[22px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-white rounded-[10px] no-underline font-bold inline-block"
            >
              🔍 Find Projects
            </Link>
          )}
        </Card>
      </div>
    );
  }

  const AVATAR_BG_CLASSES = [
    'bg-[#7C3AED]',
    'bg-[#3B82F6]',
    'bg-[#10B981]',
    'bg-[#F59E0B]',
    'bg-[#EC4899]',
    'bg-[#6366F1]',
  ];

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col bg-[#090A0F] rounded-[16px] overflow-hidden border border-[#2D2D3F] font-sans w-full">
      <div className="bg-[#13141C] border-b border-[#2D2D3F] py-3.5 px-5 flex items-center justify-between shrink-0 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-[12px] flex items-center justify-center text-[18px] ${
              isCompleted
                ? 'bg-[#2D2D3F] shadow-none'
                : 'bg-[linear-gradient(135deg,#7C3AED,#6366F1)] shadow-[0_4px_12px_rgba(124,58,237,0.4)]'
            }`}
          >
            💬
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="m-0 text-[15px] font-bold text-[#F9FAFB]">
                {currentProject ? currentProject.title : `Project #${selectedProjectId} Chat`}
              </h4>
              <span
                className={`text-[11px] py-[2px] px-2 rounded-[6px] font-bold ${
                  isCompleted
                    ? 'bg-[rgba(239,68,68,0.15)] text-[#F87171]'
                    : 'bg-[rgba(124,58,237,0.2)] text-[#A855F7]'
                }`}
              >
                {isCompleted ? '🔒 COMPLETED' : `🔒 Channel #${selectedProjectId}`}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-[2px]">
              <div
                className={`w-[7px] h-[7px] rounded-full ${
                  isCompleted ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                }`}
              />
              <span className="text-[12px] text-[#6B7280]">
                {isCompleted ? 'Project Completed — Chat Closed' : 'Encrypted Project Chat Channel'}
              </span>
            </div>
          </div>
        </div>

        {myProjects.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#6B7280] font-semibold">Switch Project:</span>
            <select
              value={selectedProjectId || ''}
              onChange={e => {
                const newId = e.target.value;
                setSelectedProjectId(newId);
                navigate(`/chat/${newId}`);
              }}
              className="bg-[#1A1B26] text-[#F9FAFB] border border-[#2D2D3F] rounded-[8px] py-1.5 pl-3 pr-8 text-[13px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#2D2D3F]"
            >
              {myProjects.map(p => (
                <option key={p.id} value={p.id}>
                  Project #{p.id}: {p.title} {p.status === 'COMPLETED' ? '(Completed)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {isCompleted && (
        <div className="bg-[rgba(239,68,68,0.1)] border-b border-[rgba(239,68,68,0.25)] py-2.5 px-5 text-[#F87171] text-[13px] font-semibold text-center shrink-0">
          🔒 Project Completed — This project is marked as COMPLETED. Chat channel is closed for new messages.
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto p-5 bg-[#0D0E15] relative"
        onDragOver={e => { if (!isCompleted) { e.preventDefault(); setDragOver(true); } }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          if (!isCompleted) {
            e.preventDefault(); setDragOver(false);
            handleFileUpload(e.dataTransfer.files[0]);
          }
        }}
      >
        {dragOver && !isCompleted && (
          <div className="absolute inset-0 bg-[rgba(124,58,237,0.15)] border-2 border-dashed border-[#7C3AED] rounded-[16px] flex items-center justify-center text-[18px] text-[#A855F7] font-bold z-10 backdrop-blur-[4px]">
            📎 Drop file to upload to Project #{selectedProjectId} Chat
          </div>
        )}

        {messages.length === 0 && !loading && (
          <div className="text-center py-[60px] px-5 text-[#6B7280]">
            <div className="text-[48px] mb-3">💬</div>
            <p className="font-bold text-[16px] text-[#F9FAFB] m-0 mb-1">Isolated Project Chat Active</p>
            <p className="text-[13px] m-0">Start the conversation with team members on Project #{selectedProjectId}.</p>
          </div>
        )}

        {messages.map((msg, i) => {
          const own = isOwnMessage(msg);
          const dateLabel = getDateLabel(messages, i);
          const msgName = msg.senderName || (own ? displayName : 'Team Member');
          const msgText = msg.message || msg.content || '';

          return (
            <div key={msg.id || i}>
              {dateLabel && (
                <div className="text-center mt-5 mb-3 flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#2D2D3F]" />
                  <span className="text-[11px] font-semibold text-[#6B7280] bg-[#13141C] py-[3px] px-3 rounded-[20px] border border-[#2D2D3F]">
                    {dateLabel}
                  </span>
                  <div className="flex-1 h-px bg-[#2D2D3F]" />
                </div>
              )}

              <div
                className={`flex items-end gap-2.5 mb-3 ${
                  own ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-[34px] h-[34px] rounded-full shrink-0 flex items-center justify-center text-[12px] font-bold text-white ${
                    own
                      ? 'bg-[linear-gradient(135deg,#7C3AED,#6366F1)]'
                      : AVATAR_BG_CLASSES[i % AVATAR_BG_CLASSES.length]
                  }`}
                >
                  {getInitials(msgName)}
                </div>

                <div
                  className={`max-w-[68%] flex flex-col ${
                    own ? 'items-end' : 'items-start'
                  }`}
                >
                  <span
                    className={`text-[11px] font-bold mb-1 px-1 ${
                      own ? 'text-[#A855F7]' : 'text-[#34D399]'
                    }`}
                  >
                    {msgName} {own ? '(You)' : ''}
                  </span>

                  <div
                    className={`py-3 px-4 text-[#F9FAFB] text-[14px] leading-[1.5] ${
                      own
                        ? 'rounded-[18px_18px_4px_18px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] border-0'
                        : 'rounded-[18px_18px_18px_4px] bg-[#13141C] border border-[#2D2D3F]'
                    }`}
                  >
                    {(!msg.messageType || msg.messageType === 'TEXT') && (
                      <span>{msgText}</span>
                    )}

                    {msg.messageType === 'IMAGE' && msg.fileUrl && (
                      <div>
                        <img
                          src={`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${msg.fileUrl}`}
                          alt={msg.fileName || 'image'}
                          className="max-w-[280px] rounded-[10px] block cursor-pointer"
                          onClick={() => window.open(`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${msg.fileUrl}`, '_blank')}
                        />
                      </div>
                    )}

                    {msg.messageType === 'FILE' && msg.fileUrl && (
                      <a
                        href={`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${msg.fileUrl}`}
                        onClick={(e) => handleDownload(e, msg.fileUrl, msg.fileName)}
                        download={msg.fileName}
                        className="flex items-center gap-2.5 no-underline text-[#F9FAFB] cursor-pointer"
                      >
                        <div className="w-[38px] h-[38px] rounded-[8px] bg-white/15 flex items-center justify-center text-[18px] shrink-0">
                          📄
                        </div>
                        <div>
                          <p className="m-0 font-semibold text-[13px]">{msg.fileName}</p>
                          <p className="m-0 text-[11px] opacity-75">{formatBytes(msg.fileSize)} • Download</p>
                        </div>
                      </a>
                    )}
                  </div>

                  <span className="text-[10px] text-[#6B7280] mt-1 px-1">
                    {formatTime(msg.sentAt || msg.timestamp)} {own && '✓✓'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {!isCompleted ? (
        <div className="bg-[#13141C] border-t border-[#2D2D3F] py-3.5 px-5 shrink-0">
          {uploading && (
            <div className="text-[12px] text-[#A855F7] mb-2 font-medium">
              ⏳ Uploading attachment...
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-[42px] h-[42px] rounded-[10px] shrink-0 bg-[#1A1B26] border border-[#2D2D3F] flex items-center justify-center text-[18px] cursor-pointer text-[#9CA3AF]"
              title="Attach File"
            >📎</button>

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={e => handleFileUpload(e.target.files[0])}
            />

            <input
              type="text"
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={`Type a message to Project #${selectedProjectId} team...`}
              className="flex-1 py-3 px-4 border-[1.5px] border-[#2D2D3F] rounded-[12px] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#2D2D3F] bg-[#0D0E15] text-[#F9FAFB]"
            />

            <button
              onClick={sendMessage}
              disabled={!newMessage.trim() || sending}
              className={`w-11 h-11 rounded-[12px] shrink-0 border-0 text-white flex items-center justify-center text-[18px] ${
                newMessage.trim() && !sending
                  ? 'bg-[linear-gradient(135deg,#7C3AED,#6366F1)] cursor-pointer'
                  : 'bg-[#1A1B26] cursor-default'
              }`}
            >
              ➤
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#13141C] border-t border-[#2D2D3F] py-4 px-5 text-center text-[#6B7280] text-[13px] shrink-0">
          🔒 This chat channel is closed because the project is marked as <strong>COMPLETED</strong>.
        </div>
      )}
    </div>
  );
}
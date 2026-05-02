import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Send, Hash, Users } from 'lucide-react';

const Chat = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [socket, setSocket] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState('general');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await api.get('/chat/rooms');
        setRooms(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const newSocket = io('http://localhost:5000', {
      auth: { token }
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join_room', activeRoom);
    });

    newSocket.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on('system_message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    newSocket.on('online_count', (count) => {
      setOnlineCount(count);
    });

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.emit('leave_room', activeRoom);
      setMessages([]); 
      socket.emit('join_room', activeRoom);
      
      api.get(`/chat/messages/${activeRoom}`).then(({ data }) => {
        setMessages(data);
      }).catch(console.error);
    }
  }, [activeRoom, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit('send_message', { room: activeRoom, content: newMessage });
    setNewMessage('');
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-container flex-row" style={{ alignItems: 'flex-start', gap: '2rem', height: 'calc(100vh - 120px)' }}>
      <div className="card" style={{ width: '250px', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <h3 className="mb-4 flex-row gap-2" style={{ fontSize: '1.25rem' }}>
          <Users size={20} /> {t('chat.rooms')}
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--success-600)', fontWeight: '600', marginBottom: '1rem' }}>
          ● {onlineCount} {t('chat.online')}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto' }}>
          {rooms.map(room => (
            <button
              key={room.id}
              onClick={() => setActiveRoom(room.id)}
              className={`btn ${activeRoom === room.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ justifyContent: 'flex-start', padding: '0.75rem' }}
            >
              <span>{room.icon}</span> {room.name}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', padding: '0' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--primary-50)', borderTopLeftRadius: 'var(--radius-lg)', borderTopRightRadius: 'var(--radius-lg)' }}>
          <h3 className="flex-row gap-2" style={{ margin: 0 }}>
            <Hash size={20} /> {rooms.find(r => r.id === activeRoom)?.name || activeRoom}
          </h3>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {rooms.find(r => r.id === activeRoom)?.description}
          </p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((msg, idx) => (
            msg.type === 'system' ? (
              <div key={idx} style={{ textAlign: 'center', margin: '0.5rem 0' }}>
                <span style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-secondary)', fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)' }}>
                  {msg.content}
                </span>
              </div>
            ) : (
              <div key={idx} style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: msg.senderId === user._id ? 'flex-end' : 'flex-start' 
              }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: '600', fontSize: '0.875rem', color: msg.senderId === user._id ? 'var(--primary-600)' : 'var(--text-primary)' }}>
                    {msg.senderId === user._id ? 'You' : msg.senderUsername}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {formatTime(msg.createdAt)}
                  </span>
                </div>
                <div style={{ 
                  backgroundColor: msg.senderId === user._id ? 'var(--primary-500)' : 'var(--bg-main)',
                  color: msg.senderId === user._id ? 'white' : 'var(--text-primary)',
                  padding: '0.75rem 1rem', 
                  borderRadius: 'var(--radius-lg)',
                  borderBottomRightRadius: msg.senderId === user._id ? '0' : 'var(--radius-lg)',
                  borderBottomLeftRadius: msg.senderId === user._id ? 'var(--radius-lg)' : '0',
                  maxWidth: '75%'
                }}>
                  {msg.content}
                </div>
              </div>
            )
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <form onSubmit={sendMessage} className="flex-row gap-2">
            <input 
              type="text" 
              className="input" 
              placeholder={t('chat.placeholder', { room: activeRoom })}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" disabled={!newMessage.trim()}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;

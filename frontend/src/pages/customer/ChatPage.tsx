'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Loader2, X, MessageSquare, User, Shield, CheckCircle, Clock, MoreVertical, Paperclip, Mic } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack } from '../../components/layout/Container';
import { SlideUp, ScaleIn } from '../../components/3d/Transitions';
import { formatTime } from '../../lib/utils';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { io, Socket } from 'socket.io-client';

interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: string;
  content: string;
  timestamp: string;
  sender?: { id: string; fullName: string; avatarUrl?: string; role: string };
}

interface Chat {
  id: string;
  userId: string;
  advisorId?: string;
  status: 'waiting' | 'active' | 'closed';
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  advisor?: { id: string; fullName: string; avatarUrl?: string };
}

interface ChatsResponse {
  chats: Chat[];
}

const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

function renderMessages({
  chatLoading,
  chat,
  chatsData,
  messagesContainerRef,
  messagesEndRef,
}: {
  chatLoading: boolean;
  chat: Chat | undefined;
  chatsData: ChatsResponse | undefined;
  messagesContainerRef: React.RefObject<HTMLDivElement>;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}) {
  if (chatLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="w-8 h-8 border-4 border-vital-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!chat || chat.messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-text-muted">
        <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-body">No messages yet</p>
        <p className="text-body-sm mt-1">
          {chat?.status === 'waiting' ? 'An advisor will join shortly' : 'Start the conversation below'}
        </p>
      </div>
    );
  }
  return (
    <>
      {chat.messages.map((msg, index) => (
        <ScaleIn key={msg.id} delay={index * 0.02}>
          <div className={cn(
            'flex gap-3 max-w-[80%]',
            msg.senderId === (chatsData?.chats[0]?.userId) ? 'ml-auto flex-row-reverse' : ''
          )}>
            <Avatar
              src={msg.sender?.avatarUrl}
              name={msg.sender?.fullName}
              size="sm"
            />
            <div className={cn(
              'flex flex-col',
              msg.senderId === (chatsData?.chats[0]?.userId) ? 'items-end' : 'items-start'
            )}>
              <div className={cn(
                'px-4 py-2 rounded-2xl text-body-sm',
                msg.senderId === (chatsData?.chats[0]?.userId)
                  ? 'bg-vital-500 text-white rounded-tr-none'
                  : 'bg-navy-100 dark:bg-navy-800 text-text-primary rounded-tl-none'
              )}>
                {msg.content}
              </div>
              <div className={cn(
                'flex items-center gap-1 mt-1 text-caption text-text-muted',
                msg.senderId === (chatsData?.chats[0]?.userId) ? 'justify-end' : ''
              )}>
                <span>{formatTime(msg.timestamp)}</span>
                {msg.senderId === (chatsData?.chats[0]?.userId) && (
                  <CheckCircle className="w-3.5 h-3.5 text-vital-500" />
                )}
              </div>
            </div>
          </div>
        </ScaleIn>
      ))}
      <div ref={messagesEndRef} />
    </>
  );
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const { data: chatsData, isLoading: chatsLoading } = useQuery({
    queryKey: ['chats', 'customer'],
    queryFn: async () => {
      const response = await api.get(endpoints.chat.list);
      return response.data.data as ChatsResponse;
    },
  });

  const { data: chatData, isLoading: chatLoading, refetch: refetchChat } = useQuery({
    queryKey: ['chat', id],
    queryFn: async () => {
      const response = await api.get(endpoints.chat.get(id!));
      return response.data.data as { chat: Chat };
    },
    enabled: !!id,
  });

  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => api.post(endpoints.chat.messages(id!), { content }),
    onSuccess: () => {
      setMessage('');
      refetchChat();
    },
    onError: () => toast.error('Failed to send message'),
  });

  const createChatMutation = useMutation({
    mutationFn: () => api.post(endpoints.chat.create, {}),
    onSuccess: (response) => {
      const chatId = response.data.data.chat.id;
      navigate(`/dashboard/chat/${chatId}`);
    },
    onError: () => toast.error('Failed to create chat'),
  });

  useEffect(() => {
    if (!id) return;

    const newSocket = io(socketUrl, {
      auth: { token: localStorage.getItem('vb_access_token') },
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      newSocket.emit('join_chat', id);
    });

    newSocket.on('new_message', (msg: ChatMessage) => {
      queryClient.setQueryData(['chat', id], (old: { chat: Chat } | undefined) => {
        if (!old) return old;
        return {
          ...old,
          chat: {
            ...old.chat,
            messages: [...old.chat.messages, msg],
            status: 'active',
          },
        };
      });
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    });

    newSocket.on('user_typing', ({ userId, isTyping }) => {
      // Could show typing indicator
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [id, queryClient]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatData?.chat.messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending) return;
    sendMessageMutation.mutate(message);
  };

  const handleCreateChat = () => {
    createChatMutation.mutate();
  };

  if (!id) {
    const activeChat = chatsData?.chats.find(c => c.status !== 'closed');

    return (
      <Section size="lg" className="min-h-[calc(100vh-4rem)]">
        <Container>
          <Stack gap={6}>
            <SlideUp>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-display text-display-sm text-text-primary font-bold">Health Advisor</h1>
                  <p className="mt-1 text-body text-text-secondary">Chat with our health advisors for guidance</p>
                </div>
                {activeChat && (
                  <Button asChild variant="primary">
                    <Link to={`/dashboard/chat/${activeChat.id}`}>Continue Chat</Link>
                  </Button>
                )}
              </div>
            </SlideUp>

            <SlideUp delay={0.1}>
              <Card variant="hover" padding="lg">
                {chatsLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-4 border-vital-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : activeChat ? (
                  <Link to={`/dashboard/chat/${activeChat.id}`} className="block">
                    <div className="flex items-center gap-4 p-4 rounded-lg bg-vital-50 dark:bg-vital-900/30 border border-vital-200 dark:border-vital-800">
                      <div className="w-12 h-12 rounded-xl bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                        <MessageSquare className="w-6 h-6 text-vital-600 dark:text-vital-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-text-primary">Active Conversation</h3>
                          <Badge variant={activeChat.status === 'waiting' ? 'warning' : 'success'} dot>
                            {activeChat.status === 'waiting' ? 'Waiting for advisor' : 'Connected'}
                          </Badge>
                        </div>
                        <p className="text-body-sm text-text-secondary">
                          {activeChat.messages.length > 0
                            ? activeChat.messages[activeChat.messages.length - 1].content
                            : 'No messages yet'}
                        </p>
                      </div>
                      <MessageSquare className="w-6 h-6 text-vital-500" />
                    </div>
                  </Link>
                ) : (
                  <div className="text-center py-12">
                    <MessageSquare className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
                    <h3 className="font-display text-heading-lg text-text-primary mb-2">No active conversations</h3>
                    <p className="text-body text-text-secondary mb-6">Start a new chat with a health advisor</p>
                    <Button onClick={handleCreateChat} loading={createChatMutation.isPending} icon={<MessageSquare className="w-4 h-4" />}>
                      Start New Chat
                    </Button>
                  </div>
                )}
              </Card>
            </SlideUp>

            {chatsData && chatsData.chats.length > 0 && (
              <SlideUp delay={0.2}>
                <Card variant="hover" padding="lg">
                  <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-4">Previous Conversations</h2>
                  <div className="space-y-3">
                    {chatsData.chats
                      .filter(c => c.id !== activeChat?.id)
                      .slice(0, 5)
                      .map((chat) => (
                        <Link key={chat.id} to={`/dashboard/chat/${chat.id}`} className="block">
                          <div className="flex items-center gap-4 p-4 rounded-lg bg-navy-50 dark:bg-navy-900/30 hover:bg-navy-100 dark:hover:bg-navy-800/50 transition-colors">
                            <Avatar src={chat.advisor?.avatarUrl} name={chat.advisor?.fullName} size="md" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className="font-medium text-text-primary truncate">
                                  {chat.advisor?.fullName || 'Health Advisor'}
                                </p>
                                <Badge variant={chat.status === 'waiting' ? 'warning' : chat.status === 'active' ? 'success' : 'neutral'} size="sm">
                                  {chat.status}
                                </Badge>
                              </div>
                              <p className="text-body-sm text-text-muted truncate">
                                {chat.messages[chat.messages.length - 1]?.content || 'No messages'}
                              </p>
                            </div>
                            <span className="text-body-xs text-text-muted">{formatTime(chat.updatedAt)}</span>
                          </div>
                        </Link>
                      ))}
                  </div>
                </Card>
              </SlideUp>
            )}
          </Stack>
        </Container>
      </Section>
    );
  }

  const chat = chatData?.chat;

  return (
    <Section size="lg" className="min-h-[calc(100vh-4rem)]">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/chat')}>
                  <X className="w-4 h-4" />
                </Button>
                <div>
                  <h1 className="font-display text-heading-lg text-text-primary font-bold">Health Advisor Chat</h1>
                  <p className="text-body-sm text-text-muted">
                    {chat?.advisor ? `Chatting with ${chat.advisor.fullName}` : 'Waiting for an available advisor...'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={chat?.status === 'waiting' ? 'warning' : chat?.status === 'active' ? 'success' : 'neutral'} dot>
                  {chat?.status === 'waiting' ? 'Waiting' : chat?.status === 'active' ? 'Active' : 'Closed'}
                </Badge>
              </div>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <Card variant="hover" padding="lg" className="flex-1 flex flex-col min-h-[500px]">
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto space-y-4 pr-2" role="log" aria-live="polite">
                {renderMessages({
                  chatLoading,
                  chat,
                  chatsData,
                  messagesContainerRef,
                  messagesEndRef,
                })}
              </div>

              {chat?.status !== 'closed' && (
                <form onSubmit={handleSend} className="mt-4 flex items-center gap-3 pt-4 border-t border-border-light dark:border-border-dark">
                  <Button variant="ghost" size="sm" className="text-text-muted hover:text-vital-600">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="input pr-12"
                      disabled={chat?.status === 'waiting' || isSending}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        type="submit"
                        disabled={!message.trim() || isSending || chat?.status === 'waiting'}
                        className="p-1.5"
                      >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              {chat?.status === 'closed' && (
                <div className="mt-4 p-4 rounded-lg bg-navy-50 dark:bg-navy-900/30 text-center">
                  <p className="text-body text-text-secondary">This conversation has been closed</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => navigate('/dashboard/chat')}>
                    Start New Chat
                  </Button>
                </div>
              )}

              {chat?.status === 'waiting' && (
                <div className="mt-4 p-4 rounded-lg bg-status-warning/10 border border-status-warning/30 text-center">
                  <div className="flex items-center justify-center gap-2 text-status-warning mb-2">
                    <Clock className="w-5 h-5 animate-pulse" />
                    <span className="font-medium">Finding an available advisor...</span>
                  </div>
                  <p className="text-body-sm text-text-muted">Please wait, an advisor will join shortly</p>
                </div>
              )}
            </Card>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}
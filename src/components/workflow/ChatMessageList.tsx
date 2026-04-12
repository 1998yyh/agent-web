// 对话消息列表组件

import React, { useRef, useEffect } from 'react';
import type { ChatMessage } from '../../types';

interface ChatMessageListProps {
  messages: ChatMessage[];
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({ messages }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (messages.length === 0) return null;

  return (
    <div className="py-4 space-y-3">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
        >
          {/* 头像 */}
          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-medium ${
            msg.role === 'agent'
              ? 'bg-purple-100 text-purple-600'
              : 'bg-blue-500 text-white'
          }`}>
            {msg.role === 'agent' ? 'AI' : '你'}
          </div>

          {/* 消息气泡 */}
          <div className={`max-w-[80%] px-3 py-2 rounded-xl text-[13px] leading-relaxed ${
            msg.role === 'user'
              ? 'bg-purple-600 text-white rounded-tr-sm'
              : 'bg-gray-100 text-gray-800 rounded-tl-sm'
          }`}>
            {msg.content}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

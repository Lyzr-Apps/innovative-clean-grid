'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { IoSend, IoChatbubbleEllipses } from 'react-icons/io5'
import { RiRobot2Fill } from 'react-icons/ri'
import { FaUser } from 'react-icons/fa'

const AGENT_ID = '693e6eb99188cfbc911c8a8f'

interface Message {
  id: string
  content: string
  role: 'user' | 'bot'
  timestamp: Date
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <Avatar className="h-8 w-8 bg-slate-200">
        <AvatarFallback className="bg-slate-200">
          <RiRobot2Fill className="h-4 w-4 text-slate-600" />
        </AvatarFallback>
      </Avatar>
      <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <Avatar className={`h-8 w-8 ${isUser ? 'bg-blue-500' : 'bg-slate-200'}`}>
        <AvatarFallback className={isUser ? 'bg-blue-500 text-white' : 'bg-slate-200'}>
          {isUser ? <FaUser className="h-4 w-4" /> : <RiRobot2Fill className="h-4 w-4 text-slate-600" />}
        </AvatarFallback>
      </Avatar>
      <div className={`max-w-[70%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? 'bg-blue-500 text-white rounded-tr-sm'
              : 'bg-slate-100 text-slate-800 rounded-tl-sm'
          }`}
        >
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        </div>
        <p className={`text-xs text-slate-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! How can I help you today? Feel free to ask me anything.',
      role: 'bot',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault()

    const trimmedInput = input.trim()
    if (!trimmedInput || isLoading) return

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      content: trimmedInput,
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmedInput,
          agent_id: AGENT_ID,
          session_id: sessionId
        })
      })

      const data = await response.json()

      const botContent = data.response?.message
        ?? data.response?.content
        ?? data.response?.result
        ?? data.response?.text
        ?? (typeof data.response === 'string' ? data.response : null)
        ?? (data.response?.success === false ? data.raw_response : null)
        ?? data.raw_response
        ?? 'I apologize, but I encountered an issue processing your request. Please try again.'

      const botMessage: Message = {
        id: `bot_${Date.now()}`,
        content: botContent,
        role: 'bot',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        content: 'I apologize, but I encountered a connection error. Please try again.',
        role: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3 shadow-sm">
        <div className="bg-blue-500 p-2 rounded-lg">
          <IoChatbubbleEllipses className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Knowledge Base Assistant</h1>
          <p className="text-sm text-slate-500">Ask me anything</p>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        <ScrollArea className="flex-1 p-6" ref={scrollRef}>
          <div className="space-y-6">
            {messages.map(message => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200">
          <Card className="max-w-4xl mx-auto border-slate-200 shadow-sm">
            <form onSubmit={handleSend} className="flex items-center gap-2 p-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-slate-800 placeholder:text-slate-400"
                maxLength={500}
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 h-10 w-10 rounded-full transition-colors"
              >
                <IoSend className="h-5 w-5" />
              </Button>
            </form>
          </Card>
          <p className="text-center text-xs text-slate-400 mt-2">
            Press Enter to send
          </p>
        </div>
      </div>
    </div>
  )
}

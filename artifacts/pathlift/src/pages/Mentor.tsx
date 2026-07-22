import { useState, useRef, useEffect } from "react"
import { 
  useListConversations, 
  useCreateConversation, 
  useListMessages,
  getListMessagesQueryKey,
  getListConversationsQueryKey
} from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Send, Bot, User, Plus, MessageSquare } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Message } from "@workspace/api-client-react"

export default function Mentor() {
  const [activeId, setActiveId] = useState<number | null>(null)
  const [input, setInput] = useState("")
  const [streamingContent, setStreamingContent] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()

  const { data: conversations } = useListConversations()
  const createMutation = useCreateConversation()

  // Select first conversation if none selected
  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeId) {
      setActiveId(conversations[0].id)
    }
  }, [conversations, activeId])

  const { data: messages, isLoading: messagesLoading } = useListMessages(activeId!, {
    query: { enabled: !!activeId }
  })

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streamingContent])

  const handleNewChat = () => {
    createMutation.mutate({ data: { title: "New Conversation" } }, {
      onSuccess: (newConv) => {
        setActiveId(newConv.id)
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() })
      }
    })
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !activeId || isTyping) return

    const userMsg = input.trim()
    setInput("")
    setIsTyping(true)

    // Optimistically update UI
    const tempUserMessage: Message = {
      id: Date.now(),
      conversationId: activeId,
      role: 'user',
      content: userMsg,
      createdAt: new Date().toISOString()
    }

    queryClient.setQueryData(getListMessagesQueryKey(activeId), (old: Message[] | undefined) => {
      return [...(old || []), tempUserMessage]
    })

    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/conversations/${activeId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMsg }),
      })

      if (!res.body) throw new Error("No response body")

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      
      let done = false
      let fullContent = ""

      while (!done) {
        const { value, done: doneReading } = await reader.read()
        done = doneReading
        if (value) {
          const chunk = decoder.decode(value)
          const lines = chunk.split("\n")
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6)
              fullContent += data
              setStreamingContent(fullContent)
            }
          }
        }
      }
      
      setStreamingContent("")
      setIsTyping(false)
      
      // Invalidate to get the saved messages
      queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey(activeId) })
      queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() })

    } catch (err) {
      console.error("Failed to send message", err)
      setIsTyping(false)
      setStreamingContent("")
    }
  }

  return (
    <div className="flex h-full w-full absolute inset-0 overflow-hidden bg-background">
      {/* Sidebar for conversations */}
      <div className="w-80 border-r flex flex-col bg-card shrink-0 hidden md:flex">
        <div className="p-6 border-b">
          <Button onClick={handleNewChat} className="w-full gap-2" variant="outline">
            <Plus className="h-4 w-4" /> New Conversation
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {conversations?.map(conv => (
              <button
                key={conv.id}
                onClick={() => setActiveId(conv.id)}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-xl flex flex-col gap-1 transition-colors",
                  activeId === conv.id 
                    ? "bg-primary text-primary-foreground" 
                    : "hover:bg-muted text-foreground"
                )}
              >
                <span className="font-medium line-clamp-1">{conv.title}</span>
                <span className={cn("text-xs", activeId === conv.id ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {conv.messageCount} messages
                </span>
              </button>
            ))}
            {conversations?.length === 0 && (
              <div className="text-center p-4 text-muted-foreground text-sm">
                No conversations yet. Start one!
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-background relative">
        {activeId ? (
          <>
            {/* Messages Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 pb-32 scroll-smooth"
            >
              {messages?.map(msg => (
                <div 
                  key={msg.id} 
                  className={cn(
                    "flex gap-4 max-w-3xl",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'user' ? "bg-muted text-muted-foreground" : "bg-primary/20 text-primary"
                  )}>
                    {msg.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                  </div>
                  <div className={cn(
                    "rounded-2xl px-6 py-4 text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "bg-card border shadow-sm rounded-tl-sm"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {isTyping && streamingContent && (
                 <div className="flex gap-4 max-w-3xl">
                 <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
                   <Bot className="h-5 w-5" />
                 </div>
                 <div className="rounded-2xl px-6 py-4 text-sm leading-relaxed bg-card border shadow-sm rounded-tl-sm whitespace-pre-wrap">
                   {streamingContent}
                   <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle" />
                 </div>
               </div>
              )}

              {isTyping && !streamingContent && (
                <div className="flex gap-4 max-w-3xl">
                  <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div className="rounded-2xl px-6 py-4 bg-card border shadow-sm rounded-tl-sm flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}

              {!messagesLoading && messages?.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto pt-20">
                  <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center">
                    <MessageSquare className="h-10 w-10 text-secondary" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold">Your AI mentor is ready.</h3>
                  <p className="text-muted-foreground">
                    Ask for advice on scholarships, how to prepare for an interview, or just talk through your options.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-4">
                    {["How do I write a cover letter?", "What scholarships am I eligible for?", "I feel overwhelmed."].map(suggestion => (
                      <Badge 
                        key={suggestion} 
                        variant="secondary" 
                        className="cursor-pointer hover:bg-secondary/20 py-2 px-4 font-medium"
                        onClick={() => setInput(suggestion)}
                      >
                        {suggestion}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-8 bg-gradient-to-t from-background via-background to-transparent pt-10 pointer-events-none">
              <form onSubmit={handleSend} className="max-w-3xl mx-auto relative pointer-events-auto">
                <Input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Ask your mentor anything..."
                  className="pr-14 h-14 rounded-full shadow-lg border-card-border bg-card"
                  disabled={isTyping}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="absolute right-1.5 top-1.5 h-11 w-11 rounded-full"
                  disabled={!input.trim() || isTyping}
                >
                  <Send className="h-5 w-5" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
            <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
            <p>Select a conversation from the sidebar or start a new one.</p>
            <Button onClick={handleNewChat} className="mt-4 md:hidden">Start New Chat</Button>
          </div>
        )}
      </div>
    </div>
  )
}

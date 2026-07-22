import { useState } from "react"
import { 
  useListCommunityPosts, 
  useCreateCommunityPost,
  useReactToCommunityPost,
  useGetCommunityPost,
  getListCommunityPostsQueryKey
} from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, MessageCircle, Share2, Plus } from "lucide-react"

export default function Community() {
  const [category, setCategory] = useState("All")
  const [isPostOpen, setIsPostOpen] = useState(false)
  const [newPost, setNewPost] = useState({ title: "", content: "", category: "General" })
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null)
  
  const queryClient = useQueryClient()

  const { data: posts, isLoading } = useListCommunityPosts(
    { category: category !== "All" ? category : undefined }
  )

  const { data: selectedPost } = useGetCommunityPost(selectedPostId!, {
    query: { enabled: !!selectedPostId }
  })

  const createPost = useCreateCommunityPost()
  const reactToPost = useReactToCommunityPost()

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault()
    createPost.mutate(
      { data: { ...newPost, authorName: "Anonymous User" } },
      {
        onSuccess: () => {
          setIsPostOpen(false)
          setNewPost({ title: "", content: "", category: "General" })
          queryClient.invalidateQueries({ queryKey: getListCommunityPostsQueryKey() })
        }
      }
    )
  }

  const handleReact = (id: number) => {
    reactToPost.mutate(
      { id, data: { emoji: "❤️" } },
      {
        onSuccess: () => {
          // Optimistic update could go here, or just invalidate
          queryClient.invalidateQueries({ queryKey: getListCommunityPostsQueryKey() })
        }
      }
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-end gap-4">
        <div className="space-y-2">
          <h1 className="font-serif text-4xl font-bold text-foreground">Community</h1>
          <p className="text-lg text-muted-foreground">
            You are not alone. Connect, share, and grow with peers.
          </p>
        </div>
        
        <Dialog open={isPostOpen} onOpenChange={setIsPostOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-full shadow-md shrink-0">
              <Plus className="mr-2 h-5 w-5" /> Share Something
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a Post</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreatePost} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input 
                  placeholder="What's on your mind?" 
                  value={newPost.title}
                  onChange={e => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select 
                  className="flex h-12 w-full rounded-xl border border-input bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={newPost.category}
                  onChange={e => setNewPost(prev => ({ ...prev, category: e.target.value }))}
                >
                  <option>General</option>
                  <option>Advice</option>
                  <option>Wins</option>
                  <option>Questions</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea 
                  placeholder="Share your experience or ask a question..." 
                  value={newPost.content}
                  onChange={e => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                  required
                  className="min-h-[150px]"
                />
              </div>
              <Button type="submit" className="w-full" disabled={createPost.isPending}>
                {createPost.isPending ? "Posting..." : "Post to Community"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={category} onValueChange={setCategory}>
        <TabsList className="bg-transparent justify-start gap-2">
          {["All", "General", "Advice", "Wins", "Questions"].map(cat => (
            <TabsTrigger 
              key={cat} 
              value={cat}
              className="rounded-full data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground border"
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="space-y-6">
        {isLoading ? (
          [1,2,3].map(i => <Card key={i} className="h-40 animate-pulse bg-muted border-transparent" />)
        ) : posts?.length === 0 ? (
          <div className="text-center p-12 border-2 border-dashed rounded-3xl">
            <h3 className="text-xl font-bold mb-2">No posts yet</h3>
            <p className="text-muted-foreground">Be the first to share something in this category.</p>
          </div>
        ) : (
          posts?.map(post => (
            <Card key={post.id} className="overflow-hidden hover:border-primary/30 transition-colors">
              <CardHeader 
                className="flex flex-row items-center gap-4 pb-2 cursor-pointer"
                onClick={() => setSelectedPostId(post.id)}
              >
                <Avatar>
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {post.authorName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-sm">{post.authorName}</p>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {post.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-serif font-bold text-xl mb-2">{post.title}</h3>
                <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
                  {post.content}
                </p>
              </CardContent>
              <CardFooter className="border-t bg-muted/20 px-6 py-3 flex gap-6">
                <button 
                  onClick={() => handleReact(post.id)}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors group"
                >
                  <Heart className="h-4 w-4 group-hover:fill-destructive" />
                  <span>{post.reactions}</span>
                </button>
                <button 
                  onClick={() => setSelectedPostId(post.id)}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Reply</span>
                </button>
                <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors ml-auto">
                  <Share2 className="h-4 w-4" />
                </button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      <Dialog open={!!selectedPostId} onOpenChange={(open) => !open && setSelectedPostId(null)}>
        <DialogContent>
          {selectedPost ? (
            <>
              <DialogHeader>
                <DialogTitle>{selectedPost.title}</DialogTitle>
                <div className="text-sm text-muted-foreground">
                  By {selectedPost.authorName} in {selectedPost.category}
                </div>
              </DialogHeader>
              <div className="py-4">
                <p className="whitespace-pre-wrap leading-relaxed">{selectedPost.content}</p>
              </div>
              <div className="pt-4 border-t flex gap-4">
                <button 
                  onClick={() => handleReact(selectedPost.id)}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors group"
                >
                  <Heart className="h-5 w-5 group-hover:fill-destructive" />
                  <span>{selectedPost.reactions}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="h-32 flex items-center justify-center animate-pulse">Loading...</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

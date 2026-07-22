import { useState } from "react"
import { 
  useListOpportunities, 
  useListOpportunityCategories, 
  useGetOpportunity,
  useSaveOpportunity,
  useUnsaveOpportunity,
  getListOpportunitiesQueryKey
} from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Bookmark, BookmarkCheck, Calendar, Globe, ExternalLink, ArrowRight } from "lucide-react"

export default function Opportunities() {
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")
  const [selectedOppId, setSelectedOppId] = useState<number | null>(null)

  const queryClient = useQueryClient()

  // Simulate debounce
  useState(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  const { data: categories } = useListOpportunityCategories()
  const { data: opportunities, isLoading } = useListOpportunities({ 
    search: debouncedSearch || undefined,
    category: selectedCategory !== "All" ? selectedCategory : undefined
  })

  const { data: selectedOpp } = useGetOpportunity(selectedOppId!, { 
    query: { enabled: !!selectedOppId }
  })

  const saveMutation = useSaveOpportunity()
  const unsaveMutation = useUnsaveOpportunity()

  const handleToggleSave = (e: React.MouseEvent, oppId: number, currentlySaved: boolean) => {
    e.stopPropagation()
    const action = currentlySaved ? unsaveMutation : saveMutation
    action.mutate({ id: oppId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpportunitiesQueryKey() })
      }
    })
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 flex flex-col h-full">
      <div className="space-y-2">
        <h1 className="font-serif text-4xl font-bold text-foreground">Opportunities</h1>
        <p className="text-lg text-muted-foreground">
          Discover scholarships, programs, and paths hand-picked for your background.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search programs, scholarships..." 
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {categories && (
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="bg-transparent justify-start gap-2 h-auto flex-wrap">
            <TabsTrigger 
              value="All"
              className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border"
            >
              All
            </TabsTrigger>
            {categories.map(cat => (
              <TabsTrigger 
                key={cat.name} 
                value={cat.name}
                className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border"
              >
                {cat.icon} {cat.name} <span className="ml-2 opacity-70 text-xs">({cat.count})</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-muted rounded-2xl"></div>)}
        </div>
      ) : opportunities?.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-3xl">
          <div className="bg-muted p-4 rounded-full mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-serif text-2xl font-bold mb-2">No opportunities found</h3>
          <p className="text-muted-foreground max-w-md">
            We couldn't find any matches for your current filters. Try adjusting your search or check back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          {opportunities?.map(opp => (
            <Card 
              key={opp.id} 
              className="flex flex-col cursor-pointer group hover:border-primary/50 transition-colors"
              onClick={() => setSelectedOppId(opp.id)}
            >
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <Badge variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20">
                    {opp.category}
                  </Badge>
                  <button 
                    onClick={(e) => handleToggleSave(e, opp.id, opp.saved)}
                    className="text-muted-foreground hover:text-primary transition-colors p-1"
                  >
                    {opp.saved ? <BookmarkCheck className="h-5 w-5 text-primary fill-primary/20" /> : <Bookmark className="h-5 w-5" />}
                  </button>
                </div>
                
                <h3 className="font-bold text-xl mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                  {opp.title}
                </h3>
                
                <p className="text-sm text-muted-foreground mb-6 line-clamp-3 flex-1">
                  {opp.description}
                </p>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <Globe className="mr-2 h-4 w-4" /> {opp.provider}
                  </div>
                  {opp.deadline && (
                    <div className="flex items-center text-primary font-medium">
                      <Calendar className="mr-2 h-4 w-4" /> Deadline: {opp.deadline}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedOppId} onOpenChange={(open) => !open && setSelectedOppId(null)}>
        <DialogContent className="max-w-2xl">
          {selectedOpp ? (
            <>
              <DialogHeader className="mb-4">
                <div className="flex justify-between items-start gap-4">
                  <Badge variant="secondary" className="bg-secondary/10 text-secondary mb-2">
                    {selectedOpp.category}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={(e) => handleToggleSave(e as any, selectedOpp.id, selectedOpp.saved)}
                  >
                    {selectedOpp.saved ? <BookmarkCheck className="h-6 w-6 text-primary fill-primary/20" /> : <Bookmark className="h-6 w-6" />}
                  </Button>
                </div>
                <DialogTitle className="text-3xl">{selectedOpp.title}</DialogTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                  <span className="flex items-center"><Globe className="mr-1 h-4 w-4"/> {selectedOpp.provider}</span>
                  {selectedOpp.deadline && (
                    <span className="flex items-center text-primary font-medium">
                      <Calendar className="mr-1 h-4 w-4"/> {selectedOpp.deadline}
                    </span>
                  )}
                </div>
              </DialogHeader>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-lg mb-2 font-serif">About this opportunity</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedOpp.description}
                  </p>
                </div>

                <div className="bg-muted p-4 rounded-xl space-y-2">
                  <h4 className="font-semibold font-serif">Eligibility</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedOpp.eligibility}
                  </p>
                </div>

                {selectedOpp.tags && selectedOpp.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedOpp.tags.map(tag => (
                      <Badge key={tag} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                )}
              </div>

              <DialogFooter className="mt-6">
                <Button 
                  className="w-full sm:w-auto" 
                  size="lg"
                  onClick={() => selectedOpp.applicationUrl ? window.open(selectedOpp.applicationUrl, '_blank') : null}
                  disabled={!selectedOpp.applicationUrl}
                >
                  {selectedOpp.applicationUrl ? (
                    <>Apply Now <ExternalLink className="ml-2 h-4 w-4" /></>
                  ) : "Application Not Available"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="h-96 flex items-center justify-center animate-pulse">
              Loading details...
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

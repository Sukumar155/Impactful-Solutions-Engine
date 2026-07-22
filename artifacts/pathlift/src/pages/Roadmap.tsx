import { useGetRoadmap, useUpdateMilestone, useCreateMilestone, getGetRoadmapQueryKey } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Circle, Clock, Map as MapIcon, ArrowRight, Check, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"

export default function Roadmap() {
  const { data: roadmap, isLoading } = useGetRoadmap()
  const updateMilestone = useUpdateMilestone()
  const createMilestone = useCreateMilestone()
  const queryClient = useQueryClient()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [newMilestone, setNewMilestone] = useState({ title: "", description: "", category: "Custom" })

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault()
    createMilestone.mutate({ data: newMilestone }, {
      onSuccess: () => {
        setIsAddOpen(false)
        setNewMilestone({ title: "", description: "", category: "Custom" })
        queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey() })
      }
    })
  }

  if (isLoading) {
    return <div className="p-8 max-w-4xl mx-auto animate-pulse h-screen bg-muted/50 rounded-xl m-8"></div>
  }

  if (!roadmap || roadmap.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto flex flex-col items-center justify-center h-[80vh] text-center space-y-4">
        <div className="bg-primary/10 p-6 rounded-full">
          <MapIcon className="h-12 w-12 text-primary" />
        </div>
        <h2 className="font-serif text-3xl font-bold">Your roadmap is empty.</h2>
        <p className="text-muted-foreground max-w-md text-lg">
          Complete your profile and talk to your mentor to generate a personalized step-by-step life roadmap.
        </p>
      </div>
    )
  }

  // Group by phase
  const phases = roadmap.reduce((acc, step) => {
    if (!acc[step.phase]) acc[step.phase] = []
    acc[step.phase].push(step)
    return acc
  }, {} as Record<number, typeof roadmap>)

  const handleToggleStep = (stepId: number, currentCompleted: boolean) => {
    updateMilestone.mutate(
      { data: { completed: !currentCompleted }, id: stepId as any }, // Assuming roadmap id matches milestone id for demo
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetRoadmapQueryKey() })
        }
      }
    )
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12 pb-20">
      <div className="space-y-4 text-center flex flex-col items-center">
        <h1 className="font-serif text-5xl font-bold text-foreground">Your Path Forward</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
          A step-by-step guide tailored to your goals. Take it one phase at a time.
        </p>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="rounded-full shadow-sm mt-2">
              <Plus className="mr-2 h-4 w-4" /> Add Custom Milestone
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Custom Milestone</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateMilestone} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input 
                  value={newMilestone.title}
                  onChange={(e) => setNewMilestone(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea 
                  value={newMilestone.description}
                  onChange={(e) => setNewMilestone(prev => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={createMilestone.isPending}>
                {createMilestone.isPending ? "Adding..." : "Add Milestone"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-16 relative">
        {/* Continuous line connecting phases */}
        <div className="absolute left-8 top-0 bottom-0 w-1 bg-border rounded-full hidden md:block" />

        {Object.entries(phases).map(([phaseStr, steps]) => {
          const phase = parseInt(phaseStr)
          const allCompleted = steps.every(s => s.completed)
          const someCompleted = steps.some(s => s.completed)
          
          return (
            <div key={phase} className="relative z-10 md:pl-20">
              {/* Phase node */}
              <div className="hidden md:flex absolute left-[-0.3rem] top-0 w-16 h-16 bg-background items-center justify-center">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-4 shadow-sm transition-colors",
                  allCompleted ? "bg-primary border-primary text-primary-foreground" 
                    : someCompleted ? "bg-background border-primary text-primary" 
                    : "bg-background border-border text-muted-foreground"
                )}>
                  {allCompleted ? <Check className="h-5 w-5" /> : <span className="font-bold">{phase}</span>}
                </div>
              </div>

              <div className="mb-6 flex items-center gap-4 md:hidden">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-4",
                  allCompleted ? "bg-primary border-primary text-primary-foreground" : "bg-background border-primary text-primary"
                )}>
                  {allCompleted ? <Check className="h-5 w-5" /> : <span className="font-bold">{phase}</span>}
                </div>
                <h2 className="font-serif text-3xl font-bold">Phase {phase}</h2>
              </div>
              <h2 className="hidden md:block font-serif text-3xl font-bold mb-6">Phase {phase}</h2>

              <div className="space-y-4">
                {steps.map(step => (
                  <Card 
                    key={step.id} 
                    className={cn(
                      "transition-all duration-300 relative overflow-hidden group",
                      step.completed ? "bg-muted/50 border-transparent opacity-80" : "hover:border-primary/40 hover:shadow-md"
                    )}
                  >
                    {step.completed && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
                    )}
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <button 
                          onClick={() => handleToggleStep(step.id, step.completed)}
                          className="mt-1 shrink-0 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                        >
                          {step.completed ? (
                            <CheckCircle2 className="h-8 w-8 text-primary" />
                          ) : (
                            <Circle className="h-8 w-8 stroke-[1.5]" />
                          )}
                        </button>
                        
                        <div className="space-y-3 flex-1">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                            <h3 className={cn(
                              "font-bold text-xl",
                              step.completed ? "line-through text-muted-foreground" : ""
                            )}>
                              {step.title}
                            </h3>
                            <Badge variant="outline" className="bg-background w-fit whitespace-nowrap text-xs">
                              <Clock className="mr-1 h-3 w-3" /> {step.estimatedDays} days
                            </Badge>
                          </div>
                          
                          <p className={cn(
                            "text-muted-foreground leading-relaxed",
                            step.completed && "opacity-70"
                          )}>
                            {step.description}
                          </p>

                          {step.resources && step.resources.length > 0 && !step.completed && (
                            <div className="pt-3 flex flex-wrap gap-2">
                              {step.resources.map((res, i) => (
                                <Badge key={i} variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20">
                                  {res}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

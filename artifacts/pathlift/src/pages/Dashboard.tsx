import { useGetDashboard, useGetMyProfile, useListRecommendedOpportunities, useListMilestones } from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Link } from "wouter"
import { ArrowRight, Bookmark, CheckCircle2, MessageSquare, Trophy, Clock } from "lucide-react"
import { format } from "date-fns"

export default function Dashboard() {
  const { data: profile, isLoading: profileLoading } = useGetMyProfile()
  const { data: dashboard, isLoading: dashboardLoading } = useGetDashboard()
  const { data: recommendedOpportunities, isLoading: oppsLoading } = useListRecommendedOpportunities()
  const { data: milestones, isLoading: milestonesLoading } = useListMilestones()

  if (profileLoading || dashboardLoading || oppsLoading || milestonesLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-8 animate-pulse">
        <div className="h-12 bg-muted rounded-xl w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-muted rounded-2xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-96 bg-muted rounded-2xl"></div>
          <div className="h-96 bg-muted rounded-2xl"></div>
        </div>
      </div>
    )
  }

  if (!dashboard || !profile) return null

  const progressPercentage = dashboard.totalMilestones > 0 
    ? Math.round((dashboard.milestonesCompleted / dashboard.totalMilestones) * 100) 
    : 0

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10">
      {/* Header */}
      <div>
        <h1 className="font-serif text-4xl font-bold text-foreground">
          Good morning, {profile.name}.
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          Ready to take another step forward? We've found some new doors for you.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-primary text-primary-foreground border-transparent">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium opacity-80">Milestones Reached</p>
              <p className="font-serif text-3xl font-bold">{dashboard.milestonesCompleted}</p>
            </div>
            <Trophy className="h-10 w-10 opacity-50" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Opportunities Saved</p>
              <p className="font-serif text-3xl font-bold">{dashboard.opportunitiesSaved}</p>
            </div>
            <Bookmark className="h-10 w-10 text-primary opacity-50" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Conversations Started</p>
              <p className="font-serif text-3xl font-bold">{dashboard.conversationsStarted}</p>
            </div>
            <MessageSquare className="h-10 w-10 text-secondary opacity-50" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <p className="text-sm font-medium text-muted-foreground">Overall Progress</p>
                <p className="font-serif text-xl font-bold">{progressPercentage}%</p>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recommended Opportunities */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">Recommended for You</h2>
            <Link href="/opportunities" className="text-primary font-medium text-sm flex items-center hover:underline">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          
          <div className="space-y-4">
            {recommendedOpportunities && recommendedOpportunities.length > 0 ? (
              recommendedOpportunities.slice(0, 3).map(opp => (
                <Card key={opp.id} className="group hover:border-primary/50 transition-colors">
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-2">
                        <Badge variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20 font-medium">
                          {opp.category}
                        </Badge>
                        <h3 className="font-bold text-lg group-hover:text-primary transition-colors line-clamp-1">{opp.title}</h3>
                        <p className="text-sm text-muted-foreground">{opp.provider}</p>
                      </div>
                      <Link href={`/opportunities?id=${opp.id}`} className="shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-xl hover:bg-accent hover:text-accent-foreground transition-colors">
                        <ArrowRight className="h-5 w-5" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center text-muted-foreground">
                  No opportunities recommended yet.
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Recent Milestones */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">Your Next Steps</h2>
            <Link href="/roadmap" className="text-primary font-medium text-sm flex items-center hover:underline">
              View roadmap <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <Card>
            <CardContent className="p-0">
              {milestones && milestones.length > 0 ? (
                <div className="divide-y divide-border">
                  {milestones.slice(0, 4).map(milestone => (
                    <div key={milestone.id} className="p-5 flex items-start gap-4 hover:bg-muted/50 transition-colors">
                      <div className="mt-0.5">
                        {milestone.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className={milestone.completed ? "font-medium line-through text-muted-foreground" : "font-medium"}>
                          {milestone.title}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {milestone.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  You haven't set any milestones yet. Head to your Roadmap.
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card className="bg-secondary text-secondary-foreground border-transparent">
            <CardContent className="p-6 flex gap-4 items-start">
              <div className="bg-white/10 p-3 rounded-xl shrink-0">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-lg font-bold">Need guidance?</h3>
                <p className="text-sm text-secondary-foreground/80">
                  Your AI mentor is ready to help you plan your next move or just listen if you're feeling stuck.
                </p>
                <div className="pt-2">
                  <Link href="/mentor" className="inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium h-12 px-6 py-2 border border-secondary-foreground/20 text-white hover:bg-white/10 transition-colors">
                    Start a chat
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

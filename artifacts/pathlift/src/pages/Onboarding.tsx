import { useState } from "react"
import { useLocation } from "wouter"
import { motion, AnimatePresence } from "framer-motion"
import { useUpdateMyProfile } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Sun, ArrowRight, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

const ONBOARDING_STEPS = [
  { id: "intro", title: "Welcome to PathLift" },
  { id: "basics", title: "Let's get to know you" },
  { id: "background", title: "Your background" },
  { id: "goals", title: "Your dreams" }
]

export default function Onboarding() {
  const [, setLocation] = useLocation()
  const [step, setStep] = useState(0)
  
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    location: "",
    educationLevel: "",
    background: "",
    goals: "",
    interests: ""
  })

  const updateProfile = useUpdateMyProfile()

  const handleNext = () => {
    if (step < ONBOARDING_STEPS.length - 1) {
      setStep(s => s + 1)
    } else {
      updateProfile.mutate(
        { 
          data: { 
            ...formData, 
            age: formData.age ? parseInt(formData.age) : undefined,
            interests: formData.interests.split(',').map(s => s.trim()).filter(Boolean),
            onboardingComplete: true 
          } 
        },
        {
          onSuccess: () => {
            setLocation("/dashboard")
          }
        }
      )
    }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-6 relative overflow-hidden bg-background">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg z-10 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-card border border-card-border p-8 rounded-3xl shadow-xl shadow-primary/5"
          >
            {step === 0 && (
              <div className="text-center space-y-6">
                <div className="mx-auto bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mb-4">
                  <Sun className="h-10 w-10 text-primary" />
                </div>
                <h1 className="font-serif text-4xl font-bold text-card-foreground">Welcome to PathLift.</h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  We're your quiet companion, holding the door open to opportunities you deserve. Let's map out your next steps together.
                </p>
                <div className="pt-4">
                  <Button size="lg" className="w-full text-lg" onClick={handleNext}>
                    Begin your journey <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-card-foreground">Let's start with the basics.</h2>
                  <p className="text-muted-foreground mt-2">What should we call you?</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-card-foreground">Preferred Name</label>
                    <Input 
                      placeholder="e.g. Jordan" 
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      autoFocus
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-card-foreground">Age</label>
                      <Input 
                        type="number" 
                        placeholder="e.g. 19" 
                        value={formData.age}
                        onChange={e => setFormData({ ...formData, age: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-card-foreground">Location</label>
                      <Input 
                        placeholder="City, State" 
                        value={formData.location}
                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="pt-4 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(0)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button onClick={handleNext} disabled={!formData.name}>
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-card-foreground">Where are you coming from?</h2>
                  <p className="text-muted-foreground mt-2">Your context helps us find the right paths.</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-card-foreground">Current Education Level</label>
                    <Input 
                      placeholder="e.g. High School Senior, Some College, None" 
                      value={formData.educationLevel}
                      onChange={e => setFormData({ ...formData, educationLevel: e.target.value })}
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-card-foreground">A bit about your background</label>
                    <Textarea 
                      placeholder="Feel free to share any challenges you're facing or what your life looks like right now. We use this to find specialized support." 
                      value={formData.background}
                      onChange={e => setFormData({ ...formData, background: e.target.value })}
                      className="min-h-[120px]"
                    />
                  </div>
                </div>
                <div className="pt-4 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button onClick={handleNext}>
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-card-foreground">What are you aiming for?</h2>
                  <p className="text-muted-foreground mt-2">No dream is too big or too small.</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-card-foreground">Your Goals</label>
                    <Textarea 
                      placeholder="e.g. I want to get a scholarship for design school, or I want to find a stable tech apprenticeship." 
                      value={formData.goals}
                      onChange={e => setFormData({ ...formData, goals: e.target.value })}
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-card-foreground">Interests & Hobbies</label>
                    <Input 
                      placeholder="e.g. coding, art, community organizing (comma separated)" 
                      value={formData.interests}
                      onChange={e => setFormData({ ...formData, interests: e.target.value })}
                    />
                  </div>
                </div>
                <div className="pt-4 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(2)}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button 
                    onClick={handleNext} 
                    disabled={updateProfile.isPending}
                    className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  >
                    {updateProfile.isPending ? "Saving..." : "Start My Journey"} 
                    {!updateProfile.isPending && <ArrowRight className="ml-2 h-4 w-4" />}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Progress indicator */}
        <div className="mt-8 flex justify-center gap-2">
          {ONBOARDING_STEPS.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "h-1.5 rounded-full transition-all duration-300", 
                i === step ? "w-8 bg-primary" : i < step ? "w-4 bg-primary/40" : "w-4 bg-border"
              )} 
            />
          ))}
        </div>
      </div>
    </div>
  )
}

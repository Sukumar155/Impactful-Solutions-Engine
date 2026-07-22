import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { useGetMyProfile, useUpdateMyProfile, getGetMyProfileQueryKey } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useToast } from "@/components/ui/use-toast"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { User, ShieldCheck } from "lucide-react"

export default function Profile() {
  const { data: profile, isLoading } = useGetMyProfile()
  const updateProfile = useUpdateMyProfile()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const form = useForm({
    defaultValues: {
      name: "",
      age: "",
      location: "",
      educationLevel: "",
      background: "",
      goals: "",
      interests: "",
      skills: ""
    }
  })

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name || "",
        age: profile.age ? String(profile.age) : "",
        location: profile.location || "",
        educationLevel: profile.educationLevel || "",
        background: profile.background || "",
        goals: profile.goals || "",
        interests: profile.interests?.join(", ") || "",
        skills: profile.skills?.join(", ") || ""
      })
    }
  }, [profile, form])

  const onSubmit = (values: any) => {
    updateProfile.mutate(
      {
        data: {
          ...values,
          age: values.age ? parseInt(values.age) : undefined,
          interests: values.interests.split(',').map((s: string) => s.trim()).filter(Boolean),
          skills: values.skills.split(',').map((s: string) => s.trim()).filter(Boolean),
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMyProfileQueryKey() })
          toast({
            title: "Profile updated",
            description: "Your changes have been saved successfully.",
          })
        }
      }
    )
  }

  if (isLoading) {
    return <div className="p-8 max-w-3xl mx-auto animate-pulse h-screen bg-muted/50 rounded-xl m-8"></div>
  }

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-6">
        <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
          <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-serif">
            {profile?.name?.charAt(0) || "U"}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-serif text-4xl font-bold text-foreground">{profile?.name}</h1>
          <p className="text-muted-foreground flex items-center gap-1 mt-1">
            <ShieldCheck className="h-4 w-4 text-primary" /> Profile secured
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Update your details so we can find the best opportunities for you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="educationLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Education Level</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="background"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Background & Story</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="min-h-[100px]" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="goals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Goals</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="min-h-[100px]" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="interests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Interests (comma separated)</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="skills"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skills (comma separated)</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={updateProfile.isPending}>
                  {updateProfile.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

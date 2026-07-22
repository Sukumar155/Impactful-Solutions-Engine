import { Router } from "express";
import { db } from "@workspace/db";
import {
  opportunitiesTable,
  savedOpportunitiesTable,
  conversationsTable,
  communityPostsTable,
  milestonesTable,
  profilesTable,
} from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

function formatOpp(opp: typeof opportunitiesTable.$inferSelect, savedIds: Set<number>) {
  return {
    ...opp,
    saved: savedIds.has(opp.id),
    deadline: opp.deadline ?? null,
    applicationUrl: opp.applicationUrl ?? null,
    createdAt: opp.createdAt.toISOString(),
  };
}

// GET /dashboard
router.get("/dashboard", async (req, res) => {
  const [
    savedRows,
    milestones,
    conversations,
    communityPosts,
    recentOpps,
    profile,
  ] = await Promise.all([
    db.select().from(savedOpportunitiesTable),
    db.select().from(milestonesTable).orderBy(milestonesTable.createdAt),
    db.select({ count: count() }).from(conversationsTable),
    db.select({ count: count() }).from(communityPostsTable),
    db.select().from(opportunitiesTable).limit(4),
    db.query.profilesTable.findFirst(),
  ]);

  const savedIds = new Set(savedRows.map((s) => s.opportunityId));
  const completed = milestones.filter((m) => m.completed);

  const profileComplete = !!(
    profile?.name && profile?.goals && profile?.skills?.length && profile?.interests?.length
  );

  res.json({
    opportunitiesSaved: savedRows.length,
    milestonesCompleted: completed.length,
    totalMilestones: milestones.length,
    conversationsStarted: Number(conversations[0]?.count || 0),
    communityPostsCount: Number(communityPosts[0]?.count || 0),
    recentOpportunities: recentOpps.map((o) => formatOpp(o, savedIds)),
    recentMilestones: milestones.slice(-3).map((m) => ({
      ...m,
      completedAt: m.completedAt ? m.completedAt.toISOString() : null,
      createdAt: m.createdAt.toISOString(),
    })),
    profileComplete,
  });
});

// GET /roadmap — personalized learning roadmap
router.get("/roadmap", async (req, res) => {
  const profile = await db.query.profilesTable.findFirst();
  const milestones = await db.select().from(milestonesTable);
  const completedTitles = new Set(milestones.filter((m) => m.completed).map((m) => m.title));

  const roadmap = [
    // Phase 1 — Foundation
    {
      id: 1, phase: 1, title: "Create Your Profile", description: "Tell us about yourself — your background, goals, and interests so we can personalize your journey.", category: "Getting Started", estimatedDays: 1, resources: ["profile-guide.pdf"], completed: completedTitles.has("Create Your Profile"),
    },
    {
      id: 2, phase: 1, title: "Explore Opportunities", description: "Browse and save 3 opportunities that match your goals.", category: "Exploration", estimatedDays: 3, resources: ["scholarship-guide.pdf"], completed: completedTitles.has("Explore Opportunities"),
    },
    {
      id: 3, phase: 1, title: "Meet Your AI Mentor", description: "Start your first conversation with your AI Life Coach to create a personalized plan.", category: "Mentorship", estimatedDays: 1, resources: [], completed: completedTitles.has("Meet Your AI Mentor"),
    },
    // Phase 2 — Skills
    {
      id: 4, phase: 2, title: "Identify Your Core Skills", description: "Work with your AI mentor to identify your strongest skills and areas to develop.", category: "Skill Development", estimatedDays: 7, resources: ["skill-assessment.pdf"], completed: completedTitles.has("Identify Your Core Skills"),
    },
    {
      id: 5, phase: 2, title: "Enroll in a Free Course", description: "Find and enroll in a free online course relevant to your goals.", category: "Learning", estimatedDays: 14, resources: ["free-courses.pdf"], completed: completedTitles.has("Enroll in a Free Course"),
    },
    {
      id: 6, phase: 2, title: "Build Your Digital Presence", description: "Create a simple online profile to showcase your learning and achievements.", category: "Digital Literacy", estimatedDays: 5, resources: [], completed: completedTitles.has("Build Your Digital Presence"),
    },
    // Phase 3 — Application
    {
      id: 7, phase: 3, title: "Apply to One Opportunity", description: "Choose your best-fit opportunity and submit a complete application.", category: "Applications", estimatedDays: 14, resources: ["application-guide.pdf"], completed: completedTitles.has("Apply to One Opportunity"),
    },
    {
      id: 8, phase: 3, title: "Connect with Community", description: "Share your experience in the community and connect with peers on similar journeys.", category: "Community", estimatedDays: 3, resources: [], completed: completedTitles.has("Connect with Community"),
    },
    // Phase 4 — Growth
    {
      id: 9, phase: 4, title: "Mentor Someone Else", description: "Share what you've learned by helping a community member who is just starting.", category: "Leadership", estimatedDays: 7, resources: [], completed: completedTitles.has("Mentor Someone Else"),
    },
    {
      id: 10, phase: 4, title: "Set Your Next Goal", description: "With your AI mentor, plan your next 3-month milestone and continue growing.", category: "Planning", estimatedDays: 2, resources: [], completed: completedTitles.has("Set Your Next Goal"),
    },
  ];

  res.json(roadmap);
});

export default router;

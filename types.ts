export interface SkillTeach {
  name: string;
  category: string;
  level: string;
  description?: string;
}

export interface SkillLearn {
  name: string;
  category: string;
  level: string;
  goal?: string;
}

export interface Achievement {
  id: string;
  title: string;
  issuer: string;
  date: string;
  type: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  tags: string[];
  link?: string;
}

export interface PublicUser {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  branch: string;
  year: string;
  college: string;
  role: 'student' | 'admin';
  mentorEnabled?: boolean;
  experienceLevel?: string;
  availability?: string;
  helpCredits?: number;
}

export interface User extends PublicUser {
  email: string;
  bio: string;
  softSkills?: string[];
  interests?: string[];
  certifications?: Certification[];
  skillsTeach: SkillTeach[];
  skillsLearn: SkillLearn[];
  mentorAreas: string[];
  mentorAvailability: string;
  mentorRating: number | null;
  mentorSessionsCompleted: number;
  links: { github?: string; linkedin?: string; portfolio?: string };
  achievements: Achievement[];
  portfolioProjects: PortfolioProject[];
  bookmarkedOpportunityIds: string[];
  appliedOpportunityIds?: string[];
  createdAt: string;
}

export interface SkillSwapSession {
  date: string;
  time: string;
  mode: string;
  locationOrLink: string;
  notes?: string;
}

export interface SkillSwapMessage {
  id: string;
  senderId: string;
  sender: PublicUser | null;
  text: string;
  createdAt: string;
}

export interface SkillSwapReview {
  id: string;
  authorId: string;
  targetUserId: string;
  author: PublicUser | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SkillSwap {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUser: PublicUser | null;
  toUser: PublicUser | null;
  teachSkill: string;
  learnSkill: string;
  category: string;
  message: string;
  status: 'pending' | 'active' | 'rejected' | 'completed';
  session: SkillSwapSession | null;
  messages?: SkillSwapMessage[];
  reviews?: SkillSwapReview[];
  createdAt: string;
  updatedAt: string;
}

export interface SkillMatch {
  user: User;
  theyTeachMe: SkillTeach[];
  iTeachThem: SkillLearn[];
  matchType: 'mutual' | 'can_teach_you' | 'wants_your_skill' | 'explore';
  score: number;
}

export interface TeamMatchBreakdown {
  skills: number;
  interests: number;
  experience: number;
  availability: number;
  complementary: number;
}

export interface TeamMatchCandidate {
  user: User;
  matchScore: number;
  breakdown: TeamMatchBreakdown;
  matchedSkills: string[];
  complementarySkills: string[];
  reasons: string[];
  invited: boolean;
  invitationStatus: string | null;
  stats: {
    projects: number;
    achievements: number;
    completedSwaps: number;
  };
}

export interface TeamMatchResponse {
  teamSize: number;
  preferredExperience: string;
  requiredSkills: string[];
  matches: TeamMatchCandidate[];
  algorithm: string;
}

export interface TeamInvitation {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUser: PublicUser | null;
  toUser: PublicUser | null;
  projectTitle: string;
  message: string;
  matchScore: number;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface ProjectRequest {
  id: string;
  userId: string;
  user: PublicUser | null;
  role: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface ProjectPost {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'Hackathon' | 'College Project' | 'Startup' | 'Research';
  ownerId: string;
  owner: PublicUser | null;
  requiredSkills: string[];
  rolesNeeded: { role: string; count: number }[];
  teammatesRequired: number;
  currentMembers: string[];
  members: PublicUser[];
  status: 'open' | 'completed';
  timeline: string;
  isFeatured: boolean;
  requests: ProjectRequest[];
  createdAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  category: string;
  organizer: string;
  deadline: string;
  eligibility: string;
  mode: string;
  location: string;
  link: string;
  isFeatured: boolean;
  isDemoListing: boolean;
  tags: string[];
  bookmarked?: boolean;
  applied?: boolean;
  matchScore?: number;
  matchReasons?: string[];
  createdAt: string;
}

export interface Mentorship {
  id: string;
  mentorId: string;
  menteeId: string;
  mentor: PublicUser | null;
  mentee: PublicUser | null;
  topic: string;
  message: string;
  preferredTime: string;
  status: 'pending' | 'active' | 'rejected' | 'completed';
  scheduledAt: string | null;
  mentorNotes: string;
  createdAt: string;
}

export interface ExperiencePost {
  id: string;
  authorId: string;
  author: PublicUser | null;
  title: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  likeCount: number;
  liked: boolean;
  createdAt: string;
}

export interface QAQuestion {
  id: string;
  authorId: string;
  author: PublicUser | null;
  title: string;
  body: string;
  tag: string;
  upvoteCount: number;
  upvoted: boolean;
  answers: {
    id: string;
    authorId: string;
    author: PublicUser | null;
    body: string;
    likeCount?: number;
    liked?: boolean;
    isHelpful?: boolean;
    createdAt: string;
  }[];
  createdAt: string;
}

export interface HelpRequest {
  id: string;
  authorId: string;
  author: PublicUser | null;
  title: string;
  description: string;
  category: string;
  urgency: 'Low' | 'Normal' | 'Urgent';
  location: string;
  status: 'open' | 'resolved';
  upvoteCount: number;
  upvoted: boolean;
  offers: {
    id: string;
    authorId: string;
    author: PublicUser | null;
    message: string;
    likeCount?: number;
    liked?: boolean;
    isHelpful?: boolean;
    createdAt: string;
  }[];
  createdAt: string;
}

export interface CreditEntry {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  category: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  type: 'skillswap' | 'project' | 'help' | 'mentor';
  title: string;
  description: string;
  link: string;
  createdAt: string;
}

export interface DashboardData {
  user: User;
  metrics: {
    helpCredits: number;
    activeSwaps: number;
    completedSwaps: number;
    pendingRequests: number;
    savedOpportunities: number;
    unreadNotifications: number;
  };
  recommendedTeammates: TeamMatchCandidate[];
  recommendedOpportunities: Opportunity[];
  pendingSwaps: SkillSwap[];
  pendingInvites: TeamInvitation[];
  recentActivity: ActivityItem[];
  notifications: NotificationItem[];
}

export interface UniBuddyRecommendation {
  type: 'student' | 'opportunity' | 'mentor';
  title: string;
  subtitle: string;
  meta: string;
  link: string;
  badge: string;
}

export interface UniBuddyMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: 'gemini' | 'local_db';
  model?: string;
  recommendations?: UniBuddyRecommendation[];
  createdAt: string;
}

export interface PlatformStats {
  isDemoData: boolean;
  disclaimer: string;
  studentsConnected: number;
  skillsExchanged: number;
  skillsCompleted: number;
  teamsFormed: number;
  openTeams: number;
  opportunitiesDiscovered: number;
  helpRequestsCompleted: number;
  mentorsAvailable: number;
}

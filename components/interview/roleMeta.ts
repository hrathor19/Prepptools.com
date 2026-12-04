// Role icons and groupings, shared by the Interview Prep page hero and the
// question bank. Server-safe (no hooks).
import {
  Code2, LayoutDashboard, Megaphone, Users, BarChart2, Target, TrendingUp, FlaskConical, Palette, PenTool,
  Workflow, ShieldCheck, ClipboardList, Brain, Globe, Layers, Smartphone, Bug, Cloud, Headphones,
  Calendar, Gauge, UserCheck, Briefcase, RefreshCw, Wallet, PenLine, Share2, UserPlus, GraduationCap, Truck,
  Sparkles, MessageSquareText, Database, Server, Activity, Bot, Infinity as InfinityIcon, Search, Lightbulb,
  type LucideIcon,
} from "lucide-react";

export const roleIcons: Record<string, LucideIcon> = {
  "software-engineer": Code2, "product-manager": LayoutDashboard, marketing: Megaphone, hr: Users,
  finance: BarChart2, sales: Target, "data-analyst": TrendingUp, "data-scientist": FlaskConical,
  "graphic-designer": Palette, "ux-designer": PenTool, "devops-engineer": Workflow, cybersecurity: ShieldCheck,
  "business-analyst": ClipboardList, "ml-engineer": Brain, "frontend-developer": Globe, "full-stack-developer": Layers,
  "mobile-developer": Smartphone, "qa-engineer": Bug, "cloud-architect": Cloud, "it-support": Headphones,
  "project-manager": Calendar, "operations-manager": Gauge, "customer-success": UserCheck, "account-manager": Briefcase,
  "scrum-master": RefreshCw, "investment-analyst": TrendingUp, "financial-advisor": Wallet, "content-writer": PenLine,
  "social-media-manager": Share2, "seo-specialist": Search, recruiter: UserPlus, "teacher-trainer": GraduationCap,
  "supply-chain": Truck, consultant: Lightbulb, "ai-engineer": Sparkles, "prompt-engineer": MessageSquareText,
  "mlops-engineer": InfinityIcon, "ai-product-manager": Bot, "data-engineer": Database, "backend-developer": Server,
  sre: Activity,
};

export const roleGroups = [
  { label: "AI & Machine Learning", ids: ["ai-engineer", "prompt-engineer", "ml-engineer", "mlops-engineer", "ai-product-manager"] },
  { label: "Technology", ids: ["software-engineer", "frontend-developer", "backend-developer", "full-stack-developer", "mobile-developer", "data-engineer", "devops-engineer", "sre", "cloud-architect", "qa-engineer", "cybersecurity", "it-support"] },
  { label: "Business & Management", ids: ["product-manager", "project-manager", "operations-manager", "customer-success", "account-manager", "scrum-master", "supply-chain", "consultant"] },
  { label: "Marketing & Content", ids: ["marketing", "content-writer", "social-media-manager", "seo-specialist"] },
  { label: "HR & Talent", ids: ["hr", "recruiter"] },
  { label: "Finance & Data", ids: ["finance", "investment-analyst", "financial-advisor", "data-analyst", "data-scientist"] },
  { label: "Design", ids: ["graphic-designer", "ux-designer"] },
  { label: "Education & Sales", ids: ["teacher-trainer", "sales", "business-analyst"] },
];

/** Curated "most searched" roles for the hero and mobile quick picks (all are flagged highlySearched). */
export const POPULAR_ROLE_IDS = [
  "software-engineer", "ai-engineer", "data-analyst", "product-manager",
  "data-scientist", "hr", "frontend-developer", "prompt-engineer",
];

/** Window event the hero dispatches to switch the question bank's role. */
export const SELECT_ROLE_EVENT = "interview:select-role";

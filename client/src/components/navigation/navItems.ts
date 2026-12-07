import {
  Activity,
  BotMessageSquare,
  CalendarDays,
  FileText,
  LayoutDashboard,
  Leaf,
  ScanLine,
  Settings,
  ShoppingBag,
  TrendingUp,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  description: string
  section: 'WORKSPACE' | 'TOOLS & TRACKING' | 'PREFERENCES'
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    description: 'Overview of health profile, BMI, scans, and reports',
    section: 'WORKSPACE',
  },
  {
    label: 'My Health Profile',
    to: '/profile',
    icon: UserRound,
    description: 'Manage personal metrics, allergies, and health goals',
    section: 'WORKSPACE',
  },
  {
    label: 'Nutrition Analysis',
    to: '/analysis',
    icon: Activity,
    description: 'Daily macro targets, BMI ring, and dietary guidance',
    section: 'WORKSPACE',
  },
  {
    label: 'NutriScan AI',
    to: '/nutriscan',
    icon: ScanLine,
    description: 'Scan packaged food labels, score, and compare products',
    section: 'WORKSPACE',
  },
  {
    label: 'Food Recommendations',
    to: '/recommendations',
    icon: Leaf,
    description: 'Allergy-safe personalized food recommendations',
    section: 'WORKSPACE',
  },
  {
    label: 'Meal Planner',
    to: '/planner',
    icon: CalendarDays,
    description: 'Plan daily breakfast, lunch, dinner, and snacks',
    section: 'WORKSPACE',
  },
  {
    label: 'AI Nutrition Assistant',
    to: '/chat',
    icon: BotMessageSquare,
    description: 'Ask Nutri with quick & precise voice + text responses',
    section: 'TOOLS & TRACKING',
  },
  {
    label: 'Health Reports',
    to: '/reports',
    icon: FileText,
    description: 'Upload PDF or image lab reports and review markers',
    section: 'TOOLS & TRACKING',
  },
  {
    label: 'Progress Tracking',
    to: '/tracking',
    icon: TrendingUp,
    description: 'Weekly nutrition trends, BMI, and meal log history',
    section: 'TOOLS & TRACKING',
  },
  {
    label: 'Shopping Picks',
    to: '/shopping',
    icon: ShoppingBag,
    description: 'Curated pantry staples and shopping list',
    section: 'TOOLS & TRACKING',
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    description: 'Workspace preferences, voice settings, and local data',
    section: 'PREFERENCES',
  },
]

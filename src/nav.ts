import type { LucideIcon } from 'lucide-react';
import { Activity, BarChart3, Bot, Building2, ClipboardList, CreditCard, Database, FileText, FileClock, FolderOpen, Gauge, History, KeyRound, LayoutDashboard, Link2, Lock, MailPlus, MessageSquare, Network, Plug, Radio, Receipt, ScrollText, Search, Server, Settings, ShieldCheck, Sliders, Tag, TrendingUp, Users, UsersRound } from 'lucide-react';

export type PageKey = string;

export type NavPage = { key: PageKey; label: string; icon: LucideIcon; titleKey: string };

export type NavSection = { label: string; labelKey: string; pages: NavPage[] };

export const navSections: NavSection[] = [
  {
    label: 'Workspace',
    labelKey: 'section.workspace',
    pages: [
      { key: 'overview', label: 'Overview', titleKey: 'nav.overview', icon: LayoutDashboard },
      { key: 'copilot', label: 'AI Copilot', titleKey: 'nav.copilot', icon: MessageSquare },
      { key: 'chat-history', label: 'Chat History', titleKey: 'nav.chatHistory', icon: Bot },
    ],
  },
  {
    label: 'Knowledge Management',
    labelKey: 'section.knowledge',
    pages: [
      { key: 'documents', label: 'Documents', titleKey: 'nav.documents', icon: FileText },
      { key: 'knowledge-base', label: 'Knowledge Base', titleKey: 'nav.knowledgeBase', icon: Database },
      { key: 'collections', label: 'Collections', titleKey: 'nav.collections', icon: FolderOpen },
      { key: 'search-retrieval', label: 'Search & Retrieval', titleKey: 'nav.searchRetrieval', icon: Search },
      { key: 'processing-documents', label: 'Processing Documents', titleKey: 'nav.processingDocuments', icon: FileClock },
    ],
  },
  {
    label: 'Intelligence',
    labelKey: 'section.intelligence',
    pages: [
      { key: 'rag-diagnostics', label: 'RAG Diagnostics', titleKey: 'nav.ragDiagnostics', icon: Gauge },
      { key: 'retrieval-analytics', label: 'Retrieval Analytics', titleKey: 'nav.retrievalAnalytics', icon: Activity },
      { key: 'workflow-monitor', label: 'AI Workflow Monitor', titleKey: 'nav.workflowMonitor', icon: Network },
      { key: 'ai-evaluation', label: 'AI Evaluation', titleKey: 'nav.aiEvaluation', icon: TrendingUp },
    ],
  },
  {
    label: 'Analytics',
    labelKey: 'section.analytics',
    pages: [
      { key: 'usage-analytics', label: 'Usage Analytics', titleKey: 'nav.usageAnalytics', icon: BarChart3 },
      { key: 'performance', label: 'Performance', titleKey: 'nav.performance', icon: Gauge },
      { key: 'reports', label: 'Reports', titleKey: 'nav.reports', icon: ScrollText },
      { key: 'live-activity', label: 'Live Activity', titleKey: 'nav.liveActivity', icon: Radio },
      { key: 'alerts', label: 'Alerts', titleKey: 'nav.alerts', icon: ClipboardList },
    ],
  },
  {
    label: 'Organization',
    labelKey: 'section.organization',
    pages: [
      { key: 'org-profile', label: 'Organization Profile', titleKey: 'nav.orgProfile', icon: Building2 },
      { key: 'members', label: 'Members', titleKey: 'nav.members', icon: Users },
      { key: 'teams', label: 'Teams', titleKey: 'nav.teams', icon: UsersRound },
      { key: 'roles-permissions', label: 'Roles & Permissions', titleKey: 'nav.rolesPermissions', icon: Lock },
      { key: 'invitations', label: 'Invitations', titleKey: 'nav.invitations', icon: MailPlus },
      { key: 'activity-log', label: 'Activity Log', titleKey: 'nav.activityLog', icon: History },
    ],
  },
  {
    label: 'Administration',
    labelKey: 'section.administration',
    pages: [
      { key: 'security-center', label: 'Security Center', titleKey: 'nav.securityCenter', icon: ShieldCheck },
      { key: 'audit-logs', label: 'Audit Logs', titleKey: 'nav.auditLogs', icon: ClipboardList },
      { key: 'system-health', label: 'System Health', titleKey: 'nav.systemHealth', icon: Server },
      { key: 'model-configuration', label: 'Model Configuration', titleKey: 'nav.modelConfiguration', icon: Sliders },
      { key: 'settings', label: 'Settings', titleKey: 'nav.settings', icon: Settings },
      { key: 'deployment-settings', label: 'Deployment Settings', titleKey: 'nav.deploymentSettings', icon: Settings },
    ],
  },
  {
    label: 'SaaS Management',
    labelKey: 'section.saas',
    pages: [
      { key: 'plans-usage', label: 'Plans & Usage', titleKey: 'nav.plansUsage', icon: Tag },
      { key: 'subscription', label: 'Subscription', titleKey: 'nav.subscription', icon: Receipt },
      { key: 'billing', label: 'Billing', titleKey: 'nav.billing', icon: CreditCard },
      { key: 'integrations', label: 'Integrations', titleKey: 'nav.integrations', icon: Plug },
      { key: 'api-keys', label: 'API Keys', titleKey: 'nav.apiKeys', icon: KeyRound },
      { key: 'webhooks', label: 'Webhooks', titleKey: 'nav.webhooks', icon: Link2 },
    ],
  },
];

export const allPages: NavPage[] = navSections.flatMap((section) => section.pages);

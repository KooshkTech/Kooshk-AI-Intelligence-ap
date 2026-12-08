import type { ReactNode } from 'react';
import { OverviewPage, CopilotPage, ChatHistoryPage, DocumentsPage, KnowledgeBasePage, CollectionsPage, SearchRetrievalPage } from '@/pages/workspace-intelligence';
import { UsageAnalyticsPage, PerformancePage, ReportsPage, RetrievalAnalyticsPage, ProcessingDocumentsPage, LiveActivityPage, AlertsPage } from '@/pages/analytics';
import { RAGDiagnosticsPage, WorkflowMonitorPage, AIEvaluationPage } from '@/pages/intelligence';
import { OrganizationProfilePage, MembersPage, TeamsPage, RolesPermissionsPage, InvitationsPage, ActivityLogPage } from '@/pages/organization';
import { PlansUsagePage, SubscriptionPage, BillingPage, IntegrationsPage, ApiKeysPage, WebhooksPage } from '@/pages/business';
import { SecurityCenterPage, AuditLogsPage, SystemHealthPage, ModelConfigurationPage, SettingsPage, DeploymentSettingsPage } from '@/pages/administration';
import type { DemoState } from '@/types';
import type { StateActions } from '@/components/ui';

export type PageContext = {
  state: DemoState;
  actions: StateActions;
  notify: (message: string) => void;
  ragLive: boolean;
  deploymentMode: 'cloud' | 'private';
  openPage: (page: string) => void;
  orgName: string;
};

type PageComponent = (context: PageContext) => ReactNode;

export const pageRegistry: Record<string, PageComponent> = {
  'overview': OverviewPage,
  'copilot': CopilotPage,
  'chat-history': ChatHistoryPage,
  'documents': DocumentsPage,
  'knowledge-base': KnowledgeBasePage,
  'collections': CollectionsPage,
  'search-retrieval': SearchRetrievalPage,
  'rag-diagnostics': RAGDiagnosticsPage,
  'retrieval-analytics': RetrievalAnalyticsPage,
  'workflow-monitor': WorkflowMonitorPage,
  'ai-evaluation': AIEvaluationPage,
  'usage-analytics': UsageAnalyticsPage,
  'performance': PerformancePage,
  'reports': ReportsPage,
  'processing-documents': ProcessingDocumentsPage,
  'live-activity': LiveActivityPage,
  'alerts': AlertsPage,
  'org-profile': OrganizationProfilePage,
  'members': MembersPage,
  'teams': TeamsPage,
  'roles-permissions': RolesPermissionsPage,
  'invitations': InvitationsPage,
  'activity-log': ActivityLogPage,
  'plans-usage': PlansUsagePage,
  'subscription': SubscriptionPage,
  'billing': BillingPage,
  'integrations': IntegrationsPage,
  'api-keys': ApiKeysPage,
  'webhooks': WebhooksPage,
  'security-center': SecurityCenterPage,
  'audit-logs': AuditLogsPage,
  'system-health': SystemHealthPage,
  'model-configuration': ModelConfigurationPage,
  'settings': SettingsPage,
  'deployment-settings': DeploymentSettingsPage,
};

export function renderPage(page: string, context: PageContext): ReactNode {
  const component = pageRegistry[page];
  if (!component) return <OverviewPage {...context} />;
  return component(context);
}

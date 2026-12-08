import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Languages,
  LockKeyhole,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  RefreshCw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { apiConfig } from '@/lib/api';
import { getSessionUser, logout, subscribeToSession, type SessionUser } from '@/lib/session';
import { Panel } from '@/components/panel';
import { SignInPanel } from '@/components/sign-in';
import { DataModeBadge } from '@/components/data-badge';
import { navSections, allPages, type PageKey } from '@/nav';
import { renderPage } from '@/pages/registry';
import { demoOrganizations } from '@/data/demo';
import { THEMES, type AppearanceMode, type ThemeId } from '@/theme';
import { LOCALES, useI18n, useTheme } from '@/i18n/config';
import type { DemoState } from '@/types';

type PreviewState = DemoState;

const APPEARANCE_ICONS: Record<AppearanceMode, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };

function useMenuCloser(ref: React.RefObject<HTMLElement | null>, close: () => void, open: boolean) {
  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) close();
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open, close, ref]);
}

export default function App() {
  const { t, locale, setLocale } = useI18n();
  const { themeId, appearance, resolvedAppearance, setThemeId, setAppearance } = useTheme();

  const [activePage, setActivePage] = useState<PageKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [previewState, setPreviewState] = useState<PreviewState>('ready');
  const [forceDemo, setForceDemo] = useState(false);
  const [toast, setToast] = useState('');
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(() => getSessionUser());
  const [orgId, setOrgId] = useState(demoOrganizations[0].id);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => subscribeToSession(() => setSessionUser(getSessionUser())), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setSearchOpen(false); setUserMenuOpen(false); setThemeMenuOpen(false); setLangMenuOpen(false); return; }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) { setSearchQuery(''); searchInputRef.current?.focus(); }
  }, [searchOpen]);

  useMenuCloser(userMenuRef, setUserMenuOpen, userMenuOpen);
  useMenuCloser(themeMenuRef, setThemeMenuOpen, themeMenuOpen);
  useMenuCloser(langMenuRef, setLangMenuOpen, langMenuOpen);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const isAuthenticated = sessionUser !== null;
  const effectiveMode = forceDemo ? 'demo' : apiConfig.mode;
  const effectiveState: DemoState = effectiveMode === 'production' && !isAuthenticated ? 'unauthorized' : previewState;
  const ragLive = isAuthenticated && effectiveMode === 'production';

  const stateActions = {
    retry: () => {
      setPreviewState('loading');
      notify(t('page.reloadNote'));
      window.setTimeout(() => { setPreviewState('ready'); notify(t('page.reloadedToast')); }, 900);
    },
    overview: () => openPage('overview'),
    demoPreview: () => { setForceDemo(true); setPreviewState('ready'); notify(t('page.demoSwitchToast')); },
  };

  const openPage = (page: string) => {
    setActivePage(page as PageKey);
    setSidebarOpen(false);
    setSearchOpen(false);
    setUserMenuOpen(false);
    setThemeMenuOpen(false);
    setLangMenuOpen(false);
  };

  const handleSignOut = () => {
    logout();
    setUserMenuOpen(false);
    notify(t('auth.signedOutToast'));
  };

  const currentOrg = demoOrganizations.find((org) => org.id === orgId) ?? demoOrganizations[0];
  const title = t(allPages.find((page) => page.key === activePage)?.titleKey ?? 'nav.overview');
  const activeSection = navSections.find((section) => section.pages.some((page) => page.key === activePage));

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allPages.slice(0, 8);
    return allPages.filter((page) => t(page.titleKey).toLowerCase().includes(query) || page.label.toLowerCase().includes(query)).slice(0, 8);
  }, [searchQuery, t]);

  return (
    <div className="app-shell" data-appearance={resolvedAppearance}>
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''} ${navCollapsed ? 'nav-collapsed' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark" aria-label={t('app.brand')}><span>K</span></div>
          <div className="brand-copy"><strong>{t('app.brand')}</strong><span>{t('app.tagline')}</span></div>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label={t('nav.closeMenu')}><X size={18} /></button>
        </div>
        <div className="org-switcher">
          <label htmlFor="org-select">{t('header.organization')}</label>
          <div className="org-select-wrap">
            <select id="org-select" value={orgId} onChange={(event) => { setOrgId(event.target.value); notify(t('header.orgSwitchNote')); }}>
              {demoOrganizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
            </select>
            <ChevronDown size={13} />
          </div>
        </div>
        <button className="nav-search-trigger" onClick={() => setSearchOpen(true)} aria-label={`${t('nav.searchTrigger')} (Ctrl+K)`}>
          <Search size={14} />
          <span>{t('nav.searchPlaceholder')}</span>
          <kbd>{t('nav.searchShortcut')}</kbd>
        </button>
        <nav className="main-nav" aria-label={t('nav.label')}>
          {navSections.map((section) => (
            <div key={section.labelKey} className="nav-section">
              <div className="nav-section-label">{t(section.labelKey)}</div>
              {section.pages.map((page) => (
                <button
                  key={page.key}
                  className={`nav-item ${activePage === page.key ? 'active' : ''}`}
                  onClick={() => openPage(page.key)}
                  aria-current={activePage === page.key ? 'page' : undefined}
                  title={navCollapsed ? t(page.titleKey) : undefined}
                >
                  <page.icon size={17} strokeWidth={activePage === page.key ? 2.4 : 1.9} />
                  <span>{t(page.titleKey)}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-footnote">
            <div className="online-dot" />
            <span>{effectiveMode === 'demo' ? t('header.demoWorkspace') : t('header.apiConfigured')}</span>
            <button className="icon-button" onClick={() => notify(t('header.refreshNote'))} aria-label={t('header.refresh')}><RefreshCw size={14} /></button>
          </div>
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-label={t('nav.closeOverlay')} />}
      <main className={`main-content ${navCollapsed ? 'nav-collapsed' : ''}`}>
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label={t('nav.openMenu')}><Menu size={21} /></button>
          <button
            className="icon-button nav-collapse"
            onClick={() => setNavCollapsed((collapsed) => !collapsed)}
            aria-label={navCollapsed ? t('nav.expand') : t('nav.collapse')}
            aria-pressed={navCollapsed}
          >
            {navCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <div className="page-heading">
            <nav className="breadcrumbs" aria-label={t('nav.breadcrumbLabel')}>
              <span>{t('nav.breadcrumbRoot')}</span>
              {activeSection && <><ChevronRight size={11} /><span>{t(activeSection.labelKey)}</span></>}
              <ChevronRight size={11} /><span aria-current="page">{title}</span>
            </nav>
            <h1>{title}</h1>
            <p>{currentOrg.name} · {effectiveMode === 'demo' ? t('header.demoWorkspace') : t('header.apiConfigured')}</p>
          </div>
          <div className="topbar-actions">
            <DataModeBadge mode={effectiveMode} label={effectiveMode === 'demo' ? t('header.demoBadge') : t('header.productionBadge')} />

            <div className="header-popover-wrap" ref={themeMenuRef}>
              <button
                className="header-trigger"
                onClick={() => { setThemeMenuOpen(!themeMenuOpen); setLangMenuOpen(false); }}
                aria-haspopup="menu"
                aria-expanded={themeMenuOpen}
                aria-label={t('theme.openSelector')}
              >
                <Palette size={17} />
              </button>
              {themeMenuOpen && (
                <div className="header-popover" role="menu" aria-label={t('theme.title')}>
                  <div className="popover-section" role="group" aria-label={t('theme.appearance')}>
                    {(['light', 'dark', 'system'] as AppearanceMode[]).map((mode) => {
                      const Icon = APPEARANCE_ICONS[mode];
                      return (
                        <button
                          key={mode}
                          role="menuitemradio"
                          aria-checked={appearance === mode}
                          className={`popover-appearance ${appearance === mode ? 'selected' : ''}`}
                          onClick={() => setAppearance(mode)}
                        >
                          <Icon size={14} /> {t(`theme.${mode}`)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="popover-note">{appearance === 'system' ? t('theme.followsSystem') : ''}</p>
                  <div className="popover-themes" role="group" aria-label={t('theme.title')}>
                    {THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        role="menuitemradio"
                        aria-checked={themeId === theme.id}
                        className={`theme-option ${themeId === theme.id ? 'selected' : ''}`}
                        onClick={() => { setThemeId(theme.id as ThemeId); setAppearance(theme.appearance); }}
                        aria-label={t('theme.selectTheme', { name: theme.id })}
                      >
                        <span className="theme-swatch">
                          {theme.swatch.map((color) => <i key={color} style={{ background: color }} />)}
                        </span>
                        <span className="theme-name">{t(`themeName.${theme.id}`)}</span>
                        {themeId === theme.id && <span className="theme-check" aria-hidden="true">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="header-popover-wrap" ref={langMenuRef}>
              <button
                className="header-trigger"
                onClick={() => { setLangMenuOpen(!langMenuOpen); setThemeMenuOpen(false); }}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                aria-label={t('language.openSelector')}
              >
                <Languages size={17} />
                <span className="header-trigger-code">{locale.toUpperCase()}</span>
              </button>
              {langMenuOpen && (
                <div className="header-popover" role="menu" aria-label={t('language.title')}>
                  {LOCALES.map((item) => (
                    <button
                      key={item.code}
                      role="menuitemradio"
                      aria-checked={locale === item.code}
                      className={`lang-option ${locale === item.code ? 'selected' : ''}`}
                      onClick={() => { setLocale(item.code); setLangMenuOpen(false); }}
                      aria-label={t('language.select', { name: item.nativeName })}
                    >
                      <span>{item.nativeName}</span>
                      {locale === item.code && <span className="theme-check" aria-hidden="true">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {effectiveMode === 'demo' && !isAuthenticated && (
              <label className="preview-select">
                <span>{t('header.preview')}</span>
                <select value={previewState} onChange={(event) => setPreviewState(event.target.value as PreviewState)} aria-label={t('header.previewState')}>
                  <option value="ready">{t('state.ready')}</option>
                  <option value="loading">{t('state.loadingTitle')}</option>
                  <option value="empty">{t('state.emptyTitle')}</option>
                  <option value="error">{t('state.errorTitle')}</option>
                  <option value="unauthorized">{t('state.unauthorizedTitle')}</option>
                  <option value="forbidden">{t('state.forbiddenTitle')}</option>
                  <option value="unavailable">{t('state.unavailableTitle')}</option>
                </select>
                <ChevronDown size={13} />
              </label>
            )}
            <button className="notification-button" onClick={() => notify(t('header.notifications'))} aria-label={t('header.notifications')}><Bell size={19} /><b>3</b></button>
            <div className="user-menu-wrap" ref={userMenuRef}>
              <button className="user-menu" onClick={() => setUserMenuOpen((open) => !open)} aria-haspopup="menu" aria-expanded={userMenuOpen}>
                <div className="avatar">{sessionUser ? sessionUser.username.slice(0, 2).toUpperCase() : 'JD'}</div>
                <span>{sessionUser ? sessionUser.username : t('header.demoUser')}</span>
                <ChevronDown size={15} />
              </button>
              {userMenuOpen && (
                <div className="user-dropdown" role="menu" aria-label={t('header.accountMenu')}>
                  <div className="user-dropdown-head">
                    <strong>{sessionUser ? sessionUser.username : t('header.demoUser')}</strong>
                    <span>{isAuthenticated ? t('header.memorySession') : t('header.notSignedIn')}</span>
                  </div>
                  {isAuthenticated
                    ? <button role="menuitem" onClick={handleSignOut}><LogOut size={15} /> {t('header.signOut')}</button>
                    : <span className="user-dropdown-note">{t('header.signInNote')}</span>}
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="content-wrap">
          <div className="workspace-context">
            <div>
              <strong>{isAuthenticated ? t('header.signedInAs', { name: sessionUser.username }) : effectiveMode === 'demo' ? t('header.demoWorkspace') : t('header.apiConfigured')}</strong>
              <span>{isAuthenticated
                ? t('header.contextSignedIn')
                : effectiveMode === 'demo'
                  ? t('header.contextDemo')
                  : t('header.contextLive')}</span>
            </div>
            <span className="context-lock"><LockKeyhole size={13} /> {t('header.noSecrets')}</span>
          </div>
          {effectiveState === 'unauthorized'
            ? <Panel className="page-panel"><SignInPanel notify={notify} /></Panel>
            : renderPage(activePage, {
                state: effectiveState,
                actions: stateActions,
                notify,
                ragLive,
                deploymentMode: 'cloud',
                openPage,
                orgName: currentOrg.name,
              })}
          <footer className="page-footer">
            <span>{t('app.product')} <b>·</b> {effectiveMode === 'demo' ? t('header.demoWorkspace') : t('header.apiConfigured')}</span>
            <span>{t('header.needHelp')}</span>
          </footer>
        </div>
      </main>
      {searchOpen && (
        <div className="dialog-overlay search-overlay" onClick={() => setSearchOpen(false)} role="presentation">
          <div className="dialog search-dialog" role="dialog" aria-modal="true" aria-label={t('nav.searchTrigger')} onClick={(event) => event.stopPropagation()}>
            <div className="search-input-row">
              <Search size={16} />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.searchInput')}
              />
            </div>
            <div className="search-results" role="listbox" aria-label={t('nav.searchResults')}>
              {searchResults.map((page) => (
                <button key={page.key} role="option" aria-selected={page.key === activePage} onClick={() => openPage(page.key)}>
                  <page.icon size={15} />
                  <span>{t(page.titleKey)}</span>
                  {page.key === activePage && <em>{t('common.current')}</em>}
                </button>
              ))}
              {searchResults.length === 0 && <span className="search-empty">{t('nav.searchNoResults', { query: searchQuery })}</span>}
            </div>
            <p className="search-note">{t('nav.searchNote')}</p>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status"><CheckCircle2 size={17} /> {toast}</div>}
    </div>
  );
}

import type { ReactNode } from 'react';
import type { TabKey } from './TabNavigation';
import { TabNavigation } from './TabNavigation';

type LayoutProps = {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  children: ReactNode;
};

export function Layout({ activeTab, onTabChange, children }: LayoutProps) {
  return (
    <div className="appShell">
      <header className="appHeader">
        <div>
          <span className="eyebrow">Wedding day finance</span>
          <h1>축의금 접수 도우미</h1>
        </div>
      </header>
      <TabNavigation activeTab={activeTab} onChange={onTabChange} />
      <main>{children}</main>
    </div>
  );
}

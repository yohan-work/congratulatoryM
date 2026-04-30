export type TabKey = 'input' | 'list' | 'reconcile' | 'summary';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'input', label: '입력' },
  { key: 'list', label: '목록' },
  { key: 'reconcile', label: '검산' },
  { key: 'summary', label: '요약' },
];

type TabNavigationProps = {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
};

export function TabNavigation({ activeTab, onChange }: TabNavigationProps) {
  return (
    <nav className="tabNav" aria-label="주요 화면">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={activeTab === tab.key ? 'tab active' : 'tab'}
          type="button"
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

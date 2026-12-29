import { motion } from 'motion/react';
import React, { memo, useRef } from 'react';
import type { TabId } from '../types/medical';

export interface TabItem {
  id: TabId;
  label: string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: TabId;
  onSelectTab: (tabId: TabId) => void;
  ariaLabel: string;
}

/**
 * Accessible WAI-ARIA tablist supporting arrow-key, Home, and End keyboard navigation.
 * @param props Tabs, selected item, and selection callback.
 * @returns An accessible tablist.
 */
export const Tabs = memo(function Tabs({
  tabs,
  activeTab,
  onSelectTab,
  ariaLabel,
}: TabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = tabs[nextIndex];
      onSelectTab(targetTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="tab-rail flex flex-wrap items-center gap-1"
    >
      {tabs.map((tab, index) => {
        const isSelected = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isSelected}
            aria-controls={`panel-${tab.id}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelectTab(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`relative min-h-[48px] px-5 py-2.5 rounded-full font-semibold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSelected
                ? 'text-white'
                : 'bg-transparent text-[#1C1917] hover:bg-white'
            }`}
          >
            {isSelected && (
              <motion.span
                aria-hidden="true"
                className="tab-pill"
                layoutId="tab-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
});

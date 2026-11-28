import { Search, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ControlPanel({
  title,
  subtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  primaryAction,
  secondaryActions,
  rightControls,
}) {
  const { t } = useTranslation();

  return (
    <div className="bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] rounded-[6px] shadow-erp p-4 mb-4 space-y-3 no-print">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h1>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        {onSearchChange && (
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder || t('common.search')}
              className="w-full ps-9 pe-3 py-1.5 text-sm rounded-[4px] border border-slate-300 dark:border-[#414141] bg-slate-50 dark:bg-[#1D1D1D] text-slate-900 dark:text-white focus:outline-none focus:border-[#006DC2]"
            />
          </div>
        )}
      </div>

      {(primaryAction || secondaryActions || rightControls) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#333]">
          <div className="flex flex-wrap items-center gap-2">
            {primaryAction && (
              <button
                type="button"
                onClick={primaryAction.onClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#006DC2] hover:bg-[#00569B] text-white text-xs font-semibold uppercase tracking-wide transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{primaryAction.label}</span>
              </button>
            )}
            {secondaryActions}
          </div>
          {rightControls && <div className="flex flex-wrap items-center gap-2">{rightControls}</div>}
        </div>
      )}
    </div>
  );
}

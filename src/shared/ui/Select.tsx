import React from 'react';

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  containerClassName?: string;
  arrowClassName?: string;
};

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export default function Select({ containerClassName, arrowClassName, className, children, ...rest }: SelectProps) {
  return (
    <div className={cx('relative inline-block', containerClassName)}>
      <select
        className={cx(
          'appearance-none rounded-xl border border-zinc-700/70 bg-gradient-to-r from-zinc-800 to-zinc-900 px-4 py-2 pr-12 text-zinc-100 font-medium shadow-lg focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all cursor-pointer',
          className
        )}
        style={{
          colorScheme: 'dark'
        }}
        aria-label={rest['aria-label'] ?? 'Key selection'}
        {...rest}
      >
        {children}
      </select>
      <div className={cx('pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400', arrowClassName)} aria-hidden>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

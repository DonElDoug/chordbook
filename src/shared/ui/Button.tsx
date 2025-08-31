import React from "react";

type ButtonProps<E extends React.ElementType = 'button'> = {
  as?: E;
  tone?: 'default' | 'emerald' | 'blue' | 'neutral';
  size?: 'sm' | 'md' | 'icon';
  className?: string;
  children?: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<E>, 'as' | 'children' | 'className'>;

const toneClasses: Record<NonNullable<ButtonProps['tone']>, string> = {
  default: 'hover:border-zinc-600 hover:bg-zinc-700/80',
  neutral: 'hover:border-zinc-600 hover:bg-zinc-700/80',
  emerald: 'hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-300',
  blue: 'hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-4 py-2 text-sm font-medium',
  md: 'px-4 py-2 text-base font-medium',
  icon: 'w-10 h-10 font-bold',
};

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export default function Button<E extends React.ElementType = 'button'>(props: ButtonProps<E>) {
  const {
    as,
    tone = 'default',
    size = 'md',
    className,
    children,
    ...rest
  } = props as ButtonProps;

  const Comp = (as || 'button') as React.ElementType;

  const base = 'rounded-xl border border-zinc-700/70 bg-zinc-800/80 backdrop-blur text-zinc-100 shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20 focus-visible:border-violet-500/60';
  const cls = cx(base, toneClasses[tone], sizeClasses[size], className);

  return (
    <Comp className={cls} {...(rest as any)}>
      {children}
    </Comp>
  );
}

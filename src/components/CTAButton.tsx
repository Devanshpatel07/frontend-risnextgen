'use client';

import React from 'react';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';

interface CTAButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  href?: string;
  variant?: 'gradient' | 'outline' | 'white' | 'ghost' | 'teal';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export function CTAButton({
  children,
  href,
  onClick,
  variant = 'gradient',
  size = 'md',
  className = '',
  icon: Icon,
  iconPosition = 'right',
  type = 'button',
  disabled = false,
  fullWidth = false,
  ...props
}: CTAButtonProps) {
  const sizeStyles = {
    sm: 'px-4 py-2 text-xs font-semibold rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
    lg: 'px-7 py-3.5 text-base font-bold rounded-2xl gap-2.5'
  }[size];

  const variantStyles = {
    gradient:
      'text-white bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] hover:from-[#082a66] hover:via-[#10529d] hover:to-[#0092d0] shadow-md hover:shadow-lg hover:shadow-[#00A8F0]/25 hover:-translate-y-0.5 active:translate-y-0',
    outline:
      'border-2 border-[#1565C0] text-[#0B3A8C] bg-white/90 hover:bg-[#1565C0] hover:text-white hover:border-[#1565C0] hover:-translate-y-0.5 active:translate-y-0',
    white:
      'bg-white text-[#0B3A8C] hover:bg-[#EAF5FF] shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 font-bold',
    teal:
      'text-white bg-gradient-to-r from-[#0D2C63] via-[#2389C4] to-[#28AEB7] hover:shadow-lg hover:-translate-y-0.5',
    ghost: 'text-[#0B3A8C] hover:bg-[#EAF5FF] hover:text-[#00A8F0]'
  }[variant];

  const baseStyles = `group inline-flex items-center justify-center tracking-wide transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8F0] ${sizeStyles} ${variantStyles} ${
    fullWidth ? 'w-full' : ''
  } ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''} ${className}`;

  const content = (
    <>
      {Icon && iconPosition === 'left' && (
        <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
      )}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={baseStyles}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={baseStyles} {...props}>
      {content}
    </button>
  );
}

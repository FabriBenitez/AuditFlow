'use client';

import React from 'react';
import { AppTab } from '@/lib/features';
import { tabHref } from '@/lib/tabRoute';

interface NavLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  tab: AppTab;
  onNavigate: (tab: AppTab) => void;
}

/** Link real a una sección: cambia sin recargar y se puede abrir en otra pestaña. */
export function NavLink({ tab, onNavigate, children, ...props }: NavLinkProps) {
  return (
    <a
      {...props}
      href={tabHref(tab)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate(tab);
      }}
    >
      {children}
    </a>
  );
}

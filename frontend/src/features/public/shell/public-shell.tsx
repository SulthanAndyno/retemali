'use client';

import type { ReactNode } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { DashboardShell } from '@/shared/components/layout/dashboard-shell';
import { dashboardForRole, useAuth, type User } from '@/features/auth';
import { NotificationBell } from '@/features/notifications';
import { publicMobileNav, publicNav } from './public-nav';

function publicRoleLabel(role: User['role']): string {
  if (role === 'ADMIN') return 'Administrator';
  if (role === 'VOLUNTEER') return 'Volunteer Terverifikasi';
  return 'Member ReteMali';
}

export function PublicShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const dashboardHref = user ? dashboardForRole(user.role) : null;

  const navItems = dashboardHref
    ? [
        ...publicNav,
        { label: 'Dashboard', href: dashboardHref, icon: LayoutDashboard },
      ]
    : publicNav;

  const mobileNavItems = dashboardHref
    ? [
        ...publicMobileNav,
        { label: 'Dashboard', href: dashboardHref, icon: LayoutDashboard },
      ]
    : publicMobileNav;

  return (
    <DashboardShell
      items={navItems}
      mobileNav={mobileNavItems}
      brandHref="/"
      titleFallback="ReteMali"
      roleLabel={user ? publicRoleLabel(user.role) : 'Pengunjung'}
      user={user ? { name: user.name, role: user.role } : null}
      onLogout={logout}
      notificationSlot={<NotificationBell />}
      profileHref="/portal"
      profileLabel="Portal Saya"
      quickAction={
        dashboardHref
          ? {
              href: dashboardHref,
              label: 'Dashboard',
              ariaLabel: 'Kembali ke Dashboard',
              icon: LayoutDashboard,
              showLabelOnMobile: true,
            }
          : undefined
      }
      footerText="Taman Baca ReteMali — ReteMali Web App"
      guestAction
    >
      {children}
    </DashboardShell>
  );
}

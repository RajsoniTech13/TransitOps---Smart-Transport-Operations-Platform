'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { ThemeToggle } from './theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Shield, LogOut, User as UserIcon } from 'lucide-react';
import type { User as UserType, UserRole } from '@/types';
import { USER_ROLES } from '@/constants/enums';

interface HeaderProps {
  role: UserRole;
  user: UserType;
}

export function Header({ role, user }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const switchRole = useAuthStore((state) => state.switchRole);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Generate simple dynamic breadcrumb title
  const getBreadcrumbTitle = () => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Dashboard';
    
    const lastSegment = segments[segments.length - 1];
    
    // Capitalize and format
    const title = lastSegment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    return title;
  };

  const userName = user?.name || 'User';
  const userEmail = user?.email || '';

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-border bg-card px-6">
      {/* Breadcrumb Title */}
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {getBreadcrumbTitle()}
        </h2>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-4">
        <ThemeToggle />

        {/* User Dropdown Profile Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button className="relative h-9 w-9 rounded-full overflow-hidden outline-none ring-offset-background transition-all hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="h-9 w-9">
                  <AvatarImage
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=10b981&color=fff`}
                    alt={userName}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
                    {userName.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </button>
            }
          />
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none text-foreground">{userName}</p>
                <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            {/* Demo Switch Role Panel */}
            <DropdownMenuLabel className="font-normal text-xs text-muted-foreground flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Demo Role Switcher
            </DropdownMenuLabel>
            {(['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'] as UserRole[]).map((r) => (
              <DropdownMenuItem
                key={r}
                className={role === r ? 'bg-primary/10 text-primary font-medium' : ''}
                onClick={() => {
                  switchRole(r);
                  router.refresh();
                }}
              >
                {r} {role === r && '(Current)'}
              </DropdownMenuItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive focus:text-destructive-foreground">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

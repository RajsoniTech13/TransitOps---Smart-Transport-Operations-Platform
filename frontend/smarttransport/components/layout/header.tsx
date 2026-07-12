'use client';

// ==============================================
// TransitOps — Layout: Header
// ==============================================
// Top navigation bar containing breadcrumbs, search, theme toggle,
// and user profile menu.

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { ThemeToggle } from './theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Search, User as UserIcon, Shield, LogOut, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Breadcrumbs } from './breadcrumb';
import { Sidebar } from './sidebar';
import { USER_ROLES, type UserRole } from '@/constants/enums';
import Link from 'next/link';

interface HeaderProps {
  role: UserRole;
  userName: string;
  userEmail: string;
}

export function Header({ role, userName, userEmail }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const switchRole = useAuthStore((state) => state.switchRole);

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 w-10 mr-2 md:hidden hover:bg-accent hover:text-accent-foreground"
              aria-label="Toggle Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <Sidebar role={role} onNavigate={() => setMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Breadcrumbs (Hidden on mobile) */}
        <div className="hidden md:block">
          <Breadcrumbs />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Global Search (Optional) */}
        <div className="hidden md:flex relative max-w-md items-center">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="h-9 w-64 rounded-full bg-muted/50 pl-8 text-sm focus-visible:bg-background"
          />
        </div>

        <ThemeToggle />

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Open account menu"
                className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors"
              >
                <Avatar className="h-10 w-10 border-2 border-primary/20">
                  <AvatarImage src={`https://ui-avatars.com/api/?name=${userName || 'User'}&background=10b981&color=fff`} alt={userName} />
                  <AvatarFallback className="bg-primary/10 text-primary font-medium">
                    {userName?.substring(0, 2).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </button>
            }
          />
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none text-foreground">{userName}</p>
                  <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            {/* Demo Switch Role Panel */}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal text-xs text-muted-foreground flex items-center gap-1">
                <Shield className="h-3 w-3" />
                Demo Role Switcher
              </DropdownMenuLabel>
              {USER_ROLES.map((r) => (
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
            </DropdownMenuGroup>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => router.push('/profile')}>
              <UserIcon className="mr-2 h-4 w-4" />
              <span>My Profile</span>
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => router.push('/profile')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Account Settings</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            
            <DropdownMenuItem
              className="text-destructive focus:bg-destructive focus:text-destructive-foreground cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

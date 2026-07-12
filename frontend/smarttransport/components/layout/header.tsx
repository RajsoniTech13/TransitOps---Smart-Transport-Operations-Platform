'use client';

// ==============================================
// TransitOps — Layout: Header
// ==============================================
// Top navigation bar containing breadcrumbs, search, theme toggle,
// and user profile menu.

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Menu, Search, User as UserIcon, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Breadcrumbs } from './breadcrumb';
import { ThemeToggle } from './theme-toggle';
import { Sidebar } from './sidebar';
import { USER_ROLES, type UserRole } from '@/constants/enums';
import { getInitials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  role: UserRole;
  userName: string;
  userEmail: string;
}

export function Header({ role, userName, userEmail }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const switchRole = useAuthStore((state) => state.switchRole);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger render={
            <Button
              variant="ghost"
              size="icon"
              className="mr-2 md:hidden"
              aria-label="Toggle Menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          } />
          <SheetContent side="left" className="p-0 w-72">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <Sidebar role={role} onNavigate={() => setMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Breadcrumbs (Hidden on mobile) */}
        <Breadcrumbs />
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
          <DropdownMenuTrigger render={
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border-2 border-primary/20">
                <AvatarImage src={`https://ui-avatars.com/api/?name=${userName || 'User'}&background=10b981&color=fff`} alt={userName} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {userName?.substring(0, 2).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          } />
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{userName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {userEmail}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {/* Demo Role Switcher */}
            <DropdownMenuLabel className="font-normal text-xs text-muted-foreground flex items-center gap-1">
              <Shield className="size-3" />
              Demo Role Switcher
            </DropdownMenuLabel>
            {USER_ROLES.map((r) => (
              <DropdownMenuItem
                key={r}
                className={role === r ? 'bg-primary/10 text-primary font-medium' : ''}
                onClick={() => switchRole(r)}
              >
                {r} {role === r && '(Current)'}
              </DropdownMenuItem>
            ))}
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem>
              <UserIcon className="mr-2 size-4 text-muted-foreground" />
              <span>Profile Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
              onClick={handleLogout}
            >
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

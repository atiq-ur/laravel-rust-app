import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Megaphone } from 'lucide-react';

import AppLogo from '@/components/app-logo';
import UserMenu from '@/components/user-menu';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

const navigation = [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
    { title: 'Campaigns', href: '/campaigns', icon: Megaphone },
];

export default function AppSidebar() {
    const { url, props } = usePage<SharedProps>();

    return (
        <div className="flex h-full flex-col gap-2 p-2">
            <Link href="/dashboard" className="rounded-md p-2 hover:bg-sidebar-accent">
                <AppLogo name={props.name} />
            </Link>

            <nav className="flex flex-1 flex-col gap-1 px-0 py-2">
                <p className="px-2 pb-1 text-xs font-medium text-sidebar-foreground/70">Platform</p>
                {navigation.map(({ title, href, icon: Icon }) => {
                    const active = url === href || url.startsWith(`${href}/`) || url.startsWith(`${href}?`);

                    return (
                        <Link
                            key={href}
                            href={href}
                            prefetch
                            className={cn(
                                'flex h-8 items-center gap-2 rounded-md px-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&_svg]:size-4',
                                active && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
                            )}
                        >
                            <Icon />
                            {title}
                        </Link>
                    );
                })}
            </nav>

            {props.auth.user && <UserMenu user={props.auth.user} />}
        </div>
    );
}

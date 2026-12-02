import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight, PanelLeft } from 'lucide-react';
import { Fragment, type ReactNode, useEffect } from 'react';
import { toast } from 'sonner';

import AppSidebar from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Toaster } from '@/components/ui/sonner';
import type { BreadcrumbItem } from '@/types';

function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
    return (
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            {items.map((item, index) => (
                <Fragment key={item.href}>
                    {index > 0 && <ChevronRight className="size-3.5 shrink-0" />}
                    {index === items.length - 1 ? (
                        <span className="truncate font-normal text-foreground">{item.title}</span>
                    ) : (
                        <Link href={item.href} className="truncate transition-colors hover:text-foreground">
                            {item.title}
                        </Link>
                    )}
                </Fragment>
            ))}
        </nav>
    );
}

function FlashToasts() {
    const { flash } = usePage();

    useEffect(() => {
        if (typeof flash.toast === 'string') {
            toast.success(flash.toast);
        }
    }, [flash]);

    return <Toaster position="top-right" />;
}

export default function AppLayout({
    title,
    breadcrumbs = [],
    children,
}: {
    title: string;
    breadcrumbs?: BreadcrumbItem[];
    children: ReactNode;
}) {
    return (
        <div className="flex min-h-svh w-full bg-sidebar">
            <Head title={title} />

            <aside className="fixed inset-y-0 left-0 hidden w-64 text-sidebar-foreground md:block">
                <AppSidebar />
            </aside>

            <div className="flex min-w-0 flex-1 flex-col bg-background md:m-2 md:ml-64 md:rounded-xl md:shadow-sm">
                <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 md:px-6">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="-ml-2 md:hidden">
                                <PanelLeft />
                                <span className="sr-only">Toggle navigation</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent>
                            <SheetTitle className="sr-only">Navigation</SheetTitle>
                            <AppSidebar />
                        </SheetContent>
                    </Sheet>
                    <Breadcrumbs items={breadcrumbs} />
                </header>

                <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">{children}</main>
            </div>

            <FlashToasts />
        </div>
    );
}

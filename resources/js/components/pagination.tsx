import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PaginationLink } from '@/types';

function label(link: PaginationLink, index: number, count: number) {
    if (index === 0) {
        return <ChevronLeft />;
    }

    if (index === count - 1) {
        return <ChevronRight />;
    }

    return link.label;
}

export default function Pagination({ links }: { links: PaginationLink[] }) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
            {links.map((link, index) => {
                const content = label(link, index, links.length);
                const className = cn(
                    buttonVariants({ variant: link.active ? 'outline' : 'ghost', size: 'icon' }),
                    'size-8',
                );

                return link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        preserveState
                        aria-current={link.active ? 'page' : undefined}
                        className={className}
                    >
                        {content}
                    </Link>
                ) : (
                    <span key={index} className={cn(className, 'pointer-events-none opacity-50')}>
                        {content}
                    </span>
                );
            })}
        </nav>
    );
}

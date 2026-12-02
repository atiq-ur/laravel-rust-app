import { Link, router } from '@inertiajs/react';
import { Megaphone, MoreHorizontal, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import CampaignStatusBadge, { channelLabel, statuses } from '@/components/campaign-status-badge';
import DeleteCampaignDialog from '@/components/delete-campaign-dialog';
import Heading from '@/components/heading';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatMoney } from '@/lib/utils';
import type { Campaign, CampaignStatus, Paginator } from '@/types';

interface Filters {
    search: string | null;
    status: CampaignStatus | null;
}

interface Props {
    campaigns: Paginator<Campaign>;
    filters: Filters;
}

function applyFilters(filters: Filters) {
    router.get(
        '/campaigns',
        {
            search: filters.search || undefined,
            status: filters.status || undefined,
        },
        { preserveState: true, preserveScroll: true, replace: true },
    );
}

export default function Index({ campaigns, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [deleting, setDeleting] = useState<Campaign | null>(null);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const timeout = setTimeout(() => applyFilters({ ...filters, search }), 300);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const filtered = Boolean(filters.search || filters.status);

    return (
        <AppLayout title="Campaigns" breadcrumbs={[{ title: 'Campaigns', href: '/campaigns' }]}>
            <Heading title="Campaigns" description="Plan, launch and track your marketing campaigns.">
                <Button asChild>
                    <Link href="/campaigns/create">
                        <Plus />
                        New campaign
                    </Link>
                </Button>
            </Heading>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative sm:max-w-xs sm:flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search campaigns..."
                        className="pl-9"
                    />
                </div>
                <Select
                    value={filters.status ?? 'all'}
                    onValueChange={(value) =>
                        applyFilters({ search, status: value === 'all' ? null : (value as CampaignStatus) })
                    }
                >
                    <SelectTrigger className="sm:w-44">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        {statuses.map(({ value, label }) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Card className="gap-0 py-0">
                {campaigns.data.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                            <Megaphone className="size-5 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <p className="font-medium">{filtered ? 'No matching campaigns' : 'No campaigns yet'}</p>
                            <p className="text-sm text-muted-foreground">
                                {filtered
                                    ? 'Try a different search or status filter.'
                                    : 'Create your first campaign to get started.'}
                            </p>
                        </div>
                        {!filtered && (
                            <Button asChild size="sm" className="mt-2">
                                <Link href="/campaigns/create">
                                    <Plus />
                                    New campaign
                                </Link>
                            </Button>
                        )}
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="pl-6">Name</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Channel</TableHead>
                                <TableHead className="text-right">Budget</TableHead>
                                <TableHead>Schedule</TableHead>
                                <TableHead className="w-12 pr-6" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.data.map((campaign) => (
                                <TableRow key={campaign.id}>
                                    <TableCell className="max-w-xs pl-6">
                                        <Link
                                            href={`/campaigns/${campaign.id}`}
                                            className="block truncate font-medium hover:underline"
                                        >
                                            {campaign.name}
                                        </Link>
                                    </TableCell>
                                    <TableCell>
                                        <CampaignStatusBadge status={campaign.status} />
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {channelLabel(campaign.channel)}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {formatMoney(campaign.budget)}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {formatDate(campaign.starts_on)} – {formatDate(campaign.ends_on)}
                                    </TableCell>
                                    <TableCell className="pr-6">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="size-8">
                                                    <MoreHorizontal />
                                                    <span className="sr-only">Actions</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/campaigns/${campaign.id}/edit`}>
                                                        <Pencil />
                                                        Edit
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    variant="destructive"
                                                    onSelect={() => setDeleting(campaign)}
                                                >
                                                    <Trash2 />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </Card>

            {campaigns.total > 0 && (
                <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <p className="text-sm text-muted-foreground">
                        Showing {campaigns.from}–{campaigns.to} of {campaigns.total}
                    </p>
                    <Pagination links={campaigns.links} />
                </div>
            )}

            <DeleteCampaignDialog campaign={deleting} onClose={() => setDeleting(null)} />
        </AppLayout>
    );
}

import { Link } from '@inertiajs/react';
import { ArrowRight, CircleDollarSign, Megaphone, Plus, Zap } from 'lucide-react';

import CampaignStatusBadge, { channelLabel } from '@/components/campaign-status-badge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatMoney } from '@/lib/utils';
import type { Campaign } from '@/types';

interface Props {
    stats: { total: number; active: number; budget: string };
    recent: Campaign[];
}

export default function Dashboard({ stats, recent }: Props) {
    const cards = [
        { label: 'Total campaigns', value: stats.total.toString(), icon: Megaphone },
        { label: 'Active campaigns', value: stats.active.toString(), icon: Zap },
        { label: 'Total budget', value: formatMoney(stats.budget), icon: CircleDollarSign },
    ];

    return (
        <AppLayout title="Dashboard" breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Heading title="Dashboard" description="An overview of your marketing campaigns.">
                <Button asChild>
                    <Link href="/campaigns/create">
                        <Plus />
                        New campaign
                    </Link>
                </Button>
            </Heading>

            <div className="grid gap-4 md:grid-cols-3">
                {cards.map(({ label, value, icon: Icon }) => (
                    <Card key={label} className="gap-2">
                        <CardHeader>
                            <CardDescription>{label}</CardDescription>
                            <CardAction>
                                <Icon className="size-4 text-muted-foreground" />
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-semibold tabular-nums">{value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent campaigns</CardTitle>
                    <CardDescription>The latest campaigns you created.</CardDescription>
                    <CardAction>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/campaigns">
                                View all
                                <ArrowRight />
                            </Link>
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent>
                    {recent.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            No campaigns yet. Create your first one to get started.
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {recent.map((campaign) => (
                                <li key={campaign.id}>
                                    <Link
                                        href={`/campaigns/${campaign.id}`}
                                        className="-mx-2 flex items-center justify-between gap-4 rounded-md px-2 py-3 hover:bg-muted/50"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">{campaign.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {channelLabel(campaign.channel)} · {formatMoney(campaign.budget)}
                                            </p>
                                        </div>
                                        <CampaignStatusBadge status={campaign.status} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </AppLayout>
    );
}

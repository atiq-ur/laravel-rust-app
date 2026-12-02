import { Link } from '@inertiajs/react';
import { CalendarDays, CircleDollarSign, Pencil, Radio, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import CampaignStatusBadge, { channelLabel } from '@/components/campaign-status-badge';
import DeleteCampaignDialog from '@/components/delete-campaign-dialog';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatMoney } from '@/lib/utils';
import type { Campaign } from '@/types';

function Detail({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4">
                {icon}
            </div>
            <div className="space-y-0.5">
                <p className="text-xs text-muted-foreground">{label}</p>
                <div className="text-sm font-medium">{children}</div>
            </div>
        </div>
    );
}

export default function Show({ campaign }: { campaign: Campaign }) {
    const [deleting, setDeleting] = useState<Campaign | null>(null);

    return (
        <AppLayout
            title={campaign.name}
            breadcrumbs={[
                { title: 'Campaigns', href: '/campaigns' },
                { title: campaign.name, href: `/campaigns/${campaign.id}` },
            ]}
        >
            <Heading title={campaign.name} description={`Created ${formatDate(campaign.created_at.slice(0, 10))}`}>
                <Button variant="outline" asChild>
                    <Link href={`/campaigns/${campaign.id}/edit`}>
                        <Pencil />
                        Edit
                    </Link>
                </Button>
                <Button variant="destructive" onClick={() => setDeleting(campaign)}>
                    <Trash2 />
                    Delete
                </Button>
            </Heading>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {campaign.description ? (
                            <p className="text-sm leading-relaxed whitespace-pre-line">{campaign.description}</p>
                        ) : (
                            <p className="text-sm text-muted-foreground">No description provided.</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Details</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-5">
                        <Detail icon={<Radio />} label="Status">
                            <CampaignStatusBadge status={campaign.status} />
                        </Detail>
                        <Detail icon={<Radio />} label="Channel">
                            {channelLabel(campaign.channel)}
                        </Detail>
                        <Detail icon={<CircleDollarSign />} label="Budget">
                            <span className="tabular-nums">{formatMoney(campaign.budget)}</span>
                        </Detail>
                        <Detail icon={<CalendarDays />} label="Schedule">
                            {formatDate(campaign.starts_on)} – {formatDate(campaign.ends_on)}
                        </Detail>
                    </CardContent>
                </Card>
            </div>

            <DeleteCampaignDialog campaign={deleting} onClose={() => setDeleting(null)} />
        </AppLayout>
    );
}

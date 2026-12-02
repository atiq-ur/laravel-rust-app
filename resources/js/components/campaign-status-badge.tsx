import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { CampaignChannel, CampaignStatus } from '@/types';

export const statuses: { value: CampaignStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'active', label: 'Active' },
    { value: 'paused', label: 'Paused' },
    { value: 'completed', label: 'Completed' },
];

export const channels: { value: CampaignChannel; label: string }[] = [
    { value: 'email', label: 'Email' },
    { value: 'social', label: 'Social' },
    { value: 'search', label: 'Search' },
    { value: 'display', label: 'Display' },
];

const styles: Record<CampaignStatus, string> = {
    draft: 'bg-muted text-muted-foreground',
    active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    paused: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    completed: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
};

export function channelLabel(channel: CampaignChannel) {
    return channels.find(({ value }) => value === channel)?.label ?? channel;
}

export default function CampaignStatusBadge({ status }: { status: CampaignStatus }) {
    return (
        <Badge variant="outline" className={cn('border-transparent', styles[status])}>
            <span className="size-1.5 rounded-full bg-current" />
            {statuses.find(({ value }) => value === status)?.label ?? status}
        </Badge>
    );
}

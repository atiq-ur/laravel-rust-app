import CampaignForm from '@/components/campaign-form';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { Campaign } from '@/types';

export default function Edit({ campaign }: { campaign: Campaign }) {
    return (
        <AppLayout
            title={`Edit ${campaign.name}`}
            breadcrumbs={[
                { title: 'Campaigns', href: '/campaigns' },
                { title: campaign.name, href: `/campaigns/${campaign.id}` },
                { title: 'Edit', href: `/campaigns/${campaign.id}/edit` },
            ]}
        >
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
                <Heading title="Edit campaign" description="Update the details, budget and schedule." />
                <Card>
                    <CardContent>
                        <CampaignForm campaign={campaign} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

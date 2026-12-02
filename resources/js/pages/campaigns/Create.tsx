import CampaignForm from '@/components/campaign-form';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

export default function Create() {
    return (
        <AppLayout
            title="New campaign"
            breadcrumbs={[
                { title: 'Campaigns', href: '/campaigns' },
                { title: 'New campaign', href: '/campaigns/create' },
            ]}
        >
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
                <Heading title="New campaign" description="Set up the details, budget and schedule." />
                <Card>
                    <CardContent>
                        <CampaignForm />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

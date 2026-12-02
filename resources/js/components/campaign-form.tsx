import { Form, Link } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';

import { channels, statuses } from '@/components/campaign-status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Campaign } from '@/types';

export default function CampaignForm({ campaign }: { campaign?: Campaign }) {
    const action = campaign ? `/campaigns/${campaign.id}` : '/campaigns';

    return (
        <Form action={action} method={campaign ? 'put' : 'post'} className="flex flex-col gap-6">
            {({ errors, processing }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={campaign?.name}
                            placeholder="Spring product launch"
                            aria-invalid={!!errors.name}
                            autoFocus
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            name="description"
                            rows={4}
                            defaultValue={campaign?.description ?? ''}
                            placeholder="What is this campaign about?"
                            aria-invalid={!!errors.description}
                        />
                        <InputError message={errors.description} />
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="status">Status</Label>
                            <Select name="status" defaultValue={campaign?.status ?? 'draft'}>
                                <SelectTrigger id="status" aria-invalid={!!errors.status}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {statuses.map(({ value, label }) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.status} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="channel">Channel</Label>
                            <Select name="channel" defaultValue={campaign?.channel ?? 'email'}>
                                <SelectTrigger id="channel" aria-invalid={!!errors.channel}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {channels.map(({ value, label }) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.channel} />
                        </div>
                    </div>

                    <div className="grid gap-2 sm:max-w-xs">
                        <Label htmlFor="budget">Budget (USD)</Label>
                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
                                $
                            </span>
                            <Input
                                id="budget"
                                name="budget"
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                className="pl-7"
                                defaultValue={campaign?.budget}
                                placeholder="5000.00"
                                aria-invalid={!!errors.budget}
                            />
                        </div>
                        <InputError message={errors.budget} />
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="starts_on">Start date</Label>
                            <Input
                                id="starts_on"
                                name="starts_on"
                                type="date"
                                defaultValue={campaign?.starts_on}
                                aria-invalid={!!errors.starts_on}
                            />
                            <InputError message={errors.starts_on} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="ends_on">
                                End date <span className="font-normal text-muted-foreground">(optional)</span>
                            </Label>
                            <Input
                                id="ends_on"
                                name="ends_on"
                                type="date"
                                defaultValue={campaign?.ends_on ?? ''}
                                aria-invalid={!!errors.ends_on}
                            />
                            <InputError message={errors.ends_on} />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 border-t pt-6">
                        <Button type="submit" disabled={processing}>
                            {processing && <LoaderCircle className="animate-spin" />}
                            {campaign ? 'Save changes' : 'Create campaign'}
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href={campaign ? `/campaigns/${campaign.id}` : '/campaigns'}>Cancel</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}

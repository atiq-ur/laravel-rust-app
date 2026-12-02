export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface SharedProps {
    name: string;
    auth: { user: User | null };
    status: string | null;
    [key: string]: unknown;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';

export type CampaignChannel = 'email' | 'social' | 'search' | 'display';

export interface Campaign {
    id: number;
    user_id: number;
    name: string;
    description: string | null;
    status: CampaignStatus;
    channel: CampaignChannel;
    budget: string;
    starts_on: string;
    ends_on: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

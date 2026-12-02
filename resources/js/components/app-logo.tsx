import { Megaphone } from 'lucide-react';

export default function AppLogo({ name }: { name: string }) {
    return (
        <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <Megaphone className="size-4" />
            </div>
            <span className="truncate text-sm font-semibold">{name}</span>
        </div>
    );
}

import { Instagram, Twitter, Youtube } from "lucide-react";

const SOCIALS = [
    { id: "twitter", Icon: Twitter, href: "#" },
    { id: "instagram", Icon: Instagram, href: "#" },
    { id: "youtube", Icon: Youtube, href: "#" },
];

export default function FooterSocial() {
    return (
        <div className="flex items-center gap-3">
            {SOCIALS.map(({ id, Icon, href }, i) => (
                <a
                    key={id}
                    href={href}
                    data-testid={`footer-social-${i}`}
                    className="h-10 w-10 rounded-full border border-app grid place-items-center text-app hover:bg-accent-app hover:text-on-accent hover:border-transparent transition-colors"
                >
                    <Icon className="h-4 w-4" />
                </a>
            ))}
        </div>
    );
}

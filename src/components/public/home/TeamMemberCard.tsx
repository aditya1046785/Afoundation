import Image from "@/components/ui/site-image";
import { Instagram, Facebook, Twitter, Linkedin } from "lucide-react";
import { getInitials } from "@/lib/utils";
import teamStyles from "./TeamPreview.module.css";

export interface TeamPreviewMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  category: string;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
}

const socialLinks = [
  { key: "instagramUrl", label: "Instagram", Icon: Instagram },
  { key: "facebookUrl", label: "Facebook", Icon: Facebook },
  { key: "twitterUrl", label: "Twitter", Icon: Twitter },
  { key: "linkedinUrl", label: "LinkedIn", Icon: Linkedin },
] as const;

export function TeamMemberCard({ member }: { member: TeamPreviewMember }) {
  return (
    <article className={`group ${teamStyles.teamCard}`}>
      <div className={teamStyles.teamPortrait}>
        {member.photo ? (
          <Image
            src={member.photo}
            alt={member.name}
            fill
            className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105"
            sizes="(max-width: 639px) 78vw, (max-width: 1023px) 280px, 290px"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#023727]/10">
            <span className="font-[family-name:var(--font-home-heading)] text-6xl font-semibold text-[#023727]">
              {getInitials(member.name)}
            </span>
          </div>
        )}
        {member.category && (
          <span className={teamStyles.teamCategory}>{member.category}</span>
        )}
      </div>

      <div className={teamStyles.teamCaption}>
        <h3 className="font-[family-name:var(--font-home-heading)] text-[22px] font-semibold leading-6 text-[#023727]">
          {member.name}
        </h3>
        <p className="mt-1 text-xs font-semibold leading-5 tracking-wide text-[#ab3600]">
          {member.role}
        </p>
        {socialLinks.some(({ key }) => member[key]) && (
          <div className="pt-2">
            <div className="flex flex-wrap gap-2">
              {socialLinks.map(({ key, label, Icon }) =>
                member[key] ? (
                  <a
                    key={key}
                    href={member[key]!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on ${label}`}
                    className="flex size-10 items-center justify-center rounded-[8px] bg-[#f6f3ee] text-[#023727] transition-colors hover:bg-[#023727] hover:text-white"
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </a>
                ) : null,
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

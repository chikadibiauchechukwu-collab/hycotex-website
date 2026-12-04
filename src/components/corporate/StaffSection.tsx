import { Users } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';

export interface StaffMember {
  name: string;
  role: string;
  department: string;
  bio: string;
  photo: string;
}

/**
 * Populate with verified HYCOTEX staff names, roles, departments, bios, and
 * photographs as supplied by the company. Never invent placeholder employees.
 */
export const STAFF_MEMBERS: StaffMember[] = [];

/**
 * "THE PEOPLE BEHIND THE WORK." — responsive team showcase.
 */
export function StaffSection() {
  return (
    <section className="relative border-t border-white/10 bg-graphite-950 py-24 lg:py-32">
      <Container>
        <Reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-teal-400">
              Our Team
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              THE PEOPLE BEHIND THE WORK.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-300">
              The technical, engineering, and operations personnel supporting HYCOTEX Nigeria
              Limited.
            </p>
          </div>
        </Reveal>

        {STAFF_MEMBERS.length > 0 ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STAFF_MEMBERS.map((member, idx) => (
              <Reveal key={member.name} delay={idx * 0.05}>
                <article className="group overflow-hidden rounded-sm border border-white/10 bg-graphite-900 transition-colors hover:border-teal-400/50">
                  <div className="aspect-[4/5] overflow-hidden bg-graphite-800">
                    <img
                      src={member.photo}
                      alt={`${member.name} — ${member.role}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6">
                    <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-teal-400">
                      {member.department}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
                      {member.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-charcoal-300">{member.role}</p>
                    {member.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-charcoal-400">{member.bio}</p>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal delay={0.08} className="mt-10">
            <div className="flex items-start gap-4 rounded-sm border border-white/10 bg-graphite-900/50 p-6 sm:p-8">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-white">
                  Verified staff profiles are being prepared.
                </p>
                <p className="mt-1 text-sm text-charcoal-400">
                  Team photographs, names, and departments will appear here once supplied by
                  HYCOTEX.
                </p>
              </div>
            </div>
          </Reveal>
        )}
      </Container>
    </section>
  );
}

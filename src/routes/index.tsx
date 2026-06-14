import { createFileRoute } from "@tanstack/react-router";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Compass, Feather, Heart, ScrollText, Sparkles } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import heroImg from "@/assets/hero-library.jpg";
import { FadeIn, staggerDelay } from "@/components/site/FadeIn";
import { cn } from "@/lib/utils";
import { normalizeSectionId, scrollToSection } from "@/lib/scroll-to-section";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SalinDiwa — Digital na Aklatan ng Salin at Panitikang Filipino" },
      { name: "description", content: "Digital na aklatan ng mga akdang pampanitikan sa Ingles at Filipino, kasama ang mga desisyon sa pagsasalin sa bawat akda." },
      { property: "og:title", content: "SalinDiwa — Tuklasin ang Aklatan ng Salin at Panitikang Filipino" },
      { property: "og:description", content: "Tuklasin ang koleksyon ng mga akdang pampanitikan sa Ingles at masining nilang salin sa Filipino, kasama ang mga desisyon sa pagsasalin sa bawat akda." },
      { property: "og:url", content: "https://salindiwa.lovable.app/" },
    ],
    links: [
      { rel: "canonical", href: "https://salindiwa.lovable.app/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "SalinDiwa",
              url: "https://salindiwa.lovable.app/",
              description: "Digital na aklatan ng mga akdang pampanitikan sa Ingles at Filipino.",
            },
            {
              "@type": "Organization",
              name: "SalinDiwa",
              url: "https://salindiwa.lovable.app/",
            },
          ],
        }),
      },
    ],
  }),
  component: Home,
});

function Home() {
  const hash = useRouterState({ select: (s) => s.location.hash });

  useEffect(() => {
    const sectionId = normalizeSectionId(hash);
    if (!sectionId) return;

    const scroll = () => scrollToSection(sectionId);

    const timer = window.setTimeout(scroll, 150);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <VideoSection />
        <TeamSection />
      </main>
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img src={heroImg} alt="" className="h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-background/70 via-background/55 to-background/30" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
      </div>
      <div className="container mx-auto px-4 sm:px-6 py-24 md:py-36 lg:py-44">
        <div className="max-w-3xl mx-auto text-center">
          <p className="animate-fade-up font-ui text-[0.7rem] uppercase tracking-[0.4em] text-accent mb-6">
            ✦ Digital na Aklatang Pampanitikan ✦
          </p>
          <h1 className="animate-fade-up-delay-1 font-display font-bold leading-[1.02] text-foreground drop-shadow-[0_4px_30px_oklch(0.80_0.14_80/0.25)]">
            <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-8xl">
              Salin<span className="text-accent italic">Diwa</span>
            </span>
            <span className="animate-fade-up-delay-2 mt-6 block font-serif italic text-2xl md:text-3xl font-normal text-foreground/85">
              Hiraya sa Pagitan ng mga Tula at Luha
            </span>
          </h1>
          <div className="animate-fade-up-delay-2 ornament-divider my-8 max-w-md mx-auto">
            <Feather className="h-4 w-4" />
          </div>
          <p className="animate-fade-up-delay-3 mx-auto max-w-xl font-prose text-base md:text-lg text-muted-foreground leading-relaxed">
            Pinapanatili at ipinagdiriwang ang mga akdang pampanitikan sa Ingles
            at ang kanilang masining na salin sa wikang Filipino — kasama ang
            bawat desisyon sa pagsasalin.
          </p>
          <div className="animate-fade-up-delay-3 mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="btn-shine bg-gradient-to-br from-accent to-[oklch(0.70_0.13_72)] text-accent-foreground hover:bg-accent font-ui shadow-[var(--shadow-book)]">
              <Link to="/aklatan">
                Tuklasin ang Aklatan <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="btn-shine font-ui border-accent/30 bg-card/40 backdrop-blur hover:border-accent/60 hover:text-accent">
              <a href="#tungkol">Alamin Pa</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

const pillars = [
  { icon: Compass, title: "Misyon", text: "Ipakita ang orihinal na bersyon ng mga akdang pampanitikan kasabay ng kanilang salin sa wikang Filipino, upang mapanatili at maipalaganap ang panitikan sa bawat henerasyon." },
  { icon: Sparkles, title: "Bisyon", text: "Maging pangunahing digital na aklatan ng makabuluhang panitikan kung saan nagtatagpo ang dalawang wika sa isang masining at iginagalang na anyo." },
  { icon: Heart, title: "Layunin", text: "Bigyang-pugay ang sining ng pagsasalin sa pamamagitan ng dokumentadong Desisyon sa Pagsasalin para sa bawat akda — paghikayat sa pag-aaral, pagbasa, at pagpapahalaga." },
];

function About() {
  return (
    <FadeIn as="section" id="tungkol" className="container mx-auto px-4 sm:px-6 py-20 md:py-28 scroll-mt-24">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Tungkol</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl font-bold text-foreground">Ano ang SalinDiwa?</h2>
        <div className="ornament-divider my-6 max-w-sm mx-auto">
          <ScrollText className="h-4 w-4" />
        </div>
        <p className="font-serif text-lg md:text-xl text-muted-foreground leading-relaxed drop-cap">
          Ang SalinDiwa ay isang digital na aklatan ng mga akdang pampanitikan na
          naglalayong ipakita ang orihinal na bersyon ng mga akda at ang kanilang
          salin sa wikang Filipino kasama ang mga desisyon sa pagsasalin.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {pillars.map((p, i) => (
          <FadeIn key={p.title} delay={0.15 + staggerDelay(i, 0.1)}>
          <Card
            className="glass-card hover-lift rounded-xl h-full"
          >
            <CardContent className="p-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-accent/15 text-accent mb-5 ring-1 ring-accent/30 shadow-[var(--shadow-glow-gold)]">
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground mb-3">{p.title}</h3>
              <p className="font-prose text-[0.95rem] leading-relaxed text-muted-foreground">{p.text}</p>
            </CardContent>
          </Card>
          </FadeIn>
        ))}
      </div>
    </FadeIn>
  );
}

function VideoSection() {
  return (
    <FadeIn as="section" id="video" delay={0.1} className="panel-parchment py-20 md:py-28 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Video</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl font-bold text-foreground">Malikhaing Presentasyon ng Salin</h2>
          <div className="ornament-divider my-6 max-w-xs mx-auto">
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="font-body text-muted-foreground">
            Isang panimulang paglalakbay sa daigdig ng panitikan at pagsasalin.
          </p>
        </div>
        <FadeIn delay={0.2} className="max-w-4xl mx-auto rounded-xl overflow-hidden shadow-[var(--shadow-book)] ring-1 ring-accent/25 glass-card">
          <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
            <iframe
              className="absolute inset-0 h-full w-full"
              src="https://www.youtube.com/embed/w9Z7hv5oF50"
              title="Promosyonal na video ng SalinDiwa"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </FadeIn>
      </div>
    </FadeIn>
  );
}

function teamCardGridClass(index: number, total: number) {
  const isLast = index === total - 1;
  if (!isLast) return undefined;

  return cn(
    total % 2 === 1 &&
      "sm:col-span-2 sm:max-w-[calc(50%-0.375rem)] sm:justify-self-center lg:col-span-1 lg:max-w-none lg:justify-self-auto",
    total % 3 === 1 && "lg:col-start-2",
  );
}

function TeamMemberCard({ member }: { member: { id: string; name: string; role: string; image: string | null } }) {
  const isHans = member.name === "Caga-anan, Hans Uriel";
  return (
    <Card className="group glass-card hover-lift flex h-full flex-row items-center gap-3 sm:gap-4 rounded-xl p-3 sm:p-4">
      <div
        className={cn(
          "relative flex h-[96px] w-[96px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[oklch(0.58_0.06_75)] sm:h-[100px] sm:w-[100px]",
          isHans ? "bg-white" : "bg-secondary/40",
        )}
        aria-hidden
      >
        {member.image ? (
          isHans ? (
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${member.image})`,
                backgroundSize: "contain",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
              }}
            />
          ) : (
            <img
              src={member.image}
              alt={`Larawan ni ${member.name}`}
              className="absolute inset-0 h-full w-full min-h-full min-w-full object-cover object-[center_20%] origin-center transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/70">
            <Feather className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
        <h3 className="font-display text-sm font-bold leading-snug text-foreground sm:text-base lg:text-[1.05rem]">
          {member.name}
        </h3>
        <p className="mt-1 font-ui text-[10px] uppercase leading-snug tracking-wide text-accent/90 sm:text-xs">
          {member.role}
        </p>
        <span
          className="mt-2.5 block h-px w-12 bg-gradient-to-r from-accent/80 via-accent/40 to-transparent sm:mt-3 sm:w-14"
          aria-hidden
        />
      </div>
    </Card>
  );
}

function TeamSection() {
  const { data: team } = useQuery({
    queryKey: ["team"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("team_members")
        .select("*")
        .order("position");
      if (error) throw error;
      return data ?? [];
    },
  });

  const members = team ?? [];

  return (
    <FadeIn as="section" id="pangkat" delay={0.1} className="container mx-auto px-4 sm:px-6 py-20 md:py-28 scroll-mt-24">
      <div className="text-center max-w-3xl mx-auto mb-10">
        <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Pangkat</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl font-bold text-foreground">Ang mga Likod ng SalinDiwa</h2>
        <div className="ornament-divider my-6 max-w-xs mx-auto">
          <Feather className="h-4 w-4" />
        </div>
        <p className="font-body text-muted-foreground">
          Mga manunulat, tagasalin, at tagapagsaliksik na nagbibigay-buhay sa aklatan.
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m, i) => (
          <FadeIn
            key={m.id}
            delay={0.2 + staggerDelay(i, 0.06)}
            className={cn("h-full", teamCardGridClass(i, members.length))}
          >
            <TeamMemberCard member={m} />
          </FadeIn>
        ))}
      </div>
    </FadeIn>
  );
}

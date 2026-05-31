import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Compass, Feather, Heart, ScrollText, Sparkles } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import heroImg from "@/assets/hero-library.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SalinDiwa — Hiraya sa Pagitan ng mga Tula at Luha" },
      { name: "description", content: "Digital na aklatan ng panitikang Ingles at ang kanilang salin sa Filipino, kasama ang mga desisyon sa pagsasalin." },
      { property: "og:title", content: "SalinDiwa" },
      { property: "og:description", content: "Hiraya sa Pagitan ng mga Tula at Luha." },
    ],
  }),
  component: Home,
});

function Home() {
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
        <img src={heroImg} alt="" className="h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/85 to-background/60" />
      </div>
      <div className="container mx-auto px-4 sm:px-6 py-20 md:py-32 lg:py-40">
        <div className="max-w-3xl mx-auto text-center">
          <p className="animate-fade-up font-ui text-sm uppercase tracking-[0.3em] text-accent mb-6">
            Digital na Aklatang Pampanitikan
          </p>
          <h1 className="animate-fade-up-delay-1 font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[1.02] text-foreground">
            Salin<span className="text-accent">Diwa</span>
          </h1>
          <p className="animate-fade-up-delay-2 mt-6 font-serif italic text-2xl md:text-3xl text-foreground/80">
            Hiraya sa Pagitan ng mga Tula at Luha
          </p>
          <div className="animate-fade-up-delay-2 ornament-divider my-8 max-w-md mx-auto">
            <Feather className="h-4 w-4" />
          </div>
          <p className="animate-fade-up-delay-3 mx-auto max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
            Pinapanatili at ipinagdiriwang ang mga akdang pampanitikan sa Ingles
            at ang kanilang masining na salin sa wikang Filipino — kasama ang
            bawat desisyon sa pagsasalin.
          </p>
          <div className="animate-fade-up-delay-3 mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 font-ui shadow-[var(--shadow-book)]">
              <Link to="/aklatan">
                Tuklasin ang Aklatan <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="font-ui border-foreground/20">
              <a href="#about">Alamin Pa</a>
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
    <section id="about" className="container mx-auto px-4 sm:px-6 py-20 md:py-28 scroll-mt-20">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Tungkol</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl font-bold text-foreground">Ano ang SalinDiwa?</h2>
        <div className="ornament-divider my-6 max-w-sm mx-auto">
          <ScrollText className="h-4 w-4" />
        </div>
        <p className="font-serif text-lg md:text-xl text-muted-foreground leading-relaxed">
          Ang SalinDiwa ay isang digital na aklatan ng mga akdang pampanitikan na
          naglalayong ipakita ang orihinal na bersyon ng mga akda at ang kanilang
          salin sa wikang Filipino kasama ang mga desisyon sa pagsasalin.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {pillars.map((p, i) => (
          <Card
            key={p.title}
            className="border-border/70 bg-card shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-book)] transition-all duration-300 hover:-translate-y-1"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <CardContent className="p-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-accent/15 text-accent mb-5">
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground mb-3">{p.title}</h3>
              <p className="font-body text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function VideoSection() {
  return (
    <section id="video" className="bg-secondary/50 py-20 md:py-28 scroll-mt-20">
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
        <div className="max-w-4xl mx-auto rounded-lg overflow-hidden shadow-[var(--shadow-book)] ring-1 ring-border bg-card">
          <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
            <iframe
              className="absolute inset-0 h-full w-full"
              src="https://www.youtube.com/embed/dQw4w9WgXcQ"
              title="Promosyonal na video ng SalinDiwa"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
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

  return (
    <section id="team" className="container mx-auto px-4 sm:px-6 py-20 md:py-28 scroll-mt-20">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Pangkat</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl font-bold text-foreground">Ang mga Likod ng SalinDiwa</h2>
        <div className="ornament-divider my-6 max-w-xs mx-auto">
          <Feather className="h-4 w-4" />
        </div>
        <p className="font-body text-muted-foreground">
          Mga manunulat, tagasalin, at tagapagsaliksik na nagbibigay-buhay sa aklatan.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {(team ?? []).map((m) => (
          <Card key={m.id} className="group bg-card border-border/70 overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-book)] transition-all duration-300 hover:-translate-y-1">
            <div className="aspect-square overflow-hidden bg-secondary">
              {m.image ? (
                <img src={m.image} alt={`Larawan ni ${m.name}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                  <Feather className="h-8 w-8" />
                </div>
              )}
            </div>
            <CardContent className="p-5">
              <h3 className="font-display text-lg font-bold text-foreground">{m.name}</h3>
              <p className="text-xs font-ui uppercase tracking-wider text-accent mt-1">{m.role}</p>
              {m.description && (
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{m.description}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

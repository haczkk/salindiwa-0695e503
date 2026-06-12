import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";
import { AtmosphericBackground } from "@/components/site/AtmosphericBackground";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Hindi natagpuan ang pahina</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Ang pahinang hinahanap mo ay wala o nailipat na.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Bumalik sa Tahanan
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Hindi naipakita ang pahina
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          May naganap na problema. Subukan muling i-refresh.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Subukan Muli
          </button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent">
            Tahanan
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SalinDiwa — Hiraya sa Pagitan ng mga Tula at Luha" },
      { name: "description", content: "Digital na aklatan ng mga akdang pampanitikan sa Ingles at Filipino, kasama ang mga desisyon sa pagsasalin." },
      { property: "og:title", content: "SalinDiwa — Hiraya sa Pagitan ng mga Tula at Luha" },
      { name: "twitter:title", content: "SalinDiwa — Hiraya sa Pagitan ng mga Tula at Luha" },
      { property: "og:description", content: "Digital na aklatan ng mga akdang pampanitikan sa Ingles at Filipino, kasama ang mga desisyon sa pagsasalin." },
      { name: "twitter:description", content: "Digital na aklatan ng mga akdang pampanitikan sa Ingles at Filipino, kasama ang mga desisyon sa pagsasalin." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/qofKlrNff5Nz0TESPuBOeg16gnF3/social-images/social-1781271892447-download.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/qofKlrNff5Nz0TESPuBOeg16gnF3/social-images/social-1781271892447-download.webp" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico?v=20260612", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png?v=20260612" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png?v=20260612" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon.png?v=20260612" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png?v=20260612" },
      { rel: "manifest", href: "/site.webmanifest?v=20260612" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Merriweather:wght@300;400;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AuthSync() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      router.invalidate();
      queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthSync />
      <AtmosphericBackground />
      <div className="page-enter">
        <Outlet />
      </div>
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  );
}

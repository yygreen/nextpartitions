import { SiteLink as Link } from "./SiteLink";
import {
  Phone, Mail, Menu, X, ChevronDown, ArrowRight,
  Shield, Layers, Box, Paintbrush, Hexagon, Sparkles,
  Wrench, DoorOpen, Lock, CircleDot, Package, Settings2,
  Factory, Ruler, Move, BookOpen, Accessibility, Newspaper, Upload,
} from "lucide-react";
import {
  OverheadBracedDiagram,
  FloorMountedDiagram,
  CeilingHungDiagram,
  FloorToCeilingDiagram,
} from "./MountingStyleIcons";

import { BrandLogo } from "./BrandLogo";
import { CartLink } from "./CartLink";
import { Button } from "./ui/button";
import { useState, useRef, useEffect, type ComponentType } from "react";

interface NavItem {
  label: string;
  to: string;
  description?: string;
  icon: ComponentType<{ className?: string }>;
}

interface NavColumn {
  heading?: string;
  items: NavItem[];
}

interface MegaMenu {
  label: string;
  columns: NavColumn[];
  featured?: { title: string; description: string; to: string; ctaLabel: string };
}

const megaMenus: MegaMenu[] = [
  {
    label: "Partitions",
    columns: [
      {
        heading: "By Material",
        items: [
          { label: "All Partitions", to: "/partitions", description: "Browse all materials & types", icon: Layers },
          { label: "Powder Coated Steel", to: "/partitions/powder-coated-steel", description: "Most popular, budget-friendly", icon: Shield },
          { label: "Solid Plastic (HDPE)", to: "/partitions/solid-plastic-hdpe", description: "Moisture & graffiti resistant", icon: Box },
          { label: "Phenolic", to: "/partitions/phenolic", description: "Premium durability", icon: Hexagon },
          { label: "Plastic Laminate", to: "/partitions/plastic-laminate", description: "Design flexibility", icon: Paintbrush },
          { label: "Stainless Steel", to: "/partitions/stainless-steel", description: "Upscale commercial", icon: Sparkles },
        ],
      },
      {
        heading: "How to Order",
        items: [
          { label: "Shop Stall Kits", to: "/shop/toilet-partitions", description: "Ready-made layouts, 1 to 6 stalls", icon: Package },
          { label: "Design Your Room", to: "/configurator", description: "Your sizes, drawing and price", icon: Ruler },
          { label: "Send Us Your Plans", to: "/send-plans", description: "Upload drawings or photos", icon: Upload },
          { label: "All Ways to Order", to: "/get-a-quote", description: "Or call 1-833-997-7489", icon: Phone },
        ],
      },
    ],
    featured: {
      title: "Not sure which material?",
      description: "Compare all five materials side by side — pricing, durability, and best-fit environments.",
      to: "/partitions",
      ctaLabel: "Compare Materials",
    },
  },
  {
    label: "Mounting Styles",
    columns: [
      {
        heading: "Installation Types",
        items: [
          { label: "All Mounting Styles", to: "/mounting-styles", description: "Compare all options", icon: Settings2 },
          { label: "Overhead Braced", to: "/mounting-styles/overhead-braced", description: "Most common installation", icon: OverheadBracedDiagram },
          { label: "Floor Mounted", to: "/mounting-styles/floor-mounted", description: "Anchored to floor", icon: FloorMountedDiagram },
          { label: "Ceiling Hung", to: "/mounting-styles/ceiling-hung", description: "Suspended from ceiling", icon: CeilingHungDiagram },
          { label: "Floor to Ceiling", to: "/mounting-styles/floor-to-ceiling", description: "Maximum privacy", icon: FloorToCeilingDiagram },
        ],
      },
    ],
    featured: {
      title: "Which mounting style is right?",
      description: "Overhead braced is the most common. Compare all 4 options to find the best fit for your project.",
      to: "/mounting-styles",
      ctaLabel: "View All Styles",
    },
  },
  {
    label: "Hardware & Parts",
    columns: [
      {
        heading: "Shop Hardware",
        items: [
          { label: "All Hardware & Parts", to: "/hardware", description: "Browse all hardware", icon: Wrench },
          { label: "Door Hardware", to: "/hardware/door-hardware", description: "Handles, pulls & strikes", icon: DoorOpen },
          { label: "Locks & Latches", to: "/hardware/locks-latches", description: "Privacy & security", icon: Lock },
          { label: "Hinges", to: "/hardware/hinges", description: "Standard & wrap-around", icon: CircleDot },
          { label: "Doors", to: "/hardware/doors", description: "Replacement stall doors", icon: DoorOpen },
          { label: "Replacement Parts", to: "/hardware/parts", description: "All replacement parts", icon: Package },
        ],
      },
    ],
    featured: {
      title: "Need replacement parts?",
      description: "We stock hardware for all major brands. Find the right part for your partition system.",
      to: "/hardware",
      ctaLabel: "Shop Parts",
    },
  },
  {
    label: "Resources",
    columns: [
      {
        heading: "Guides",
        items: [
          { label: "Stall Dimensions", to: "/guides/bathroom-stall-dimensions", description: "Standard measurements", icon: Ruler },
          { label: "Standard Sizes", to: "/guides/standard-sizes", description: "Size reference guide", icon: Move },
          { label: "Restroom Layout", to: "/guides/restroom-layout", description: "Planning your space", icon: BookOpen },
          { label: "ADA Compliance", to: "/guides/ada-compliance", description: "Accessibility requirements", icon: Accessibility },
        ],
      },
      {
        heading: "Company",
        items: [
          
          { label: "Serviced Industries", to: "/industries", description: "Solutions by industry", icon: Factory },
          { label: "Blog", to: "/blog", description: "Tips & industry news", icon: Newspaper },
        ],
      },
    ],
  },
];

function MegaMenuPanel({
  menu,
  onClose,
  onMouseEnter,
}: {
  menu: MegaMenu;
  onClose: () => void;
  onMouseEnter?: () => void;
}) {
  const totalColumns = menu.columns.length + (menu.featured ? 1 : 0);

  return (
    <div
      className="absolute top-full left-0 right-0 pt-0 z-50 animate-in fade-in duration-150"
      onMouseEnter={onMouseEnter}
    >
      <div className="border-t border-border bg-card shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className={`grid items-start gap-8 ${totalColumns === 3 ? "grid-cols-3" : totalColumns === 2 ? "grid-cols-2" : "grid-cols-1"} ${menu.featured ? "" : ""}`}
               style={{ gridTemplateColumns: menu.featured ? `repeat(${menu.columns.length}, 1fr) 1.1fr` : `repeat(${menu.columns.length}, 1fr)` }}>
            {menu.columns.map((col, i) => (
              <div key={i}>
                {col.heading && (
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4 px-1">{col.heading}</h3>
                )}
                <div className="space-y-1">
                  {col.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex items-start gap-3 rounded-lg px-3 py-2.5 hover:bg-accent transition-colors group"
                        onClick={onClose}
                      >
                        <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center flex-shrink-0 group-hover:bg-brand-red/10 transition-colors">
                          <Icon className="h-4.5 w-4.5 text-muted-foreground group-hover:text-brand-red transition-colors" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-foreground group-hover:text-brand-red transition-colors block">{item.label}</span>
                          {item.description && (
                            <span className="text-xs text-muted-foreground leading-snug block mt-0.5">{item.description}</span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            {menu.featured && (
              <div className="bg-accent/60 rounded-xl p-6 flex flex-col gap-2">
                <div>
                  <h3 className="font-semibold text-foreground mb-2">{menu.featured.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{menu.featured.description}</p>
                </div>
                <Link to={menu.featured.to} onClick={onClose}>
                  <Button size="sm" className="mt-4 bg-brand-red text-brand-red-foreground hover:bg-brand-red/90 gap-2 w-full">
                    {menu.featured.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Desktop menus share one state so only one panel is ever open and moving
// between menu words swaps the panel without closing and reopening it.
const HOVER_OPEN_DELAY = 150;
const HOVER_CLOSE_DELAY = 250;

function DesktopNav() {
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  // A click pins the menu: it stays open until another click, Escape or a click outside.
  const [pinned, setPinned] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const navRef = useRef<HTMLElement>(null);

  const close = () => {
    clearTimeout(timer.current);
    setOpenLabel(null);
    setPinned(false);
  };

  const handleEnter = (label: string) => {
    clearTimeout(timer.current);
    if (pinned) return;
    // Switch at once when a panel is already showing; otherwise wait until the pointer rests.
    if (openLabel) setOpenLabel(label);
    else timer.current = setTimeout(() => setOpenLabel(label), HOVER_OPEN_DELAY);
  };
  const handleLeave = () => {
    clearTimeout(timer.current);
    if (pinned) return;
    timer.current = setTimeout(() => setOpenLabel(null), HOVER_CLOSE_DELAY);
  };
  const handleClick = (label: string) => {
    clearTimeout(timer.current);
    if (pinned && openLabel === label) {
      close();
      return;
    }
    setOpenLabel(label);
    setPinned(true);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!openLabel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onDown = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [openLabel]);

  const openMenu = megaMenus.find((m) => m.label === openLabel);

  return (
    <nav ref={navRef} className="hidden lg:flex items-center gap-6" onMouseLeave={handleLeave}>
      {megaMenus.map((menu) => {
        const open = menu.label === openLabel;
        return (
          <button
            key={menu.label}
            type="button"
            className={`flex items-center gap-1 text-sm font-medium transition-colors py-5 ${open ? "text-brand-red" : "text-foreground hover:text-brand-red"}`}
            onMouseEnter={() => handleEnter(menu.label)}
            onClick={() => handleClick(menu.label)}
            aria-expanded={open}
            aria-haspopup="true"
          >
            {menu.label}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>
        );
      })}
      {/* The panel is positioned outside the row of menu words, so opening it doesn't move them. */}
      {openMenu && (
        <MegaMenuPanel
          menu={openMenu}
          onClose={close}
          onMouseEnter={() => clearTimeout(timer.current)}
        />
      )}
    </nav>
  );
}

function MobileAccordion({ menu, onClose }: { menu: MegaMenu; onClose: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        className="flex items-center justify-between w-full text-sm font-medium py-2.5"
        onClick={() => setOpen(!open)}
      >
        {menu.label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="pl-2 pb-2 space-y-0.5">
          {menu.columns.flatMap((col) => col.items).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-2.5 text-sm py-2 px-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                onClick={onClose}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top bar */}
      <div className="bg-neutral-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-9 text-xs">
          <div className="flex items-center gap-4">
            <a href="mailto:sales@nextpartitions.com" aria-label="Email sales@nextpartitions.com" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              <Mail className="h-3 w-3" />
              <span className="hidden sm:inline">sales@nextpartitions.com</span>
            </a>
            <a href="tel:1-833-997-7489" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              <Phone className="h-3 w-3" />
              <span>1-833-997-7489</span>
            </a>
          </div>
          <span className="hidden md:block">Authorized Distributor — All Major Brands</span>
        </div>
      </div>

      {/* Main nav */}
      <div className="bg-card border-b border-border shadow-sm relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center" aria-label="Next Partitions home">
            <BrandLogo />
          </Link>

          {/* Desktop Nav */}
          <DesktopNav />

          <div className="flex items-center gap-3">
            <CartLink />
            <Link to="/get-a-quote" className="hidden lg:inline-flex">
              <Button size="sm" className="bg-brand-red text-brand-red-foreground hover:bg-brand-red/90 font-semibold">
                Get a Quote
              </Button>
            </Link>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-card px-4 py-4 space-y-1 max-h-[70vh] overflow-y-auto">
            {megaMenus.map((menu) => (
              <MobileAccordion key={menu.label} menu={menu} onClose={() => setMobileMenuOpen(false)} />
            ))}
            <div className="pt-3 border-t border-border mt-3 space-y-2">
              <a href="tel:1-833-997-7489" className="flex items-center justify-center gap-2 text-sm font-medium py-2.5 border border-border rounded-md">
                <Phone className="h-4 w-4" /> Call 1-833-997-7489
              </a>
              <Link to="/get-a-quote" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-brand-red text-brand-red-foreground hover:bg-brand-red/90">Get a Quote</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

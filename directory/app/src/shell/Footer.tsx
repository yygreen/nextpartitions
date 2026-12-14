import { SiteLink as Link } from "./SiteLink";
import { Phone, Mail, MapPin } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const footerColumns = [
  {
    title: "Products",
    links: [
      { label: "All Partitions", to: "/partitions" },
      { label: "Powder Coated Steel", to: "/partitions/powder-coated-steel" },
      { label: "Solid Plastic (HDPE)", to: "/partitions/solid-plastic-hdpe" },
      { label: "Phenolic", to: "/partitions/phenolic" },
      { label: "Plastic Laminate", to: "/partitions/plastic-laminate" },
      { label: "Stainless Steel", to: "/partitions/stainless-steel" },
      
      { label: "Hardware & Parts", to: "/hardware" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Our Service Area", to: "/service-area" },
      { label: "Serviced Industries", to: "/industries" },
      { label: "Stall Dimensions", to: "/guides/bathroom-stall-dimensions" },
      { label: "ADA Compliance", to: "/guides/ada-compliance" },
      { label: "Mounting Styles", to: "/mounting-styles" },
      { label: "Restroom Layout", to: "/guides/restroom-layout" },
      { label: "Standard Sizes", to: "/guides/standard-sizes" },
      { label: "Blog", to: "/blog" },
    ],
  },
  {
    title: "Brands",
    links: [
      { label: "Bobrick", to: "/brands/bobrick" },
      { label: "ASI Global", to: "/brands/asiglobal" },
      { label: "Scranton Products", to: "/brands/scranton-products" },
      { label: "Bradley Corp", to: "/brands/bradley" },
      { label: "Metpar", to: "/brands/metpar" },
      { label: "AAMCO", to: "/brands/aamco" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Contact Us", to: "/contact" },
      { label: "Get a Quote", to: "/get-a-quote" },
    ],
  },
];

const industryLinks = [
  { label: "Schools", to: "/industries/schools" },
  { label: "Community Centers", to: "/industries/community-centers" },
  { label: "Gyms", to: "/industries/gyms" },
  { label: "Offices", to: "/industries/offices" },
  { label: "Restaurants", to: "/industries/restaurants" },
  { label: "Public Restrooms", to: "/industries/public-restrooms" },
];

export function Footer() {
  return (
    <footer className="bg-neutral-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Logo column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center mb-4 hover:opacity-80 transition-opacity" aria-label="Next Partitions home">
              <BrandLogo variant="onDark" />
            </Link>
            <p className="text-sm opacity-70 leading-relaxed mb-4">
              Your trusted B2B supplier for commercial bathroom partitions, hardware, and accessories.
            </p>
            <ul className="space-y-2.5 text-sm opacity-70">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <a href="tel:1-833-997-7489" className="hover:opacity-100 transition-opacity">1-833-997-7489</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:sales@nextpartitions.com" className="hover:opacity-100 transition-opacity">sales@nextpartitions.com</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                Nationwide Shipping
              </li>
            </ul>
          </div>

          {/* Link columns */}
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">{col.title}</h4>
              <ul className="space-y-2 text-sm opacity-70">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="hover:opacity-100 transition-opacity">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Industries row */}
        <div className="border-t border-primary-foreground/10 mt-8 pt-6">
          <h4 className="font-semibold text-sm uppercase tracking-wider mb-3">Industries We Serve</h4>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm opacity-70">
            {industryLinks.map((link) => (
              <Link key={link.to} to={link.to} className="hover:opacity-100 transition-opacity">{link.label}</Link>
            ))}
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-6 pt-6 text-center text-xs opacity-50">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mb-2">
            <Link to="/terms" className="hover:opacity-80 transition-opacity">Terms & Conditions</Link>
            <span className="opacity-30">|</span>
            <Link to="/privacy" className="hover:opacity-80 transition-opacity">Privacy Policy</Link>
            <span className="opacity-30">|</span>
            <a
              href="https://feder.media"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-80 transition-opacity"
            >
              Design by feder.media
            </a>
          </div>
          <p>&copy; 2026 Next Partitions. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

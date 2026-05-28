import { notFound } from "next/navigation";
import type { Metadata } from "next";
import NavBar from "@/components/layout/NavBar";
import PropertyGallery from "@/components/ui/PropertyGallery";
import PropertyMap from "@/components/ui/PropertyMap";
import { fetchPropertyBySlug } from "@/lib/properties";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";
import { createAuthServerClient } from "@/lib/supabase/server-auth";

interface PropertyDetailsProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PropertyDetailsProps): Promise<Metadata> {
  const { lang, slug } = await params;

  if (!hasLocale(lang)) return {};

  const dict = await getDictionary(lang);
  const t = dict.propertyDetail;
  const property = await fetchPropertyBySlug(slug);

  if (!property) {
    return {
      title: t.notFoundTitle,
      description: t.notFoundDescription,
    };
  }

  return {
    title: `${property.title} - ${property.address} | Luxe Estate`,
    description:
      property.description ||
      `${property.title} — ${property.address}`,
  };
}

export default async function PropertyDetailsPage({ params }: PropertyDetailsProps) {
  const { lang, slug } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const t = dict.propertyDetail;

  const property = await fetchPropertyBySlug(slug);
  if (!property) notFound();

  const allImages = property.images ?? [];

  // Format price using the document locale
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(property.price);

  // Estimated mortgage (80% loan, 6.5% annual, 30 years)
  const loanAmount = property.price * 0.8;
  const monthlyRate = 0.065 / 12;
  const totalPayments = 360;
  const monthlyPayment = Math.round(
    (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1)
  );
  const formattedMortgage = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(monthlyPayment);

  // Map amenity string to Material Symbol icon
  const getAmenityIcon = (amenity: string): string => {
    const lower = amenity.toLowerCase();
    if (lower.includes("smart") || lower.includes("domotica") || lower.includes("inteligente")) return "home";
    if (lower.includes("pool") || lower.includes("piscina") || lower.includes("alberca")) return "pool";
    if (lower.includes("heating") || lower.includes("cooling") || lower.includes("aire") || lower.includes("clima") || lower.includes("calefac")) return "ac_unit";
    if (lower.includes("charging") || lower.includes("ev") || lower.includes("electrico") || lower.includes("cargador")) return "ev_station";
    if (lower.includes("gym") || lower.includes("gimnasio") || lower.includes("fitness") || lower.includes("palestra")) return "fitness_center";
    if (lower.includes("wine") || lower.includes("cava") || lower.includes("bodega")) return "wine_bar";
    if (lower.includes("garage") || lower.includes("estacionamiento") || lower.includes("cochera") || lower.includes("garagem") || lower.includes("parcheggio")) return "directions_car";
    if (lower.includes("garden") || lower.includes("jardin") || lower.includes("patio") || lower.includes("jardim")) return "yard";
    if (lower.includes("security") || lower.includes("seguridad") || lower.includes("vigilancia") || lower.includes("sicurezza")) return "security";
    if (lower.includes("view") || lower.includes("vista") || lower.includes("paisaje")) return "visibility";
    if (lower.includes("terrace") || lower.includes("terraza") || lower.includes("balcon") || lower.includes("terrazzo") || lower.includes("terraço")) return "deck";
    return "check_circle";
  };

  const mortgageFrom = t.mortgageFrom.replace("{amount}", formattedMortgage);
  const footerText = t.footer.replace("{year}", String(new Date().getFullYear()));

  const supabase = await createAuthServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const navUser = user
    ? {
        avatar_url: user.user_metadata?.avatar_url ?? null,
        full_name: user.user_metadata?.full_name ?? null,
        email: user.email ?? null,
      }
    : null;

  return (
    <>
      <NavBar lang={lang} tNav={dict.nav} tLang={dict.languageSelector} user={navUser} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">

          {/* Left Column: Gallery & Details */}
          <div className="lg:col-span-8 space-y-6">
            <PropertyGallery
              images={allImages}
              featuredBadgeText={property.featuredBadgeText}
              isNewArrival={property.isNewArrival}
              t={dict.gallery}
            />

            {/* Features */}
            <div className="bg-surface-container-lowest p-8 rounded-lg border border-outline-variant/20">
              <h2 className="text-xl font-semibold mb-6 text-on-surface">{t.features}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-md border border-outline-variant/30">
                  <span className="material-symbols-outlined text-primary text-2xl mb-2">square_foot</span>
                  <span className="text-xl font-bold text-on-surface">{property.area}</span>
                  <span className="text-[11px] uppercase tracking-wider text-on-surface-variant/70 font-semibold text-center">{t.areaLabel}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-md border border-outline-variant/30">
                  <span className="material-symbols-outlined text-primary text-2xl mb-2">bed</span>
                  <span className="text-xl font-bold text-on-surface">{property.bedrooms}</span>
                  <span className="text-[11px] uppercase tracking-wider text-on-surface-variant/70 font-semibold text-center">{t.bedroomsLabel}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-md border border-outline-variant/30">
                  <span className="material-symbols-outlined text-primary text-2xl mb-2">shower</span>
                  <span className="text-xl font-bold text-on-surface">{property.bathrooms}</span>
                  <span className="text-[11px] uppercase tracking-wider text-on-surface-variant/70 font-semibold text-center">{t.bathroomsLabel}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-md border border-outline-variant/30">
                  <span className="material-symbols-outlined text-primary text-2xl mb-2">directions_car</span>
                  <span className="text-xl font-bold text-on-surface">{property.garage ?? 0}</span>
                  <span className="text-[11px] uppercase tracking-wider text-on-surface-variant/70 font-semibold text-center">{t.garageLabel}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-surface-container-lowest p-8 rounded-lg border border-outline-variant/20">
              <h2 className="text-xl font-semibold mb-4 text-on-surface">{t.about}</h2>
              <div className="text-on-surface-variant leading-relaxed text-base space-y-4">
                {property.description ? (
                  property.description.split("\n\n").map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))
                ) : (
                  <p>{t.noDescription}</p>
                )}
              </div>
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-surface-container-lowest p-8 rounded-lg border border-outline-variant/20">
                <h2 className="text-xl font-semibold mb-6 text-on-surface">{t.amenities}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                  {property.amenities.map((amenity, index) => (
                    <div key={index} className="flex items-center gap-3 text-on-surface-variant">
                      <span className="material-symbols-outlined text-primary text-xl">
                        {getAmenityIcon(amenity)}
                      </span>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mortgage Banner */}
            <div className="bg-secondary-container/30 p-6 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center text-primary shadow-sm">
                  <span className="material-symbols-outlined">calculate</span>
                </div>
                <div>
                  <h3 className="font-semibold text-on-surface">{t.estimatedPayment}</h3>
                  <p className="text-sm text-on-surface-variant">
                    {mortgageFrom.split(formattedMortgage).map((part, i, arr) => (
                      i < arr.length - 1 ? (
                        <span key={i}>
                          {part}
                          <strong className="text-primary">{formattedMortgage}</strong>
                        </span>
                      ) : <span key={i}>{part}</span>
                    ))}
                  </p>
                </div>
              </div>
              <button
                id="calc-mortgage-btn"
                className="whitespace-nowrap px-6 py-2.5 bg-surface border border-outline-variant text-on-surface-variant rounded-full text-sm font-semibold hover:border-primary hover:text-primary transition-all cursor-pointer"
              >
                {t.calculateMortgage}
              </button>
            </div>
          </div>

          {/* Right Column: Dynamic Info Card & Map */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-24 space-y-6">

              {/* Main Actions Box */}
              <div className="bg-surface-container-low p-6 rounded-lg shadow-sm">
                <div className="mb-6">
                  <h1 className="text-3xl font-medium text-on-surface mb-2">
                    {formattedPrice}
                    {property.priceFormat === "per_month" && (
                      <span className="text-lg font-normal opacity-70">{t.perMonth}</span>
                    )}
                  </h1>
                  <p className="text-on-surface-variant font-medium flex items-start gap-1.5 leading-tight">
                    <span className="material-symbols-outlined text-primary text-lg mt-0.5 flex-shrink-0">location_on</span>
                    <span>{property.address}</span>
                  </p>
                </div>

                {/* Agent Card */}
                <div className="bg-surface-container-high rounded-md p-4 mb-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container-low flex-shrink-0 ring-2 ring-surface">
                    <img
                      alt={property.agentName || "Sarah Jenkins"}
                      className="w-full h-full object-cover"
                      src={property.agentAvatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuD4TxUmdQRb2VMjuaNxLEwLorv_dgHzoET2_wL5toSvew6nhtziaR3DX-U69DBN7J74yO6oKokpw8tqEFutJf13MeXghCy7FwZuAxnoJel6FYcKeCRUVinpZtrNnkZvXd-MY5_2MAtRD7JP5BieHixfCaeAPW04jm-y-nvF3HIrwcZ_HRDk_MrNP5WiPV3u9zNrEgM-SQoWGh4xLVSV444aZAbVl03mjjsW5WBpIeodCyqJxprTDp6Q157D06VxcdUSCf-l9UKQT-w"}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-on-surface text-sm">
                      {property.agentName || "Sarah Jenkins"}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-primary font-medium mt-0.5">
                      <span className="material-symbols-outlined text-[14px]">stars</span>
                      <span>{t.featuredAgent}</span>
                      {property.agentRatingStars && (
                        <span className="text-on-surface-variant/80 ml-0.5">
                          ({property.agentRatingStars}★)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      id="agent-chat-btn"
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-container text-on-secondary-container hover:bg-secondary-fixed transition-colors cursor-pointer"
                      title="Chat"
                    >
                      <span className="material-symbols-outlined text-lg">chat</span>
                    </button>
                    <button
                      id="agent-call-btn"
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-container text-on-secondary-container hover:bg-secondary-fixed transition-colors cursor-pointer"
                      title={t.contactAgent}
                    >
                      <span className="material-symbols-outlined text-lg">call</span>
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    id="schedule-visit-btn"
                    className="w-full bg-primary hover:bg-surface-tint text-on-primary py-4 px-6 rounded-full font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xl">calendar_today</span>
                    {t.scheduleVisit}
                  </button>
                  <button
                    id="contact-agent-btn"
                    className="w-full bg-transparent border border-outline hover:bg-primary/5 text-primary py-4 px-6 rounded-full font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xl">mail</span>
                    {t.contactAgent}
                  </button>
                </div>
              </div>

              {/* Map */}
              {property.latitude && property.longitude && (
                <div className="bg-surface-container-low p-2 rounded-lg border border-outline-variant/10">
                  <PropertyMap
                    latitude={property.latitude}
                    longitude={property.longitude}
                    title={property.title}
                    t={dict.map}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-highest border-t border-outline-variant/20 mt-16 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-2 opacity-70">
                <span className="material-symbols-outlined text-primary text-2xl">villa</span>
                <span className="font-semibold text-lg tracking-tight text-on-surface">LuxeEstate</span>
              </div>
              <p className="text-sm text-on-surface-variant/60">{footerText}</p>
            </div>
            <div className="flex gap-4">
              <a
                id="footer-fb-link"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-surface hover:bg-primary hover:text-on-primary transition-all text-on-surface-variant"
                href="#"
              >
                <span className="sr-only">Facebook</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path>
                </svg>
              </a>
              <a
                id="footer-tw-link"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-surface hover:bg-primary hover:text-on-primary transition-all text-on-surface-variant"
                href="#"
              >
                <span className="sr-only">Twitter</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

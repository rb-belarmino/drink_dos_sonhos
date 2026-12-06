"use client";

import { useState } from "react";
import { HeroSection } from "./HeroSection";
import { DrinksMenuSection } from "./DrinksMenuSection";
import { TeamServicesSection } from "./TeamServicesSection";
import { PricingSection } from "./PricingSection";
import { GallerySection } from "./GallerySection";
import { QuoteFormSection, type PackageChoice } from "./QuoteFormSection";
import { Footer } from "./Footer";

export function LandingPageClient() {
  const [selectedPackage, setSelectedPackage] =
    useState<PackageChoice>("APENAS_DRINKS");

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0D]">
      <HeroSection />
      <main className="flex-1">
        <DrinksMenuSection />
        <TeamServicesSection />
        <PricingSection onSelectPackage={setSelectedPackage} />
        <GallerySection />
        <QuoteFormSection
          selectedPackage={selectedPackage}
          onPackageChange={setSelectedPackage}
        />
      </main>
      <Footer />
    </div>
  );
}

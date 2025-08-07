import React from "react";
import { NavigationSection } from "../screens/Body/sections/NavigationSection";
import { HeroSection } from "../screens/Body/sections/HeroSection";
import { FooterSection } from "../screens/Body/sections/FooterSection";

export const SimplifiedLandingPage = (): JSX.Element => {
  return (
    <div className="flex flex-col min-h-screen w-full bg-white">
      <div className="w-full bg-[linear-gradient(0deg,rgba(26,26,26,1)_0%,rgba(10,10,10,1)_100%)] flex flex-col">
        <NavigationSection />
        <HeroSection />
        <FooterSection />
      </div>
    </div>
  );
};

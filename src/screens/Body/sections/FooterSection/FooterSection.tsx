import React from "react";
import { Separator } from "../../../../components/ui/separator";

export const FooterSection = (): JSX.Element => {
  // Social media icons data
  const socialIcons = [
    { 
      src: "/group-56.png", 
      alt: "LinkedIn", 
      url: "https://www.linkedin.com/company/rolync/",
      label: "Visit our LinkedIn page"
    },
    { 
      src: "/group-57.png", 
      alt: "Instagram", 
      url: "https://www.instagram.com/rolync_1?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
      label: "Follow us on Instagram"
    },
    { 
      src: "/group-58.png", 
      alt: "YouTube", 
      url: "https://youtube.com/@rolync-t3l?si=oEl4RLLSQ0VJSMre",
      label: "Subscribe to our YouTube channel"
    },
  ];

  // Footer social icons
  const footerSocialIcons = [
    { src: "/group-59.png", alt: "Group" },
    { src: "/group-60.png", alt: "Group" },
    { src: "/group-61.png", alt: "Group" },
    { src: "/group-62.png", alt: "Group" },
  ];

  return (
    <footer className="w-full pt-16 pb-8 bg-[linear-gradient(0deg,rgba(0,0,0,1)_0%,rgba(88,28,135,0.05)_50%,rgba(0,0,0,1)_100%)]">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="pb-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            {/* Logo and description column - Left side */}
            <div className="flex flex-col text-left max-w-md mb-6 md:mb-0">
              <div className="pb-6">
                <div className="flex items-center h-9">
                  <div className="bg-[linear-gradient(90deg,rgba(216,180,254,1)_0%,rgba(255,255,255,1)_50%,rgba(216,180,254,1)_100%)] [-webkit-background-clip:text] bg-clip-text [-webkit-text-fill-color:transparent] [text-fill-color:transparent] [font-family:'Orbitron',Helvetica] font-normal text-transparent text-3xl tracking-[1.50px] leading-9 whitespace-nowrap">
                    ROLYNC
                  </div>
                </div>
              </div>

              <div className="pb-6">
                <p className="[font-family:'Roboto',Helvetica] font-normal text-[#9ca2af] text-base leading-6">
                  AI-powered interview preparation platform to help you land
                  your dream job.
                </p>
              </div>
            </div>

            {/* Social media icons - Center */}
            <div className="flex items-center mb-6 md:mb-0">
                {socialIcons.map((icon, index) => (
                  <a
                    key={`social-${index}`}
                    href={icon.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={icon.label}
                    className={`h-7 ${index > 0 ? "pl-4" : ""} hover:opacity-80 transition-opacity duration-200`}
                  >
                    <div className="relative w-5 h-7">
                      <div className="relative w-5 h-5 top-1">
                        <img
                          className={`${index === 2 ? "w-[21px] h-[15px] top-[3px]" : index === 0 ? "w-5 h-4 top-0.5" : "w-[18px] h-[18px] top-0.5"} absolute left-0`}
                          alt={icon.alt}
                          src={icon.src}
                        />
                      </div>
                    </div>
                  </a>
                ))}
            </div>

            {/* Contact section - Right side */}
            <div className="flex flex-col items-center md:items-end text-center md:text-right">
              <div className="flex items-center h-6 space-x-2">
                <h3 className="font-bold text-white text-base leading-6 whitespace-nowrap">
                  Contact:
                </h3>
                <a
                  href="mailto:info@rolync.com"
                  className="font-normal text-[#9ca2af] text-base leading-6 whitespace-nowrap hover:text-white transition-colors"
                >
                  info@rolync.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <Separator className="bg-gray-800" />

        <div className="pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="font-normal text-[#6a7280] text-sm leading-5 whitespace-nowrap">
                © 2025 Rolync Corp. All rights reserved. Updated: Aug 1, 2025
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
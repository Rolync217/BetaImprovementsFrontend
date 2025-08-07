import React from "react";

export const NavigationSection = (): JSX.Element => {

  return (
    <header className="w-full h-[81px] bg-[#0000004c] border-b border-[#a754f61a] backdrop-blur-[6px] backdrop-brightness-[100%] [-webkit-backdrop-filter:blur(6px)_brightness(100%)] fixed top-0 left-0 z-50">
      <nav className="max-w-screen-xl mx-auto h-full px-6">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center">
            <div className="relative w-fit bg-[linear-gradient(90deg,rgba(216,180,254,1)_0%,rgba(255,255,255,1)_50%,rgba(216,180,254,1)_100%)] [-webkit-background-clip:text] bg-clip-text [-webkit-text-fill-color:transparent] [text-fill-color:transparent] [font-family:'Orbitron',Helvetica] font-normal text-transparent text-3xl tracking-[1.50px] leading-9 whitespace-nowrap cursor-pointer">
              ROLYNC
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};
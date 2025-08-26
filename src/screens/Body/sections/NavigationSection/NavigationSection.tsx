import React from "react";

export const NavigationSection = (): JSX.Element => {

  return (
    <header className="w-full h-[81px] bg-[#0000004c] border-b border-[#a754f61a] backdrop-blur-[6px] backdrop-brightness-[100%] [-webkit-backdrop-filter:blur(6px)_brightness(100%)] fixed top-0 left-0 z-50">
      <nav className="max-w-screen-xl mx-auto h-full px-6">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center">
            <a href="/" className="flex items-center h-7">
              <img
                src="/Rolync New logo.png"
                alt="Rolync logo"
                className="h-7 w-auto select-none"
                draggable={false}
              />
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
};

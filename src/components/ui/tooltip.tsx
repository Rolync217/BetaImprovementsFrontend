import * as React from "react";
import { cn } from "../../lib/utils";

interface TooltipProviderProps {
  children: React.ReactNode;
}

const TooltipProvider: React.FC<TooltipProviderProps> = ({ children }) => {
  return <>{children}</>;
};

interface TooltipProps {
  children: React.ReactNode;
}

const Tooltip: React.FC<TooltipProps> = ({ children }) => {
  const [isVisible, setIsVisible] = React.useState(false);
  
  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          if (child.type === TooltipContent) {
            return React.cloneElement(child, { 
              ...child.props, 
              style: { 
                ...child.props.style, 
                display: isVisible ? 'block' : 'none' 
              } 
            });
          }
        }
        return child;
      })}
    </div>
  );
};

interface TooltipTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  children: React.ReactNode;
}

const TooltipTrigger = React.forwardRef<HTMLButtonElement, TooltipTriggerProps>(
  ({ className, children, asChild = false, ...props }, ref) => {
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement<any>, {
        ...props,
        className: cn(className, (children as any).props?.className),
        ref,
      });
    }

    return (
      <button 
        ref={ref}
        className={cn("inline-flex", className)} 
        {...props}
      >
        {children}
      </button>
    );
  }
);

TooltipTrigger.displayName = "TooltipTrigger";

interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: "top" | "right" | "bottom" | "left";
  children: React.ReactNode;
}

const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ className, side = "top", children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "absolute z-50 overflow-hidden rounded-md bg-gray-900 px-3 py-1.5 text-xs text-white shadow-md pointer-events-none",
        side === "top" && "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
        side === "right" && "left-full top-1/2 transform -translate-y-1/2 ml-2",
        side === "bottom" && "top-full left-1/2 transform -translate-x-1/2 mt-2",
        side === "left" && "right-full top-1/2 transform -translate-y-1/2 mr-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

TooltipContent.displayName = "TooltipContent";

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
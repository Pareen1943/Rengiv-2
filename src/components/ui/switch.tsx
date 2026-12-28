"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "../../lib/utils";

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-[#141413]/15 bg-[#e5e1d8] shadow-xs transition-all outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-[#1f5c45] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ef] disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:border-[#1f5c45] data-[state=checked]:bg-[#1f5c45] dark:border-white/[0.14] dark:bg-white/[0.12] dark:focus-visible:ring-[#f2be72] dark:focus-visible:ring-offset-[#0c0c10] dark:data-[state=checked]:border-[#f2be72] dark:data-[state=checked]:bg-[#f2be72]",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-3.5 rounded-full bg-white shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-1px)] data-[state=unchecked]:translate-x-[1px] dark:bg-[#faf7f0] dark:data-[state=checked]:bg-[#0b0b0e]"
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };

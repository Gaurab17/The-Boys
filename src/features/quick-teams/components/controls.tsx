"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

type ButtonProps = React.ComponentProps<"button">;

export function PrimaryButton({ className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#7c3aed] px-6 text-[15px] font-semibold text-white transition active:scale-[0.98] disabled:opacity-35",
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({ className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex size-10 items-center justify-center rounded-full text-text-secondary transition hover:bg-white/6 hover:text-text-primary disabled:opacity-30",
        className,
      )}
      {...props}
    />
  );
}

export function TextButton({ className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-text-secondary transition hover:text-text-primary disabled:opacity-30",
        className,
      )}
      {...props}
    />
  );
}

/** Fixed action bar at the bottom of the screen, within thumb reach. */
export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/6 px-4 pt-3"
      style={{
        background: "rgba(11,10,13,0.9)",
        backdropFilter: "blur(20px)",
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
      }}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">{children}</div>
    </div>
  );
}

export function TeamCountStepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center">
      <IconButton
        aria-label="Fewer teams"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-4" />
      </IconButton>
      <span className="w-16 text-center text-sm text-text-primary">
        <span className="font-semibold">{value}</span>{" "}
        <span className="text-text-secondary">teams</span>
      </span>
      <IconButton
        aria-label="More teams"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" />
      </IconButton>
    </div>
  );
}

import clsx from "clsx";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type PillProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary";
  size?: "md" | "sm";
};

/** Pill button. `primary` is the white pill. */
export const Pill = forwardRef<HTMLButtonElement, PillProps>(function Pill(
  { variant = "default", size = "md", className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[background-color,opacity] duration-150 ease-out disabled:cursor-default disabled:opacity-40",
        size === "md" ? "h-[38px] px-4" : "h-[34px] px-3.5 text-[13px]",
        variant === "primary"
          ? "bg-ink text-black hover:bg-white disabled:hover:bg-ink"
          : "bg-s3 hover:bg-s3-hover disabled:hover:bg-s3",
        className,
      )}
      {...rest}
    />
  );
});

/** Outlined small pill, used for scope, Clear and Add input. */
export const Chip = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function Chip(
  { className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={clsx(
        "inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-[13px] whitespace-nowrap text-muted transition-colors duration-150",
        "hover:border-line-hover hover:text-ink disabled:cursor-default disabled:opacity-45 disabled:hover:border-line disabled:hover:text-muted",
        className,
      )}
      {...rest}
    />
  );
});

/** Square icon button (remove, close). Needs an aria-label. */
export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { "aria-label": string }>(
  function IconButton({ className, type = "button", ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={clsx(
          "grid size-9 flex-none place-items-center rounded-md text-dim-text transition-colors duration-150 hover:bg-s2 hover:text-ink",
          className,
        )}
        {...rest}
      />
    );
  },
);

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("rounded-2xl border border-line bg-s1", className)}>{children}</div>;
}

export function SectionHeader({
  id,
  title,
  description,
  action,
}: {
  id: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 id={`${id}-title`} className="text-[22px] font-medium tracking-[-0.015em]">
          {title}
        </h2>
        <p className="mt-1 max-w-[58ch] text-muted">{description}</p>
      </div>
      {action}
    </header>
  );
}

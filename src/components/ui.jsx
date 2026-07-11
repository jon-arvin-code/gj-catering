import React from "react";

export function Button({ children, variant = "primary", className = "", ...props }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
  const variants = {
    primary: "bg-gold text-navy hover:bg-gold-light hover:shadow-gold hover:-translate-y-0.5",
    dark: "bg-navy text-cream hover:bg-navy-light hover:-translate-y-0.5",
    outline: "border border-navy/20 text-navy hover:border-gold hover:text-gold-deep",
    ghost: "text-navy hover:text-gold-deep",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Eyebrow({ children }) {
  return (
    <p className="font-body text-xs uppercase tracking-[0.35em] text-gold-deep mb-3">{children}</p>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = "center" }) {
  const alignment = align === "left" ? "text-left items-start" : "text-center items-center";
  return (
    <div className={`flex flex-col ${alignment} mb-12`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="font-display text-4xl md:text-5xl text-navy font-semibold max-w-2xl leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className={`font-body text-navy/60 mt-4 max-w-xl ${align === "left" ? "" : "mx-auto"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-navy/5 shadow-soft transition-transform duration-300 hover:-translate-y-1 ${className}`}
    >
      {children}
    </div>
  );
}

export function Pill({ children, className = "" }) {
  return (
    <span
      className={`inline-block rounded-full bg-gold-soft text-gold-deep text-xs font-semibold px-3 py-1 tracking-wide ${className}`}
    >
      {children}
    </span>
  );
}

export function Divider() {
  return (
    <div className="flex items-center justify-center gap-3 my-4">
      <span className="h-px w-10 bg-gold/60" />
      <span className="w-1.5 h-1.5 rotate-45 bg-gold" />
      <span className="h-px w-10 bg-gold/60" />
    </div>
  );
}

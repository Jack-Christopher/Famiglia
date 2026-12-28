import { Box, Typography } from "@mui/material"
import { brand } from "@/theme"

interface BrandMarkProps {
  size?: number
  withWordmark?: boolean
  /** "light" dibuja el icono para fondos oscuros. */
  tone?: "ink" | "light"
}

export default function BrandMark({
  size = 36,
  withWordmark = true,
  tone = "ink"
}: BrandMarkProps) {
  const onDark = tone === "light"
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1.25 }}>
      <Box
        component="svg"
        viewBox="0 0 48 48"
        width={size}
        height={size}
        aria-hidden="true"
        sx={{ flexShrink: 0, display: "block" }}
      >
        <rect
          width="48"
          height="48"
          rx="14"
          fill={onDark ? "rgba(255,255,255,0.12)" : brand.blue}
        />
        <circle cx="24" cy="12.5" r="3.8" fill={brand.gold} />
        <path
          d="M24 16.5v9M24 25.5c-5.2 0-8.3 3.8-8.3 8.3M24 25.5c5.2 0 8.3 3.8 8.3 8.3M24 25.5v8.3"
          fill="none"
          stroke={onDark ? "#FFFDF8" : brand.paper}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="15" cy="36.5" r="3" fill={onDark ? "#FFFDF8" : brand.paper} />
        <circle cx="24" cy="37" r="3" fill={onDark ? "#FFFDF8" : brand.paper} />
        <circle cx="33" cy="36.5" r="3" fill={onDark ? "#FFFDF8" : brand.paper} />
        <path
          d="M39.5 15.5a15 15 0 0 0-9-8.5"
          fill="none"
          stroke={onDark ? brand.gold : brand.mist}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </Box>
      {withWordmark && (
        <Typography
          component="span"
          sx={{
            fontFamily: '"Bricolage Grotesque", "Figtree", sans-serif',
            fontWeight: 700,
            fontSize: size * 0.62,
            letterSpacing: "-0.03em",
            lineHeight: 1,
            color: "inherit"
          }}
        >
          Famiglia
        </Typography>
      )}
    </Box>
  )
}

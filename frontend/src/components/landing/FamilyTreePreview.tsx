import { Box, Chip, Typography } from "@mui/material"
import { brand } from "@/theme"

interface PersonCardProps {
  x: number
  y: number
  width: number
  name: string
  meta: string
  initials: string
  avatarBg: string
  avatarColor: string
}

function PersonCard({
  x,
  y,
  width,
  name,
  meta,
  initials,
  avatarBg,
  avatarColor
}: PersonCardProps) {
  const height = 60
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="13"
        fill={brand.paper}
        stroke={brand.border}
        strokeWidth="1.5"
      />
      <circle cx={x + 24} cy={y + 30} r="14" fill={avatarBg} />
      <text
        x={x + 24}
        y={y + 34.5}
        textAnchor="middle"
        fontFamily="Figtree, sans-serif"
        fontSize="11.5"
        fontWeight="700"
        fill={avatarColor}
      >
        {initials}
      </text>
      <text
        x={x + 46}
        y={y + 27}
        fontFamily="Bricolage Grotesque, Figtree, sans-serif"
        fontSize="13.5"
        fontWeight="700"
        fill={brand.ink}
      >
        {name}
      </text>
      <text
        x={x + 46}
        y={y + 43}
        fontFamily="Figtree, sans-serif"
        fontSize="11"
        fill={brand.muted}
      >
        {meta}
      </text>
    </g>
  )
}

export default function FamilyTreePreview() {
  return (
    <Box sx={{ position: "relative", width: "100%", maxWidth: 590, mx: "auto" }}>
      <Box
        className="landing-enter landing-enter-delay-2"
        sx={{
          bgcolor: "background.paper",
          border: "1px solid rgba(29, 78, 137, 0.14)",
          borderRadius: { xs: 3, md: 4 },
          boxShadow: "0 28px 70px rgba(13, 47, 85, 0.14)",
          overflow: "hidden"
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            px: { xs: 2, sm: 2.5 },
            py: 1.75,
            borderBottom: "1px solid rgba(29, 78, 137, 0.10)"
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: "secondary.main",
                boxShadow: `0 0 0 4px ${brand.mist}`,
                flexShrink: 0
              }}
            />
            <Typography variant="subtitle2" noWrap>
              Familia Vidal
            </Typography>
          </Box>
          <Chip
            label="3 generaciones"
            size="small"
            sx={{
              bgcolor: brand.mist,
              color: brand.blueDark,
              fontSize: "0.75rem",
              height: 26
            }}
          />
        </Box>

        <Box sx={{ position: "relative", px: { xs: 1, sm: 1.5 }, pt: 1, pb: { xs: 1, sm: 1.5 } }}>
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              top: -36,
              right: -30,
              width: 190,
              height: 190,
              borderRadius: "50%",
              border: "26px solid rgba(29, 78, 137, 0.05)",
              pointerEvents: "none"
            }}
          />
          <Box
            component="svg"
            viewBox="0 0 560 382"
            role="img"
            aria-label="Vista previa ilustrativa de un árbol genealógico de tres generaciones: Elena y Tomás, sus hijos María y Diego, y los nietos Lucía y Mateo."
            sx={{ width: "100%", height: "auto", display: "block", position: "relative" }}
          >
            {/* Subtle tree rings */}
            <path
              d="M430 -10c34 38 34 100-6 138"
              fill="none"
              stroke={brand.mist}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.8"
            />
            <path
              d="M452 -4c42 45 42 116-4 160"
              fill="none"
              stroke={brand.mist}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.55"
            />

            {/* Connectors */}
            <g fill="none" stroke={brand.blueLight} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path
                className="landing-tree-line"
                pathLength="1"
                d="M280 51v81"
              />
              <path
                className="landing-tree-line"
                pathLength="1"
                d="M90 132h385"
              />
              <path
                className="landing-tree-line"
                pathLength="1"
                d="M90 132v24M475 132v24"
              />
              <path
                className="landing-tree-line"
                pathLength="1"
                d="M187.5 187v81"
              />
              <path
                className="landing-tree-line"
                pathLength="1"
                d="M155 268h160"
              />
              <path
                className="landing-tree-line"
                pathLength="1"
                d="M155 268v32M315 268v32"
              />
            </g>

            {/* Marriage lines */}
            <g fill="none" stroke={brand.amber} strokeWidth="2.2" strokeLinecap="round">
              <path d="M240 51h80" />
              <path d="M160 187h55" />
            </g>
            <circle cx="280" cy="51" r="5" fill={brand.gold} stroke={brand.paper} strokeWidth="2" />
            <circle cx="187.5" cy="187" r="5" fill={brand.gold} stroke={brand.paper} strokeWidth="2" />

            {/* Generation 1 */}
            <PersonCard
              x={105}
              y={20}
              width={135}
              name="Elena Ruiz"
              meta="n. 1948"
              initials="ER"
              avatarBg="#F6E7CF"
              avatarColor="#7A4106"
            />
            <PersonCard
              x={320}
              y={20}
              width={135}
              name="Tomás Vidal"
              meta="n. 1946"
              initials="TV"
              avatarBg={brand.mist}
              avatarColor={brand.blueDark}
            />

            {/* Generation 2 */}
            <PersonCard
              x={20}
              y={156}
              width={140}
              name="María Vidal"
              meta="n. 1974"
              initials="MV"
              avatarBg={brand.mist}
              avatarColor={brand.blueDark}
            />
            <PersonCard
              x={215}
              y={156}
              width={140}
              name="Andrés Soto"
              meta="n. 1972"
              initials="AS"
              avatarBg="#F6E7CF"
              avatarColor="#7A4106"
            />
            <PersonCard
              x={410}
              y={156}
              width={130}
              name="Diego Vidal"
              meta="n. 1978"
              initials="DV"
              avatarBg="#E4EDF7"
              avatarColor={brand.blue}
            />

            {/* Generation 3 */}
            <PersonCard
              x={90}
              y={300}
              width={130}
              name="Lucía Soto"
              meta="n. 2002"
              initials="LS"
              avatarBg="#F2EADF"
              avatarColor="#6E3E08"
            />
            <PersonCard
              x={250}
              y={300}
              width={130}
              name="Mateo Soto"
              meta="n. 2005"
              initials="MS"
              avatarBg={brand.mist}
              avatarColor={brand.blueDark}
            />
            <text
              x={475}
              y={344}
              textAnchor="middle"
              fontFamily="Figtree, sans-serif"
              fontSize="12"
              fill={brand.muted}
              fontStyle="italic"
            >
              y sigue creciendo…
            </text>
          </Box>
        </Box>
      </Box>

      <Box
        className="landing-enter landing-enter-delay-3"
        sx={{
          display: { xs: "none", sm: "flex" },
          position: "absolute",
          right: { sm: -18, md: -28 },
          bottom: { sm: -24 },
          alignItems: "center",
          gap: 1.25,
          px: 1.75,
          py: 1.25,
          bgcolor: "background.paper",
          border: "1px solid rgba(29, 78, 137, 0.14)",
          borderRadius: 3,
          boxShadow: "0 16px 38px rgba(13, 47, 85, 0.16)"
        }}
      >
        <Box sx={{ display: "flex" }} aria-hidden="true">
          {[
            { label: "M", bg: brand.blue, fg: "#FFFDF8" },
            { label: "J", bg: brand.gold, fg: brand.blueDark },
            { label: "L", bg: brand.mist, fg: brand.blueDark }
          ].map((avatar, index) => (
            <Box
              key={avatar.label}
              sx={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                bgcolor: avatar.bg,
                color: avatar.fg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 700,
                border: `2px solid ${brand.paper}`,
                ml: index === 0 ? 0 : -0.75
              }}
            >
              {avatar.label}
            </Box>
          ))}
        </Box>
        <Box>
          <Typography variant="caption" sx={{ display: "block", fontWeight: 700, lineHeight: 1.2 }}>
            Familia colaborando
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
            2 sugerencias por revisar
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

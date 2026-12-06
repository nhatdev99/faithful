import React from "react";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

interface BrandLogoProps {
  size?: number;
  /** medallion = huy hiệu tròn xanh đêm viền vàng; badge = bo góc vuông; bare = chỉ biểu tượng không khung */
  variant?: "medallion" | "badge" | "bare";
}

/**
 * Biểu tượng chính thức của Faithful — Trung Tín:
 * Thập Tự Giá ánh vàng dịu dàng tỏa sáng trên mái nhà thờ ấm áp mở cửa đón nắng,
 * được nâng đỡ bởi trang Kinh Thánh mở rộng (Chúa ở trung tâm · Hội Thánh ấm áp · Lời Chúa làm nền tảng).
 */
export function BrandLogo({
  size = 96,
  variant = "medallion",
}: BrandLogoProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      accessibilityRole="image"
      accessibilityLabel="Biểu tượng Trung Tín"
    >
      <Defs>
        <RadialGradient id="flNavyBg" cx="50%" cy="40%" r="68%">
          <Stop offset="0%" stopColor="#192569" />
          <Stop offset="56%" stopColor="#0a113d" />
          <Stop offset="100%" stopColor="#050824" />
        </RadialGradient>
        <RadialGradient id="flDawnGlow" cx="50%" cy="44%" r="54%">
          <Stop offset="0%" stopColor="#f7d787" stopOpacity={0.34} />
          <Stop offset="46%" stopColor="#c99a3e" stopOpacity={0.14} />
          <Stop offset="100%" stopColor="#0a113d" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="flCrossHalo" cx="50%" cy="45%" r="50%">
          <Stop offset="0%" stopColor="#ffebb3" stopOpacity={0.48} />
          <Stop offset="55%" stopColor="#e5b858" stopOpacity={0.14} />
          <Stop offset="100%" stopColor="#e5b858" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="flGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#fce3a2" />
          <Stop offset="52%" stopColor="#e3b659" />
          <Stop offset="100%" stopColor="#b88424" />
        </LinearGradient>
        <LinearGradient id="flGoldSoft" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#fce3a2" />
          <Stop offset="100%" stopColor="#c79538" />
        </LinearGradient>
        <LinearGradient id="flIvoryGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#fffef9" />
          <Stop offset="100%" stopColor="#efe8d2" />
        </LinearGradient>
        <LinearGradient id="flDoorGlow" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor="#c68f2c" />
          <Stop offset="48%" stopColor="#ebc26c" />
          <Stop offset="100%" stopColor="#fae5ad" />
        </LinearGradient>
        <RadialGradient id="flDoorCore" cx="50%" cy="55%" r="60%">
          <Stop offset="0%" stopColor="#fffbef" />
          <Stop offset="100%" stopColor="#ebc26c" stopOpacity={0.12} />
        </RadialGradient>
      </Defs>

      {variant === "medallion" ? (
        <G>
          <Circle cx={256} cy={256} r={240} fill="url(#flNavyBg)" />
          <Circle cx={256} cy={234} r={208} fill="url(#flDawnGlow)" />
          <Circle
            cx={256}
            cy={256}
            r={225}
            fill="none"
            stroke="url(#flGoldSoft)"
            strokeWidth={3.5}
            opacity={0.44}
          />
        </G>
      ) : variant === "badge" ? (
        <G>
          <Rect
            x={10}
            y={10}
            width={492}
            height={492}
            rx={116}
            fill="url(#flNavyBg)"
          />
          <Circle cx={256} cy={232} r={220} fill="url(#flDawnGlow)" />
          <Rect
            x={26}
            y={26}
            width={460}
            height={460}
            rx={102}
            fill="none"
            stroke="url(#flGoldSoft)"
            strokeWidth={3}
            opacity={0.32}
          />
        </G>
      ) : null}

      <G
        transform={
          variant === "medallion"
            ? "translate(256 258) scale(0.90) translate(-256 -256)"
            : "translate(256 258) scale(0.96) translate(-256 -256)"
        }
      >
        <Circle cx={256} cy={148} r={108} fill="url(#flCrossHalo)" />

        {/* Tia sáng bình minh quanh Thập Tự Giá */}
        <G stroke="#f6d88b" strokeLinecap="round" strokeWidth={4.5} opacity={0.58}>
          <Line x1={256} y1={50} x2={256} y2={66} />
          <Line x1={196} y1={72} x2={208} y2={84} />
          <Line x1={316} y1={72} x2={304} y2={84} />
          <Line x1={168} y1={120} x2={184} y2={124} />
          <Line x1={344} y1={120} x2={328} y2={124} />
        </G>

        {/* Thập Tự Giá vàng trung tâm */}
        <G fill="url(#flGoldGrad)">
          <Rect x={248} y={78} width={16} height={74} rx={8} />
          <Rect x={226} y={100} width={60} height={15} rx={7.5} />
        </G>

        {/* Mái & tường nhà thờ ấm áp */}
        <Path
          d="M 180 242 L 180 336 L 332 336 L 332 242 L 256 168 Z"
          fill="url(#flIvoryGrad)"
        />
        <Path
          d="M 180 242 L 180 336 L 196 336 L 196 226 Z"
          fill="#d9cfb4"
          opacity={0.45}
        />
        <Path
          d="M 332 242 L 332 336 L 316 336 L 316 226 Z"
          fill="#d9cfb4"
          opacity={0.45}
        />
        <Path
          d="M 142 252 C 138 248 139 241 143 237 L 246 146 C 252 141 260 141 266 146 L 369 237 C 373 241 374 248 370 252 C 366 257 359 258 354 254 L 256 168 L 158 254 C 153 258 146 257 142 252 Z"
          fill="url(#flGoldGrad)"
        />

        {/* Ô cửa tròn ánh vàng */}
        <Circle cx={256} cy={204} r={11} fill="url(#flDoorGlow)" />
        <Circle
          cx={256}
          cy={204}
          r={11}
          fill="none"
          stroke="url(#flGoldGrad)"
          strokeWidth={2.5}
          opacity={0.7}
        />

        {/* Cửa vòm nhà Chúa rộng mở đón ánh sáng */}
        <Path
          d="M 220 336 L 220 276 C 220 252 236 235 256 235 C 276 235 292 252 292 276 L 292 336 Z"
          fill="url(#flDoorGlow)"
        />
        <Path
          d="M 232 336 L 232 282 C 232 264 243 252 256 252 C 269 252 280 264 280 282 L 280 336 Z"
          fill="url(#flDoorCore)"
          opacity={0.92}
        />
        <Path
          d="M 220 336 L 220 276 C 220 252 236 235 256 235 C 276 235 292 252 292 276 L 292 336"
          fill="none"
          stroke="url(#flGoldGrad)"
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.78}
        />

        {/* Trang Kinh Thánh mở rộng nâng đỡ bên dưới */}
        <Ellipse cx={256} cy={348} rx={64} ry={12} fill="#f9e3a8" opacity={0.32} />
        <Path
          d="M 252 346 C 212 335 162 337 116 356 C 112 358 110 362 112 366 L 120 381 C 122 384 126 385 130 384 C 172 368 214 368 250 380 C 252 381 254 379 254 377 L 254 350 C 254 348 253 347 252 346 Z"
          fill="url(#flIvoryGrad)"
        />
        <Path
          d="M 260 346 C 300 335 350 337 396 356 C 400 358 402 362 400 366 L 392 381 C 390 384 386 385 382 384 C 340 368 298 368 262 380 C 260 381 258 379 258 377 L 258 350 C 258 348 259 347 260 346 Z"
          fill="url(#flIvoryGrad)"
        />
        <Path
          d="M 116 395 C 165 377 214 378 256 396 C 298 378 347 377 396 395"
          fill="none"
          stroke="url(#flGoldGrad)"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={256} cy={396} r={5.5} fill="#fffdf5" />
      </G>
    </Svg>
  );
}

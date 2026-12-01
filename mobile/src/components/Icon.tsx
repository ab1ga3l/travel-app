// Small line icons drawn with SVG (no icon font to download). 24×24 grid, 1.8 stroke.
import Svg, { Circle, Path, Rect } from "react-native-svg";

export type IconName = "phone" | "mail" | "user" | "lock" | "eye" | "eyeOff" | "arrow" | "back" | "chevron" | "home" | "key" | "edit" | "sparkle" | "aviora" | "briefcase" | "apple" | "google" | "check" | "compass" | "search" | "camera" | "send" | "link" | "chat";

export function Icon({ name, size = 22, color = "#fff" }: { name: IconName; size?: number; color?: string }) {
  const s = { stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "phone" && <><Rect x="6.5" y="2.5" width="11" height="19" rx="2.5" {...s} /><Path d="M10.5 18.5h3" {...s} /></>}
      {name === "mail" && <><Rect x="3" y="5" width="18" height="14" rx="2.5" {...s} /><Path d="m4 7 8 6 8-6" {...s} /></>}
      {name === "user" && <><Circle cx="12" cy="8" r="4" {...s} /><Path d="M4.5 20.5c1.2-3.6 4.1-5.5 7.5-5.5s6.3 1.9 7.5 5.5" {...s} /></>}
      {name === "lock" && <><Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" {...s} /><Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" {...s} /></>}
      {name === "eye" && <><Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" {...s} /><Circle cx="12" cy="12" r="3" {...s} /></>}
      {name === "eyeOff" && <><Path d="M3 3l18 18M10.6 5.6A9.7 9.7 0 0 1 12 5.5C18 5.5 21.5 12 21.5 12a17 17 0 0 1-3.1 3.9M6.3 6.4C3.8 8.1 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.4-1.2" {...s} /><Path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" {...s} /></>}
      {name === "arrow" && <Path d="M5 12h14m-6-6 6 6-6 6" {...s} />}
      {name === "back" && <Path d="M19 12H5m6-6-6 6 6 6" {...s} />}
      {name === "chevron" && <Path d="m9 6 6 6-6 6" {...s} />}
      {name === "home" && <Path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5h3v5H18V9.5" {...s} />}
      {name === "key" && <><Circle cx="8" cy="14" r="4" {...s} /><Path d="m11 11 9-9m-3 3 2.5 2.5M14.5 7.5 17 10" {...s} /></>}
      {name === "edit" && <Path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Zm9.5-13.5 4 4" {...s} />}
      {name === "compass" && <><Circle cx="12" cy="12" r="9" {...s} /><Path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" {...s} /></>}
      {name === "search" && <><Circle cx="11" cy="11" r="6.5" {...s} /><Path d="m16 16 4.5 4.5" {...s} /></>}
      {name === "camera" && <><Path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-9Z" {...s} /><Circle cx="12" cy="13" r="3.5" {...s} /></>}
      {name === "send" && <Path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" {...s} />}
      {name === "link" && <Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...s} />}
      {name === "chat" && <Path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4.2A2.5 2.5 0 0 1 4 13.5v-8Z" {...s} />}
      {name === "check" && <Path d="m5 12.5 4.5 4.5L19 7.5" {...s} />}
      {name === "sparkle" && <Path d="M12 3.5c.6 3.9 2.4 5.9 6.5 6.5-4.1.6-5.9 2.6-6.5 6.5-.6-3.9-2.4-5.9-6.5-6.5 4.1-.6 5.9-2.6 6.5-6.5ZM18.5 15.5c.3 1.8 1 2.6 2.5 3-1.5.4-2.2 1.2-2.5 3-.3-1.8-1-2.6-2.5-3 1.5-.4 2.2-1.2 2.5-3Z" fill={color} />}
      {name === "aviora" && <><Circle cx="12" cy="12" r="8.5" stroke={color} strokeOpacity={0.45} strokeWidth={1.6} fill="none" /><Circle cx="12" cy="12" r="4" fill={color} /><Circle cx="18" cy="6" r="2.2" fill={color} /></>}
      {name === "briefcase" && <><Rect x="3" y="7" width="18" height="13" rx="2.5" {...s} /><Path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" {...s} /></>}
      {name === "apple" && <Path fill={color} d="M16.4 12.6c0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.9-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.8 1.1 9 .8 1.1 1.7 2.3 2.8 2.2 1.1 0 1.6-.7 2.9-.7 1.4 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.2.9-1.2 1.2-2.5 1.2-2.5s-2.4-.9-2.4-3.7ZM14.2 6.1c.6-.7 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.6-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3Z" />}
      {name === "google" && <>
        <Path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2Z" />
        <Path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" />
        <Path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z" />
        <Path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1Z" />
      </>}
    </Svg>
  );
}

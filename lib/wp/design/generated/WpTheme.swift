// Generated from lib/wp/design/tokens.json by "pnpm wp:tokens". Do not edit.
import SwiftUI

public struct WpShadow: Sendable {
    public let color: Color
    public let x: CGFloat
    public let y: CGFloat
    public let blur: CGFloat
}

public struct WpTextStyle: Sendable {
    public let family: String
    public let weight: Int
    public let size: CGFloat
    public let lineHeight: CGFloat
    public let letterSpacingEm: CGFloat
    public let uppercase: Bool
}

public struct WpPalette: Sendable {
    public let page: Color
    public let surface: Color
    public let surface2: Color
    public let hover: Color
    public let line: Color
    public let text: Color
    public let quiet: Color
    public let head: Color
    public let tint: Color
    public let ctaBg: Color
    public let ctaFg: Color
    public let toastBg: Color
    public let toastFg: Color
    public let fieldFocus: Color
    public let dangerText: Color
    public let veil: Color
    public let shadowSoft: [WpShadow]
    public let shadowLift: [WpShadow]
}

public enum WpTheme {
    public static let day = WpPalette(
        page: Color(.sRGB, red: 243 / 255, green: 242 / 255, blue: 238 / 255, opacity: 1),
        surface: Color(.sRGB, red: 255 / 255, green: 255 / 255, blue: 255 / 255, opacity: 1),
        surface2: Color(.sRGB, red: 244 / 255, green: 244 / 255, blue: 246 / 255, opacity: 1),
        hover: Color(.sRGB, red: 241 / 255, green: 241 / 255, blue: 244 / 255, opacity: 1),
        line: Color(.sRGB, red: 230 / 255, green: 228 / 255, blue: 221 / 255, opacity: 1),
        text: Color(.sRGB, red: 43 / 255, green: 43 / 255, blue: 40 / 255, opacity: 1),
        quiet: Color(.sRGB, red: 107 / 255, green: 106 / 255, blue: 99 / 255, opacity: 1),
        head: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 1),
        tint: Color(.sRGB, red: 243 / 255, green: 243 / 255, blue: 243 / 255, opacity: 1),
        ctaBg: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 1),
        ctaFg: Color(.sRGB, red: 255 / 255, green: 255 / 255, blue: 255 / 255, opacity: 1),
        toastBg: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 1),
        toastFg: Color(.sRGB, red: 255 / 255, green: 255 / 255, blue: 255 / 255, opacity: 1),
        fieldFocus: Color(.sRGB, red: 124 / 255, green: 108 / 255, blue: 214 / 255, opacity: 1),
        dangerText: Color(.sRGB, red: 196 / 255, green: 53 / 255, blue: 43 / 255, opacity: 1),
        veil: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 0.26),
        shadowSoft: [WpShadow(color: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 0.05), x: 0, y: 1, blur: 2), WpShadow(color: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 0.06), x: 0, y: 10, blur: 30)],
        shadowLift: [WpShadow(color: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 0.14), x: 0, y: 18, blur: 50)]
    )

    public static let night = WpPalette(
        page: Color(.sRGB, red: 22 / 255, green: 22 / 255, blue: 22 / 255, opacity: 1),
        surface: Color(.sRGB, red: 35 / 255, green: 35 / 255, blue: 35 / 255, opacity: 1),
        surface2: Color(.sRGB, red: 46 / 255, green: 46 / 255, blue: 46 / 255, opacity: 1),
        hover: Color(.sRGB, red: 42 / 255, green: 42 / 255, blue: 42 / 255, opacity: 1),
        line: Color(.sRGB, red: 54 / 255, green: 54 / 255, blue: 54 / 255, opacity: 1),
        text: Color(.sRGB, red: 237 / 255, green: 237 / 255, blue: 232 / 255, opacity: 1),
        quiet: Color(.sRGB, red: 163 / 255, green: 163 / 255, blue: 155 / 255, opacity: 1),
        head: Color(.sRGB, red: 255 / 255, green: 255 / 255, blue: 255 / 255, opacity: 1),
        tint: Color(.sRGB, red: 48 / 255, green: 48 / 255, blue: 48 / 255, opacity: 1),
        ctaBg: Color(.sRGB, red: 247 / 255, green: 203 / 255, blue: 87 / 255, opacity: 1),
        ctaFg: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 1),
        toastBg: Color(.sRGB, red: 247 / 255, green: 203 / 255, blue: 87 / 255, opacity: 1),
        toastFg: Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 1),
        fieldFocus: Color(.sRGB, red: 142 / 255, green: 127 / 255, blue: 224 / 255, opacity: 1),
        dangerText: Color(.sRGB, red: 255 / 255, green: 138 / 255, blue: 128 / 255, opacity: 1),
        veil: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.55),
        shadowSoft: [],
        shadowLift: [WpShadow(color: Color(.sRGB, red: 0 / 255, green: 0 / 255, blue: 0 / 255, opacity: 0.5), x: 0, y: 24, blur: 60)]
    )

    public enum Signal {
        public static let butter = Color(.sRGB, red: 246 / 255, green: 208 / 255, blue: 106 / 255, opacity: 1)
        public static let coral = Color(.sRGB, red: 232 / 255, green: 87 / 255, blue: 75 / 255, opacity: 1)
        public static let ink = Color(.sRGB, red: 17 / 255, green: 17 / 255, blue: 17 / 255, opacity: 1)
        public static let paper = Color(.sRGB, red: 255 / 255, green: 255 / 255, blue: 255 / 255, opacity: 1)
        public static let ok = Color(.sRGB, red: 62 / 255, green: 155 / 255, blue: 79 / 255, opacity: 1)
        public static let away = Color(.sRGB, red: 154 / 255, green: 153 / 255, blue: 143 / 255, opacity: 1)
    }

    public enum Room {
        public static let meeting = Color(.sRGB, red: 246 / 255, green: 208 / 255, blue: 106 / 255, opacity: 1)
        public static let openWorkspace = Color(.sRGB, red: 213 / 255, green: 227 / 255, blue: 156 / 255, opacity: 1)
        public static let teamDesks = Color(.sRGB, red: 195 / 255, green: 217 / 255, blue: 241 / 255, opacity: 1)
        public static let focusBooths = Color(.sRGB, red: 211 / 255, green: 205 / 255, blue: 246 / 255, opacity: 1)
        public static let lounge = Color(.sRGB, red: 245 / 255, green: 203 / 255, blue: 182 / 255, opacity: 1)
        public static let gameCorner = Color(.sRGB, red: 230 / 255, green: 229 / 255, blue: 223 / 255, opacity: 1)
        public static let garden = Color(.sRGB, red: 203 / 255, green: 233 / 255, blue: 211 / 255, opacity: 1)
        public static let frontDesk = Color(.sRGB, red: 255 / 255, green: 255 / 255, blue: 255 / 255, opacity: 1)
    }

    public enum Presence {
        public static let available = Color(.sRGB, red: 62 / 255, green: 155 / 255, blue: 79 / 255, opacity: 1)
        public static let inCall = Color(.sRGB, red: 232 / 255, green: 87 / 255, blue: 75 / 255, opacity: 1)
        public static let focusing = Color(.sRGB, red: 142 / 255, green: 127 / 255, blue: 224 / 255, opacity: 1)
        public static let away = Color(.sRGB, red: 154 / 255, green: 153 / 255, blue: 143 / 255, opacity: 1)
    }

    public enum Glass {
        public static let bg = Color(.sRGB, red: 31 / 255, green: 32 / 255, blue: 36 / 255, opacity: 1)
        public static let bg2 = Color(.sRGB, red: 42 / 255, green: 43 / 255, blue: 48 / 255, opacity: 1)
        public static let line = Color(.sRGB, red: 58 / 255, green: 59 / 255, blue: 64 / 255, opacity: 1)
        public static let fg = Color(.sRGB, red: 230 / 255, green: 230 / 255, blue: 225 / 255, opacity: 1)
        public static let quiet = Color(.sRGB, red: 154 / 255, green: 155 / 255, blue: 160 / 255, opacity: 1)
    }

    public enum Fonts {
        public static let head = ["Inter Tight", "IBM Plex Sans Arabic", "sans-serif"]
        public static let ui = ["Poppins", "IBM Plex Sans Arabic", "sans-serif"]
    }

    public enum TextStyles {
        public static let titleXl = WpTextStyle(family: "Inter Tight", weight: 700, size: 40, lineHeight: 1.1, letterSpacingEm: -0.02, uppercase: false)
        public static let titleL = WpTextStyle(family: "Inter Tight", weight: 700, size: 26, lineHeight: 1.15, letterSpacingEm: -0.02, uppercase: false)
        public static let titleM = WpTextStyle(family: "Inter Tight", weight: 700, size: 20, lineHeight: 1.2, letterSpacingEm: -0.02, uppercase: false)
        public static let titleS = WpTextStyle(family: "Inter Tight", weight: 700, size: 16, lineHeight: 1.25, letterSpacingEm: -0.02, uppercase: false)
        public static let body = WpTextStyle(family: "Poppins", weight: 400, size: 15, lineHeight: 1.5, letterSpacingEm: 0, uppercase: false)
        public static let label = WpTextStyle(family: "Poppins", weight: 500, size: 13, lineHeight: 1.4, letterSpacingEm: 0, uppercase: false)
        public static let caption = WpTextStyle(family: "Poppins", weight: 400, size: 12, lineHeight: 1.4, letterSpacingEm: 0, uppercase: false)
        public static let overline = WpTextStyle(family: "Poppins", weight: 600, size: 11, lineHeight: 1.3, letterSpacingEm: 0.08, uppercase: true)
        public static let numbers = "tabular-nums"
    }

    public enum Radius {
        public static let card = CGFloat(32)
        public static let tile = CGFloat(20)
        public static let inner = CGFloat(12)
        public static let menu = CGFloat(24)
        public static let row = CGFloat(16)
        public static let pill = CGFloat(999)
    }

    public enum Size {
        public static let pillH = CGFloat(44)
        public static let iconBtnMin = CGFloat(40)
        public static let iconBtnMax = CGFloat(56)
        public static let chipH = CGFloat(24)
        public static let dot = CGFloat(12)
        public static let rowH = CGFloat(46)
        public static let rowHTouch = CGFloat(48)
    }

    public enum Space {
        public static let x1 = CGFloat(4)
        public static let x2 = CGFloat(8)
        public static let x3 = CGFloat(12)
        public static let x4 = CGFloat(16)
        public static let x5 = CGFloat(20)
        public static let x6 = CGFloat(24)
        public static let x8 = CGFloat(32)
        public static let x10 = CGFloat(40)
        public static let x12 = CGFloat(48)
        public static let x16 = CGFloat(64)
        public static let base = CGFloat(4)
    }

    public enum Motion {
        public static let durationRise = 0.35 as Double
        public static let durationSlide = 0.32 as Double
        public static let durationWalk = 0.9 as Double
        public static let durationMorph = 0.45 as Double
        public static let durationFade = 0.35 as Double
        public static let durationPulse = 2 as Double
        public static let durationLeave = 0.15 as Double
        public static let durationTipDelay = 0.3 as Double
        public static let durationTipFade = 0.18 as Double
        public static let durationTipMove = 0.25 as Double
        public static let ease = [0.22, 1, 0.36, 1]
        public static let riseDistance = CGFloat(10)
        public static let pressScale = 0.96
        public static let morphDistance = CGFloat(8)
        public static let morphScale = 0.97
        public static let morphBlur = CGFloat(3)
    }
}

// Generated from lib/wp/design/tokens.json by "pnpm wp:tokens". Do not edit.
package space.thefive.workplace.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

data class WpShadow(val color: Color, val x: Dp, val y: Dp, val blur: Dp)

data class WpTextStyle(
    val family: String,
    val weight: Int,
    val size: TextUnit,
    val lineHeight: Float,
    val letterSpacing: TextUnit,
    val uppercase: Boolean,
)

data class WpPalette(
    val page: Color,
    val surface: Color,
    val surface2: Color,
    val hover: Color,
    val line: Color,
    val text: Color,
    val quiet: Color,
    val head: Color,
    val tint: Color,
    val ctaBg: Color,
    val ctaFg: Color,
    val toastBg: Color,
    val toastFg: Color,
    val fieldFocus: Color,
    val dangerText: Color,
    val veil: Color,
    val shadowSoft: List<WpShadow>,
    val shadowLift: List<WpShadow>,
)

object WpTheme {
    val day = WpPalette(
        page = Color(0xFFF3F2EE),
        surface = Color(0xFFFFFFFF),
        surface2 = Color(0xFFF4F4F6),
        hover = Color(0xFFF1F1F4),
        line = Color(0xFFE6E4DD),
        text = Color(0xFF2B2B28),
        quiet = Color(0xFF6B6A63),
        head = Color(0xFF111111),
        tint = Color(0xFFF3F3F3),
        ctaBg = Color(0xFF111111),
        ctaFg = Color(0xFFFFFFFF),
        toastBg = Color(0xFF111111),
        toastFg = Color(0xFFFFFFFF),
        fieldFocus = Color(0xFF7C6CD6),
        dangerText = Color(0xFFC4352B),
        veil = Color(0x42111111),
        shadowSoft = listOf(WpShadow(color = Color(0x0D111111), x = 0.dp, y = 1.dp, blur = 2.dp), WpShadow(color = Color(0x0F111111), x = 0.dp, y = 10.dp, blur = 30.dp)),
        shadowLift = listOf(WpShadow(color = Color(0x24111111), x = 0.dp, y = 18.dp, blur = 50.dp)),
    )

    val night = WpPalette(
        page = Color(0xFF161616),
        surface = Color(0xFF232323),
        surface2 = Color(0xFF2E2E2E),
        hover = Color(0xFF2A2A2A),
        line = Color(0xFF363636),
        text = Color(0xFFEDEDE8),
        quiet = Color(0xFFA3A39B),
        head = Color(0xFFFFFFFF),
        tint = Color(0xFF303030),
        ctaBg = Color(0xFFF7CB57),
        ctaFg = Color(0xFF111111),
        toastBg = Color(0xFFF7CB57),
        toastFg = Color(0xFF111111),
        fieldFocus = Color(0xFF8E7FE0),
        dangerText = Color(0xFFFF8A80),
        veil = Color(0x8C000000),
        shadowSoft = listOf(),
        shadowLift = listOf(WpShadow(color = Color(0x80000000), x = 0.dp, y = 24.dp, blur = 60.dp)),
    )

    object Signal {
        val butter = Color(0xFFF6D06A)
        val coral = Color(0xFFE8574B)
        val ink = Color(0xFF111111)
        val paper = Color(0xFFFFFFFF)
        val ok = Color(0xFF3E9B4F)
        val away = Color(0xFF9A998F)
    }

    object Room {
        val meeting = Color(0xFFF6D06A)
        val openWorkspace = Color(0xFFD5E39C)
        val teamDesks = Color(0xFFC3D9F1)
        val focusBooths = Color(0xFFD3CDF6)
        val lounge = Color(0xFFF5CBB6)
        val gameCorner = Color(0xFFE6E5DF)
        val garden = Color(0xFFCBE9D3)
        val frontDesk = Color(0xFFFFFFFF)
    }

    object Presence {
        val available = Color(0xFF3E9B4F)
        val inCall = Color(0xFFE8574B)
        val focusing = Color(0xFF8E7FE0)
        val away = Color(0xFF9A998F)
    }

    object Glass {
        val bg = Color(0xFF1F2024)
        val bg2 = Color(0xFF2A2B30)
        val line = Color(0xFF3A3B40)
        val fg = Color(0xFFE6E6E1)
        val quiet = Color(0xFF9A9BA0)
    }

    object Fonts {
        val head = listOf("Inter Tight", "IBM Plex Sans Arabic", "sans-serif")
        val ui = listOf("Poppins", "IBM Plex Sans Arabic", "sans-serif")
    }

    object TextStyles {
        val titleXl = WpTextStyle(family = "Inter Tight", weight = 700, size = 40.sp, lineHeight = 1.1f, letterSpacing = (-0.02).em, uppercase = false)
        val titleL = WpTextStyle(family = "Inter Tight", weight = 700, size = 26.sp, lineHeight = 1.15f, letterSpacing = (-0.02).em, uppercase = false)
        val titleM = WpTextStyle(family = "Inter Tight", weight = 700, size = 20.sp, lineHeight = 1.2f, letterSpacing = (-0.02).em, uppercase = false)
        val titleS = WpTextStyle(family = "Inter Tight", weight = 700, size = 16.sp, lineHeight = 1.25f, letterSpacing = (-0.02).em, uppercase = false)
        val body = WpTextStyle(family = "Poppins", weight = 400, size = 15.sp, lineHeight = 1.5f, letterSpacing = (0).em, uppercase = false)
        val label = WpTextStyle(family = "Poppins", weight = 500, size = 13.sp, lineHeight = 1.4f, letterSpacing = (0).em, uppercase = false)
        val caption = WpTextStyle(family = "Poppins", weight = 400, size = 12.sp, lineHeight = 1.4f, letterSpacing = (0).em, uppercase = false)
        val overline = WpTextStyle(family = "Poppins", weight = 600, size = 11.sp, lineHeight = 1.3f, letterSpacing = (0.08).em, uppercase = true)
        val numbers = "tabular-nums"
    }

    object Radius {
        val card = 32.dp
        val tile = 20.dp
        val inner = 12.dp
        val menu = 24.dp
        val row = 16.dp
        val pill = 999.dp
    }

    object Size {
        val pillH = 44.dp
        val iconBtnMin = 40.dp
        val iconBtnMax = 56.dp
        val chipH = 24.dp
        val dot = 12.dp
        val rowH = 46.dp
        val rowHTouch = 48.dp
    }

    object Space {
        val x1 = 4.dp
        val x2 = 8.dp
        val x3 = 12.dp
        val x4 = 16.dp
        val x5 = 20.dp
        val x6 = 24.dp
        val x8 = 32.dp
        val x10 = 40.dp
        val x12 = 48.dp
        val x16 = 64.dp
        val base = 4.dp
    }

    object Motion {
        val durationRise = 350
        val durationSlide = 320
        val durationWalk = 900
        val durationMorph = 450
        val durationFade = 350
        val durationPulse = 2000
        val durationLeave = 150
        val durationTipDelay = 300
        val durationTipFade = 180
        val durationTipMove = 250
        val ease = listOf(0.22f, 1f, 0.36f, 1f)
        val riseDistance = 10.dp
        val pressScale = 0.96f
        val morphDistance = 8.dp
        val morphScale = 0.97f
        val morphBlur = 3.dp
    }
}

//! Budgets for the office's 3D assets (SPEC.md section 7a, "Blender pipeline").

/// The most one asset or scene may cost to download and draw.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AssetBudget {
    /// Size of the optimised file, in bytes.
    pub max_bytes: u64,
    /// Triangles the renderer has to draw.
    pub max_triangles: u32,
}

impl AssetBudget {
    /// One furniture item.
    pub const FURNITURE: Self = Self {
        max_bytes: 1_000_000,
        max_triangles: 40_000,
    };

    /// The whole office scene on a phone.
    pub const PHONE_SCENE: Self = Self {
        max_bytes: 3_000_000,
        max_triangles: 150_000,
    };
}

#[cfg(test)]
mod tests {
    use super::AssetBudget;

    #[test]
    fn a_furniture_item_has_one_megabyte_and_forty_thousand_triangles() {
        assert_eq!(AssetBudget::FURNITURE.max_bytes, 1_000_000);
        assert_eq!(AssetBudget::FURNITURE.max_triangles, 40_000);
    }

    #[test]
    fn a_phone_scene_has_three_megabytes_and_a_hundred_and_fifty_thousand_triangles() {
        assert_eq!(AssetBudget::PHONE_SCENE.max_bytes, 3_000_000);
        assert_eq!(AssetBudget::PHONE_SCENE.max_triangles, 150_000);
    }
}

// SPDX-License-Identifier: LicenseRef-Sample
//! Inner doc comments describe the crate.

/// Doc comments describe public items.
pub fn first(values: &[u32]) -> Option<u32> {
    // The office server sends at most one value per tick, so the first one is the latest.
    values.first().copied()
}

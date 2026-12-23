pub fn total(values: &[u32]) -> u32 {
    // let doubled: Vec<u32> = values.iter().map(|value| value * 2).collect();
    values.iter().sum()
}

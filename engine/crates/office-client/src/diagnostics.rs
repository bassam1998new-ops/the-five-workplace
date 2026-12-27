//! Renderer timing and main pass geometry. GPU timestamps are not required.
mod draw;
use bevy::prelude::*;
use std::collections::VecDeque;

/// Sent once after a completed render pass with actual mesh submissions.
#[derive(Event)]
pub struct FirstFrameDrawn {
    /// Time since app initialization.
    pub ms_since_start: f64,
}

/// Last sample from the main camera, excluding shadow and post-processing passes.
#[derive(Resource, Default, Clone, Copy)]
pub struct FrameStats {
    /// Frames divided by wall time.
    pub fps: f32,
    /// Median frame interval.
    pub p50_ms: f32,
    /// 95th percentile interval.
    pub p95_ms: f32,
    /// Material draw calls after batching.
    pub draw_calls: u32,
    /// Submitted triangles including instances.
    pub triangles: u32,
}

impl FrameStats {
    /// Recalculate timing for a complete sample window.
    pub fn measure(&mut self, samples: &mut [f32]) {
        let (count, sum) = samples
            .iter()
            .fold((0_f32, 0_f32), |(n, total), dt| (n + 1., total + dt));
        if sum <= 0. || !sum.is_finite() {
            return;
        }
        samples.sort_unstable_by(f32::total_cmp);
        self.fps = count * 1000. / sum;
        self.p50_ms = samples[samples.len().div_ceil(2) - 1];
        self.p95_ms = samples[(samples.len() * 95).div_ceil(100) - 1];
    }
}
#[derive(Resource, Default)]
struct History {
    intervals: VecDeque<f32>,
    last: Option<f64>,
    next_sample: f64,
}

/// Adds a single shared render snapshot, with no synchronous GPU readback.
pub struct DiagnosticsPlugin;
impl Plugin for DiagnosticsPlugin {
    fn build(&self, app: &mut App) {
        app.init_resource::<FrameStats>()
            .init_resource::<History>()
            .init_resource::<draw::Snapshot>()
            .add_systems(Last, sample);
        draw::attach(app);
    }
}

fn sample(world: &mut World) {
    let Some((calls, triangles)) = world
        .resource::<draw::Snapshot>()
        .0
        .lock()
        .ok()
        .and_then(|mut value| value.take())
    else {
        return;
    };
    let now = world.resource::<Time<Real>>().elapsed_secs_f64();
    let mut stats = *world.resource::<FrameStats>();
    stats.draw_calls = calls;
    stats.triangles = triangles;
    let mut history = world.resource_mut::<History>();
    if let Some(last) = history.last.replace(now) {
        if history.intervals.len() >= 240 {
            history.intervals.pop_front();
        }
        history
            .intervals
            .push_back(std::time::Duration::from_secs_f64(now - last).as_secs_f32() * 1000.);
        if now >= history.next_sample {
            let mut times = history.intervals.clone();
            stats.measure(times.make_contiguous());
            history.next_sample = now + 0.5;
        }
    } else {
        world.insert_resource(stats);
        world.trigger(FirstFrameDrawn {
            ms_since_start: now * 1000.,
        });
        return;
    }
    world.insert_resource(stats);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Resource, Default)]
    struct FirstDraws(Vec<u32>);

    #[test]
    fn first_frame_observers_see_the_draw_and_fire_only_once() -> Result<(), String> {
        let mut app = App::new();
        app.add_plugins((MinimalPlugins, DiagnosticsPlugin))
            .init_resource::<FirstDraws>()
            .add_observer(
                |_: On<FirstFrameDrawn>, stats: Res<FrameStats>, mut seen: ResMut<FirstDraws>| {
                    seen.0.push(stats.draw_calls);
                },
            );
        app.update();
        assert!(app.world().resource::<FirstDraws>().0.is_empty());
        for count in [8, 12] {
            let snapshot = app.world().resource::<draw::Snapshot>();
            *snapshot.0.lock().map_err(|e| e.to_string())? = Some((count, 300));
            app.update();
        }
        assert_eq!(app.world().resource::<FirstDraws>().0, [8]);
        assert_eq!(app.world().resource::<FrameStats>().draw_calls, 12);
        Ok(())
    }

    #[test]
    fn high_percentile_uses_the_full_interval() {
        let mut stats = FrameStats::default();
        let mut times = [10.; 100];
        times[..6].fill(30.);
        stats.measure(&mut times);
        assert!((stats.p50_ms - 10.).abs() < 0.001);
        assert!((stats.p95_ms - 30.).abs() < 0.001);
        assert!((stats.fps - 89.286).abs() < 0.01);
    }
}

//! Count main colour pass submissions after `DrawMesh` succeeds.
use bevy::{
    core_pipeline::core_3d::{AlphaMask3d, Opaque3d, Transparent3d},
    ecs::system::{SystemParamItem, lifetimeless::SRes},
    pbr::{DrawMaterial, RenderMeshInstances},
    prelude::*,
    render::{
        Render, RenderApp, RenderSystems,
        mesh::{RenderMesh, RenderMeshBufferInfo},
        render_asset::RenderAssets,
        render_phase::{
            DrawFunctions, PhaseItem, RenderCommand, RenderCommandResult, RenderCommandState,
            TrackedRenderPass,
        },
    },
};
use std::sync::{
    Arc, Mutex,
    atomic::{AtomicU32, Ordering::Relaxed},
};

#[derive(Default, Resource)]
struct Counters {
    calls: AtomicU32,
    triangles: AtomicU32,
}

#[derive(Default, Resource, Clone)]
pub(super) struct Snapshot(pub Arc<Mutex<Option<(u32, u32)>>>);

struct Count;
impl<P: PhaseItem> RenderCommand<P> for Count {
    type Param = (
        SRes<Counters>,
        SRes<RenderMeshInstances>,
        SRes<RenderAssets<RenderMesh>>,
    );
    type ViewQuery = ();
    type ItemQuery = ();
    fn render<'w>(
        item: &P,
        (): (),
        _: Option<()>,
        (counts, instances, meshes): SystemParamItem<'w, '_, Self::Param>,
        _: &mut TrackedRenderPass<'w>,
    ) -> RenderCommandResult {
        counts.calls.fetch_add(1, Relaxed);
        if let Some(mesh) = instances
            .mesh_asset_id(item.main_entity())
            .and_then(|id| meshes.get(id))
        {
            let vertices = match &mesh.buffer_info {
                RenderMeshBufferInfo::Indexed { count, .. } => *count,
                RenderMeshBufferInfo::NonIndexed => mesh.vertex_count,
            };
            let batch = item.batch_range();
            counts
                .triangles
                .fetch_add((vertices / 3).saturating_mul(batch.end - batch.start), Relaxed);
        }
        RenderCommandResult::Success
    }
}

fn publish(world: &mut World) {
    let counters = world.resource::<Counters>();
    let draws = counters.calls.swap(0, Relaxed);
    let triangles = counters.triangles.swap(0, Relaxed);
    if draws != 0
        && let Ok(mut out) = world.resource::<Snapshot>().0.lock()
    {
        *out = Some((draws, triangles));
    }
}

pub(super) fn attach(app: &mut App) {
    let snapshot = app.world().resource::<Snapshot>().clone();
    let Some(render) = app.get_sub_app_mut(RenderApp) else {
        return;
    };
    render
        .init_resource::<Counters>()
        .insert_resource(snapshot)
        .add_systems(Render, publish.in_set(RenderSystems::Cleanup));
    let world = render.world_mut();
    // Keep the built-in material command intact. Skipped pipelines short-circuit
    // before Count, so shader compilation alone never signals a drawn frame.
    macro_rules! count_phase {
        ($phase:ty) => {
            let command = RenderCommandState::<$phase, (DrawMaterial, Count)>::new(world);
            world
                .resource::<DrawFunctions<$phase>>()
                .write()
                .add_with::<DrawMaterial, _>(command);
        };
    }
    count_phase!(Opaque3d);
    count_phase!(AlphaMask3d);
    count_phase!(Transparent3d);
}

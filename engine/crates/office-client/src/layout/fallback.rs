use super::{Part, Piece};
use bevy::{
    asset::{AssetLoadError, LoadState, RecursiveDependencyLoadState, io::AssetReaderError},
    gltf::GltfError,
    image::TextureError,
};
use bevy::{camera::visibility::RenderLayers, prelude::*, world_serialization::WorldInstanceReady};
use std::collections::BTreeSet;

/// Kit failures are de-duplicated across placements on the same floor.
#[derive(Resource, Default)]
pub struct MissingKits(BTreeSet<String>);
impl MissingKits {
    /// Keys for which a fallback was installed.
    pub fn names(&self) -> impl Iterator<Item = &str> {
        self.0.iter().map(String::as_str)
    }
}

/// A neutral proxy for a missing furniture asset.
#[derive(Component)]
pub struct Fallback {
    /// The occupied floor area in metres after rotation.
    pub size: Vec2,
}
#[derive(Component)]
struct Pending(Handle<WorldAsset>, Variant);

#[derive(Clone, Copy)]
enum Variant {
    Original,
    Png,
}

fn texture_failure(error: &AssetLoadError) -> bool {
    match error {
        AssetLoadError::AssetReaderError(AssetReaderError::NotFound(path)) => {
            path.extension().is_some_and(|e| e == "ktx2")
        }
        AssetLoadError::AssetLoaderError(e) => {
            e.path().path().extension().is_some_and(|ext| ext == "ktx2")
                || matches!(
                    e.error().downcast_ref::<GltfError>(),
                    Some(GltfError::ImageError(
                        TextureError::FormatRequiresTranscodingError(_)
                            | TextureError::TranscodeError(_)
                            | TextureError::SuperCompressionNotSupported(_)
                            | TextureError::SuperDecompressionError(_)
                            | TextureError::UnsupportedTextureFormat(_)
                    ))
                )
        }
        _ => false,
    }
}
#[derive(Component)]
struct KitLayer(usize);

#[derive(Resource, Clone)]
struct Proxy(Handle<Mesh>, Handle<StandardMaterial>);

/// Resolves scene assets once, independent of camera mode.
pub struct KitPlugin;
impl Plugin for KitPlugin {
    fn build(&self, app: &mut App) {
        app.init_resource::<MissingKits>()
            .add_systems(PostStartup, load)
            .add_systems(Update, resolve)
            .add_observer(
                |event: On<WorldInstanceReady>,
                 layers: Query<&KitLayer>,
                 children: Query<&Children>,
                 mut commands: Commands| {
                    if let Ok(layer) = layers.get(event.entity) {
                        for child in children.iter_descendants(event.entity) {
                            commands.entity(child).insert(RenderLayers::layer(layer.0));
                        }
                    }
                },
            );
    }
}
fn load(world: &mut World) {
    let server = world.resource::<AssetServer>().clone();
    let mut queue = Vec::new();
    for (entity, piece) in world.query::<(Entity, &Piece)>().iter(world) {
        if !matches!(piece.part, Part::Door | Part::Object) {
            continue;
        }
        let path = GltfAssetLabel::Scene(0).from_asset(format!("{}.glb", piece.asset));
        queue.push((entity, Pending(server.load(path), Variant::Original)));
    }
    for (entity, pending) in queue {
        world.entity_mut(entity).insert(pending);
    }
}

fn resolve(world: &mut World) {
    let mut query = world.query::<(Entity, &Pending)>();
    let server = world.resource::<AssetServer>();
    let mut done = Vec::new();
    for (entity, pending) in query.iter(world) {
        let id = pending.0.id();
        if server.is_loaded_with_dependencies(id) {
            done.push((entity, None));
        } else {
            match (server.load_state(id), server.recursive_dependency_load_state(id)) {
                (LoadState::Failed(error), _) | (_, RecursiveDependencyLoadState::Failed(error)) => {
                    done.push((entity, Some(error)));
                }
                _ => {}
            }
        }
    }
    for (entity, error) in done {
        let Some(pending) = world.entity_mut(entity).take::<Pending>() else {
            continue;
        };
        let piece = world.entity(entity).get::<Piece>().cloned();
        let Some(piece) = piece else {
            continue;
        };
        let layer = if piece.part == Part::Door { 1 } else { 2 };
        if let Some(error) = error {
            if matches!(pending.1, Variant::Original) && texture_failure(&error) {
                let path = GltfAssetLabel::Scene(0).from_asset(format!("{}.png.glb", piece.asset));
                let handle = world.resource::<AssetServer>().load(path);
                world.entity_mut(entity).insert(Pending(handle, Variant::Png));
                continue;
            }
            if world.resource_mut::<MissingKits>().0.insert(piece.asset.clone()) {
                warn!("Office kit asset could not load: {}", piece.asset);
            }
            fallback(world, entity, &piece, layer);
        } else {
            world
                .entity_mut(entity)
                .insert((KitLayer(layer), WorldAssetRoot(pending.0)));
        }
    }
}

fn fallback(world: &mut World, entity: Entity, piece: &Piece, layer: usize) {
    let door = piece.part == Part::Door;
    let size = if matches!(piece.rotation, 90 | 270) {
        piece.size.yx()
    } else {
        piece.size
    };
    // A missing door remains a traversable threshold.
    let height = if door { 0.018 } else { 0.76 };
    if !world.contains_resource::<Proxy>() {
        let mesh = world.resource_mut::<Assets<Mesh>>().add(Cuboid::default());
        let material = world
            .resource_mut::<Assets<StandardMaterial>>()
            .add(StandardMaterial {
                base_color: Color::srgb_u8(155, 155, 155),
                perceptual_roughness: 0.94,
                ..default()
            });
        world.insert_resource(Proxy(mesh, material));
    }
    let Proxy(mesh, material) = world.resource::<Proxy>().clone();
    let mut pose = piece.transform();
    pose.translation.y = height / 2.;
    pose.scale = Vec3::new(size.x, height, size.y.max(0.12));
    world.entity_mut(entity).insert((
        pose,
        Mesh3d(mesh),
        MeshMaterial3d(material),
        RenderLayers::layer(layer),
        Fallback { size: piece.size },
    ));
}

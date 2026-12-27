use crate::{
    camera::{CameraMode, CameraRig},
    layout::{Part, Piece, Plan},
};
use bevy::{
    camera::{RenderTarget, visibility::RenderLayers},
    mesh::VertexAttributeValues,
    prelude::*,
    render::render_resource::TextureFormat,
    text::{FontSource, TextBounds},
};
use std::collections::BTreeMap;

#[derive(Component)]
struct LabelAtlas;

pub(super) fn active(world: &mut World) {
    let visible = world.resource::<CameraRig>().mode == CameraMode::Map;
    for mut camera in world
        .query_filtered::<&mut Camera, With<LabelAtlas>>()
        .iter_mut(world)
    {
        if camera.is_active != visible {
            camera.is_active = visible;
        }
    }
}

pub(super) fn setup(world: &mut World) {
    let mut labels = BTreeMap::<String, Piece>::new();
    for piece in &world.resource::<Plan>().pieces {
        if piece.part != Part::Room || piece.label.trim().is_empty() {
            continue;
        }
        let chosen = labels.entry(piece.id.clone()).or_insert_with(|| piece.clone());
        if piece.size.element_product() > chosen.size.element_product() {
            chosen.clone_from(piece);
        }
    }
    if labels.is_empty() {
        return;
    }
    let mut fonts = world.resource_mut::<Assets<Font>>();
    let latin = fonts.add(Font::from_bytes(include_bytes!("../../fonts/latin.ttf").to_vec()));
    let arabic = fonts.add(Font::from_bytes(
        include_bytes!("../../fonts/arabic.ttf").to_vec(),
    ));
    let source = FontSource::List(vec![latin.into(), arabic.into()]);
    let rooms: Vec<_> = labels.into_values().collect();
    for (page, chunk) in rooms.chunks(64).enumerate() {
        atlas(world, chunk, page + 4, &source);
    }
}

fn atlas(world: &mut World, rooms: &[Piece], layer: usize, font: &FontSource) {
    let Ok(rows) = u16::try_from(rooms.len().div_ceil(4)) else {
        return;
    };
    let height = rows * 64;
    // WebGL 2 cannot reinterpret a linear texture through a separate sRGB view.
    let image = Image::new_target_texture(1024, u32::from(height), TextureFormat::Rgba8UnormSrgb, None);
    let target = world.resource_mut::<Assets<Image>>().add(image);
    world.spawn((
        LabelAtlas,
        Camera2d,
        Camera {
            order: -1,
            is_active: false,
            clear_color: Color::NONE.into(),
            ..default()
        },
        RenderTarget::Image(target.clone().into()),
        RenderLayers::layer(layer),
        Msaa::Off,
    ));
    let material = world
        .resource_mut::<Assets<StandardMaterial>>()
        .add(StandardMaterial {
            unlit: true,
            base_color_texture: Some(target),
            alpha_mode: AlphaMode::Blend,
            ..default()
        });
    for (slot, room) in (0_u16..64).zip(rooms) {
        let left = f32::from(slot % 4) * 256.;
        let top = f32::from(slot / 4) * 64.;
        let h = f32::from(height);
        world.spawn((
            Text2d::new(room.label.clone()),
            TextFont {
                font: font.clone(),
                font_size: FontSize::Px(22.),
                ..default()
            },
            TextColor(Color::srgb_u8(42, 37, 36)),
            TextLayout::justify(Justify::Center),
            TextBounds::new(248., 60.),
            Transform::from_xyz(left + 128. - 512., h / 2. - top - 32., 0.),
            RenderLayers::layer(layer),
        ));
        let width = room.size.x.min(7.).min(room.size.y * 4.);
        let mut quad = Plane3d::default().mesh().size(width, width / 4.).build();
        if let Some(VertexAttributeValues::Float32x2(uvs)) = quad.attribute_mut(Mesh::ATTRIBUTE_UV_0) {
            for uv in uvs {
                *uv = [(left + 1. + uv[0] * 254.) / 1024., (top + 1. + uv[1] * 62.) / h];
            }
        }
        let mesh = world.resource_mut::<Assets<Mesh>>().add(quad);
        let at = room.anchor + room.size / 2.;
        world.spawn((
            Mesh3d(mesh),
            MeshMaterial3d(material.clone()),
            Transform::from_xyz(at.x, 1.1, at.y),
            RenderLayers::layer(3),
        ));
    }
}

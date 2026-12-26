//! Wire compatibility with previously published clients.
#![cfg(not(target_arch = "wasm32"))]

use std::{error::Error, fs, path::Path};

use office_protocol::{
    Anim, AvatarLook, ClientMsg, CodecError, Dir8, Emote, KickCode, LeftReason, LiveKitGrant, PlayerInfo,
    PlayerPos, Pos, Range, Role, ServerMsg, Status, decode_client, decode_server, encode_client,
    encode_server, peek_hello_protocol, version_rejection,
};
use uuid::Uuid;

fn fixture(name: &str, bytes: &[u8]) -> Result<Vec<u8>, Box<dyn Error>> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/golden");
    let file = dir.join(format!("{name}.bin"));
    if std::env::var("WRITE_OFFICE_FIXTURES").as_deref() == Ok("1") {
        fs::create_dir_all(&dir)?;
        fs::write(&file, bytes)?;
    }
    let saved = fs::read(file)?;
    assert_eq!(bytes, saved, "{name} wire format changed");
    Ok(saved)
}

const LOOK: AvatarLook = AvatarLook {
    v: 1,
    body: 2,
    top: 3,
    shirt: 4,
};

fn hello() -> ClientMsg {
    ClientMsg::Hello {
        protocol: 1,
        build: "web".into(),
        ticket: "example".into(),
    }
}

#[test]
fn client_messages() -> Result<(), Box<dyn Error>> {
    use ClientMsg as C;
    let cases = [
        ("hello", hello()),
        (
            "input",
            C::Input {
                seq: 321,
                dir: Dir8::NE,
                sprint: true,
                dt_ms: 50,
            },
        ),
        ("emote", C::Emote { kind: Emote::Wave }),
        ("look", C::SetLook { look: LOOK }),
        ("range", C::SetRange { range: Range::Far }),
        (
            "say",
            C::SayNearby {
                text: "أهلا".into()
            },
        ),
        ("ping", C::Ping { client_ms: 1024 }),
        ("bye", C::Bye),
    ];
    for (tag, (name, msg)) in cases.into_iter().enumerate() {
        let bytes = encode_client(&msg)?;
        assert_eq!(usize::from(bytes[0]), tag);
        assert_eq!(decode_client(&fixture(name, &bytes)?)?, msg);
    }
    Ok(())
}

fn teammate() -> PlayerInfo {
    PlayerInfo {
        id: 7,
        person_id: Uuid::from_u128(23),
        name: "Maya".into(),
        role: Role::TeamLead,
        look: LOOK,
        status: Status::Focusing,
    }
}

#[test]
fn server_messages() -> Result<(), Box<dyn Error>> {
    use ServerMsg as S;
    let info = teammate();
    let pos = PlayerPos {
        id: 7,
        pos: Pos { x: 120, y: 360 },
        facing: Dir8::SW,
        anim: Anim::Walk,
    };
    let cases = [
        (
            "welcome",
            S::Welcome {
                protocol: 1,
                you: 7,
                office_id: Uuid::from_u128(11),
                layout_version: 3,
                tick: 40,
                server_ms: 4567,
                players: vec![info.clone()],
                positions: vec![pos],
            },
        ),
        ("reject", version_rejection(0).ok_or("missing rejection")?),
        (
            "snapshot",
            S::Snapshot {
                tick: 41,
                ack_seq: 12,
                moved: vec![pos],
            },
        ),
        (
            "joined",
            S::Joined {
                info: info.clone(),
                pos,
            },
        ),
        (
            "left",
            S::Left {
                id: 7,
                reason: LeftReason::Disconnected,
            },
        ),
        ("updated", S::Updated { info }),
        (
            "shown",
            S::EmoteShown {
                id: 7,
                kind: Emote::Wave,
            },
        ),
        (
            "audio",
            S::Audio {
                zone: Some(Uuid::from_u128(31)),
                group: None,
                members: vec![7, 10],
                livekit: Some(LiveKitGrant {
                    url: "wss://example.invalid".into(),
                    room: "Lounge".into(),
                    token: "example".into(),
                    expires_at_ms: 60000,
                }),
            },
        ),
        (
            "nearby",
            S::NearbySaid {
                from: 7,
                text: "Hi".into(),
                at_ms: 222,
            },
        ),
        (
            "pong",
            S::Pong {
                client_ms: 120,
                server_ms: 234,
                tick: 56,
            },
        ),
        (
            "kick",
            S::Kick {
                code: KickCode::ServerRestart,
                message: "Restart".into(),
            },
        ),
    ];
    for (tag, (name, msg)) in cases.into_iter().enumerate() {
        let bytes = encode_server(&msg)?;
        assert_eq!(usize::from(bytes[0]), tag);
        assert_eq!(decode_server(&fixture(name, &bytes)?)?, msg);
    }
    Ok(())
}

#[test]
fn hello_prefix_is_stable() -> Result<(), CodecError> {
    assert_eq!(peek_hello_protocol(&encode_client(&hello())?)?, 1);
    assert_eq!(peek_hello_protocol(&[0, 2, 0, 0, 99])?, 2);
    assert_eq!(peek_hello_protocol(&[0, 172, 2])?, 300);
    for bad in [&[][..], &[0], &[0, 128], &[1, 1]] {
        assert!(peek_hello_protocol(bad).is_err());
    }
    Ok(())
}

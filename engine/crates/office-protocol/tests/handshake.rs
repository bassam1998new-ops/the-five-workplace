//! A mismatched version must never be interpreted as today's player input.
use office_protocol::{VersionCheck, check_client_version, close};

#[test]
fn only_current_clients_join() {
    assert_eq!(check_client_version(0), VersionCheck::ClientTooOld);
    assert_eq!(check_client_version(1), VersionCheck::Ok);
    assert_eq!(check_client_version(2), VersionCheck::ClientTooNew);
    assert_eq!(close::PROTOCOL_MISMATCH, 4001);
}

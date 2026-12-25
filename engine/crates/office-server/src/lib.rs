//! The office server: the authoritative side of the virtual office (SPEC.md section 7a).

use std::ffi::OsString;
use std::io;
use std::net::SocketAddr;

use axum::routing::get;
use axum::{Json, Router};
use office_protocol::PROTOCOL_VERSION;
use serde::Serialize;
use tokio::net::TcpListener;
use tokio::signal::unix::{SignalKind, signal};

/// Environment variable that names the address to listen on.
pub const BIND_VARIABLE: &str = "WP_OFFICE_BIND";

const DEFAULT_BIND: &str = "0.0.0.0:2567";

/// Why the server could not start or keep running.
#[derive(Debug, thiserror::Error)]
pub enum ServerError {
    /// The bind variable holds something other than an IP address and a port.
    #[error("{BIND_VARIABLE} is not an IP address and port: {0:?}")]
    InvalidBindAddress(OsString),
    /// The address could not be taken, for example because another process has it.
    #[error("cannot listen on {address}")]
    Bind {
        /// The address that was asked for.
        address: SocketAddr,
        /// What the system answered.
        source: io::Error,
    },
    /// The system refused something else the server needs.
    #[error("the server stopped on a system error")]
    Io(#[from] io::Error),
}

#[derive(Debug, Serialize)]
struct Health {
    ok: bool,
    version: &'static str,
    protocol: u16,
}

async fn health() -> Json<Health> {
    Json(Health {
        ok: true,
        version: env!("CARGO_PKG_VERSION"),
        protocol: PROTOCOL_VERSION,
    })
}

/// The routes the server answers.
pub fn router() -> Router {
    Router::new().route("/healthz", get(health))
}

/// Reads the address to listen on from the value of [`BIND_VARIABLE`], if it is set.
///
/// # Errors
///
/// Returns [`ServerError::InvalidBindAddress`] when the value is not an IP address and a port.
pub fn bind_address(value: Option<OsString>) -> Result<SocketAddr, ServerError> {
    let value = value.unwrap_or_else(|| DEFAULT_BIND.into());
    value
        .to_str()
        .and_then(|text| text.parse().ok())
        .ok_or(ServerError::InvalidBindAddress(value))
}

/// Registers for the signals that ask the server to stop, and returns the wait for one of them.
/// Containers send SIGTERM; a terminal sends SIGINT.
fn stop_signal() -> io::Result<impl Future<Output = ()> + Send + 'static> {
    let mut terminate = signal(SignalKind::terminate())?;
    let mut interrupt = signal(SignalKind::interrupt())?;
    Ok(async move {
        tokio::select! {
            _ = terminate.recv() => {}
            _ = interrupt.recv() => {}
        }
    })
}

/// Serves on `address` until the process is asked to stop, then finishes the open requests.
///
/// # Errors
///
/// Returns an error when the address cannot be taken or the system fails the server.
pub async fn run(address: SocketAddr) -> Result<(), ServerError> {
    // Registered before the port opens, so a stop request that arrives early is not lost.
    let stop = stop_signal()?;
    let listener = TcpListener::bind(address)
        .await
        .map_err(|source| ServerError::Bind { address, source })?;
    tracing::info!(address = %listener.local_addr()?, "listening");
    axum::serve(listener, router())
        .with_graceful_shutdown(stop)
        .await?;
    tracing::info!("stopped");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{ServerError, bind_address};

    #[test]
    fn listens_on_port_2567_when_nothing_is_set() {
        assert_eq!(bind_address(None).unwrap().to_string(), "0.0.0.0:2567");
    }

    #[test]
    fn takes_the_address_it_is_given() {
        let address = bind_address(Some("127.0.0.1:8100".into())).unwrap();
        assert_eq!(address.to_string(), "127.0.0.1:8100");
    }

    #[test]
    fn refuses_a_value_without_a_port() {
        let refused = bind_address(Some("localhost".into()));
        assert!(matches!(refused, Err(ServerError::InvalidBindAddress(value)) if value == "localhost"));
    }
}

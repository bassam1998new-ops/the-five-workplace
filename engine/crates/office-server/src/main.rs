//! Starts the office server with JSON logs; `RUST_LOG` narrows or widens them.

use std::error::Error;
use std::process::ExitCode;

use office_server::{BIND_VARIABLE, ServerError, bind_address, run};
use tracing_subscriber::EnvFilter;
use tracing_subscriber::filter::LevelFilter;

async fn start() -> Result<(), ServerError> {
    run(bind_address(std::env::var_os(BIND_VARIABLE))?).await
}

#[tokio::main]
async fn main() -> ExitCode {
    let filter = EnvFilter::builder()
        .with_default_directive(LevelFilter::INFO.into())
        .from_env_lossy();
    tracing_subscriber::fmt().json().with_env_filter(filter).init();
    match start().await {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            tracing::error!(
                error = %error,
                cause = error.source().map(tracing::field::display),
                "the server failed"
            );
            ExitCode::FAILURE
        }
    }
}

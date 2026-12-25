//! `GET /healthz`, answered in-process by the server's routes.

use std::error::Error;

use axum::body::{Body, to_bytes};
use axum::http::{Request, StatusCode};
use office_server::router;
use serde_json::{Value, json};
use tower::ServiceExt;

#[tokio::test]
async fn reports_that_it_is_up_with_its_version_and_protocol() -> Result<(), Box<dyn Error>> {
    let request = Request::get("/healthz").body(Body::empty())?;
    let response = router().oneshot(request).await?;

    assert_eq!(response.status(), StatusCode::OK);
    let body: Value = serde_json::from_slice(&to_bytes(response.into_body(), 1024).await?)?;
    assert_eq!(
        body,
        json!({ "ok": true, "version": env!("CARGO_PKG_VERSION"), "protocol": 1 })
    );
    Ok(())
}

//! The built server as a process: what it logs, what it serves and how it stops.

use std::error::Error;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::TcpStream;
use std::process::{Child, ChildStdout, Command, Stdio};

use serde_json::Value;

/// Kills the server when a test fails part way, so no process is left holding a port.
struct Server(Child);

impl Drop for Server {
    fn drop(&mut self) {
        // Both calls fail harmlessly when the test has already seen the process exit.
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

fn start(bind: &str) -> Result<(Server, BufReader<ChildStdout>), Box<dyn Error>> {
    let mut child = Command::new(env!("CARGO_BIN_EXE_office-server"))
        .env("WP_OFFICE_BIND", bind)
        .env_remove("RUST_LOG")
        .stdout(Stdio::piped())
        .spawn()?;
    let logs = BufReader::new(child.stdout.take().ok_or("no stdout")?);
    Ok((Server(child), logs))
}

fn next_log(logs: &mut impl BufRead) -> Result<Value, Box<dyn Error>> {
    let mut line = String::new();
    logs.read_line(&mut line)?;
    Ok(serde_json::from_str(&line)?)
}

#[test]
fn serves_health_and_stops_cleanly_on_sigterm() -> Result<(), Box<dyn Error>> {
    let (mut server, mut logs) = start("127.0.0.1:0")?;
    let listening = next_log(&mut logs)?;
    assert_eq!(listening["fields"]["message"], "listening");
    let address = listening["fields"]["address"].as_str().ok_or("no address")?;

    let mut connection = TcpStream::connect(address)?;
    write!(
        connection,
        "GET /healthz HTTP/1.1\r\nhost: {address}\r\nconnection: close\r\n\r\n"
    )?;
    let mut response = String::new();
    connection.read_to_string(&mut response)?;
    assert!(response.starts_with("HTTP/1.1 200 OK"), "{response}");

    let sent = Command::new("kill")
        .args(["-TERM", &server.0.id().to_string()])
        .status()?;
    assert!(sent.success());
    assert_eq!(next_log(&mut logs)?["fields"]["message"], "stopped");
    assert!(server.0.wait()?.success());
    Ok(())
}

#[test]
fn exits_with_a_logged_reason_when_the_bind_address_is_wrong() -> Result<(), Box<dyn Error>> {
    let (mut server, mut logs) = start("nowhere")?;
    let failure = next_log(&mut logs)?;

    assert_eq!(failure["level"], "ERROR");
    let reason = failure["fields"]["error"].as_str().ok_or("no error")?;
    assert!(reason.starts_with("WP_OFFICE_BIND is not"), "{reason}");
    assert!(!server.0.wait()?.success());
    Ok(())
}

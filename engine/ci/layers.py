"""Check Cargo's resolved package names, including aliases and target-only declarations."""

import json
import sys

INTERNAL = {
    "office-assets": set(),
    "office-protocol": set(),
    "office-server": {"office-protocol", "office-assets"},
    "office-client": {"office-protocol", "office-assets"},
    "office-web": {"office-client", "office-protocol"},
}
SERVER = {"axum", "tokio", "sqlx", "redis", "livekit-api"}
BROWSER = {"wasm-bindgen", "js-sys", "web-sys"}


def allowed(crate, dependency):
    if dependency in INTERNAL:
        return dependency in INTERNAL[crate]
    if dependency == "bevy" or dependency.startswith("bevy_") or dependency == "wgpu":
        return crate == "office-client"
    if dependency in SERVER:
        return crate == "office-server"
    if dependency in BROWSER:
        return crate in {"office-client", "office-web"}
    return True


def check(graph):
    problems = []
    for crate in sorted(INTERNAL.keys() - graph.keys()):
        problems.append(f"missing {crate}")
    for crate, dependencies in graph.items():
        if crate not in INTERNAL:
            problems.append(f"no layer rule for {crate}")
            continue
        for dependency in dependencies:
            if not allowed(crate, dependency):
                problems.append(f"{crate} must not depend on {dependency}")
    return problems


def inspect_packages(packages):
    graph = {}
    problems = []
    for package in packages:
        name = package["name"]
        graph[name] = []
        for dep in package["dependencies"]:
            if dep["kind"] is not None:
                continue
            graph[name].append(dep["name"])
            if dep["name"] == "bevy" and dep["uses_default_features"]:
                problems.append(f"{name} must select Bevy features explicitly")
    return problems + check(graph)


if __name__ == "__main__":
    violations = inspect_packages(json.load(sys.stdin)["packages"])
    if violations:
        sys.exit("\n".join(violations))

import unittest

from layers import check, inspect_packages


def graph():
    return {
        "office-server": ["office-protocol", "tokio"],
        "office-assets": [],
        "office-client": ["bevy", "office-assets", "office-protocol"],
        "office-protocol": ["serde"],
        "office-web": ["office-client", "wasm-bindgen"],
    }


class Layers(unittest.TestCase):
    def test_current_boundaries(self):
        self.assertEqual(check(graph()), [])

    def test_runtime_in_shared_or_wrong_layer(self):
        for crate, dependency in [
            ("office-assets", "bevy_render"),
            ("office-server", "bevy"),
            ("office-client", "office-server"),
            ("office-protocol", "tokio"),
            ("office-protocol", "web-sys"),
            ("office-protocol", "office-client"),
            ("office-web", "axum"),
            ("office-client", "sqlx"),
        ]:
            with self.subTest(crate=crate, dependency=dependency):
                deps = graph()
                deps[crate].append(dependency)
                self.assertEqual(check(deps), [f"{crate} must not depend on {dependency}"])

    def test_a_missing_layer_is_an_error(self):
        deps = graph()
        del deps["office-web"]
        self.assertIn("missing office-web", check(deps))

    def test_a_new_layer_needs_a_rule(self):
        deps = graph()
        deps["extra"] = []
        self.assertIn("no layer rule for extra", check(deps))

    def test_target_specific_alias_and_feature_bloat(self):
        dep = {"name": "bevy", "rename": "game", "kind": None, "target": "cfg(unix)",
               "uses_default_features": True}
        packages = [{"name": name, "dependencies": []} for name in graph()]
        packages[0]["dependencies"].append(dep)
        self.assertEqual(inspect_packages(packages), [
            "office-server must select Bevy features explicitly",
            "office-server must not depend on bevy",
        ])

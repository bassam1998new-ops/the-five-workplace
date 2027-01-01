// swift-tools-version:6.2
import PackageDescription

let package = Package(
    name: "WorkplaceAPI",
    platforms: [.macOS(.v10_15), .iOS(.v13)],
    products: [.library(name: "WorkplaceAPI", targets: ["WorkplaceAPI"])],
    dependencies: [
        .package(url: "https://github.com/apple/swift-openapi-generator", exact: "1.14.4"),
        .package(url: "https://github.com/apple/swift-openapi-runtime", exact: "1.13.4"),
        .package(url: "https://github.com/apple/swift-openapi-urlsession", exact: "1.4.0"),
    ],
    targets: [
        .target(
            name: "WorkplaceAPI",
            dependencies: [
                .product(name: "OpenAPIRuntime", package: "swift-openapi-runtime"),
                .product(name: "OpenAPIURLSession", package: "swift-openapi-urlsession"),
            ],
            plugins: [.plugin(name: "OpenAPIGenerator", package: "swift-openapi-generator")]
        ),
        .testTarget(name: "WorkplaceAPITests", dependencies: ["WorkplaceAPI"]),
    ]
)

// One vector source for the web logo and every raster install/favicon size.
// The outlined G, slash and code brackets follow GALES's native app mark.
import AppKit
struct Shape {
    let d: String
    let fill: String
    let stroke: String
    let width: CGFloat
}
let output = URL(fileURLWithPath: CommandLine.arguments[1])
let background = "#F4A078"
let ink = "#211D1B"
let shapes = [
    Shape(d: "M30 46 L16 64 L30 82", fill: "none", stroke: ink, width: 5),
    Shape(d: "M98 46 L112 64 L98 82", fill: "none", stroke: ink, width: 5),
    Shape(d: "M72 48 C68 38 60 34 51 37 C38 40 33 52 33 66 C33 83 40 93 53 93 C61 93 69 90 74 85 L74 63 L54 63 L54 74 L63 74 L63 79 C61 81 58 82 55 82 C47 82 45 75 45 65 C45 55 47 47 54 47 C58 47 60 50 61 54 L72 54 Z", fill: background, stroke: ink, width: 3.5),
    Shape(d: "M86 36 L98 36 L80 93 L68 93 Z", fill: background, stroke: ink, width: 3.5)
]
func color(_ hex: String) -> NSColor {
    let value = UInt32(hex.dropFirst(), radix: 16)!
    return NSColor(calibratedRed: CGFloat((value >> 16) & 255) / 255, green: CGFloat((value >> 8) & 255) / 255, blue: CGFloat(value & 255) / 255, alpha: 1)
}
func path(_ data: String) -> NSBezierPath {
    let regex = try! NSRegularExpression(pattern: #"[MLCZ]|-?(?:[0-9]*\.)?[0-9]+"#)
    let text = data as NSString
    let tokens = regex.matches(in: data, range: NSRange(location: 0, length: text.length)).map { text.substring(with: $0.range) }
    let result = NSBezierPath()
    var i = 0
    func point() -> NSPoint {
        let p = NSPoint(x: Double(tokens[i])!, y: Double(tokens[i + 1])!)
        i += 2
        return p
    }
    while i < tokens.count {
        let command = tokens[i]; i += 1
        switch command {
        case "M": result.move(to: point())
        case "L": result.line(to: point())
        case "C": let a = point(), b = point(), end = point(); result.curve(to: end, controlPoint1: a, controlPoint2: b)
        case "Z": result.close()
        default: fatalError("Unsupported vector command")
        }
    }
    result.lineJoinStyle = .round
    result.lineCapStyle = .round
    return result
}
let geometry = shapes.map { "<path d=\"\($0.d)\" fill=\"\($0.fill)\" stroke=\"\($0.stroke)\" stroke-width=\"\($0.width)\"/>" }.joined()
let svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\"><rect width=\"128\" height=\"128\" fill=\"\(background)\"/><g stroke-linecap=\"round\" stroke-linejoin=\"round\">\(geometry)</g></svg>\n"
try svg.write(to: output.appendingPathComponent("gale-code-mark.svg"), atomically: true, encoding: .utf8)
for size in [32, 192, 512] {
    let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
    let transform = NSAffineTransform()
    transform.translateX(by: 0, yBy: CGFloat(size))
    transform.scaleX(by: CGFloat(size) / 128, yBy: -CGFloat(size) / 128)
    transform.concat()
    color(background).setFill()
    NSBezierPath(rect: NSRect(x: 0, y: 0, width: 128, height: 128)).fill()
    for shape in shapes {
        let p = path(shape.d)
        if shape.fill != "none" { color(shape.fill).setFill(); p.fill() }
        color(shape.stroke).setStroke(); p.lineWidth = shape.width; p.stroke()
    }
    NSGraphicsContext.restoreGraphicsState()
    try bitmap.representation(using: .png, properties: [:])!.write(to: output.appendingPathComponent("gale-code-\(size).png"))
}

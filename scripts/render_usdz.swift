// RENDER APPLE'S OWN 3D MODELS AT ANY ANGLE, ON THE MAC ITSELF (2026-12-10).
//
// The owner: "do we have 3d renders of all?", "can we make that", "or at least for apple products for now",
// asked which kind: "Apple's own 3D models", "start with theirs then remake in ours", "or use theirs directly
// if we can". Apple publishes a "View in AR" model of each current product on apple.com (a USDZ file). This
// loads one with SceneKit and renders it on a transparent ground, in a soft studio light, through a long lens
// (products are shot that way: little perspective), at each angle asked for. The model files are kept out of
// the repository (an iCloud Drive folder); only the renders, cut out and checked by eye, come into the library.
//
// usage: swiftc -O scripts/render_usdz.swift -o /tmp/render_usdz
//        /tmp/render_usdz <model.usdz> <out prefix> <size px> <name:yaw:pitch:roll> [...] [--list]
//   yaw turns the model about its long (vertical) axis, pitch tips it toward or away from the lens, roll spins
//   it in the picture's plane, all in degrees; 0:0:0 shows the model as Apple modelled it facing the lens.
//   --ortho renders with no perspective (straight-on backs and fronts); --trim cuts each picture to the device's
//   outline.
//   --list prints the scene's nodes (names, sizes) and its material names instead of rendering.
//   --drop=<node>,<node> leaves those nodes out (one file can hold two sizes side by side: the 18 Pro's holds
//   the Pro and the Pro Max).
//   --finish=<name> renders another finish. A finish is a USD variant (Apple names the set "Color"); SceneKit
//   loads the file's default. The model is never unpacked or copied for this (the owner, 2026-12-10: "manage
//   the storage well as we edit them", "so we don't run out"): a layer of a few lines that sublayers the packed
//   original and chooses the variant is written to the temporary folder, loaded, and deleted. --list names the
//   finishes a file holds.
//   --info prints one line of JSON about the file instead of rendering: its finishes and poses (variant sets),
//   and the devices it holds (one file can hold two sizes side by side), each with its node name and size in
//   centimetres, for the model catalogue.
import Foundation
import SceneKit
import AppKit

let args = CommandLine.arguments
guard args.count >= 4 else { print("usage: render_usdz <model.usdz> <out prefix> <size> <name:yaw:pitch:roll> ... [--list]"); exit(2) }
let source = URL(fileURLWithPath: args[1]), prefix = args[2]

/// the root layer's default prim and its variant sets with their choices, read with Apple's usdcat
func variants(of file: URL) -> (prim: String, sets: [String: [String]]) {
  let p = Process(); p.executableURL = URL(fileURLWithPath: "/usr/bin/usdcat"); p.arguments = [file.path]
  let pipe = Pipe(); p.standardOutput = pipe; p.standardError = FileHandle.nullDevice
  do { try p.run() } catch { print("Cannot run usdcat: \(error)"); exit(1) }
  let data = pipe.fileHandleForReading.readDataToEndOfFile(); p.waitUntilExit()
  let text = String(decoding: data, as: UTF8.self)
  let prim = text.range(of: #"defaultPrim = "([^"]+)""#, options: .regularExpression).map { String(text[$0]).components(separatedBy: "\"")[1] } ?? ""
  var sets: [String: [String]] = [:], current: String? = nil
  for line in text.split(separator: "\n", omittingEmptySubsequences: false) {
    if line.hasPrefix("    variantSet \""), let name = line.split(separator: "\"").dropFirst().first { current = String(name); sets[current!] = []; continue }
    if let c = current {
      if line.hasPrefix("    }") { current = nil; continue }
      if line.hasPrefix("        \""), !line.hasPrefix("         "), let v = line.split(separator: "\"").dropFirst().first { sets[c]!.append(String(v)) }
    }
  }
  return (prim, sets)
}

var url = source, temp: URL? = nil
if let f = args.first(where: { $0.hasPrefix("--finish=") }) {
  let finish = String(f.dropFirst(9)), v = variants(of: source)
  guard let set = v.sets.first(where: { $0.value.contains(finish) })?.key, !v.prim.isEmpty else {
    print("no finish \"\(finish)\" in \(source.lastPathComponent): \(v.sets.map { "\($0.key): \($0.value.joined(separator: ", "))" }.joined(separator: "; "))"); exit(1)
  }
  let layer = "#usda 1.0\n(\n    defaultPrim = \"\(v.prim)\"\n    subLayers = [@\(source.path)@]\n)\n\nover \"\(v.prim)\" (\n    variants = {\n        string \(set) = \"\(finish)\"\n    }\n)\n{\n}\n"
  temp = FileManager.default.temporaryDirectory.appendingPathComponent("finish-\(UUID().uuidString).usda")
  try? layer.write(to: temp!, atomically: true, encoding: .utf8); url = temp!
}
defer { if let t = temp { try? FileManager.default.removeItem(at: t) } }
let scene: SCNScene
do { scene = try SCNScene(url: url, options: [.checkConsistency: false]) } catch { print("cannot load: \(error)"); exit(1) }
if let t = temp { try? FileManager.default.removeItem(at: t) }   // loaded: the few-line layer is no longer needed

if args.contains("--list") {
  func walk(_ n: SCNNode, _ d: Int) {
    let (lo, hi) = n.boundingBox, size = SCNVector3(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z)
    let mats = n.geometry?.materials.map { $0.name ?? "?" }.joined(separator: ",") ?? ""
    print(String(repeating: "  ", count: d) + "\(n.name ?? "-")  hidden=\(n.isHidden)  size=\(String(format: "%.3f x %.3f x %.3f", size.x, size.y, size.z))  \(mats)")
    for c in n.childNodes { walk(c, d + 1) }
  }
  walk(scene.rootNode, 0)
  for (set, names) in variants(of: source).sets { print("finishes (\(set)): \(names.joined(separator: ", "))") }
  exit(0)
}
if args.contains("--info") {
  // the devices: the shallowest node with two or more children that are each a whole device (many parts) at
  // least half the whole's height
  // (a child's box is in its own frame, which may be turned: compare longest sides)
  let (rlo, rhi) = scene.rootNode.boundingBox, rootH = max(rhi.x - rlo.x, rhi.y - rlo.y, rhi.z - rlo.z)
  func dims(_ n: SCNNode) -> [Double] { let (a, b) = n.boundingBox; return [Double(b.x - a.x), Double(b.y - a.y), Double(b.z - a.z)].map { ($0 * 100).rounded() / 100 } }
  var devices: [[String: Any]] = []
  var queue = [scene.rootNode]
  while !queue.isEmpty && devices.isEmpty {
    var next: [SCNNode] = []
    for n in queue {
      // a whole device is a group of many parts (30 or more: a phone in the 18 Pro file has 94, the 17 Pro's 83); a glass or frame alone, or one half of a fold, is far fewer. A hint for the catalogue, read by eye after
      func parts(_ m: SCNNode) -> Int { (m.geometry == nil ? 0 : 1) + m.childNodes.reduce(0) { $0 + parts($1) } }
      let big = n.childNodes.filter { let (a, b) = $0.boundingBox; return max(b.x - a.x, b.y - a.y, b.z - a.z) >= rootH * 0.5 && parts($0) >= 30 }
      if big.count >= 2 { devices = big.map { ["node": $0.name ?? "", "size": dims($0), "parts": parts($0)] }; break }
      next += n.childNodes
    }
    queue = next
  }
  if devices.isEmpty { devices = [["node": "", "size": dims(scene.rootNode)]] }
  let v = variants(of: source)
  let info: [String: Any] = ["file": source.lastPathComponent, "devices": devices, "variants": v.sets]
  let data = try! JSONSerialization.data(withJSONObject: info, options: [.sortedKeys])
  print(String(decoding: data, as: UTF8.self)); exit(0)
}
let size = CGFloat(Double(args[3]) ?? 1600)
for a in args where a.hasPrefix("--drop=") {
  for name in a.dropFirst(7).split(separator: ",") { scene.rootNode.childNode(withName: String(name), recursively: true)?.removeFromParentNode() }
}

// The single-body 2025 files ship in one colour. Keep the actual camera,
// antenna breaks and UVs, and replace the finish on each surface separately.
if let option = args.first(where: { $0.hasPrefix("--phone25=") }) {
  let finishes: [String:(Int,Int,Int,Int)] = [
    // frame, rear shield, camera surround, inlay
    "iphone-17-lavender":(0xc5b3d2,0xe1d4ec,0xd5c5df,0xc4afcf),
    "iphone-17-sage":(0xa8b5a0,0xced8c7,0xbecbb6,0x9fae96),
    "iphone-17-mist-blue":(0xb0bfd4,0xd2deef,0xc1cee2,0xa5b4cc),
    "iphone-17-white":(0xdadadc,0xf7f7f6,0xe6e6e4,0xc8c8c7),
    "iphone-17-black":(0x343538,0x37383a,0x2e2f32,0x131417),
    "iphone-air-sky-blue":(0x9eb4c8,0xd7e6ee,0xcbdde9,0xa7bbc9),
    "iphone-air-light-gold":(0xc6aa83,0xf2e8d5,0xe9d9c0,0xcbb692),
    "iphone-air-cloud-white":(0xd2d3d4,0xf7f8f6,0xe9e9e6,0xbfc1c1),
    "iphone-air-space-black":(0x303034,0x313133,0x29292b,0x0b0c0d)
  ]
  let id=String(option.dropFirst("--phone25=".count))
  guard let (rail,back,bump,mark)=finishes[id],
        let path=args.first(where: { $0.hasPrefix("--panel=") }),
        let panel=NSImage(contentsOfFile:String(path.dropFirst("--panel=".count))) else {
    fatalError("Give a 17 or Air finish with its matching display")
  }
  func paint(_ hex: Int) -> NSColor {
    NSColor(srgbRed: CGFloat(hex >> 16)/255, green: CGFloat(hex >> 8 & 255)/255,
            blue: CGFloat(hex & 255)/255, alpha: 1)
  }
  scene.rootNode.enumerateHierarchy { n, _ in
    for m in n.geometry?.materials ?? [] {
      let tone: Int
      switch m.name {
      case "iqSsZrznlbGUhNs","JYaVgRyCxtrmyCa":
        m.emission.contents = panel
        m.diffuse.contents = NSColor.black
        continue
      case "SSCOTROIPktOHPN","GSJgRpZoabPIkha","cdkzsMrKAIfdCgl","qzTeHyKNlzBPTRF":
        tone=rail
      case "NWVRqxSZYCCnuGM","KChxKESNhKjaHJY","AzVoGzmZGKrQkNn","EDOyiaPETeawpLH","bozFptYZktLMuie":
        tone=back
      case "botRksrkmicTufW","oKEipclYWPpUKiP","FVWIzbdaZVWwNoh":
        tone=bump
      case "EbFQbFEYKgUZRPQ","TeFnKcOBMBwAIln","OEfwEadFATlixvl","giFWuszLwQVarIk",
           "ttTjynsjERFvYxa","lBQHEyACJPuljkC","qctyujhTxZaVOMy","aDgAKTFcrWYNURg","xsPKrMkyUgIlUIZ",
           "RNSswMnydbGGsVm","sWPfdEwNBQxWmmj":
        tone=mark
      default: continue
      }
      m.diffuse.contents=paint(tone)
      m.emission.contents=NSColor.black
    }
  }
}

// Apple's two-body 17 Pro file has one finish. Give the machined body,
// the lower shield and the inlay their own colours. Leave optical glass,
// ports, flash and sensors neutral. Keep the display texture on its own UVs.
if let option = args.first(where: { $0.hasPrefix("--pro17=") }) {
  let finish = String(option.dropFirst("--pro17=".count))
  let blue = finish == "deep-blue"
  guard blue || finish == "silver",
        let panel = args.first(where: { $0.hasPrefix("--panel=") }),
        let image = NSImage(contentsOfFile: String(panel.dropFirst("--panel=".count)))
    else { fatalError("17 Pro needs a finish and its local panel texture") }
  func paint(_ hex: Int) -> NSColor {
    NSColor(srgbRed: CGFloat(hex >> 16)/255, green: CGFloat(hex >> 8 & 255)/255,
            blue: CGFloat(hex & 255)/255, alpha: 1)
  }
  scene.rootNode.enumerateHierarchy { n, _ in
    for m in n.geometry?.materials ?? [] {
      switch m.name {
      case "BsXHDwLKqtDOfrW":
        m.emission.contents = image
        m.diffuse.contents = NSColor.black
        continue
      case "SLmJkLdkhbbuEfG","hqDUrVMlYhzYusu","iAKEWdNafBldSCV","PJgHvfOhNXkxvzq","ooxVuxObmmqIeuh":
        m.diffuse.contents = paint(blue ? 0x485474 : 0xdddddc)
      case "SMUhrjUPCjJkPUK":
        m.diffuse.contents = paint(blue ? 0x434b60 : 0xeeeeed)
      case "yPEFElLJTRhfWfw","awYxKfiOpRgQIxD":
        m.diffuse.contents = paint(blue ? 0x222838 : 0xc1c2c4)
      case "ybSvSfarxzoBKlb":
        m.diffuse.contents = paint(0x111115)
      case "sJxAokqqlZYuwzy":
        m.diffuse.contents = paint(blue ? 0x303745 : 0xc4c4c5)
      default: continue
      }
      m.emission.contents = NSColor.black
    }
  }
}

// --no-glow takes off every flat-colour glow (emission) a material carries, keeping a pictured one (a
// screen). Apple's AR files give materials a flat glow so they read in any room in AR Quick Look; taking it
// off was tried as the default (2026-12-10) and was wrong: the 15 Pro's back glass is lit by it (White
// Titanium's is near white, #faf7ed) and went dark taupe without it, and the 13 Pro Gold and 14 Pro Silver
// went darker than their finishes. Kept, every finish read true.
if args.contains("--no-glow") {
  scene.rootNode.enumerateHierarchy { n, _ in
    for m in n.geometry?.materials ?? [] where m.emission.contents is NSColor { m.emission.contents = NSColor.black }
  }
}

// the model, centred on the origin and wrapped so it can be turned about its own middle
// Both 14 Yellow variants use the corresponding Starlight enclosure.
// Replace its display before lighting and rotating. The tint pass only paints the rear.
if let option=args.first(where: { $0.hasPrefix("--yellow14=") }) {
  let path = String(option.dropFirst("--yellow14=".count))
  guard let panel = NSImage(contentsOfFile: path) else { fatalError("Missing 14 Yellow wallpaper") }
  var found = false
  scene.rootNode.enumerateHierarchy { n, _ in
    for m in n.geometry?.materials ?? [] where ["YkZdbZlQGowbZxf","lpDWlZnWLPzoRbT"].contains(m.name ?? "") {
      m.emission.contents = panel
      m.diffuse.contents = NSColor.black
      found = true
    }
  }
  precondition(found, "Expected a 14 Starlight screen")
}

// The 2023 pastel inlays clip against the light box. Some of these files
// share their top coat with the camera glass, so isolate the mesh first.
if let option=args.first(where: { $0.hasPrefix("--phone15=") }) {
  let tones = ["pink":0xcd909a, "yellow":0xc3af67, "green":0x92ab84, "blue":0x90a9b7]
  guard let rgb=tones[String(option.dropFirst("--phone15=".count))] else { fatalError("Expected a pastel finish") }
  var count=0
  scene.rootNode.enumerateHierarchy { n, _ in
    guard let g=n.geometry else { return }
    let (lo,hi)=g.boundingBox
    guard (1.55...1.69).contains(hi.x-lo.x), (1.92...2.07).contains(hi.y-lo.y), hi.z-lo.z<0.001 else { return }
    let inlay=SCNMaterial()
    inlay.lightingModel = .physicallyBased
    inlay.diffuse.contents=NSColor(srgbRed:CGFloat(rgb>>16)/255, green:CGFloat(rgb>>8&255)/255, blue:CGFloat(rgb&255)/255, alpha:1)
    inlay.metalness.contents=0.62
    inlay.roughness.contents=0.28
    g.materials=[inlay]
    count+=1
  }
  precondition((1...2).contains(count),"Unexpected 15 inlay geometry")
}

let model = SCNNode()
for c in scene.rootNode.childNodes { model.addChildNode(c) }
let holder = SCNNode(); holder.addChildNode(model); scene.rootNode.addChildNode(holder)
let (lo, hi) = model.boundingBox
let centre = SCNVector3((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2)
model.position = SCNVector3(-centre.x, -centre.y, -centre.z)
let extent = max(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z)

// a studio: an environment like a product shoot, so metal and glass have something to reflect: a dim room,
// tall strips all round, a broad box overhead and a soft floor bounce, each box bright in the middle and
// falling off at its edges (hard-edged boxes leave hard bands on curved metal)
/// --room=<0..1> sets how light the room is between the strips, --env=<n> the environment's strength: a darker
/// room and stronger strips give polished metal brighter bands (defaults 0.35 and 2.4, chosen by eye 2026-12-10
/// on the 13 Pro, 12 Pro and 18 Pro)
let room = CGFloat(Double(args.first(where: { $0.hasPrefix("--room=") })?.dropFirst(7) ?? "0.35") ?? 0.35)
let envStrength = CGFloat(Double(args.first(where: { $0.hasPrefix("--env=") })?.dropFirst(6) ?? "2.4") ?? 2.4)
func studio(_ w: Int, _ h: Int) -> CGImage {
  let cs = CGColorSpace(name: CGColorSpace.sRGB)!
  let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  let W = CGFloat(w), H = CGFloat(h)
  let lin = CGGradient(colorsSpace: cs, colors: [CGColor(gray: 0.42 * room, alpha: 1), CGColor(gray: 0.22 * room, alpha: 1), CGColor(gray: 0.30 * room, alpha: 1)] as CFArray, locations: [0, 0.5, 1])!
  ctx.drawLinearGradient(lin, start: CGPoint(x: 0, y: H), end: CGPoint(x: 0, y: 0), options: [])     // top light, floor bounce
  func box(_ cx: CGFloat, _ cy: CGFloat, _ rw: CGFloat, _ rh: CGFloat, _ lvl: CGFloat) {
    let r = CGRect(x: W * (cx - rw / 2), y: H * (cy - rh / 2), width: W * rw, height: H * rh)
    for i in 0..<24 {                                                                // soft edge: 24 shrinking layers
      let f = CGFloat(i) / 24, inset = min(r.width, r.height) * 0.5 * f
      ctx.setFillColor(CGColor(gray: 1, alpha: lvl / 24 * 2.2))
      ctx.addPath(CGPath(roundedRect: r.insetBy(dx: inset * 0.9, dy: inset * 0.9), cornerWidth: W * 0.01, cornerHeight: W * 0.01, transform: nil)); ctx.fillPath()
    }
  }
  // a tall strip every quarter turn, so a turned phone's side band always meets one and polished steel (the
  // 11 to 13 Pro) and polished logos read as they do in a shoot; tried against three boxes on one side
  // (2026-12-10): the older files' frames and logos went flat there
  for u in [0.125, 0.375, 0.625, 0.875] as [CGFloat] { box(u, 0.55, 0.09, 0.55, 1.0) }
  box(0.50, 0.93, 0.60, 0.10, 0.9)    // overhead
  // --face=<u>: a broad soft box at that turn of the room, for straight-on shots, so what faces the lens
  // (a polished logo, glass) has something bright to mirror
  if let f = args.first(where: { $0.hasPrefix("--face=") }) {
    let v = f.dropFirst(7).split(separator: ":").compactMap { Double($0) }
    if let u = v.first { box(CGFloat(u), 0.5, 0.22, 0.5, CGFloat(v.count > 1 ? v[1] : 0.8)) }   // u (0.25 faces the lens), level
  }
  return ctx.makeImage()!
}
scene.lightingEnvironment.contents = studio(2048, 1024)
scene.lightingEnvironment.intensity = envStrength
scene.background.contents = NSColor.clear

// a key light high on the left, a fill on the right, a rim from behind
func light(_ type: SCNLight.LightType, _ intensity: CGFloat, _ pos: SCNVector3, _ shadow: Bool = false) {
  let l = SCNLight(); l.type = type; l.intensity = intensity; l.color = NSColor.white; l.castsShadow = shadow
  let n = SCNNode(); n.light = l; n.position = pos; n.look(at: SCNVector3(0, 0, 0)); scene.rootNode.addChildNode(n)
}
light(.directional, 650, SCNVector3(-extent * 2, extent * 2.4, extent * 3))
light(.directional, 260, SCNVector3(extent * 3, extent * 0.6, extent * 2))
light(.directional, 320, SCNVector3(extent * 0.5, extent * 1.5, -extent * 3))
light(.ambient, 120, SCNVector3(0, 0, 0))

// a long lens, far back, framing the model's largest extent with a margin; --ortho: no perspective at all,
// for the straight-on backs the engine lays its phones from (motion/phones: a back seen square-on, its
// outline the device's own)
let ortho = args.contains("--ortho")
let cam = SCNCamera(); cam.fieldOfView = 14; cam.zNear = Double(extent) * 0.05; cam.zFar = Double(extent) * 40
cam.wantsHDR = true; cam.wantsExposureAdaptation = false
cam.exposureOffset = CGFloat(Double(args.first(where: { $0.hasPrefix("--exposure=") })?.dropFirst(11) ?? "0") ?? 0)   // in stops
if ortho { cam.usesOrthographicProjection = true; cam.orthographicScale = Double(extent) / 2 * 1.04 }
let camNode = SCNNode(); camNode.camera = cam
let dist = extent / 2 / CGFloat(tan(Double(cam.fieldOfView) * .pi / 360)) * 1.18
camNode.position = SCNVector3(0, 0, dist); scene.rootNode.addChildNode(camNode)

guard let device = MTLCreateSystemDefaultDevice() else { print("no Metal device"); exit(1) }
let renderer = SCNRenderer(device: device, options: nil)
renderer.scene = scene; renderer.pointOfView = camNode; renderer.autoenablesDefaultLighting = false

// Batch mode for the ad catalog. Keep the native screen and optical blacks,
// and grade the back against a physical finish rather than tinting the LCD.
// Output one fixed frame about the same pivot for the entire revolution.
if let arg = args.first(where: { $0.hasPrefix("--orbit=") }) {
  typealias Encode = @convention(c) (UnsafePointer<UInt8>, Int32, Int32, Int32, Float, UnsafeMutablePointer<UnsafeMutablePointer<UInt8>?>) -> Int
  typealias Release = @convention(c) (UnsafeMutableRawPointer) -> Void
  let handle = dlopen(ProcessInfo.processInfo.environment["WEBP_LIB"] ?? "/opt/homebrew/lib/libwebp.dylib", RTLD_NOW)!
  let encode = unsafeBitCast(dlsym(handle,"WebPEncodeRGBA"), to: Encode.self)
  let release = unsafeBitCast(dlsym(handle,"WebPFree"), to: Release.self)
  let options = arg.dropFirst(8).split(separator:",").map { Int($0)! }
  let side = Int(size), w = Int(size * 0.5) / 2 * 2
  let space = CGColorSpace(name: CGColorSpace.sRGB)!
  var gain = [Double](repeating:1,count:3)
  var sample = [Double](repeating:0,count:3)
  var body = 0
  func orbit(_ i: Int) {
    holder.eulerAngles = SCNVector3(0, CGFloat(i * 3 + options[0]) * .pi / 180, 0)
    let image = renderer.snapshot(atTime: 0, with: CGSize(width: size, height: size), antialiasingMode: .multisampling4X)
    var pixels = [UInt8](repeating:0,count:side*w*4)
    let ctx = CGContext(data:&pixels,width:w,height:side,bitsPerComponent:8,bytesPerRow:w*4,space:space,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.draw(image.cgImage(forProposedRect:nil,context:nil,hints:nil)!,in:CGRect(x:(w-side)/2,y:0,width:side,height:side))
    if i == 60 {
      let rows = (0..<side).filter { pixels[($0*w+w/2)*4+3] > 8 }
      body = rows.last! - rows.first! + 1
      var total = 0
      for y in side*68/100..<side*83/100 {
        for x in w/4..<w*3/4 {
          let j = (y*w+x)*4
          if pixels[j+3]>250 {
            total += 1
            for c in 0..<3 { sample[c] += Double(pixels[j+c]) }
          }
        }
      }
      for c in 0..<3 {
        sample[c] /= Double(total)
        if options.count == 4 { gain[c] = min(2.4,max(0.32,Double(options[c+1])/max(1,sample[c]))) }
      }
    }
    let k = min(1,max(0,0.50-cos(Double(i) * .pi / 60)*1.6))
    var table = [UInt8](repeating:0,count:768)
    for t in 0..<256 {
      let strength = k * min(1,Double(t)/45)
      for c in 0..<3 {
        table[c*256+t] = UInt8(clamping:Int((Double(t)*(1+strength*(gain[c]-1))).rounded()))
      }
    }
    for j in stride(from:0,to:pixels.count,by:4) {
      let a = Int(pixels[j+3])
      if a == 0 {continue}
      precondition(j % (4*w) >= 4 && j % (4*w) < 4*(w-1),"orbit clipped")
      for c in 0..<3 { pixels[j+c] = table[c*256+min(255,Int(pixels[j+c])*255/a)] }
    }
    var output:UnsafeMutablePointer<UInt8>?
    let length = encode(pixels,Int32(w),Int32(side),Int32(w*4),91,&output)
    precondition(length>0)
    defer { release(output!) }
    try! Data(bytes:output!,count:length).write(to:URL(fileURLWithPath:prefix+"/"+String(format:"%03d.webp",i)))
  }
  let order = [60] + (0..<120).filter { $0 != 60 }
  for i in order { autoreleasepool { orbit(i) } }
  let info:[String:Any] = ["render":sample,"gains":gain,"hDev":body,"w":w,"h":side]
  print(String(decoding:try! JSONSerialization.data(withJSONObject:info),as:UTF8.self))
  exit(0)
}

func render(_ spec: String) {
  let p = spec.split(separator: ":").map(String.init)
  let name = p[0], yaw = Double(p.count > 1 ? p[1] : "0") ?? 0, pitch = Double(p.count > 2 ? p[2] : "0") ?? 0, roll = Double(p.count > 3 ? p[3] : "0") ?? 0
  holder.eulerAngles = SCNVector3(CGFloat(pitch * .pi / 180), CGFloat(yaw * .pi / 180), CGFloat(roll * .pi / 180))
  let img = renderer.snapshot(atTime: 0, with: CGSize(width: size, height: size), antialiasingMode: .multisampling4X)
  guard let tiff = img.tiffRepresentation, var rep = NSBitmapImageRep(data: tiff) else { print("\(name): no image"); exit(1) }
  // --trim: cut to the device's own outline (every pixel with any cover), as the engine's backs are
  if args.contains("--trim"), let cg = rep.cgImage {
    let W = cg.width, H = cg.height
    var px = [UInt8](repeating: 0, count: W * H * 4)
    let cs = CGColorSpace(name: CGColorSpace.sRGB)!
    let ctx = CGContext(data: &px, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
    var x0 = W, y0 = H, x1 = -1, y1 = -1
    for y in 0..<H { for x in 0..<W where px[(y * W + x) * 4 + 3] > 8 { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y) } }
    if x1 >= x0, let cut = cg.cropping(to: CGRect(x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1)) { rep = NSBitmapImageRep(cgImage: cut) }
  }
  guard let png = rep.representation(using: .png, properties: [:]) else { print("\(name): no image"); exit(1) }
  let out = URL(fileURLWithPath: "\(prefix)-\(name).png")
  do { try png.write(to: out) } catch { print("Cannot save \(out): \(error)"); exit(1) }
  print("\(out.lastPathComponent)\t\(rep.pixelsWide)x\(rep.pixelsHigh)\tyaw \(yaw) pitch \(pitch) roll \(roll)")
}

// Return SceneKit and AppKit's temporary images to the system between angles.
// One batch can have 120 anti-aliased 2120 px snapshots.
for spec in args.dropFirst(4) where !spec.hasPrefix("--") {
  autoreleasepool { render(spec) }
}

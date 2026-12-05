// LIFT THE SUBJECT OUT OF A PHOTOGRAPH, ON THE MAC ITSELF (2026-12-05).
//
// macOS's Vision framework does what Photos does when you lift a subject off its background
// (VNGenerateForegroundInstanceMaskRequest, macOS 14 and later): on-device, no model to download,
// unlike rembg (scripts/cut_vehicle_photos.py), which is not installed on every machine. Used for
// the release photographs (scripts/fetch_release_photos.mjs): a phone on a table, a laptop on a desk.
//
// Every subject Vision finds is written as its own PNG (out-1.png, out-2.png ...), cropped to it,
// with a line per subject (its box in the photograph's pixels), so the right one is chosen by eye:
// a hand holding a phone can be one subject or two.
//
// usage: swiftc -O scripts/lift_subject.swift -o /tmp/lift_subject && /tmp/lift_subject <photo> <out prefix>
import Foundation
import Vision
import CoreImage
import ImageIO

let args = CommandLine.arguments
guard args.count >= 3 else { FileHandle.standardError.write("usage: lift_subject <photo> <out prefix>\n".data(using: .utf8)!); exit(2) }
let inURL = URL(fileURLWithPath: args[1]), prefix = args[2]
guard let src = CGImageSourceCreateWithURL(inURL as CFURL, nil),
      let cg = CGImageSourceCreateImageAtIndex(src, 0, [kCGImageSourceShouldCache: true] as CFDictionary) else {
  print("cannot read \(args[1])"); exit(1)
}
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
do { try handler.perform([req]) } catch { print("vision failed: \(error)"); exit(1) }
guard let obs = req.results?.first, !obs.allInstances.isEmpty else { print("no subject"); exit(3) }
let ctx = CIContext()
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
var n = 0
// all subjects together first (a phone and its own reflection, a laptop and its keyboard), then each alone
var sets: [IndexSet] = [obs.allInstances]
if obs.allInstances.count > 1 { for i in obs.allInstances { sets.append(IndexSet(integer: i)) } }
for set in sets {
  n += 1
  do {
    let buf = try obs.generateMaskedImage(ofInstances: set, from: handler, croppedToInstancesExtent: true)
    let ci = CIImage(cvPixelBuffer: buf)
    let out = URL(fileURLWithPath: "\(prefix)-\(n).png")
    try ctx.writePNGRepresentation(of: ci, to: out, format: .RGBA8, colorSpace: srgb)
    let what = set == obs.allInstances ? "all \(obs.allInstances.count)" : "subject \(set.first!)"
    print("\(out.lastPathComponent)\t\(what)\t\(Int(ci.extent.width))x\(Int(ci.extent.height))\tof \(cg.width)x\(cg.height)")
  } catch { print("mask \(n) failed: \(error)") }
}

// upscale_image.swift -- enlarge a small still 1x-4x with Apple's own on-device super resolution.
//
//   build:  swiftc -O scripts/upscale_image.swift -o /tmp/upscale_image
//   usage:  upscale_image <in.png> <out.png> <scale> [--stills] [--raw] [--lanczos] [--verbose]
//           <in>       anything ImageIO reads (PNG, WebP, JPEG ...); <out> is always PNG with <in>'s colour profile
//           <scale>    1...4, fractions allowed (3 = three times the pixels each way)
//   needs:  macOS 26+, Apple silicon.
//
// Modes
//   (default)      BUILT-IN model, guarded. VideoToolbox's VTLowLatencySuperResolutionScaler: a small video network
//                  that ships inside macOS (VideoProcessing.framework). Nothing downloaded. Mild: edges a little
//                  crisper than Lanczos, everything else identical. 0.3-0.5 s a picture (1-2.5 s first time).
//   --stills       STILLS model, guarded. VideoToolbox's VTSuperResolutionScaler in image mode: a far larger
//                  network (`isrnet_4x`, 66 MB) that is NOT part of macOS but a system asset macOS fetches from
//                  Apple. This tool never asks for that download: if the model is not on the Mac already it stops
//                  with exit code 4. (Be aware that reading the model's status, which this mode must do, was
//                  followed on this Mac by macOS fetching it on its own.) Clearly crisper edges than the default.
//                  0.6-1 s a picture (about 3 s first time).
//   --raw          with either model: the guards below switched off. For --stills this is the model's own picture,
//                  only resized to the asked scale. For looking at what a model does left to itself, not for use.
//   --lanczos      no ML at all: plain Core Image CILanczosScaleTransform, the baseline to compare against.
//   --verbose      let VideoToolbox's own log lines through on stderr.
//
// Why guards. Both models are trained on photographs and video. Left alone, on a clean rendered wallpaper they
// overshoot edges, drift the tone a little and turn the source's own WebP blockiness and noise into fine texture
// in what should be smooth colour; the built-in one is also 8-bit 4:2:0 only, so it halves colour resolution and
// shifts saturated colours. A wallpaper has to keep its look, so a model is only trusted with where an edge sits:
//   1. the picture is enlarged with a float Lanczos-3; colour, tone and every gradient come from this;
//   2. the model runs at 4x (its only useful factor) and only the DIFFERENCE between the model and Lanczos of the
//      same frame is kept. Built-in: each channel alone as a grey frame, in tiles with 16 px of real picture
//      around each when a side is over 432 px (its 4x frames are 96...480 px). Stills: the RGB picture in one
//      half-float frame up to 1920 px a side (cross-faded 1024 px tiles beyond that);
//   3. guard 1: differences under about one level are dropped, so flat colour and smooth gradients stay Lanczos;
//   4. guard 2: no channel may leave the range of the 3x3 source pixels around it (+-1 level): no halos, no
//      ringing, nothing brighter, darker or more saturated than the source had at that spot;
//   5. guard 3, --stills only: the difference counts only where the source itself has an edge (3x3 pixels spanning
//      12 levels or more, full weight from 36), which keeps that model out of gradients altogether.
// Scales other than 4 are the 4x detail resampled down onto a Lanczos enlargement at the asked size.

import CoreGraphics
import CoreImage
import CoreMedia
import CoreVideo
import Foundation
import ImageIO
import UniformTypeIdentifiers
import VideoToolbox

func note(_ msg: String) { FileHandle.standardError.write((msg + "\n").data(using: .utf8)!) }
func die(_ msg: String, code: Int32 = 1) -> Never { note("upscale_image: " + msg); exit(code) }
func now() -> Double { Double(DispatchTime.now().uptimeNanoseconds) / 1e9 }

// ------------------------------------------------------------------------------------------------ image in / out

struct Image {
    var w: Int, h: Int
    var planes: [[Float]]   // R, G, B and, when the file has one, alpha: encoded values 0...255, never colour-managed
    var space: CGColorSpace // or linearised. With alpha the colour planes are premultiplied, the right form to resample.
    var hasAlpha: Bool { planes.count == 4 }
}

func loadImage(_ path: String) -> (Image, CGImage) {
    guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { die("cannot read \(path)") }
    let w = cg.width, h = cg.height
    var space = CGColorSpace(name: CGColorSpace.sRGB)!
    if let s = cg.colorSpace, s.model == .rgb { space = s }    // keep the file's own profile: values pass straight through
    let hasAlpha = ![CGImageAlphaInfo.none, .noneSkipFirst, .noneSkipLast].contains(cg.alphaInfo)
    let info = hasAlpha ? CGImageAlphaInfo.premultipliedLast.rawValue : CGImageAlphaInfo.noneSkipLast.rawValue
    guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: space, bitmapInfo: info)
        else { die("cannot make a bitmap for \(path)") }
    ctx.interpolationQuality = .none
    ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
    let p = ctx.data!.bindMemory(to: UInt8.self, capacity: w * h * 4)
    var planes = [[Float]](repeating: [Float](repeating: 0, count: w * h), count: hasAlpha ? 4 : 3)
    for c in 0..<planes.count { for i in 0..<(w * h) { planes[c][i] = Float(p[i * 4 + c]) } }
    return (Image(w: w, h: h, planes: planes, space: space), cg)
}

func writePNG(_ cg: CGImage, _ path: String) {
    guard let dst = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)
        else { die("cannot write \(path)") }
    CGImageDestinationAddImage(dst, cg, nil)
    if !CGImageDestinationFinalize(dst) { die("cannot write \(path)") }
}

func savePNG(_ img: Image, _ path: String) {
    let n = img.w * img.h
    var bytes = [UInt8](repeating: 255, count: n * 4)
    for c in 0..<img.planes.count { let pl = img.planes[c]; for i in 0..<n { bytes[i * 4 + c] = UInt8(max(0, min(255, pl[i].rounded()))) } }
    if img.hasAlpha { for i in 0..<n { let a = bytes[i * 4 + 3]; for c in 0..<3 { bytes[i * 4 + c] = min(bytes[i * 4 + c], a) } } }    // premultiplied colour never exceeds alpha
    let info = img.hasAlpha ? CGImageAlphaInfo.premultipliedLast.rawValue : CGImageAlphaInfo.noneSkipLast.rawValue
    guard let prov = CGDataProvider(data: Data(bytes) as CFData),
          let cg = CGImage(width: img.w, height: img.h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: img.w * 4, space: img.space,
                           bitmapInfo: CGBitmapInfo(rawValue: info), provider: prov, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
        else { die("cannot build the output image") }
    writePNG(cg, path)
}

// ------------------------------------------------------------------------------------------------ Lanczos-3, float

struct Taps { var first: [Int32]; var w: [Float]; var n: Int }

func lanczosTaps(src: Int, dst: Int) -> Taps {
    let ratio = Double(src) / Double(dst)
    let stretch = max(1.0, ratio), support = 3.0 * stretch      // the kernel widens when shrinking
    let n = Int(ceil(support * 2)) + 1
    var first = [Int32](repeating: 0, count: dst), w = [Float](repeating: 0, count: dst * n)
    var tmp = [Double](repeating: 0, count: n)
    for i in 0..<dst {
        let c = (Double(i) + 0.5) * ratio - 0.5
        let lo = Int(floor(c - support)) + 1
        first[i] = Int32(lo)
        var sum = 0.0
        for k in 0..<n {
            let x = (Double(lo + k) - c) / stretch
            var v = 0.0
            if abs(x) < 1e-9 { v = 1 } else if abs(x) < 3 { let px = Double.pi * x; v = 3 * sin(px) * sin(px / 3) / (px * px) }
            tmp[k] = v; sum += v
        }
        for k in 0..<n { w[i * n + k] = Float(tmp[k] / sum) }
    }
    return Taps(first: first, w: w, n: n)
}

/// Separable Lanczos-3 on encoded values, edges repeated.
func resample(_ p: [Float], _ w: Int, _ h: Int, _ tw: Int, _ th: Int) -> [Float] {
    if w == tw && h == th { return p }
    let tx = lanczosTaps(src: w, dst: tw), ty = lanczosTaps(src: h, dst: th)
    var mid = [Float](repeating: 0, count: tw * h)
    p.withUnsafeBufferPointer { sp in mid.withUnsafeMutableBufferPointer { mp in
        nonisolated(unsafe) let s = sp.baseAddress!, m = mp.baseAddress!
        DispatchQueue.concurrentPerform(iterations: h) { y in
            let row = s + y * w, out = m + y * tw
            for x in 0..<tw {
                var acc: Float = 0
                let f = Int(tx.first[x])
                for k in 0..<tx.n { acc += row[max(0, min(w - 1, f + k))] * tx.w[x * tx.n + k] }
                out[x] = acc
            }
        }
    } }
    var out = [Float](repeating: 0, count: tw * th)
    mid.withUnsafeBufferPointer { mp in out.withUnsafeMutableBufferPointer { op in
        nonisolated(unsafe) let m = mp.baseAddress!, o = op.baseAddress!
        DispatchQueue.concurrentPerform(iterations: th) { y in
            let f = Int(ty.first[y]), dst = o + y * tw
            for k in 0..<ty.n {
                let wt = ty.w[y * ty.n + k]
                if wt == 0 { continue }
                let row = m + max(0, min(h - 1, f + k)) * tw
                for x in 0..<tw { dst[x] += row[x] * wt }
            }
        }
    } }
    return out
}

// ------------------------------------------------------------------------------------------------ the Apple model

/// Runs `body` with stderr pointed at /dev/null: the neural-engine compiler logs a page of "Resolved compile flags".
func quietly<T>(_ on: Bool, _ body: () throws -> T) rethrows -> T {
    guard on else { return try body() }
    fflush(stderr)
    let saved = dup(2), null = open("/dev/null", O_WRONLY)
    dup2(null, 2); close(null)
    defer { fflush(stderr); dup2(saved, 2); close(saved) }
    return try body()
}

/// VTLowLatencySuperResolutionScaler at 4x. Measured on macOS 26.7: a 4x source frame is 96...480 px a side
/// (2x: 96...960), the only pixel format is '420v', and nothing needs downloading.
final class AppleScaler {
    static let factor = 4, minSide = 96, maxSide = 480, margin = 16
    struct Size: Hashable { let w: Int, h: Int }
    private var sessions: [Size: (VTFrameProcessor, VTLowLatencySuperResolutionScalerConfiguration)] = [:]
    private var tick: Int64 = 0
    let quiet: Bool
    var seconds = 0.0, frames = 0
    init(quiet: Bool) { self.quiet = quiet }

    private func session(_ k: Size) -> (VTFrameProcessor, VTLowLatencySuperResolutionScalerConfiguration) {
        if let s = sessions[k] { return s }
        let offered = VTLowLatencySuperResolutionScalerConfiguration.supportedScaleFactors(frameWidth: k.w, frameHeight: k.h)
        guard offered.contains(Float(Self.factor)) else { die("VideoToolbox refuses a \(k.w)x\(k.h) frame at 4x (it offers \(offered))", code: 3) }
        let cfg = VTLowLatencySuperResolutionScalerConfiguration(frameWidth: k.w, frameHeight: k.h, scaleFactor: Float(Self.factor))
        let proc = VTFrameProcessor()
        do { try quietly(quiet) { try proc.startSession(configuration: cfg) } }
        catch { die("VideoToolbox would not start super resolution: \(error)", code: 3) }
        sessions[k] = (proc, cfg)
        return (proc, cfg)
    }

    private func buffer(_ attrs: [String: Any], _ w: Int, _ h: Int) -> CVPixelBuffer {
        var a = attrs
        a[kCVPixelBufferIOSurfacePropertiesKey as String] = [String: Any]()     // the processor only takes IOSurface-backed buffers
        var pb: CVPixelBuffer?
        let st = CVPixelBufferCreate(kCFAllocatorDefault, w, h, kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange, a as CFDictionary, &pb)
        guard st == kCVReturnSuccess, let b = pb else { die("cannot allocate a \(w)x\(h) pixel buffer (\(st))") }
        CVBufferSetAttachment(b, kCVImageBufferYCbCrMatrixKey, kCVImageBufferYCbCrMatrix_ITU_R_709_2, .shouldPropagate)
        CVBufferSetAttachment(b, kCVImageBufferColorPrimariesKey, kCVImageBufferColorPrimaries_ITU_R_709_2, .shouldPropagate)
        CVBufferSetAttachment(b, kCVImageBufferTransferFunctionKey, kCVImageBufferTransferFunction_ITU_R_709_2, .shouldPropagate)
        return b
    }

    /// One grey frame through the model: `y` is w*h video-range luma codes (16...235), chroma is fed neutral. Returns 4w*4h codes.
    private func frame(_ y: [UInt8], _ w: Int, _ h: Int) -> [UInt8] {
        let t0 = now(), f = Self.factor
        let (proc, cfg) = session(Size(w: w, h: h))
        let src = buffer(cfg.sourcePixelBufferAttributes, w, h), dst = buffer(cfg.destinationPixelBufferAttributes, w * f, h * f)
        CVPixelBufferLockBaseAddress(src, [])
        var exL = 0, exR = 0, exT = 0, exB = 0
        CVPixelBufferGetExtendedPixels(src, &exL, &exR, &exT, &exB)
        let yBase = CVPixelBufferGetBaseAddressOfPlane(src, 0)!.assumingMemoryBound(to: UInt8.self), yRow = CVPixelBufferGetBytesPerRowOfPlane(src, 0)
        y.withUnsafeBufferPointer { d in
            for row in 0..<(h + exB) {      // padding rows and columns, if the buffer has any, repeat the edge
                let line = yBase + row * yRow
                memcpy(line, d.baseAddress! + min(row, h - 1) * w, w)
                for x in 0..<exR { line[w + x] = line[w - 1] }
            }
        }
        let cBase = CVPixelBufferGetBaseAddressOfPlane(src, 1)!.assumingMemoryBound(to: UInt8.self), cRow = CVPixelBufferGetBytesPerRowOfPlane(src, 1)
        for row in 0..<((h + exB + 1) / 2) { memset(cBase + row * cRow, 128, min(cRow, (w + exR + 1) / 2 * 2)) }
        CVPixelBufferUnlockBaseAddress(src, [])

        tick += 1
        let pts = CMTime(value: tick, timescale: 30)
        guard let sf = VTFrameProcessorFrame(buffer: src, presentationTimeStamp: pts),
              let df = VTFrameProcessorFrame(buffer: dst, presentationTimeStamp: pts) else { die("VideoToolbox refused the pixel buffers", code: 3) }
        let params = VTLowLatencySuperResolutionScalerParameters(sourceFrame: sf, destinationFrame: df)
        let done = DispatchSemaphore(value: 0)
        nonisolated(unsafe) var failure: Error?
        quietly(quiet) {
            proc.process(parameters: params) { _, err in failure = err; done.signal() }
            done.wait()
        }
        if let e = failure { die("VideoToolbox super resolution failed: \(e)", code: 3) }

        let ow = w * f, oh = h * f
        var out = [UInt8](repeating: 0, count: ow * oh)
        CVPixelBufferLockBaseAddress(dst, .readOnly)
        let oBase = CVPixelBufferGetBaseAddressOfPlane(dst, 0)!.assumingMemoryBound(to: UInt8.self), oRow = CVPixelBufferGetBytesPerRowOfPlane(dst, 0)
        out.withUnsafeMutableBufferPointer { o in for row in 0..<oh { memcpy(o.baseAddress! + row * ow, oBase + row * oRow, ow) } }
        CVPixelBufferUnlockBaseAddress(dst, .readOnly)
        seconds += now() - t0; frames += 1
        return out
    }

    /// A whole plane of codes at 4x. Frames are cut on a 16 px grid with `margin` px of real neighbouring picture
    /// around each (mirrored at the picture's own border), so tiles join without a seam.
    func upscale(_ q: [UInt8], _ w: Int, _ h: Int) -> [Float] {
        let f = Self.factor, core = Self.maxSide - 2 * Self.margin - 16
        let nx = (w + core - 1) / core, ny = (h + core - 1) / core
        let cw = (w + nx - 1) / nx, ch = (h + ny - 1) / ny
        var out = [Float](repeating: 0, count: w * f * h * f)
        func mirror(_ i: Int, _ n: Int) -> Int {
            if n == 1 { return 0 }
            let period = 2 * n - 2
            var m = i % period
            if m < 0 { m += period }
            return m < n ? m : period - m
        }
        func span(_ a: Int, _ b: Int) -> (start: Int, len: Int) {
            let start = Int((Double(a - Self.margin) / 16).rounded(.down)) * 16
            let len = max(Self.minSide, (b + Self.margin - start + 15) / 16 * 16)
            return (start, len)
        }
        for ty in 0..<ny { for tx in 0..<nx {
            let x0 = tx * cw, x1 = min(w, x0 + cw), y0 = ty * ch, y1 = min(h, y0 + ch)
            let (sx, tw) = span(x0, x1), (sy, th) = span(y0, y1)
            var tile = [UInt8](repeating: 0, count: tw * th)
            for yy in 0..<th { let ry = mirror(sy + yy, h) * w; for xx in 0..<tw { tile[yy * tw + xx] = q[ry + mirror(sx + xx, w)] } }
            let big = frame(tile, tw, th)
            for oy in (y0 * f)..<(y1 * f) { let from = (oy - sy * f) * tw * f - sx * f, to = oy * w * f
                for ox in (x0 * f)..<(x1 * f) { out[to + ox] = Float(big[from + ox]) } }
        } }
        return out
    }

    func finish() { for (_, s) in sessions { s.0.endSession() }; sessions.removeAll() }
}

// ------------------------------------------------------------------------------------------------ the stills model

/// VTSuperResolutionScaler in image mode: Apple's larger still-image network (`isrnet_4x`, about 66 MB), which is
/// NOT part of macOS but a system asset macOS fetches. This class only ever uses it when it is already on disk.
/// Measured on macOS 26.7: 4x only, RGB half-float ('RGhA'), source up to 1920 px a side.
final class StillsScaler {
    static let factor = 4, maxSide = 1920, minSide = 64, margin = 32
    struct Size: Hashable { let w: Int, h: Int }
    private var sessions: [Size: (VTFrameProcessor, VTSuperResolutionScalerConfiguration)] = [:]
    private var tick: Int64 = 0
    let quiet: Bool
    static let tileSide = 1024                          // frame size used only when the picture is over 1920 px a side
    var seconds = 0.0, frames = 0
    init(quiet: Bool) { self.quiet = quiet }

    private func session(_ k: Size) -> (VTFrameProcessor, VTSuperResolutionScalerConfiguration) {
        if let s = sessions[k] { return s }
        guard let cfg = VTSuperResolutionScalerConfiguration(frameWidth: k.w, frameHeight: k.h, scaleFactor: Self.factor, inputType: .image,
                                                             usePrecomputedFlow: false, qualityPrioritization: .normal, revision: .revision1)
            else { die("VideoToolbox refuses a \(k.w)x\(k.h) still at 4x", code: 3) }
        // Never downloads: if the model is not already on this Mac, say so and stop.
        guard cfg.configurationModelStatus == .ready else {
            die("the stills model is not on this Mac (status \(cfg.configurationModelStatus.rawValue), 2 = ready). This tool never downloads it; use the default mode.", code: 4)
        }
        let proc = VTFrameProcessor()
        do { try quietly(quiet) { try proc.startSession(configuration: cfg) } }
        catch { die("VideoToolbox would not start the stills model: \(error)", code: 3) }
        sessions[k] = (proc, cfg)
        return (proc, cfg)
    }

    private func buffer(_ attrs: [String: Any], _ w: Int, _ h: Int) -> CVPixelBuffer {
        var a = attrs
        a[kCVPixelBufferIOSurfacePropertiesKey as String] = [String: Any]()
        a[kCVPixelBufferPixelFormatTypeKey as String] = kCVPixelFormatType_64RGBAHalf
        var pb: CVPixelBuffer?
        let st = CVPixelBufferCreate(kCFAllocatorDefault, w, h, kCVPixelFormatType_64RGBAHalf, a as CFDictionary, &pb)
        guard st == kCVReturnSuccess, let b = pb else { die("cannot allocate a \(w)x\(h) half-float buffer (\(st))") }
        return b
    }

    /// One RGB frame through the model: three planes of 0...1 values, w*h each. Returns three planes at 4w*4h.
    private func frame(_ rgb: [[Float]], _ w: Int, _ h: Int) -> [[Float]] {
        let t0 = now(), f = Self.factor
        let (proc, cfg) = session(Size(w: w, h: h))
        let src = buffer(cfg.sourcePixelBufferAttributes, w, h), dst = buffer(cfg.destinationPixelBufferAttributes, w * f, h * f)
        CVPixelBufferLockBaseAddress(src, [])
        let sBase = CVPixelBufferGetBaseAddress(src)!, sRow = CVPixelBufferGetBytesPerRow(src)
        for y in 0..<h {
            let line = (sBase + y * sRow).assumingMemoryBound(to: Float16.self)
            for x in 0..<w { let i = y * w + x
                line[x * 4] = Float16(rgb[0][i]); line[x * 4 + 1] = Float16(rgb[1][i]); line[x * 4 + 2] = Float16(rgb[2][i]); line[x * 4 + 3] = 1 }
        }
        CVPixelBufferUnlockBaseAddress(src, [])
        tick += 1
        let pts = CMTime(value: tick, timescale: 30)
        guard let sf = VTFrameProcessorFrame(buffer: src, presentationTimeStamp: pts),
              let df = VTFrameProcessorFrame(buffer: dst, presentationTimeStamp: pts),
              let params = VTSuperResolutionScalerParameters(sourceFrame: sf, previousFrame: nil, previousOutputFrame: nil, opticalFlow: nil,
                                                             submissionMode: .random, destinationFrame: df)
            else { die("VideoToolbox refused the stills buffers", code: 3) }
        let done = DispatchSemaphore(value: 0)
        nonisolated(unsafe) var failure: Error?
        quietly(quiet) {
            proc.process(parameters: params) { _, err in failure = err; done.signal() }
            done.wait()
        }
        if let e = failure { die("the stills model failed: \(e)", code: 3) }
        let ow = w * f, oh = h * f
        var out = [[Float]](repeating: [Float](repeating: 0, count: ow * oh), count: 3)
        CVPixelBufferLockBaseAddress(dst, .readOnly)
        let oBase = CVPixelBufferGetBaseAddress(dst)!, oRow = CVPixelBufferGetBytesPerRow(dst)
        for y in 0..<oh {
            let line = (oBase + y * oRow).assumingMemoryBound(to: Float16.self)
            for x in 0..<ow { let i = y * ow + x; out[0][i] = Float(line[x * 4]); out[1][i] = Float(line[x * 4 + 1]); out[2][i] = Float(line[x * 4 + 2]) }
        }
        CVPixelBufferUnlockBaseAddress(dst, .readOnly)
        seconds += now() - t0; frames += 1
        return out
    }

    /// Three planes of 0...255 levels at 4x. One frame when the picture fits (up to 1920 px a side). A bigger picture
    /// goes in frames of at most `tileSide` px cut on a 16 px grid -- the network is only consistent with itself
    /// across shifts of 16 px -- each with `margin` px of real neighbouring picture around it, cross-faded over
    /// that overlap so no join shows.
    func upscale(_ rgb: [[Float]], _ w: Int, _ h: Int) -> [[Float]] {
        let f = Self.factor, m = Self.margin
        func mirror(_ i: Int, _ n: Int) -> Int {
            if n == 1 { return 0 }
            let period = 2 * n - 2
            var k = i % period
            if k < 0 { k += period }
            return k < n ? k : period - k
        }
        func run(_ sx: Int, _ sy: Int, _ tw: Int, _ th: Int) -> [[Float]] {
            var tile = [[Float]](repeating: [Float](repeating: 0, count: tw * th), count: 3)
            for c in 0..<3 { for yy in 0..<th { let ry = mirror(sy + yy, h) * w; for xx in 0..<tw { tile[c][yy * tw + xx] = rgb[c][ry + mirror(sx + xx, w)] / 255 } } }
            return frame(tile, tw, th)
        }
        var out = [[Float]](repeating: [Float](repeating: 0, count: w * f * h * f), count: 3)
        if max(w, h) <= Self.maxSide {
            let tw = max(w, Self.minSide), th = max(h, Self.minSide)       // a tiny picture is mirrored out to 64 px
            let big = run(0, 0, tw, th)
            for c in 0..<3 { for oy in 0..<(h * f) { for ox in 0..<(w * f) { out[c][oy * w * f + ox] = big[c][oy * tw * f + ox] * 255 } } }
            return out
        }
        let core = Self.tileSide - 2 * m - 16
        let nx = (w + core - 1) / core, ny = (h + core - 1) / core
        let cw = (w + nx - 1) / nx, ch = (h + ny - 1) / ny
        var weight = [Float](repeating: 0, count: w * f * h * f)
        func span(_ a: Int, _ b: Int) -> (start: Int, len: Int) {
            let start = Int((Double(a - m) / 16).rounded(.down)) * 16
            return (start, max(Self.minSide, b + m - start))
        }
        for ty in 0..<ny { for tx in 0..<nx {
            let x0 = tx * cw, x1 = min(w, x0 + cw), y0 = ty * ch, y1 = min(h, y0 + ch)
            let (sx, tw) = span(x0, x1), (sy, th) = span(y0, y1)
            let big = run(sx, sy, tw, th)
            // weight: 1 inside the tile's own part, fading to 0 across the overlap with each neighbour
            func ramp(_ o: Int, _ a: Int, _ b: Int, _ n: Int) -> Float {
                let p = (Float(o) + 0.5) / Float(f)
                var v: Float = 1
                if a > 0 { v = min(v, (p - Float(a - m)) / Float(2 * m)) }
                if b < n { v = min(v, (Float(b + m) - p) / Float(2 * m)) }
                return max(0, min(1, v))
            }
            let ox0 = max(0, (x0 - m) * f), ox1 = min(w * f, (x1 + m) * f), oy0 = max(0, (y0 - m) * f), oy1 = min(h * f, (y1 + m) * f)
            for oy in oy0..<oy1 {
                let wy = ramp(oy, y0, y1, h)
                if wy == 0 { continue }
                let from = (oy - sy * f) * tw * f - sx * f, to = oy * w * f
                for ox in ox0..<ox1 {
                    let wt = wy * ramp(ox, x0, x1, w)
                    if wt == 0 { continue }
                    for c in 0..<3 { out[c][to + ox] += wt * big[c][from + ox] * 255 }
                    weight[to + ox] += wt
                }
            }
        } }
        for c in 0..<3 { for i in 0..<weight.count { out[c][i] /= max(weight[i], 1e-6) } }
        return out
    }

    func finish() { for (_, s) in sessions { s.0.endSession() }; sessions.removeAll() }
}

// ------------------------------------------------------------------------------------------------ baseline

func lanczosBaseline(_ cg: CGImage, space: CGColorSpace, scale: Double, tw: Int, th: Int) -> CGImage {
    let ci = CIImage(cgImage: cg, options: [.colorSpace: NSNull()]).clampedToExtent()
    let f = CIFilter(name: "CILanczosScaleTransform")!
    f.setValue(ci, forKey: kCIInputImageKey)
    f.setValue(scale, forKey: kCIInputScaleKey)
    f.setValue(1.0, forKey: kCIInputAspectRatioKey)
    let ctx = CIContext(options: [.workingColorSpace: NSNull(), .outputColorSpace: NSNull()])   // encoded values in, encoded values out
    guard let out = f.outputImage,
          let res = ctx.createCGImage(out, from: CGRect(x: 0, y: 0, width: tw, height: th), format: .RGBA8, colorSpace: space)
        else { die("Core Image could not scale the image") }
    return res
}

// ------------------------------------------------------------------------------------------------ main

var args = Array(CommandLine.arguments.dropFirst())
func flag(_ name: String) -> Bool { if let i = args.firstIndex(of: name) { args.remove(at: i); return true }; return false }
let useLanczos = flag("--lanczos"), useStills = flag("--stills"), raw = flag("--raw"), verbose = flag("--verbose")
guard args.count == 3, let scale = Double(args[2]), scale >= 1, scale <= 4 else {
    die("usage: upscale_image <in.png> <out.png> <scale 1...4> [--stills] [--raw] [--lanczos] [--verbose]", code: 2)
}
let started = now()
let (img, cg) = loadImage(args[0])
let (w, h) = (img.w, img.h)
let tw = Int((Double(w) * scale).rounded()), th = Int((Double(h) * scale).rounded())

if useLanczos {
    writePNG(lanczosBaseline(cg, space: img.space, scale: scale, tw: tw, th: th), args[1])
    note(String(format: "lanczos  %dx%d -> %dx%d  %.2f s", w, h, tw, th, now() - started))
    exit(0)
}

let gateLow: Float = 1.0, gateHigh: Float = 2.5     // guard 1, in video-range code units (219 codes = black to white)
let slack: Float = 1.0                              // guard 2, in 8-bit levels
let edgeLow: Float = 12, edgeHigh: Float = 36       // guard 3 (--stills), in 8-bit levels
let F = 4, fw = w * F, fh = h * F
var out = Image(w: tw, h: th, planes: [], space: img.space)
var touched = 0, held = 0

/// Guards 1 and 2 on one channel. `detail` is model minus Lanczos at 4x in video-range code units (219 = black to
/// white); `plane` is the source channel in 0...255 levels. Returns the finished channel at the asked size.
func finish(_ plane: [Float], detail d4: [Float], mask: [Float]? = nil) -> [Float] {
    var detail = d4
    for i in 0..<detail.count {
        var d = detail[i]
        if !raw {
            let a = abs(d)
            if a <= gateLow { d = 0 } else if a < gateHigh { let t = (a - gateLow) / (gateHigh - gateLow); d *= t * t * (3 - 2 * t) }
        }
        detail[i] = d * 255 / 219
    }
    detail = resample(detail, fw, fh, tw, th)
    var base = resample(plane, w, h, tw, th)
    if raw {
        for i in 0..<base.count { base[i] += detail[i] }
        return base
    }
    // local range of the source, 3x3, read bilinearly so the bounds follow slanted edges
    var lo = [Float](repeating: 0, count: w * h), hi = lo
    for y in 0..<h { for x in 0..<w {
        var a = Float.greatestFiniteMagnitude, b = -a
        for dy in -1...1 { let ry = max(0, min(h - 1, y + dy)) * w; for dx in -1...1 { let v = plane[ry + max(0, min(w - 1, x + dx))]; a = min(a, v); b = max(b, v) } }
        lo[y * w + x] = a - slack; hi[y * w + x] = b + slack
    } }
    let kx = Float(w) / Float(tw), ky = Float(h) / Float(th)
    for oy in 0..<th {
        let fy = max(0, min(Float(h - 1), (Float(oy) + 0.5) * ky - 0.5)); let y0 = Int(fy), y1 = min(h - 1, y0 + 1), wy = fy - Float(y0)
        for ox in 0..<tw {
            let fx = max(0, min(Float(w - 1), (Float(ox) + 0.5) * kx - 0.5)); let x0 = Int(fx), x1 = min(w - 1, x0 + 1), wx = fx - Float(x0)
            func at(_ m: [Float]) -> Float {
                let top = m[y0 * w + x0] * (1 - wx) + m[y0 * w + x1] * wx, bottom = m[y1 * w + x0] * (1 - wx) + m[y1 * w + x1] * wx
                return top * (1 - wy) + bottom * wy
            }
            let i = oy * tw + ox
            if let m = mask { detail[i] *= at(m) }
            let want = base[i] + detail[i]
            let got = max(at(lo), min(at(hi), want))
            if abs(detail[i]) > 0.5 { touched += 1 }
            if abs(got - want) > 0.5 { held += 1 }
            base[i] = got
        }
    }
    return base
}

var modelSeconds = 0.0, modelFrames = 0
if useStills {
    guard VTSuperResolutionScalerConfiguration.isSupported else { die("this Mac has no VideoToolbox stills super resolution; use the default mode", code: 3) }
    let scaler = StillsScaler(quiet: !verbose)
    var models = scaler.upscale(Array(img.planes[0..<3]), w, h)     // colour: all three channels in one frame, values as encoded
    if img.hasAlpha { models.append(scaler.upscale([img.planes[3], img.planes[3], img.planes[3]], w, h)[1]) }   // alpha as a grey frame
    scaler.finish()
    // guard 3 (stills only): the model speaks only where the source itself has an edge. Weight 0 where the 3x3
    // source pixels span under `edgeLow` levels in every channel, 1 from `edgeHigh` up.
    var mask: [Float]? = nil
    if !raw {
        var m = [Float](repeating: 0, count: w * h)
        for y in 0..<h { for x in 0..<w {
            var widest: Float = 0
            for plane in img.planes {
                var a = Float.greatestFiniteMagnitude, b = -a
                for dy in -1...1 { let ry = max(0, min(h - 1, y + dy)) * w; for dx in -1...1 { let v = plane[ry + max(0, min(w - 1, x + dx))]; a = min(a, v); b = max(b, v) } }
                widest = max(widest, b - a)
            }
            let u = max(0, min(1, (widest - edgeLow) / (edgeHigh - edgeLow)))
            m[y * w + x] = u * u * (3 - 2 * u)
        } }
        mask = m
    }
    for (c, plane) in img.planes.enumerated() {
        if raw {
            var p = resample(models[c], fw, fh, tw, th)     // the model's own picture, only resized to the asked scale
            for i in 0..<p.count { p[i] = max(0, min(255, p[i])) }
            out.planes.append(p)
        } else {
            var d = resample(plane, w, h, fw, fh)
            for i in 0..<d.count { d[i] = (models[c][i] - d[i]) * 219 / 255 }
            out.planes.append(finish(plane, detail: d, mask: mask))
        }
    }
    (modelSeconds, modelFrames) = (scaler.seconds, scaler.frames)
} else {
    guard VTLowLatencySuperResolutionScalerConfiguration.isSupported else {
        die("this Mac has no VideoToolbox low-latency super resolution (needs macOS 26 on Apple silicon); use --lanczos", code: 3)
    }
    let scaler = AppleScaler(quiet: !verbose)
    for plane in img.planes {
        // what the model sees: this channel as an 8-bit video-range grey frame
        var q = [UInt8](repeating: 0, count: w * h), qf = [Float](repeating: 0, count: w * h)
        for i in 0..<(w * h) { let v = (16 + 219 * plane[i] / 255).rounded(); q[i] = UInt8(v); qf[i] = v }
        let model = scaler.upscale(q, w, h)
        // detail = model minus Lanczos of the very same frame
        var d = resample(qf, w, h, fw, fh)
        for i in 0..<d.count { d[i] = model[i] - d[i] }
        out.planes.append(finish(plane, detail: d))
    }
    scaler.finish()
    (modelSeconds, modelFrames) = (scaler.seconds, scaler.frames)
}
savePNG(out, args[1])
let total = Double(img.planes.count * tw * th)
note(String(format: "%@%@  %dx%d -> %dx%d  %.2f s (VideoToolbox %.2f s, %d frames)%@", useStills ? "stills" : "ml", raw ? " raw" : "", w, h, tw, th, now() - started, modelSeconds, modelFrames,
            raw ? "" : String(format: "  detail on %.1f%% of samples, held to the source range on %.1f%%", 100 * Double(touched) / total, 100 * Double(held) / total)))

// Bake only the stock macOS icons for the virtual Dock. No desktop capture,
// user preferences, file names or notifications enter the render.
import AppKit
let folder = URL(fileURLWithPath:CommandLine.arguments[1])
try FileManager.default.createDirectory(at:folder, withIntermediateDirectories:true)
func raster(_ image:NSImage, _ key:String) throws {
    let bmp = NSBitmapImageRep(bitmapDataPlanes:nil, pixelsWide:128, pixelsHigh:128,
        bitsPerSample:8, samplesPerPixel:4, hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep:bmp)
    image.draw(in:NSRect(x:0,y:0,width:128,height:128),from:.zero,operation:.copy,fraction:1)
    NSGraphicsContext.restoreGraphicsState()
    try bmp.representation(using:.png, properties:[:])!.write(to:folder.appendingPathComponent(key+".png"))
}
let apps = ["Finder","Safari","Messages","Mail","Maps","Photos","FaceTime","Contacts","Reminders","Notes","Music","App Store","System Settings"]
for (i, name) in apps.enumerated(){
    let path = (i==0 ? "/System/Library/CoreServices/" : (i==1 ? "/Applications/" : "/System/Applications/")) + name + ".app"
    precondition(FileManager.default.fileExists(atPath:path))
    try raster(NSWorkspace.shared.icon(forFile:path),String(i))
}

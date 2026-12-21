// Only called after a successful export. Reuse those exact bytes and the
// caption frozen at export time, even after another trip through the editor.
let ready;
async function library() {
  if (window.JSZip) return window.JSZip;
  ready ||= new Promise((resolve,reject) => {
    const script = document.createElement("script");
    script.src = new URL("../../vendor/jszip-3.10.1.min.js",import.meta.url).href;
    script.onload = () => resolve(window.JSZip);
    script.onerror = () => { ready = null; reject(Error("The ZIP tool could not load.")); };
    document.head.append(script);
  });
  return ready;
}

export async function campaign({blob,name,photo,listing,music}) {
  const Zip = await library();
  const zip = new Zip();
  zip.file(name,blob);
  zip.file(photo.name,photo.blob);
  zip.file("Caption.txt",listing.trim()+"\n");
  const vertical = photo.h/photo.w > 1.6;
  zip.file("Posting notes.txt",[
    "Draft for review. Nothing has been posted.",
    "",
    vertical ? "Check the text clear of controls in your story or reel preview."
      : "Preview the complete video in your feed before posting.",
    "Keep the matching photo with this video. Check the number, location and offer in both.",
    "Read Caption.txt before pasting. Keep any music credit in the caption.",
    music,
    "For an in-app song, start with the no-music export and choose a track you can use.",
    "",
    name,photo.name
  ].filter(line=>line!=null).join("\n")+"\n");
  return zip.generateAsync({type:"blob", compression:"STORE"});
}

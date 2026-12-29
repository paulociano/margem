export function base64(bytes:Uint8Array){
 let text=''
 for(let start=0;start<bytes.length;start+=16384)text+=String.fromCharCode(...bytes.subarray(start,start+16384))
 return btoa(text)
}
export function encode(input:string){return new TextEncoder().encode(input)}
export function decode(input:string){
 return new TextDecoder().decode(Uint8Array.from(atob(input),ch=>ch.charCodeAt(0)))
}

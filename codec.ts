export function decode(input:string){
 return new TextDecoder().decode(Uint8Array.from(atob(input),ch=>ch.charCodeAt(0)))
}

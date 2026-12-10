import { expect, it } from "vitest";
import { readApprovedWorkouts } from "../lib/demo/workbook";

it("lê sessões aprovadas e preserva o conteúdo do Excel", () => {
  const file = Uint8Array.from(atob("UEsDBBQAAAAIAHcUil0os1kEhQAAAKYAAAAPAAAAeGwvd29ya2Jvb2sueG1sNY4xDsIwDEWvEuUAuDAwVG0nFrZewbQOiZrYkR0E4vR0oNPX19OT3vAW3R4im/uUzNbr6GNrtQewJVJBO0kl3lkQLdj2q0+QENJCN1lehbjBpeuuoJSxJWGLqZqfBotEzf7rGAuNfs7IKUd0M6kJY05fXNE77dM6er2vZw/TAIcKR9v0A1BLAwQUAAAACAB3FIpd1KXuZUIAAABbAAAAGgAAAHhsL19yZWxzL3dvcmtib29rLnhtbC5yZWxzswlKzUksyczPK87ILCi2Q+EqeKbYKhV5phgqKYQkFqWnltgq6Vfk6JfnF2UXZ6SmlhTrgylDvYrcHCV9Oxt9VLMAUEsDBBQAAAAIAHcUil1Nbnhe/QAAANMCAAAYAAAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1sddKxTsMwEAbgPU9xygRCwriom2spJRRWFKZu19hqLFIb3IvKyDswMCOGPgI7fhOehDRC0Fb25NNJn872f2Lj/MO60ZqkGI4SCaXwbiNFDX6SFzwHmuTGtsbqinwuhVlLQbLSK7QoWA/ZrsPqXzFNi2VnVYxcpci99mEbE2VK3HXoKSau08LYqJilH/IcBTdJEN4XqFyE3KZI6VbGLo8IG3LZC2eU0By+PqFQ+EgYtuEjNnmaspcX0I/Oiqdz4ONdCXP+/fI6H2Xj8AYnfGgpDeQdaTiDv0aNfdGgwtOsci05ONCx2FNXmHW2Ns5iCw0uDHXYxv6B7S0s+9/jH1BLAQIUABQAAAAIAHcUil0os1kEhQAAAKYAAAAPAAAAAAAAAAAAAAAAAAAAAAB4bC93b3JrYm9vay54bWxQSwECFAAUAAAACAB3FIpd1KXuZUIAAABbAAAAGgAAAAAAAAAAAAAAAACyAAAAeGwvX3JlbHMvd29ya2Jvb2sueG1sLnJlbHNQSwECFAAUAAAACAB3FIpdTW54Xv0AAADTAgAAGAAAAAAAAAAAAAAAAAAsAQAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1sUEsFBgAAAAADAAMAywAAAF8CAAAAAA=="), (char) => char.charCodeAt(0));
  const description = "30 min\nAq. 15 min Z1–Z2\n5× (1 min de trote + 1 min de caminhada)\nSolto 5 min Z1–Z2";
  expect(readApprovedWorkouts(file)).toEqual([{ week: 1, day: 0, minutes: 30, description }]);
});

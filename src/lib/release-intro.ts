export function releaseIntro() {
  document.getElementById("entry-screen")?.remove();
  document.getElementById("root")?.removeAttribute("inert");
  document.body.classList.remove("is-entering");
}

import { Component, type ReactNode } from "react";
import Recovery from "./PageRecovery";
import { releaseIntro } from "@/lib/release-intro";
export default class ErrorBoundary extends Component<
  { children: ReactNode; onReload?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    releaseIntro();
    console.error("Page could not open", { name: error.name });
  }
  handlePreloadError = (event: Event) => {
    event.preventDefault();
    releaseIntro();
    this.setState({ failed: true });
  };
  componentDidMount() {
    window.addEventListener("vite:preloadError", this.handlePreloadError);
  }
  componentWillUnmount() {
    window.removeEventListener("vite:preloadError", this.handlePreloadError);
  }
  render() {
    return this.state.failed ? (
      <Recovery
        reload={this.props.onReload || (() => window.location.reload())}
      />
    ) : (
      this.props.children
    );
  }
}

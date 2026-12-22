import { Link } from "react-router-dom";
import { ArrowLeft, Terminal } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="shell page-intro"
        style={{ minHeight: "65vh" }}
      >
        <div className="eyebrow">
          <Terminal size={15} /> ERROR 404 / PATH NOT FOUND
        </div>
        <h1>
          A little off the path<span className="lime">.</span>
        </h1>
        <p>
          This page doesn’t exist. The next useful discovery is probably back in
          the journal.
        </p>
        <Link
          className="button button-primary"
          style={{ marginTop: 25 }}
          to="/"
        >
          <ArrowLeft size={15} /> Back to home
        </Link>
      </main>
      <Footer />
    </>
  );
}

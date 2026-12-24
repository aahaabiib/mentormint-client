import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{display:"grid",placeItems:"center",minHeight:"100svh"}}>
      <section className="hero" style={{display:"block",width:"min(100%, 740px)",padding:"clamp(28px, 7vw, 78px)"}}>
        <small>MENTORMINT &nbsp; / &nbsp; ERROR 404</small>
        <h1>Page <em>not found.</em></h1>
        <p>This link may be outdated. Browse available sessions to find a mentor and a time that works for you.</p>
        <Link className="btn" href="/#explore">Explore sessions ↗</Link>
      </section>
    </main>
  );
}

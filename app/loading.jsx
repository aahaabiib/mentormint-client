export default function Loading() {
  return (
    <main aria-busy="true">
      <section>
        <small>MENTORMINT</small>
        <p role="status">Opening page…</p>
        <div className="grid" aria-hidden="true">
          {[0,1,2].map(i => (
            <div className="card" key={i}>
              <div className={"art tone"+i} />
              <div style={{background:"#e6efe6",height:18,width:"80%",marginTop:22,borderRadius:12}} />
              <div style={{background:"#e6efe6",height:12,width:"50%",marginTop:12,borderRadius:12}} />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

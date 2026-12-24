"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { Sprout } from "lucide-react";
import Dashboard from "./Dashboard";
import Catalog from "./Catalog";
import {
  when,
  form,
  request,
  Art,
  Person,
  google,
  signIn,
  signOut,
} from "./shared";
function Auth({ register, run }) {
  const submit = (path, data) =>
    run(async () => {
      const { token } = await request(path, data);
      localStorage.setItem("mint", token);
      const next = new URLSearchParams(location.search).get("next");
      location.assign(
        /^\/(dashboard|session\/[0-9a-f-]+)$/.test(next || "")
          ? next
          : "/dashboard",
      );
    });
  return (
    <section className="card narrow">
      <small>MENTORMINT ACCOUNT</small>
      <h2>{register ? "Join as a student" : "Welcome back"}</h2>
      <form
        onSubmit={(e) => submit(register ? "/register" : "/login", form(e))}
      >
        {register && (
          <input
            required
            name="name"
            minLength={2}
            maxLength={55}
            placeholder="Full name"
          />
        )}
        <input required type="email" name="email" placeholder="Email address" />
        <input
          required
          type="password"
          minLength={8}
          maxLength={64}
          name="password"
          placeholder="Password · 8+ characters"
        />
        <button>{register ? "Create account" : "Sign in"}</button>
      </form>
      {google && (
        <GoogleOAuthProvider clientId={google}>
          <GoogleLogin
          use_fedcm_for_button={true}
            onSuccess={(r) => submit("/google", { credential: r.credential })}
            onError={() =>
              run(() => {
                throw Error("Google sign-in failed");
              })
            }
          />
        </GoogleOAuthProvider>
      )}
      <a
        className="link"
        href={register ? "/login" : "/register"}
        onClick={(e) => {
          e.preventDefault();
          location.assign(e.currentTarget.href + location.search);
        }}
      >
        {register
          ? "Already registered? Sign in"
          : "New here? Create an account"}
      </a>
    </section>
  );
}
function Detail({ s, run, signed }) {
  return (
    <section className="split">
      <article className="card">
        <Art s={s} />
        <h2>{s.title}</h2>
        <Person s={s} />
        <p>{s.description}</p>
        <h3>Mentor reviews</h3>
        {!s.reviews.length && <p>No reviews yet.</p>}
        {s.reviews.map((r) => (
          <p key={r._id}>
            ★ {r.rating} · {r.name} — {r.comment}
          </p>
        ))}
      </article>
      <article className="card">
        <small>PRIVATE VIDEO CALL</small>
        <h2>৳{s.price}</h2>
        <p>{when(s.time)} · 60 min</p>
        {s.status !== "open" ? (
          <p>Unavailable</p>
        ) : !signed ? (
          <button onClick={signIn}>Sign in to book</button>
        ) : (
          <form
            onSubmit={(e) => {
              const body = form(e);
              run(async () => {
                location.assign((await request("/book/" + s._id, body)).url);
              });
            }}
          >
            <textarea
              name="problem"
              placeholder="What would you like help with?"
              required
              minLength={5}
              maxLength={600}
            />
            <input
              name="phone"
              placeholder="01XXXXXXXXX"
              pattern="01[0-9]{9}"
              required
            />
            <button>Book & pay ৳{s.price}</button>
            <small>STUDENTS ONLY · SANDBOX</small>
          </form>
        )}
      </article>
    </section>
  );
}
export default function Page() {
  const path = usePathname(),
    [signed, set] = useState(false),
    [data, show] = useState(null),
    [notice, say] = useState(""),
    [busy, wait] = useState(false),
    [remove, confirm] = useState(null);
  async function run(fn) {
    if (busy) return;
    wait(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  function save(url, body, method, approved = false) {
    if (method === "DELETE" && !approved) return confirm({ url });
    confirm(null);
    run(async () => {
      await request(url, body, method);
      show(await request("/dashboard"));
      say("Changes saved");
    });
  }
  useEffect(() => {
    const logged = !!localStorage.getItem("mint");
    set(logged);
    if (path === "/dashboard" && !logged) return signIn();
    if (path === "/dashboard" || path.startsWith("/session/"))
      run(async () =>
        show(await request(path.replace("/session/", "/sessions/"))),
      );
  }, [path]);
  return (
    <>
      <header>
        <nav className="between">
          <a className="logo row" href="/">
            <Sprout />
            MentorMint
          </a>
          <div className="row">
            <a href="/#explore">Explore</a>
            {signed ? (
              <>
                <a href="/dashboard">Dashboard</a>
                <button className="light" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <a className="btn" href="/login">
                Sign in ↗
              </a>
            )}
          </div>
        </nav>
      </header>
      {(notice || busy) && (
        <button className="toast" role="status" onClick={() => say("")}>
          {busy ? "Working…" : notice + " ×"}
        </button>
      )}
      {remove && (
        <div className="overlay">
          <article className="card">
            <h3>Delete this item permanently?</h3>
            <div className="row">
              <button onClick={() => confirm(null)}>Cancel</button>
              <button onClick={() => save(remove.url, null, "DELETE", true)}>
                Delete
              </button>
            </div>
          </article>
        </div>
      )}
      <main>
        {path === "/" ? (
          <Catalog />
        ) : path === "/login" || path === "/register" ? (
          <Auth run={run} register={path === "/register"} />
        ) : !data ? (
          <p>{notice || "Loading…"}</p>
        ) : path === "/dashboard" ? (
          <Dashboard data={data} save={save} />
        ) : (
          <Detail s={data} run={run} signed={signed} />
        )}
      </main>
      <footer className="between">
        <b>MentorMint</b>
        <span>1:1 mentoring · All times in Dhaka (UTC+6)</span>
      </footer>
    </>
  );
}

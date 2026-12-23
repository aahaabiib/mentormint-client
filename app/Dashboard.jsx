import { useState } from "react";
import { topics, when, form, local } from "./shared";
function Editor({ s = {}, save }) {
  return (
    <details>
      <summary>{s._id ? "Edit session" : "+ Publish a session"}</summary>
      <form
        onSubmit={(e) => {
          const b = form(e);
          b.time = new Date(b.time + ":00+06:00").toISOString();
          save(
            s._id ? "/sessions/" + s._id : "/sessions",
            b,
            s._id ? "PATCH" : "POST",
          );
        }}
      >
        <input
          required
          name="title"
          placeholder="Session title"
          defaultValue={s.title}
          minLength={4}
          maxLength={85}
        />
        <textarea
          required
          name="description"
          minLength={12}
          maxLength={800}
          defaultValue={s.description}
          placeholder="What will you cover?"
        />
        <select name="category" defaultValue={s.category}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label>
          Fee in BDT
          <input
            name="price"
            type="number"
            min={10}
            max={20000}
            defaultValue={s.price}
            required
          />
        </label>
        <label>
          Dhaka time · select a full hour (e.g. 14:00)
          <input
            name="time"
            type="datetime-local"
            required
            step="3600"
            min={local(Date.now()).slice(0, 13) + ":00"}
            defaultValue={s.time ? local(s.time) : undefined}
          />
        </label>
        <button>Save session</button>
      </form>
    </details>
  );
}
export default function Dashboard({ data, save }) {
  const { user, items, users, reviews } = data;
  const mentor = user.role === "mentor",
    admin = user.role === "admin";
  const paid = items.filter((i) => i.paidAt);
  const [tab, pick] = useState("Sessions");
  return (
    <section>
      <small>{user.role.toUpperCase()} WORKSPACE</small>
      <h2>Hello, {user.name}</h2>
      {new URLSearchParams(location.search).get("payment") && (
        <p>
          Payment return · Check the payment status below. If pending, refresh
          after verification.
        </p>
      )}
      <div className="grid">
        {[
          ["Sessions", items.length],
          ["Completed", items.filter((i) => i.status === "completed").length],
          [
            mentor ? "Revenue" : admin ? "Collected" : "Spent",
            "৳" + paid.reduce((n, i) => n + i.price, 0),
          ],
        ].map(([k, v]) => (
          <div className="card" key={k}>
            {k}
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <div className="row tabs">
        {[
          "Sessions",
          "Payments",
          ...(admin ? ["Users"] : mentor ? ["Availability"] : ["My reviews"]),
        ].map((t) => (
          <button
            className={tab === t ? "" : "light"}
            key={t}
            onClick={() => pick(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {mentor && <Editor save={save} />}
      {tab === "Users"
        ? users.map((u) => (
            <article className="card between" key={u._id}>
              <div>
                {u.name}
                <p>{u.email}</p>
              </div>
              {user._id !== u._id && (
                <div className="row">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      save("/users/" + u._id, { role: e.target.value }, "PATCH")
                    }
                  >
                    <option>student</option>
                    <option>mentor</option>
                    <option>admin</option>
                  </select>
                  <button
                    onClick={() =>
                      save("/users/" + u._id, { blocked: !u.blocked }, "PATCH")
                    }
                  >
                    {u.blocked ? "Unblock" : "Block"}
                  </button>
                </div>
              )}
            </article>
          ))
        : (() => {
            const list = items.filter(
              (i) =>
                tab === "Sessions" ||
                (tab === "Payments" && i.tx) ||
                (tab === "Availability" && i.status === "open") ||
                (tab === "My reviews" && i.status === "completed"),
            );
            return list.length ? (
              list.map((s) => {
                const r = reviews.find((v) => v.session === s._id);
                return (
                  <article className="card" key={s._id}>
                    <div className="between">
                      <small>
                        {s.category} / {s.status.toUpperCase()}
                      </small>
                      <b>
                        ৳{s.price}{" "}
                        {s.paidAt ? "· Paid" : s.tx ? "· Pending" : ""}
                      </b>
                    </div>
                    <h3>{s.title}</h3>
                    <p>
                      {when(s.time)} · {s.mentor}{" "}
                      {s.studentName && " / " + s.studentName}
                    </p>
                    {s.tx && <p>Transaction · {s.tx}</p>}
                    {s.problem && <p>Question · {s.problem}</p>}
                    {s.meeting && (
                      <a className="link" href={s.meeting}>
                        Join Google Meet ↗
                      </a>
                    )}
                    {s.feedback && <p>Mentor notes · {s.feedback}</p>}
                    {admin && s.status === "pending" && (
                      <details>
                        <summary>Reconcile payment</summary>
                        <form
                          onSubmit={(e) =>
                            save("/resolve/" + s._id, { ...form(e), tx: s.tx })
                          }
                        >
                          <input
                            name="validation"
                            placeholder="Gateway validation ID to verify payment"
                          />
                          <label>
                            Only after confirming expiry and no charge in
                            sandbox, type EXPIRED to release an unpaid hold
                            older than 1 hour.
                            <input name="confirm" />
                          </label>
                          <button>Reconcile</button>
                        </form>
                      </details>
                    )}
                    {mentor && s.status === "open" && (
                      <>
                        <Editor s={s} save={save} />
                        <button
                          className="light"
                          onClick={() =>
                            save("/sessions/" + s._id, null, "DELETE")
                          }
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {mentor && s.status === "paid" && (
                      <form
                        onSubmit={(e) =>
                          save("/progress/" + s._id, {
                            ...form(e),
                            action: "approve",
                          })
                        }
                      >
                        <input
                          type="url"
                          name="meeting"
                          required
                          placeholder="https://meet.google.com/abc-defg-hij"
                        />
                        <button>Approve & share meeting</button>
                      </form>
                    )}
                    {mentor && s.status === "approved" && (
                      <form
                        onSubmit={(e) => save("/progress/" + s._id, form(e))}
                      >
                        <textarea
                          name="feedback"
                          required
                          minLength={5}
                          maxLength={800}
                          placeholder="Follow-up notes"
                        />
                        <button>Complete session</button>
                      </form>
                    )}
                    {s.gateway && s.status === "pending" && (
                      <a className="btn" href={s.gateway}>
                        Resume payment
                      </a>
                    )}
                    {!admin && !mentor && s.status === "completed" && (
                      <details>
                        <summary>
                          {r
                            ? "★ " + r.rating + " " + r.comment + " · Edit"
                            : "Rate your mentor"}
                        </summary>
                        <form
                          onSubmit={(e) =>
                            save(
                              "/reviews/" + (r ? r._id : s._id),
                              form(e),
                              r ? "PATCH" : "POST",
                            )
                          }
                        >
                          <select name="rating" defaultValue={r?.rating || 5}>
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option value={n} key={n}>
                                {n} stars
                              </option>
                            ))}
                          </select>
                          <textarea
                            name="comment"
                            required
                            minLength={3}
                            maxLength={400}
                            defaultValue={r?.comment}
                          />
                          <button>Save review</button>
                        </form>
                        {r && (
                          <button
                            onClick={() =>
                              save("/reviews/" + r._id, null, "DELETE")
                            }
                          >
                            Delete review
                          </button>
                        )}
                      </details>
                    )}
                  </article>
                );
              })
            ) : (
              <p>Nothing here yet.</p>
            );
          })()}
    </section>
  );
}

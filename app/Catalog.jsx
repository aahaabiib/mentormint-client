import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Search,
  Sprout,
} from "lucide-react";
import { topics, when, form, request, Art, Person } from "./shared";
export default function Catalog() {
  const [filters, set] = useState({
      page: 1,
      q: "",
      category: "",
      sort: "soon",
    }),
    [data, show] = useState(null),
    [error, fail] = useState("");
  useEffect(() => {
    let active = true;
    show(null);
    fail("");
    request("/sessions?" + new URLSearchParams(filters))
      .then((r) => active && show(r))
      .catch((e) => active && fail(e.message));
    return () => {
      active = false;
    };
  }, [filters]);
  return (
    <>
      <section className="hero">
        <div>
          <small>LIVE • ONE-TO-ONE MENTORSHIP</small>
          <h1>
            One hour.
            <br />
            <em>Real progress.</em>
          </h1>
          <p>
            Bring a question, share your screen and work through it with a
            mentor who knows the field.
          </p>
          <a className="btn" href="#explore">
            Find a session <ArrowUpRight />
          </a>
        </div>
        <div className="poster">
          <div className="orbit" />
          <div className="ticket">
            <span>MENTORMINT / 01</span>
            <h2>1 : 1</h2>
            <div className="row">
              <Clock3 />
              60 minutes · Online
            </div>
          </div>
          <div className="stamp">
            <Sprout size={58} />
          </div>
        </div>
      </section>
      <section id="explore">
        <div className="between">
          <h2>Explore sessions</h2>
          <small>{data?.total ?? "…"} OPEN SLOTS</small>
        </div>
        <form
          className="filters"
          onSubmit={(e) => set({ ...form(e), page: 1 })}
        >
          <input
            name="q"
            maxLength={80}
            placeholder="Search a skill or mentor"
            aria-label="Search"
          />
          <select aria-label="Category" name="category">
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select aria-label="Sort" name="sort">
            <option value="soon">Soonest first</option>
            <option value="low">Price ↑</option>
            <option value="high">Price ↓</option>
          </select>
          <button>
            <Search size={17} /> Search
          </button>
        </form>
        {error ? (
          <p role="alert">{error}</p>
        ) : !data ? (
          <p>Loading sessions…</p>
        ) : !data.total ? (
          <p>No available sessions. Try another topic.</p>
        ) : (
          <>
            <div className="grid">
              {data.items.map((s) => (
                <a className="card" key={s._id} href={"/session/" + s._id}>
                  <Art s={s} />
                  <h3>{s.title}</h3>
                  <Person s={s} />
                  <p className="row">
                    <CalendarDays size={16} />
                    {when(s.time)}
                  </p>
                  <div className="between line">
                    <strong>৳{s.price} / hour</strong>
                    <ArrowUpRight />
                  </div>
                </a>
              ))}
            </div>
            <div className="pager row">
              <button
                disabled={filters.page === 1}
                onClick={() => set({ ...filters, page: filters.page - 1 })}
              >
                Previous
              </button>
              {filters.page} / {Math.ceil(data.total / 6)}
              <button
                disabled={filters.page * 6 >= data.total}
                onClick={() => set({ ...filters, page: filters.page + 1 })}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
}

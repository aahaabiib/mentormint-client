"use client";
const topics = ["Frontend", "Backend", "Career", "Design", "AI", "Database"];
import {
  Code2,
  Layers,
  Compass,
  PenTool,
  Workflow,
  Database,
} from "lucide-react";
const icons = [Code2, Layers, Compass, PenTool, Workflow, Database];
const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const google = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const when = (t) =>
  new Date(t).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }) + " Dhaka";
const form = (e) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};
const local = (t) =>
  new Date(new Date(t).getTime() + 21600000).toISOString().slice(0, 16);
function signOut() {
  localStorage.removeItem("mint");
  location.assign("/");
}
function signIn() {
  localStorage.removeItem("mint");
  location.assign(
    "/login?next=" + encodeURIComponent(location.pathname + location.search),
  );
}
async function request(path, body, method) {
  const token = localStorage.getItem("mint");
  const res = await fetch(api + path, {
    method: method || (body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401 && token) signIn();
    throw Error(data.message || "Request failed");
  }
  return data;
}
function Art({ s }) {
  const n = topics.indexOf(s.category),
    Icon = icons[n] || Code2;
  return (
    <div className={"art tone" + n}>
      <span>{s.category}</span>
      <Icon size={66} strokeWidth={1.4} />
    </div>
  );
}
function Person({ s }) {
  return (
    <div className="row">
      <b className="avatar">
        {s.mentor
          .split(" ")
          .map((x) => x[0])
          .join("")
          .slice(0, 2)}
      </b>
      {s.mentor}
    </div>
  );
}

export {
  topics,
  when,
  form,
  local,
  signIn,
  signOut,
  request,
  Art,
  Person,
  google,
};

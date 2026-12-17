import React from "react";
import {Hidden} from "./views";

const ICONS = {
  calendar: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  chat: "M4 5h16v11H9l-5 4z",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3a4 4 0 0 1 0 8M22 21a6 6 0 0 0-4-5.6",
  check: "M5 12l5 5L20 7",
  upload: "M12 16V4M7 9l5-5 5 5M5 20h14",
  clock: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7v5l3 2",
};

export function Icon({name}) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name] || ICONS.star}/></svg>;
}

function Ring({done, total, color, label}) {
  const pct = total ? Math.round(done / total * 100) : 0;
  return <div className="ring" style={{"--pct": pct, "--c": `var(--${color})`}} role="img" aria-label={`${label}: ${done} of ${total}`}>
    <span><b>{pct}%</b><small>{done}/{total}</small></span>
  </div>;
}

function Stars({score, outOf}) {
  const filled = Math.round(score / outOf * 5);
  return <span className="stars" aria-hidden="true">{[0, 1, 2, 3, 4].map(i =>
    <svg key={i} viewBox="0 0 24 24" className={i < filled ? "on" : ""}><path d={ICONS.star}/></svg>)}</span>;
}

function Chip({status, kind}) {
  return <span className={"chip chip-" + (kind || "todo")}>{status}</span>;
}

function Steps({steps, at}) {
  return <ol className="steps">{steps.map((step, i) =>
    <li key={step} className={i < at ? "done" : i === at ? "now" : ""}><span>{i < at ? "✓" : i + 1}</span>{step}</li>)}</ol>;
}

function Due({due, daysLeft}) {
  if (!due) return <p className="due">No due date set yet</p>;
  const kind = daysLeft < 0 ? "late" : daysLeft <= 3 ? "soon" : "ok";
  const text = daysLeft < 0 ? `${-daysLeft} days overdue` : daysLeft === 0 ? "Due today" : `${daysLeft} days left`;
  return <p className={"due due-" + kind}><Icon name="clock"/><b>{text}</b> · due {due}</p>;
}

function InitialTask({task}) {
  return <section className={"dash-card initial tint-" + task.color}>
    <div className="initial-head">
      <div>
        <p className="eyebrow">Your initial task</p>
        <h2>{task.title}</h2>
        <p>{task.summary}</p>
      </div>
      <Chip status={task.status} kind={task.statusKind}/>
    </div>
    <Steps steps={task.steps} at={task.stepIndex}/>
    <div className="initial-foot">
      <Due due={task.due} daysLeft={task.daysLeft}/>
      {task.href && <a className="btn btn-big" href={task.href}>{task.action}</a>}
    </div>
    {task.note && <p className="note">{task.note}</p>}
  </section>;
}

function CouncilTasks({council, token}) {
  return <section className="dash-card">
    <div className="section-head">
      <div><p className="eyebrow">Initial tasks</p><h2>{council.title}</h2></div>
      <Due due={council.due} daysLeft={council.daysLeft}/>
    </div>
    <div className="rings">{council.groups.map(group =>
      <div key={group.post} className="ring-item">
        <Ring {...group} label={group.post}/>
        <strong>{group.post}</strong>
      </div>)}</div>
    {council.duePath && <form className="due-form" action={council.duePath} method="post" encType="multipart/form-data">
      <Hidden name="csrf_token" value={token}/><Hidden name="key" value="due"/>
      <p className="eyebrow">Set due dates</p>
      <div className="due-fields">{council.groups.map(group =>
        <label key={group.post}>{group.post}<input type="date" name={"due_" + group.key} defaultValue={group.dueIso || ""}/></label>)}</div>
      <button type="submit">Save due dates</button>
    </form>}
    <div className="link-row">{council.links.map(([label, href]) => <a key={href + label} className="pill-link" href={href}>{label}</a>)}</div>
  </section>;
}

function Rating({rating}) {
  return <section className="dash-card rating tint-sun">
    <p className="eyebrow">{rating.label}</p>
    <div className="big-score"><b>{rating.score}</b><span>/ {rating.outOf}</span></div>
    <Stars {...rating}/>
    <p className="muted">{rating.basis}</p>
  </section>;
}

function Progress({items}) {
  return <section className="dash-card">
    <p className="eyebrow">My progress</p>
    <div className="bars">{items.map(item => {
      const pct = item.total ? Math.round(item.done / item.total * 100) : 0;
      return <div key={item.label} className="bar">
        <div className="bar-label"><span>{item.label}</span><b>{item.done} of {item.total}</b></div>
        <div className="bar-track"><div style={{width: pct + "%", background: `var(--${item.color})`}}/></div>
      </div>;
    })}</div>
  </section>;
}

function Badges({badges}) {
  return <section className="dash-card">
    <p className="eyebrow">Badges</p>
    <div className="badges">{badges.map(badge =>
      <div key={badge.name} className={"badge-medal" + (badge.earned ? " earned tint-" + badge.color : "")} title={badge.hint}>
        <span><Icon name={badge.icon}/></span><small>{badge.name}</small>
      </div>)}</div>
  </section>;
}

function Work({work}) {
  return <section className="work">
    <h2>{work.title}</h2>
    {work.actions.length > 0 && <div className="tiles">{work.actions.map(action =>
      <a key={action.label} className={"tile tint-" + action.color} href={action.href}>
        <span className="tile-icon"><Icon name={action.icon}/></span>
        <strong>{action.label}</strong><small>{action.hint}</small>
        {action.count > 0 && <em className="count">{action.count}</em>}
      </a>)}</div>}
    {work.items.length > 0 && <div className="dash-card list">
      <p className="eyebrow">{work.listTitle}</p>
      <ul>{work.items.map((item, i) => <li key={i}>
        <span className={"dot tint-" + (item.color || "sky")}><Icon name={item.icon || "calendar"}/></span>
        <div><strong>{item.href ? <a href={item.href}>{item.title}</a> : item.title}</strong><small>{item.meta}</small></div>
        <Chip status={item.status} kind={item.statusKind}/>
      </li>)}</ul>
    </div>}
  </section>;
}

export function Dashboard({hello, initial, council, rating, progress, badges, work, activity, token}) {
  return <div className="dashboard">
    <section className={"hello tint-" + hello.color}>
      <div className="avatar">{hello.initials}</div>
      <div>
        <h1>Hi {hello.first}!</h1>
        <p>{hello.role} · {hello.cell}</p>
      </div>
      <p className="hello-line">{hello.line}</p>
    </section>
    <div className="dash-grid">
      <div className="dash-main">
        {initial && <InitialTask task={initial}/>}
        {council && <CouncilTasks council={council} token={token}/>}
      </div>
      <aside className="dash-side">
        {rating && <Rating rating={rating}/>}
        {progress?.length > 0 && <Progress items={progress}/>}
      </aside>
    </div>
    {work && <Work work={work}/>}
    {badges?.length > 0 && <Badges badges={badges}/>}
    {activity?.length > 0 && <section className="dash-card list">
      <p className="eyebrow">Recent activity</p>
      <ul>{activity.map(([date, text, status], i) => <li key={i}>
        <span className="dot tint-sky"><Icon name="check"/></span>
        <div><strong>{text}</strong><small>{date}</small></div><Chip status={status} kind="info"/>
      </li>)}</ul>
    </section>}
  </div>;
}

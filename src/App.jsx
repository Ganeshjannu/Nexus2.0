import React, { useState } from "react";
import { supabase } from "./lib/supabaseClient.js";
import {
  LayoutDashboard, CalendarRange, KanbanSquare, Users, ShieldCheck, Files,
  ChartNoAxesCombined, Settings, Search, Bell, Plus, ChevronDown, ChevronRight,
  MoreHorizontal, CalendarDays, CircleHelp, ArrowUpRight, Clock3, CheckCircle2,
  Circle, Activity, Home, FolderKanban, LayoutGrid, List, SlidersHorizontal, ArrowUpDown, CalendarClock, Target
} from "lucide-react";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "plan", label: "Plan", icon: CalendarRange },
  { id: "work", label: "Work", icon: KanbanSquare },
  { id: "team", label: "Team", icon: Users },
  { id: "controls", label: "Controls", icon: ShieldCheck },
  { id: "docs", label: "Docs", icon: Files },
  { id: "reports", label: "Reports", icon: ChartNoAxesCombined },
  { id: "settings", label: "Settings", icon: Settings },
];

const defaultProject = {
  name: "Customer Self-Service Portal", code: "PRJ-024", owner: "Sarah Johnson",
  status: "Active", health: "On track", progress: 64,
  start: "04 Jan 2027", end: "30 Jun 2027",
};
const milestones = [
  { name: "Requirements sign-off", date: "18 Mar 2026", audience: "Both", status: "Completed" },
  { name: "Design approval", date: "22 May 2026", audience: "External", status: "Completed" },
  { name: "Development complete", date: "14 Aug 2026", audience: "Internal", status: "In progress" },
  { name: "Production launch", date: "30 Sep 2026", audience: "Both", status: "Upcoming" },
];
const phases = [
  { name: "Discovery & planning", owner: "Olivia Rhye", dates: "12 Feb – 20 Mar", progress: 100, status: "Completed" },
  { name: "Product design", owner: "Phoenix Baker", dates: "21 Mar – 31 May", progress: 100, status: "Completed" },
  { name: "Development", owner: "Lana Steiner", dates: "1 Jun – 14 Aug", progress: 58, status: "In progress" },
  { name: "Testing & launch", owner: "Demi Wilkinson", dates: "15 Aug – 30 Sep", progress: 0, status: "Not started" },
];

function Badge({ children, tone = "gray" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
function Progress({ value, color = "blue" }) {
  return <div className="progress"><span className={color} style={{ width: `${value}%` }} /></div>;
}
function Avatar({ initials, color = "lavender" }) {
  return <span className={`avatar ${color}`}>{initials}</span>;
}
function SectionTitle({ title, subtitle, action }) {
  return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

function Overview({ project, scope, phaseList, deliverables, planMilestones, workItems, onNavigate }) {
  const status = project.status || "Not Started";
  const isActive = ["Active", "In Progress"].includes(status);
  const isOnHold = status === "On Hold";
  const isCompleted = status === "Completed";
  const executableItems = workItems.filter(item => item.type !== "Epic");
  const totalTasks = executableItems.length;
  const completedTasks = executableItems.filter(item => item.status === "Done").length;
  const inProgressTasks = executableItems.filter(item => item.status === "In progress").length;
  const pendingTasks = executableItems.filter(item => item.status !== "Done" && item.status !== "In progress").length;
  const progress = totalTasks ? Math.round(completedTasks / totalTasks * 100) : 0;
  const planned = scope.length + phaseList.length + deliverables.length + planMilestones.length > 0;
  const dateLabel = value => value && value !== "Not set" ? value : "Not set";
  const statusTone = isCompleted ? "green" : isOnHold ? "orange" : isActive ? "blue" : "gray";
  const upcomingMilestones = planMilestones.filter(m => m.status !== "Completed");
  const completedMilestones = planMilestones.filter(m => m.status === "Completed");
  return <>
    <div className="welcome-row"><div><div className="eyebrow">PROJECT OVERVIEW</div><h1>{project.name}</h1><p>{project.description || "Project summary, planning context and delivery status."}</p></div><Badge tone={statusTone}>{status}</Badge></div>
    <section className="panel overview-summary-panel">
      <SectionTitle title="Project summary" subtitle="Core information captured during project creation."/>
      <div className="detail-grid">
        <div><span>Client</span><strong>{project.client || "Not specified"}</strong></div>
        <div><span>Project manager</span><strong>{project.owner || "Not assigned"}</strong></div>
        <div><span>Start date</span><strong>{dateLabel(project.start)}</strong></div>
        <div><span>Target end date</span><strong>{dateLabel(project.end)}</strong></div>
      </div>
      {project.businessNeed && <div className="overview-purpose"><span>Business need</span><p>{project.businessNeed}</p></div>}
      {project.objectives?.length > 0 && <div className="overview-purpose"><span>Objectives</span><ul>{project.objectives.map((item,i)=><li key={i}>{item}</li>)}</ul></div>}
      {project.outcomes?.length > 0 && <div className="overview-purpose"><span>Expected outcomes</span><ul>{project.outcomes.map((item,i)=><li key={i}>{item}</li>)}</ul></div>}
      {project.team?.length > 0 && <div className="overview-purpose"><span>Assigned team</span><p>{project.team.join(", ")}</p></div>}
    </section>
    {isOnHold && project.holdReason && <div className="overview-hold-note"><strong>Hold reason</strong><p>{project.holdReason}</p></div>}
    <div className="metric-grid overview-metrics">
      <div className="metric-card"><div className="metric-head">Execution progress</div><div className="metric-value">{progress}%</div><Progress value={progress}/><div className="metric-foot">{totalTasks ? "Calculated from completed work items" : "Execution has not been recorded yet"}</div></div>
      {totalTasks > 0 && <div className="metric-card"><div className="metric-head">Completed tasks</div><div className="metric-value">{completedTasks}</div><div className="metric-foot">Of {totalTasks} trackable work items</div></div>}
      {totalTasks > 0 && <div className="metric-card"><div className="metric-head">In progress</div><div className="metric-value">{inProgressTasks}</div><div className="metric-foot">Currently being worked on</div></div>}
      {totalTasks > 0 && <div className="metric-card"><div className="metric-head">Pending tasks</div><div className="metric-value">{pendingTasks}</div><div className="metric-foot">Not yet completed</div></div>}
    </div>
    {!isActive && !isOnHold && !isCompleted && <section className="panel overview-next-step">
      <div className="placeholder-icon"><Target size={22}/></div><div><h2>{planned ? "Your project plan is taking shape" : "Ready to start planning?"}</h2><p>{planned ? "Planning details are visible below. Add more structure when you are ready; planning activity does not count as execution progress." : "This project has been created but execution has not started. Add scope, phases, deliverables or milestones when you are ready."}</p><button className="button primary" onClick={()=>onNavigate("plan")}>Open project plan <ArrowUpRight size={14}/></button></div>
    </section>}
    {isOnHold && <section className="panel overview-next-step"><div className="placeholder-icon"><Clock3 size={22}/></div><div><h2>Project is on hold</h2><p>Execution is paused. Review outstanding work and the recorded hold reason before resuming.</p><button className="button secondary" onClick={()=>onNavigate("work")}>Review outstanding work</button></div></section>}
    {(scope.length>0 || phaseList.length>0 || deliverables.length>0 || planMilestones.length>0) && <div className="content-grid">
      {scope.length>0 && <section className="panel"><SectionTitle title="Project scope" subtitle="Scope captured in Plan" action={<button className="text-button" onClick={()=>onNavigate("plan")}>View plan <ArrowUpRight size={14}/></button>}/><div className="overview-compact-list">{scope.slice(0,5).map(item=><div key={item.id}><span>{item.name}</span><Badge tone={item.type==="In scope"?"green":"gray"}>{item.type}</Badge></div>)}</div></section>}
      {phaseList.length>0 && <section className="panel"><SectionTitle title="Planned phases" subtitle="Planning structure, not execution progress" action={<button className="text-button" onClick={()=>onNavigate("plan")}>View plan <ArrowUpRight size={14}/></button>}/><div className="overview-compact-list">{phaseList.slice(0,5).map(phase=><div key={phase.id}><span>{phase.name}</span><small>{phase.start || "Dates not set"} – {phase.end || "Not set"}</small></div>)}</div></section>}
      {deliverables.length>0 && <section className="panel"><SectionTitle title="Deliverables" action={<button className="text-button" onClick={()=>onNavigate("plan")}>View plan <ArrowUpRight size={14}/></button>}/><div className="overview-compact-list">{deliverables.slice(0,5).map(item=><div key={item.id}><span>{item.name}</span><Badge tone={item.status==="Accepted"?"green":item.status==="In progress"?"blue":"gray"}>{item.status}</Badge></div>)}</div></section>}
      {planMilestones.length>0 && <section className="panel"><SectionTitle title="Milestones" subtitle="Planned checkpoints" action={<button className="text-button" onClick={()=>onNavigate("plan")}>View plan <ArrowUpRight size={14}/></button>}/><div className="overview-compact-list">{planMilestones.slice(0,5).map(item=><div key={item.id}><span>{item.name}</span><small>{item.date}</small></div>)}</div></section>}
    </div>}
    {totalTasks>0 && <section className="panel"><SectionTitle title={isCompleted ? "Final delivery summary" : "Execution summary"} subtitle="Based on actual work item records" action={<button className="text-button" onClick={()=>onNavigate("work")}>Open work <ArrowUpRight size={14}/></button>}/><div className="overview-compact-list"><div><span>Completed</span><strong>{completedTasks}</strong></div><div><span>In progress</span><strong>{inProgressTasks}</strong></div><div><span>Pending</span><strong>{pendingTasks}</strong></div></div></section>}
    {isCompleted && <section className="panel"><SectionTitle title="Project closure" subtitle="Closure information available in the project workspace."/><p className="description">This project is marked Completed. Review accepted deliverables, completed milestones and available handover documentation in Plan and Docs.</p><button className="button secondary" onClick={()=>onNavigate("docs")}>Review handover documents</button></section>}
    {isActive && totalTasks===0 && <section className="panel"><SectionTitle title="Execution data not available"/><p className="description">The project is marked active, but no trackable work items have been recorded. Add and update work items in Work to calculate execution progress.</p><button className="button primary" onClick={()=>onNavigate("work")}>Open work management</button></section>}
  </>;
}

const initialScope = [
  { id: 1, name: "Customer registration", type: "In scope", phase: "Discovery" },
  { id: 2, name: "Customer authentication", type: "In scope", phase: "Development" },
  { id: 3, name: "Service request submission", type: "In scope", phase: "Development" },
  { id: 4, name: "Service request tracking", type: "In scope", phase: "Testing" },
  { id: 5, name: "Customer profile management", type: "In scope", phase: "UX Design" },
  { id: 6, name: "Mobile application", type: "Out of scope", phase: "Unassigned" },
  { id: 7, name: "AI-powered support chatbot", type: "Out of scope", phase: "Unassigned" },
];
const initialPlanPhases = [
  { id: 1, name: "Discovery", start: "2027-01-04", end: "2027-01-31", owner: "Sarah Johnson", depends: "None" },
  { id: 2, name: "UX Design", start: "2027-02-01", end: "2027-02-28", owner: "Emily Davis", depends: "Discovery" },
  { id: 3, name: "Development", start: "2027-03-01", end: "2027-05-15", owner: "Michael Chen", depends: "UX Design" },
  { id: 4, name: "Testing", start: "2027-05-16", end: "2027-06-20", owner: "James Wilson", depends: "Development" },
  { id: 5, name: "Deployment", start: "2027-06-21", end: "2027-06-30", owner: "Sarah Johnson", depends: "Testing" },
];
const initialDeliverables = [
  { id: 1, name: "Requirements Specification", phase: "Discovery", due: "2027-01-31", status: "Accepted" },
  { id: 2, name: "Approved UX Prototype", phase: "UX Design", due: "2027-02-28", status: "Accepted" },
  { id: 3, name: "Customer Self-Service Portal", phase: "Development", due: "2027-05-15", status: "In progress" },
  { id: 4, name: "UAT Sign-off", phase: "Testing", due: "2027-06-20", status: "Not started" },
  { id: 5, name: "Production Release & Handover", phase: "Deployment", due: "2027-06-30", status: "Not started" },
];
const initialPlanMilestones = [
  { id: 1, name: "Requirements Approved", phase: "Discovery", date: "2027-01-31", visibility: "Internal", deliverable: "Requirements Specification" },
  { id: 2, name: "UX Design Sign-off", phase: "UX Design", date: "2027-02-28", visibility: "Both", deliverable: "Approved UX Prototype" },
  { id: 3, name: "Development Complete", phase: "Development", date: "2027-05-15", visibility: "Internal", deliverable: "Customer Self-Service Portal" },
  { id: 4, name: "Client UAT Approval", phase: "Testing", date: "2027-06-20", visibility: "External", deliverable: "UAT Sign-off" },
  { id: 5, name: "Production Launch", phase: "Deployment", date: "2027-06-30", visibility: "Both", deliverable: "Production Release & Handover" },
];

function PlanWorkspace({ scope, setScope, phaseList, setPhaseList, deliverables, setDeliverables, planMilestones, setPlanMilestones }) {
  const [section, setSection] = useState("Scope");
  const [newName, setNewName] = useState("");
  const [newPhase, setNewPhase] = useState("Unassigned");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [timelineMode, setTimelineMode] = useState("Phases");
  const sections = ["Scope", "Phases", "Deliverables", "Milestones", "Timeline", "Estimates", "Baseline"];
  const phaseNames = phaseList.map(p => p.name);
  const startAdd = () => { setNewName(""); setShowForm(true); setEditingId(null); setNotice(""); };
  const addItem = () => {
    if (!newName.trim()) { setNotice("Enter a name before saving."); return; }
    const id = Date.now();
    if (section === "Scope") setScope([...scope, {id, name:newName.trim(), type:"In scope", phase:newPhase}]);
    if (section === "Phases") setPhaseList([...phaseList, {id, name:newName.trim(), start:"2026-10-01", end:"2026-10-15", owner:"Unassigned", depends:"None"}]);
    if (section === "Deliverables") setDeliverables([...deliverables, {id, name:newName.trim(), phase:newPhase, due:"2026-10-15", status:"Not started"}]);
    if (section === "Milestones") setPlanMilestones([...planMilestones, {id, name:newName.trim(), phase:newPhase, date:"2026-10-15", visibility:"Internal", deliverable:"None"}]);
    setShowForm(false); setNotice("Item added to this plan.");
  };
  const removeItem = (kind, id) => {
    if (kind === "scope") setScope(scope.filter(x=>x.id!==id));
    if (kind === "phase") setPhaseList(phaseList.filter(x=>x.id!==id));
    if (kind === "deliverable") setDeliverables(deliverables.filter(x=>x.id!==id));
    if (kind === "milestone") setPlanMilestones(planMilestones.filter(x=>x.id!==id));
  };
  const updateScopePhase = (id, phase) => setScope(scope.map(x=>x.id===id?{...x,phase}:x));
  const updateDeliverablePhase = (id, phase) => setDeliverables(deliverables.map(x=>x.id===id?{...x,phase}:x));
  const updateMilestonePhase = (id, phase) => setPlanMilestones(planMilestones.map(x=>x.id===id?{...x,phase}:x));
  const actionLabel = section === "Phases" ? "Add phase" : section === "Deliverables" ? "Add deliverable" : section === "Milestones" ? "Add milestone" : "Add scope item";
  return <div className="plan-workspace">
    <div className="plan-heading"><div><div className="eyebrow">PROJECT PLANNING</div><h1>Project plan</h1><p>Define what the project will deliver and how the work is organized.</p></div><button className="button primary" onClick={startAdd}><Plus size={15}/>{actionLabel}</button></div>
    <div className="plan-summary">
      <div><span>Scope items</span><strong>{scope.length}</strong><small>{scope.filter(x=>x.type==="In scope").length} in scope</small></div>
      <div><span>Phases</span><strong>{phaseList.length}</strong><small>Optional & customizable</small></div>
      <div><span>Deliverables</span><strong>{deliverables.length}</strong><small>{deliverables.filter(x=>x.status==="Accepted").length} accepted</small></div>
      <div><span>Milestones</span><strong>{planMilestones.length}</strong><small>Project checkpoints</small></div>
    </div>
    <nav className="plan-nav">{sections.map(s=><button key={s} className={section===s?"active":""} onClick={()=>{setSection(s);setShowForm(false);setNotice("");}}>{s}</button>)}</nav>
    {notice && <div className="plan-notice"><CheckCircle2 size={15}/>{notice}</div>}
    {showForm && <div className="plan-add-form"><div><strong>{actionLabel}</strong><span>New information will be added to this project plan.</span></div><input autoFocus value={newName} onChange={e=>setNewName(e.target.value)} placeholder={section==="Phases"?"e.g. Research, rollout, or a custom phase":section==="Milestones"?"Milestone name":section==="Deliverables"?"Deliverable name":"Describe a scope item"}/>{["Scope","Deliverables","Milestones"].includes(section) && <select value={newPhase} onChange={e=>setNewPhase(e.target.value)}><option>Unassigned</option>{phaseNames.map(p=><option key={p}>{p}</option>)}</select>}<button className="button primary" onClick={addItem}>Save</button><button className="button secondary" onClick={()=>setShowForm(false)}>Cancel</button></div>}
    {section==="Scope" && <div className="panel plan-panel"><SectionTitle title="Project scope" subtitle="One authoritative view of what is included and excluded from this project." action={<Badge tone="blue">Project-level scope</Badge>}/><div className="scope-callout"><strong>Define the project boundary</strong><span>Capture outcomes and work that the project is responsible for. Allocate scope to phases when useful; allocation is not mandatory.</span></div><div className="plan-table-wrap"><table className="plan-table"><thead><tr><th>Scope item</th><th>Classification</th><th>Assigned phase</th><th></th></tr></thead><tbody>{scope.map(item=><tr key={item.id}><td><strong>{item.name}</strong></td><td><Badge tone={item.type==="In scope"?"green":"gray"}>{item.type}</Badge></td><td><select value={item.phase} onChange={e=>updateScopePhase(item.id,e.target.value)}><option>Unassigned</option>{phaseNames.map(p=><option key={p}>{p}</option>)}</select></td><td><button className="row-remove" onClick={()=>removeItem("scope",item.id)}>Remove</button></td></tr>)}</tbody></table></div><div className="plan-footnote">Scope can remain unallocated or be distributed across multiple phases. Phase changes do not rewrite the project scope.</div></div>}
    {section==="Phases" && <div className="panel plan-panel"><SectionTitle title="Project phases" subtitle="Create the delivery structure that fits this project. No fixed methodology is imposed." action={<Badge tone="gray">Optional structure</Badge>}/><div className="scope-callout"><strong>Phases describe how delivery is organized</strong><span>A phase may represent a period, workstream, release, or stage. Phases can overlap, run in parallel, or have no dependency.</span></div><div className="phase-cards">{phaseList.map((p,i)=><div className="phase-card" key={p.id}><div className="phase-card-index">{String(i+1).padStart(2,"0")}</div><div className="phase-card-content"><strong>{p.name}</strong><span>{p.start} – {p.end} · Owner: {p.owner}</span><div className="phase-dependency">Depends on: {p.depends}</div></div><Badge tone="blue">Phase</Badge><button className="row-remove" onClick={()=>removeItem("phase",p.id)}>Remove</button></div>)}</div><div className="plan-footnote">You can create zero, one, or many phases. Reordering, parallel scheduling, and dependencies are supported planning concepts; phases are not mandatory gates.</div></div>}
    {section==="Deliverables" && <div className="panel plan-panel"><SectionTitle title="Deliverables" subtitle="Tangible outputs or outcomes produced by the project or a phase."/><div className="plan-table-wrap"><table className="plan-table"><thead><tr><th>Deliverable</th><th>Phase</th><th>Target date</th><th>Status</th><th></th></tr></thead><tbody>{deliverables.map(d=><tr key={d.id}><td><strong>{d.name}</strong></td><td><select value={d.phase} onChange={e=>updateDeliverablePhase(d.id,e.target.value)}><option>Unassigned</option>{phaseNames.map(p=><option key={p}>{p}</option>)}</select></td><td>{d.due}</td><td><Badge tone={d.status==="Accepted"?"green":d.status==="In progress"?"blue":"gray"}>{d.status}</Badge></td><td><button className="row-remove" onClick={()=>removeItem("deliverable",d.id)}>Remove</button></td></tr>)}</tbody></table></div><div className="relationship-note"><strong>Relationship</strong><span>A deliverable belongs to the project and may optionally be associated with a phase. One phase can produce multiple deliverables.</span></div></div>}
    {section==="Milestones" && <div className="panel plan-panel"><SectionTitle title="Milestones" subtitle="Important checkpoints used to mark decisions, approvals, or significant events."/><div className="plan-table-wrap"><table className="plan-table"><thead><tr><th>Milestone</th><th>Related phase</th><th>Target date</th><th>Visibility</th><th>Related deliverable</th><th></th></tr></thead><tbody>{planMilestones.map(m=><tr key={m.id}><td><strong>{m.name}</strong></td><td><select value={m.phase} onChange={e=>updateMilestonePhase(m.id,e.target.value)}><option>Unassigned</option>{phaseNames.map(p=><option key={p}>{p}</option>)}</select></td><td>{m.date}</td><td><Badge tone={m.visibility==="External"?"orange":m.visibility==="Both"?"blue":"gray"}>{m.visibility}</Badge></td><td>{m.deliverable}</td><td><button className="row-remove" onClick={()=>removeItem("milestone",m.id)}>Remove</button></td></tr>)}</tbody></table></div><div className="relationship-note"><strong>Relationship</strong><span>Milestones can exist at project level or be linked to a phase and a deliverable. Internal/external visibility is independent of phase ownership.</span></div></div>}
    {section==="Timeline" && <div className="panel plan-panel"><SectionTitle title="Timeline & dependencies" subtitle="View the planned sequence and overlapping periods across phases." action={<div className="view-toggle"><button className={timelineMode==="Phases"?"chosen":""} onClick={()=>setTimelineMode("Phases")}>Phases</button><button className={timelineMode==="Milestones"?"chosen":""} onClick={()=>setTimelineMode("Milestones")}>Milestones</button></div>}/><div className="timeline-scale"><span>Project timeline</span><span>Feb – Sep 2026</span></div>{timelineMode==="Phases"?phaseList.map((p,i)=><div className="timeline-row" key={p.id}><div><strong>{p.name}</strong><span>{p.start} – {p.end}</span></div><div className="timeline-track"><span style={{left:`${i*13}%`,width:`${Math.max(18,38-i*3)}%`}}/></div></div>):planMilestones.map(m=><div className="timeline-row" key={m.id}><div><strong>{m.name}</strong><span>{m.date} · {m.phase}</span></div><div className="timeline-track milestone-track"><i/></div></div>)}<div className="plan-footnote">Dependencies are optional relationships, not automatic sequential rules. Overlapping phases and project-level milestones are valid.</div></div>}
    {section==="Estimates" && <div className="panel plan-panel"><SectionTitle title="Effort & budget estimates" subtitle="Estimate the resources and costs required to deliver the agreed scope."/><div className="estimate-grid"><div><span>Estimated effort</span><strong>— hours</strong><small>Not estimated yet</small></div><div><span>Estimated labor cost</span><strong>—</strong><small>Requires team cost rates</small></div><div><span>Other project costs</span><strong>—</strong><small>Not estimated yet</small></div><div><span>Total estimated budget</span><strong>—</strong><small>Calculated from estimates</small></div></div><div className="scope-callout"><strong>Estimate progressively</strong><span>Effort can be estimated at project, phase, deliverable, or work-item level as detail becomes available. Labor cost depends on assigned people, their cost rates, and planned effort.</span></div></div>}
    {section==="Baseline" && <div className="panel plan-panel"><SectionTitle title="Project baseline" subtitle="Capture an approved reference plan to compare against actual delivery."/><div className="baseline-empty"><div className="placeholder-icon"><CalendarRange size={23}/></div><h3>No baseline created</h3><p>A baseline snapshots the agreed scope, dates, milestones, and estimates. Create one after the plan has been reviewed and approved.</p><button className="button primary" onClick={()=>setNotice("Baseline creation will be enabled when scope, dates, and estimates are ready.")}>Create baseline</button></div></div>}
  </div>;
}


const initialWorkItems = [
  {id:"NEX-101",title:"Customer account experience",type:"Epic",status:"In progress",priority:"High",assignee:"Olivia Rhye",sprint:"Sprint 2",points:13,parent:"—",blocked:false},
  {id:"NEX-102",title:"Build sign-up and login screens",type:"Story",status:"Done",priority:"High",assignee:"Phoenix Baker",sprint:"Sprint 1",points:5,parent:"NEX-101",blocked:false},
  {id:"NEX-103",title:"Implement email verification",type:"Task",status:"In progress",priority:"Medium",assignee:"Lana Steiner",sprint:"Sprint 2",points:3,parent:"NEX-102",blocked:false},
  {id:"NEX-104",title:"Add password reset flow",type:"Story",status:"To do",priority:"Medium",assignee:"Demi Wilkinson",sprint:"Sprint 2",points:5,parent:"NEX-101",blocked:false},
  {id:"NEX-105",title:"Product catalogue API",type:"Story",status:"In progress",priority:"High",assignee:"Lana Steiner",sprint:"Sprint 2",points:8,parent:"—",blocked:true},
  {id:"NEX-106",title:"Create product listing components",type:"Task",status:"To do",priority:"Low",assignee:"Phoenix Baker",sprint:"Backlog",points:3,parent:"NEX-105",blocked:false},
  {id:"NEX-107",title:"Checkout validation rules",type:"Task",status:"To do",priority:"Medium",assignee:"Unassigned",sprint:"Backlog",points:2,parent:"—",blocked:false},
];
const initialSprints = [
  {id:1,name:"Sprint 1",goal:"Complete core account experience and design handoff.",start:"2026-06-01",end:"2026-06-14",status:"Completed",capacity:24},
  {id:2,name:"Sprint 2",goal:"Deliver account flows and catalogue foundations.",start:"2026-06-15",end:"2026-06-28",status:"Active",capacity:32},
  {id:3,name:"Sprint 3",goal:"Complete checkout and prepare integration testing.",start:"2026-06-29",end:"2026-07-12",status:"Planned",capacity:30},
];
function WorkWorkspace({ items, setItems, sprints, setSprints }) {
  const [view,setView]=useState("Backlog");

  const [selectedSprint,setSelectedSprint]=useState(2);
  const [filter,setFilter]=useState("All");
  const [query,setQuery]=useState("");
  const [showForm,setShowForm]=useState(false);
  const [title,setTitle]=useState("");
  const [type,setType]=useState("Task");
  const [priority,setPriority]=useState("Medium");
  const [assignee,setAssignee]=useState("Unassigned");
  const [sprint,setSprint]=useState("Backlog");
  const [points,setPoints]=useState("3");
  const [notice,setNotice]=useState("");
  const [sprintName,setSprintName]=useState("");
  const [sprintGoal,setSprintGoal]=useState("");
  const [showSprintForm,setShowSprintForm]=useState(false);
  const [detailId,setDetailId]=useState(null);
  const activeSprint=sprints.find(s=>s.id===selectedSprint);
  const filtered=items.filter(i=>(filter==="All"||i.status===filter)&&(i.title.toLowerCase().includes(query.toLowerCase())||i.id.toLowerCase().includes(query.toLowerCase())));
  const addWorkItem=()=>{
    if(!title.trim()){setNotice("Add a work item title before saving.");return;}
    const nextNum=Math.max(100,...items.map(i=>Number(i.id.split("-")[1])||0))+1;
    setItems([...items,{id:`NEX-${nextNum}`,title:title.trim(),type,status:"To do",priority,assignee,sprint,points:Math.max(0,Number(points)||0),parent:"—",blocked:false}]);
    setTitle("");setShowForm(false);setNotice("Work item added to the backlog.");
  };
  const updateItem=(id,patch)=>setItems(items.map(i=>i.id===id?{...i,...patch}:i));
  const addSprint=()=>{
    if(!sprintName.trim()){setNotice("Enter a sprint name.");return;}
    const id=Math.max(0,...sprints.map(s=>s.id))+1;
    setSprints([...sprints,{id,name:sprintName.trim(),goal:sprintGoal||"Sprint goal not set.",start:"2026-07-13",end:"2026-07-26",status:"Planned",capacity:30}]);
    setSprintName("");setSprintGoal("");setShowSprintForm(false);setNotice("Sprint created.");
  };
  const startSprint=(id)=>{setSprints(sprints.map(s=>s.id===id?{...s,status:"Active"}:s));setSelectedSprint(id);setView("Sprint detail");setNotice("Sprint started.");};
  const finishSprint=(id)=>{setSprints(sprints.map(s=>s.id===id?{...s,status:"Completed"}:s));setNotice("Sprint marked complete. Review unfinished items and move them to a future sprint or backlog.");};
  const sprintItems=items.filter(i=>i.sprint===activeSprint?.name);
  const donePoints=sprintItems.filter(i=>i.status==="Done").reduce((n,i)=>n+i.points,0);
  const plannedPoints=sprintItems.reduce((n,i)=>n+i.points,0);
  const workTable=(rows)=> <div className="work-table-wrap"><table className="work-table"><thead><tr><th>Work item</th><th>Type</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Sprint</th><th>Pts</th></tr></thead><tbody>{rows.map(i=><tr key={i.id} onClick={()=>setDetailId(i.id)}><td><span className="work-id">{i.id}</span><strong>{i.title}</strong>{i.blocked&&<Badge tone="orange">Blocked</Badge>}</td><td><Badge tone={i.type==="Epic"?"purple":i.type==="Story"?"blue":"gray"}>{i.type}</Badge></td><td><select value={i.status} onClick={e=>e.stopPropagation()} onChange={e=>updateItem(i.id,{status:e.target.value})}><option>To do</option><option>In progress</option><option>Done</option></select></td><td><Badge tone={i.priority==="High"?"orange":"gray"}>{i.priority}</Badge></td><td>{i.assignee}</td><td>{i.sprint}</td><td>{i.points}</td></tr>)}</tbody></table></div>;
  const lanes=["To do","In progress","Done"];
  const selectedItem=items.find(i=>i.id===detailId);
  return <div className="work-workspace">
    <div className="work-heading"><div><div className="eyebrow">DELIVERY EXECUTION</div><h1>Work management</h1><p>Organize the backlog, coordinate delivery and track sprint progress.</p></div><button className="button primary" onClick={()=>{setShowForm(!showForm);setNotice("");}}><Plus size={15}/> Create work item</button></div>
    <div className="work-metrics"><div><span>Total work items</span><strong>{items.length}</strong><small>Across project backlog</small></div><div><span>In progress</span><strong>{items.filter(i=>i.status==="In progress").length}</strong><small>Currently being worked on</small></div><div><span>Blocked</span><strong>{items.filter(i=>i.blocked).length}</strong><small>Needs attention</small></div><div><span>Active sprint</span><strong>{sprints.filter(s=>s.status==="Active").length}</strong><small>Current execution cycle</small></div></div>
    <nav className="work-nav">{["Backlog","Board","Sprints","Sprint detail"].map(v=><button key={v} className={view===v?"active":""} onClick={()=>{setView(v);setNotice("");}}>{v}</button>)}</nav>
    {notice&&<div className="plan-notice"><CheckCircle2 size={15}/>{notice}</div>}
    {showForm&&<div className="work-form"><div className="work-form-title"><strong>Create work item</strong><span>Choose a type, owner and sprint. Epic, Story and Task are the supported work item types.</span></div><div className="work-form-grid"><label>Title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to be done?"/></label><label>Type<select value={type} onChange={e=>setType(e.target.value)}><option>Epic</option><option>Story</option><option>Task</option></select></label><label>Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Assignee<select value={assignee} onChange={e=>setAssignee(e.target.value)}><option>Unassigned</option><option>Olivia Rhye</option><option>Phoenix Baker</option><option>Lana Steiner</option><option>Demi Wilkinson</option></select></label><label>Sprint<select value={sprint} onChange={e=>setSprint(e.target.value)}><option>Backlog</option>{sprints.map(s=><option key={s.id}>{s.name}</option>)}</select></label><label>Story points<input type="number" min="0" value={points} onChange={e=>setPoints(e.target.value)}/></label></div><div className="work-form-actions"><button className="button secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="button primary" onClick={addWorkItem}>Save work item</button></div></div>}
    {view==="Backlog"&&<div className="panel work-panel"><SectionTitle title="Project backlog" subtitle="Prioritize and prepare work before assigning it to a sprint." action={<Badge tone="gray">{filtered.length} items</Badge>}/><div className="work-toolbar"><div className="work-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search work items"/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>To do</option><option>In progress</option><option>Done</option></select></div>{workTable(filtered)}<div className="work-footnote">Select a row to inspect its details. Status can be updated inline. Sample items are local to this prototype.</div></div>}
    {view==="Board"&&<div className="board-wrap">{lanes.map(lane=><div className="board-lane" key={lane}><div className="board-lane-head"><strong>{lane}</strong><Badge tone={lane==="Done"?"green":"gray"}>{items.filter(i=>i.status===lane).length}</Badge></div>{items.filter(i=>i.status===lane).map(i=><div className="board-card" key={i.id} onClick={()=>setDetailId(i.id)}><div className="board-card-top"><span>{i.id}</span><Badge tone={i.type==="Epic"?"purple":i.type==="Story"?"blue":"gray"}>{i.type}</Badge></div><strong>{i.title}</strong><div className="board-card-bottom"><Avatar initials={i.assignee==="Olivia Rhye"?"OR":i.assignee==="Phoenix Baker"?"PB":i.assignee==="Lana Steiner"?"LS":i.assignee==="Demi Wilkinson"?"DW":"?"}/><span>{i.assignee}</span><span className="board-points">{i.points} pts</span></div><label className="board-move" onClick={e=>e.stopPropagation()}>Move to<select value={i.status} onChange={e=>updateItem(i.id,{status:e.target.value})}><option>To do</option><option>In progress</option><option>Done</option></select></label></div>)}</div>)}</div>}
    {view==="Sprints"&&<div className="panel work-panel"><SectionTitle title="Sprint planning" subtitle="Plan timeboxed iterations, set a goal and balance committed work against capacity." action={<button className="button primary" onClick={()=>setShowSprintForm(!showSprintForm)}><Plus size={14}/> Create sprint</button>}/>{showSprintForm&&<div className="sprint-create"><label>Sprint name<input value={sprintName} onChange={e=>setSprintName(e.target.value)} placeholder="e.g. Sprint 4"/></label><label>Sprint goal<input value={sprintGoal} onChange={e=>setSprintGoal(e.target.value)} placeholder="What outcome should this sprint achieve?"/></label><button className="button primary" onClick={addSprint}>Save sprint</button></div>}<div className="sprint-list">{sprints.map(s=>{const assigned=items.filter(i=>i.sprint===s.name);const points=assigned.reduce((n,i)=>n+i.points,0);return <div className="sprint-card" key={s.id}><div className="sprint-card-main"><div className="sprint-card-title"><strong>{s.name}</strong><Badge tone={s.status==="Active"?"green":s.status==="Completed"?"gray":"blue"}>{s.status}</Badge></div><p>{s.goal}</p><span>{s.start} – {s.end}</span><div className="sprint-capacity"><div><span>Planned points</span><strong>{points} / {s.capacity}</strong></div><Progress value={Math.min(100,s.capacity?points/s.capacity*100:0)} color={points>s.capacity?"orange":"blue"}/><small>{points>s.capacity?"Over capacity":`${Math.max(0,s.capacity-points)} points capacity remaining`}</small></div></div><div className="sprint-card-side"><strong>{assigned.length}</strong><span>work items</span><button className="text-button" onClick={()=>{setSelectedSprint(s.id);setView("Sprint detail");}}>View sprint <ArrowUpRight size={13}/></button>{s.status==="Planned"&&<button className="button primary" onClick={()=>startSprint(s.id)}>Start sprint</button>}{s.status==="Active"&&<button className="button secondary" onClick={()=>{setSelectedSprint(s.id);finishSprint(s.id);}}>Complete sprint</button>}</div></div>})}</div></div>}
    {view==="Sprint detail"&&<div className="panel work-panel"><div className="sprint-detail-head"><div><div className="eyebrow">SPRINT EXECUTION</div><h2>{activeSprint?.name||"Select a sprint"}</h2><p>{activeSprint?.goal||"Choose a sprint from Sprint planning."}</p></div><select value={selectedSprint} onChange={e=>setSelectedSprint(Number(e.target.value))}>{sprints.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div>{activeSprint&&<><div className="sprint-detail-stats"><div><span>Dates</span><strong>{activeSprint.start} – {activeSprint.end}</strong></div><div><span>Committed points</span><strong>{plannedPoints} / {activeSprint.capacity}</strong></div><div><span>Completed points</span><strong>{donePoints}</strong></div><div><span>Remaining items</span><strong>{sprintItems.filter(i=>i.status!=="Done").length}</strong></div></div><div className="sprint-burndown-note"><Activity size={17}/><div><strong>Sprint progress</strong><Progress value={plannedPoints?donePoints/plannedPoints*100:0}/><span>{plannedPoints?Math.round(donePoints/plannedPoints*100):0}% of committed story points completed. A day-by-day burndown chart requires dated sprint activity.</span></div></div><SectionTitle title="Sprint work items" subtitle="Update item status as work progresses."/><div className="work-table-wrap"><table className="work-table"><thead><tr><th>Work item</th><th>Type</th><th>Status</th><th>Assignee</th><th>Points</th></tr></thead><tbody>{sprintItems.map(i=><tr key={i.id}><td><span className="work-id">{i.id}</span><strong>{i.title}</strong></td><td>{i.type}</td><td><select value={i.status} onChange={e=>updateItem(i.id,{status:e.target.value})}><option>To do</option><option>In progress</option><option>Done</option></select></td><td>{i.assignee}</td><td>{i.points}</td></tr>)}</tbody></table></div>{activeSprint.status==="Active"&&<button className="button secondary sprint-complete" onClick={()=>finishSprint(activeSprint.id)}>Complete sprint</button>}</>}</div>}
    {selectedItem&&<div className="work-detail-backdrop" onClick={()=>setDetailId(null)}><div className="work-detail-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span>{selectedItem.id}</span><h2>{selectedItem.title}</h2></div><button className="icon-button" onClick={()=>setDetailId(null)}>×</button></div><div className="drawer-fields"><label>Type<select value={selectedItem.type} onChange={e=>updateItem(selectedItem.id,{type:e.target.value})}><option>Epic</option><option>Story</option><option>Task</option></select></label><label>Status<select value={selectedItem.status} onChange={e=>updateItem(selectedItem.id,{status:e.target.value})}><option>To do</option><option>In progress</option><option>Done</option></select></label><label>Priority<select value={selectedItem.priority} onChange={e=>updateItem(selectedItem.id,{priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Assignee<select value={selectedItem.assignee} onChange={e=>updateItem(selectedItem.id,{assignee:e.target.value})}><option>Unassigned</option><option>Olivia Rhye</option><option>Phoenix Baker</option><option>Lana Steiner</option><option>Demi Wilkinson</option></select></label><label>Sprint<select value={selectedItem.sprint} onChange={e=>updateItem(selectedItem.id,{sprint:e.target.value})}><option>Backlog</option>{sprints.map(s=><option key={s.id}>{s.name}</option>)}</select></label><label>Story points<input type="number" min="0" value={selectedItem.points} onChange={e=>updateItem(selectedItem.id,{points:Math.max(0,Number(e.target.value)||0)})}/></label></div><div className="drawer-related"><strong>Relationships</strong><span>Parent item: {selectedItem.parent}</span><span>{selectedItem.blocked?"This item is marked as blocked.":"No blocker recorded."}</span><span>Dependencies and parent-child editing will be connected in the integration pass.</span></div><button className="button secondary drawer-close" onClick={()=>setDetailId(null)}>Close details</button></div></div>}
  </div>;
}


function TeamWorkspace(){const [people,setPeople]=useState([{id:1,name:"Olivia Rhye",role:"Project Manager",allocation:82,rate:45},{id:2,name:"Phoenix Baker",role:"Product Designer",allocation:74,rate:38},{id:3,name:"Lana Steiner",role:"Software Engineer",allocation:96,rate:52},{id:4,name:"Demi Wilkinson",role:"QA Engineer",allocation:61,rate:34}]);const [name,setName]=useState("");const [role,setRole]=useState("Contributor");const [show,setShow]=useState(false);const add=()=>{if(name.trim()){setPeople([...people,{id:Date.now(),name,role,allocation:50,rate:35}]);setName("");setShow(false);}};return <div className="module-workspace"><div className="module-heading"><div><div className="eyebrow">PROJECT RESOURCES</div><h1>Team</h1><p>Manage project members, responsibilities, capacity and labor cost.</p></div><button className="button primary" onClick={()=>setShow(!show)}><Plus size={15}/> Add member</button></div><div className="module-kpis"><div><span>Members</span><strong>{people.length}</strong><small>Project team</small></div><div><span>Allocated hours / week</span><strong>{Math.round(people.reduce((n,p)=>n+40*p.allocation/100,0))}h</strong><small>Of {people.length*40}h capacity</small></div><div><span>Average allocation</span><strong>{Math.round(people.reduce((n,p)=>n+p.allocation,0)/people.length)}%</strong><small>Team utilization</small></div><div><span>Weekly planned labor cost</span><strong>{"USD "+people.reduce((n,p)=>n+40*p.allocation/100*p.rate,0).toLocaleString()}</strong><small>Based on employee hourly rates</small></div></div>{show&&<div className="module-form"><strong>Add project member</strong><div className="module-form-grid"><label>Name<input value={name} onChange={e=>setName(e.target.value)}/></label><label>Role<select value={role} onChange={e=>setRole(e.target.value)}><option>Contributor</option><option>Project Manager</option><option>Reviewer</option><option>Approver</option><option>Stakeholder</option></select></label></div><div className="module-form-actions"><button className="button secondary" onClick={()=>setShow(false)}>Cancel</button><button className="button primary" onClick={add}>Add member</button></div></div>}<section className="panel module-panel"><h2>Project members and allocation</h2><div className="module-table-wrap"><table className="module-table"><thead><tr><th>Member</th><th>Role</th><th>Allocation</th><th>Weekly capacity</th><th>Hourly cost</th><th>Weekly cost</th></tr></thead><tbody>{people.map(p=><tr key={p.id}><td><strong>{p.name}</strong></td><td>{p.role}</td><td><strong>{p.allocation}%</strong><Progress value={p.allocation} color={p.allocation>90?"orange":"blue"}/></td><td>{Math.round(40*p.allocation/100)}h / 40h</td><td>{"USD "+p.rate}</td><td>{"USD "+(40*p.allocation/100*p.rate).toLocaleString()}</td></tr>)}</tbody></table></div><div className="module-footnote">Assign phase owners in Plan and work-item owners in Work. Actual effort and cost should be compared with timesheets in Reports.</div></section></div>}
function ControlsWorkspace(){const [rows,setRows]=useState([{id:"CR-001",title:"Add saved payment methods",requester:"Phoenix Baker",impact:"Scope",status:"Under review"},{id:"CR-002",title:"Move launch readiness review",requester:"Olivia Rhye",impact:"Schedule",status:"Approved"}]);const [show,setShow]=useState(false),[title,setTitle]=useState(""),[impact,setImpact]=useState("Scope"),[reason,setReason]=useState("");const add=()=>{if(title.trim()){setRows([{id:"CR-"+String(rows.length+1).padStart(3,"0"),title,requester:"Olivia Rhye",impact,status:"Submitted"},...rows]);setTitle("");setReason("");setShow(false);}};const decide=(id,status)=>setRows(rows.map(r=>r.id===id?{...r,status}:r));return <div className="module-workspace"><div className="module-heading"><div><div className="eyebrow">PROJECT GOVERNANCE</div><h1>Change requests</h1><p>Assess changes to approved scope, schedule, effort, budget or quality.</p></div><button className="button primary" onClick={()=>setShow(!show)}><Plus size={15}/> Submit change request</button></div><div className="module-kpis"><div><span>Total requests</span><strong>{rows.length}</strong><small>Change register</small></div><div><span>Awaiting review</span><strong>{rows.filter(r=>r.status==="Submitted"||r.status==="Under review").length}</strong><small>Require assessment</small></div><div><span>Approved</span><strong>{rows.filter(r=>r.status==="Approved").length}</strong><small>Accepted changes</small></div><div><span>Rejected</span><strong>{rows.filter(r=>r.status==="Rejected").length}</strong><small>Not accepted</small></div></div>{show&&<div className="module-form"><strong>New change request</strong><div className="module-form-grid"><label className="span-two">Change title<input value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Impact area<select value={impact} onChange={e=>setImpact(e.target.value)}><option>Scope</option><option>Schedule</option><option>Effort</option><option>Budget</option><option>Quality</option></select></label><label className="span-two">Reason<textarea value={reason} onChange={e=>setReason(e.target.value)}/></label></div><div className="module-form-actions"><button className="button secondary" onClick={()=>setShow(false)}>Cancel</button><button className="button primary" onClick={add}>Submit request</button></div></div>}<section className="panel module-panel"><h2>Change register</h2><div className="module-table-wrap"><table className="module-table"><thead><tr><th>Request</th><th>Requester</th><th>Impact</th><th>Status / decision</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><strong>{r.title}</strong><small className="cell-sub">{r.id}</small></td><td>{r.requester}</td><td>{r.impact}</td><td><select value={r.status} onChange={e=>decide(r.id,e.target.value)}><option>Submitted</option><option>Under review</option><option>Approved</option><option>Rejected</option><option>Withdrawn</option></select></td></tr>)}</tbody></table></div><div className="module-footnote">After approval, update the relevant plan elements and create a new baseline version. Controls contains Change Requests only; Risk and Issue Management are excluded.</div></section></div>}
function DocsWorkspace(){const [docs,setDocs]=useState([{id:1,name:"Project charter.pdf",category:"Project documents"},{id:2,name:"Product requirements.docx",category:"Requirements"},{id:3,name:"Technical architecture.pdf",category:"Technical Plan"},{id:4,name:"Approved UI designs.fig",category:"Design"},{id:5,name:"Release checklist.xlsx",category:"Delivery"}]);const [filter,setFilter]=useState("All"),[show,setShow]=useState(false),[name,setName]=useState(""),[category,setCategory]=useState("Project documents"),[notice,setNotice]=useState("");const cats=["Project documents","Requirements","Technical Plan","Design","Delivery","Handover","Knowledge Space"];const add=()=>{if(name.trim()){setDocs([{id:Date.now(),name,category},...docs]);setName("");setShow(false);setNotice("Document record added. Real uploads require storage integration.");}};const handover=()=>{const count=docs.filter(d=>d.category!=="Handover").length;setDocs([{id:Date.now(),name:"Generated project handover pack",category:"Handover"},...docs]);setNotice("Handover compiled from "+count+" existing project artifacts. Review before sharing.");};const visible=docs.filter(d=>(filter==="All"||d.category===filter));return <div className="module-workspace"><div className="module-heading"><div><div className="eyebrow">PROJECT KNOWLEDGE</div><h1>Documents</h1><p>Organize project files, technical information and handover artifacts.</p></div><div className="module-heading-actions"><button className="button secondary" onClick={handover}>Generate handover</button><button className="button primary" onClick={()=>setShow(!show)}><Plus size={15}/> Add document</button></div></div><div className="module-kpis"><div><span>Documents</span><strong>{docs.length}</strong><small>Project library</small></div><div><span>Technical plan</span><strong>{docs.filter(d=>d.category==="Technical Plan").length}</strong><small>Architecture and technical docs</small></div><div><span>Handover packs</span><strong>{docs.filter(d=>d.category==="Handover").length}</strong><small>Compiled artifacts</small></div><div><span>Knowledge space</span><strong>{docs.filter(d=>d.category==="Knowledge Space").length}</strong><small>Project knowledge</small></div></div>{notice&&<div className="plan-notice">{notice}</div>}{show&&<div className="module-form"><strong>Add document record</strong><div className="module-form-grid"><label>Document name<input value={name} onChange={e=>setName(e.target.value)}/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{cats.map(c=><option key={c}>{c}</option>)}</select></label></div><div className="module-form-actions"><button className="button secondary" onClick={()=>setShow(false)}>Cancel</button><button className="button primary" onClick={add}>Add record</button></div><div className="module-footnote">Prototype stores document metadata only. Connect file storage for actual uploads and versions.</div></div>}<section className="panel module-panel"><div className="module-panel-head"><div><h2>Project library</h2><p>Browse by document category.</p></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{cats.map(c=><option key={c}>{c}</option>)}</select></div><div className="module-table-wrap"><table className="module-table"><thead><tr><th>Document</th><th>Category</th><th>Owner</th><th>Version</th></tr></thead><tbody>{visible.map(d=><tr key={d.id}><td><strong>{d.name}</strong></td><td>{d.category}</td><td>Project team</td><td>v1.0</td></tr>)}</tbody></table></div></section><div className="module-two-col"><section className="panel module-panel"><h2>Technical Plan</h2><p className="module-copy">Architecture, integrations, environments, deployment notes and technical decisions.</p></section><section className="panel module-panel"><h2>Knowledge Space</h2><p className="module-copy">Project decisions, onboarding notes and operational knowledge.</p></section></div><div className="module-footnote">Handover is compiled from existing documents and delivery artifacts, not created as a blank document.</div></div>}
function ReportsWorkspace(){const [tab,setTab]=useState("Overview");const names=["Overview","Progress","Milestones","Effort & budget","Resources","Baseline variance"];const bars=[["Discovery",100],["Design",100],["Development",58],["Testing",12]];return <div className="module-workspace"><div className="module-heading"><div><div className="eyebrow">PROJECT INSIGHTS</div><h1>Reports</h1><p>Track delivery progress, schedule, effort, budget and resource utilization.</p></div></div><nav className="module-subnav">{names.map(n=><button key={n} className={tab===n?"active":""} onClick={()=>setTab(n)}>{n}</button>)}</nav><div className="module-kpis"><div><span>Project progress</span><strong>64%</strong><small>Completed work</small></div><div><span>Schedule variance</span><strong>+2 days</strong><small>Against plan</small></div><div><span>Planned effort</span><strong>1,240h</strong><small>Estimated</small></div><div><span>Actual effort</span><strong>986h</strong><small>Timesheets</small></div></div>{(tab==="Overview"||tab==="Progress")&&<div className="module-two-col"><section className="panel module-panel"><h2>Progress by phase</h2>{bars.map(([n,v])=><div className="report-bar-row" key={n}><div><span>{n}</span><strong>{v}%</strong></div><Progress value={v}/></div>)}</section><section className="panel module-panel"><h2>Project health</h2><Badge tone="green">On track</Badge><p className="module-copy">Health should reflect progress, schedule, milestone, effort and budget indicators.</p></section></div>}{tab==="Milestones"&&<section className="panel module-panel"><h2>Milestone performance</h2><div className="module-table-wrap"><table className="module-table"><thead><tr><th>Milestone</th><th>Target</th><th>Visibility</th><th>Status</th><th>Variance</th></tr></thead><tbody><tr><td>Requirements sign-off</td><td>18 Mar 2026</td><td>Both</td><td>Completed</td><td>On time</td></tr><tr><td>Design approval</td><td>22 May 2026</td><td>External</td><td>Completed</td><td>On time</td></tr><tr><td>Development complete</td><td>14 Aug 2026</td><td>Internal</td><td>In progress</td><td>+2 days</td></tr><tr><td>Production launch</td><td>30 Sep 2026</td><td>Both</td><td>Upcoming</td><td>—</td></tr></tbody></table></div></section>}{tab==="Effort & budget"&&<div className="module-two-col"><section className="panel module-panel"><h2>Effort</h2><div className="impact-grid"><div><span>Planned</span><strong>1,240h</strong></div><div><span>Actual</span><strong>986h</strong></div><div><span>Remaining</span><strong>254h</strong></div></div></section><section className="panel module-panel"><h2>Budget</h2><div className="impact-grid"><div><span>Planned labor</span><strong>USD 58,900</strong></div><div><span>Actual labor</span><strong>USD 46,210</strong></div><div><span>Forecast</span><strong>USD 61,400</strong></div></div><p className="module-copy">Labor cost is employee cost rate multiplied by planned or actual effort.</p></section></div>}{tab==="Resources"&&<section className="panel module-panel"><h2>Resource utilization</h2>{[["Olivia Rhye",82],["Phoenix Baker",74],["Lana Steiner",96],["Demi Wilkinson",61]].map(([n,v])=><div className="report-bar-row" key={n}><div><span>{n}</span><strong>{v}%</strong></div><Progress value={v} color={v>90?"orange":"blue"}/></div>)}</section>}{tab==="Baseline variance"&&<section className="panel module-panel"><h2>Baseline variance</h2><div className="module-table-wrap"><table className="module-table"><thead><tr><th>Measure</th><th>Baseline</th><th>Current</th><th>Variance</th></tr></thead><tbody><tr><td>Target completion</td><td>30 Sep 2026</td><td>02 Oct 2026</td><td>+2 days</td></tr><tr><td>Planned effort</td><td>1,240h</td><td>1,260h</td><td>+20h</td></tr><tr><td>Budget</td><td>USD 58,900</td><td>USD 61,400</td><td>+USD 2,500</td></tr></tbody></table></div><div className="module-footnote">Approved changes update the current plan and create a new baseline version while preserving previous baselines.</div></section>}<div className="module-footnote">Sample values are illustrative. Live reports aggregate Plan, Work, Team, timesheets, employee cost rates, milestones and baseline history.</div></div>}
function SettingsWorkspace(){const [tab,setTab]=useState("General"),[notice,setNotice]=useState(""),[projectName,setProjectName]=useState("E-commerce Platform"),[description,setDescription]=useState("Build a scalable e-commerce platform."),[type,setType]=useState("Task"),[statuses,setStatuses]=useState(["To do","In progress","In review","Done"]),[published,setPublished]=useState(true),[active,setActive]=useState(true);const [checks,setChecks]=useState([true,true,true,false]);const sections=["General","Access & permissions","Workflows","Notifications","Integrations","Project defaults"];return <div className="module-workspace"><div className="module-heading"><div><div className="eyebrow">PROJECT CONFIGURATION</div><h1>Settings</h1><p>Configure project information, access, workflows and collaboration preferences.</p></div><button className="button primary" onClick={()=>setNotice("Project settings saved.")}>Save changes</button></div><div className="settings-layout"><nav className="settings-nav">{sections.map(x=><button key={x} className={tab===x?"active":""} onClick={()=>{setTab(x);setNotice("");}}>{x}</button>)}</nav><section className="panel settings-content">{tab==="General"&&<><h2>Project details</h2><label className="settings-field">Project name<input value={projectName} onChange={e=>setProjectName(e.target.value)}/></label><label className="settings-field">Description<textarea value={description} onChange={e=>setDescription(e.target.value)}/></label><div className="module-footnote">Dates, scope, phases, deliverables and milestones are maintained in Plan to avoid duplicate configuration.</div></>}{tab==="Access & permissions"&&<><h2>Roles and permissions</h2>{[["Project Manager","Manage project setup, plan and team"],["Contributor","Update assigned work and documents"],["Reviewer","Review submitted work and changes"],["Approver","Approve governed project changes"],["External stakeholder","View explicitly shared information"]].map(([r,d])=><div className="permission-row" key={r}><div><strong>{r}</strong><small>{d}</small></div><Badge tone="blue">Role template</Badge></div>)}</>}{tab==="Workflows"&&<><h2>Task workflows</h2><p className="module-copy">Configure a separate status workflow for each fixed work item type.</p><label className="settings-field">Work item type<select value={type} onChange={e=>setType(e.target.value)}><option>Epic</option><option>Story</option><option>Task</option></select></label>{statuses.map((v,i)=><div className="workflow-status" key={i}><span className="workflow-dot"/><input value={v} onChange={e=>setStatuses(statuses.map((x,j)=>i===j?e.target.value:x))}/><button className="row-remove" onClick={()=>setStatuses(statuses.filter((x,j)=>j!==i))}>Remove</button></div>)}<button className="button secondary" onClick={()=>setStatuses([...statuses,"New status"])}><Plus size={14}/> Add status</button><div className="workflow-publish"><label><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)}/> Published</label><label><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/> Active</label></div><div className="module-footnote">Epic, Story and Task remain the fixed work item types. Review in-flight work before publishing workflow changes.</div></>}{tab==="Notifications"&&<><h2>Project notifications</h2>{["Assignments and mentions","Change request submissions and decisions","Upcoming and overdue milestones","Weekly project summary"].map((v,i)=><label className="notification-row" key={v}>{v}<input type="checkbox" checked={checks[i]} onChange={e=>setChecks(checks.map((x,j)=>j===i?!x:x))}/></label>)}</>}{tab==="Integrations"&&<><h2>Integrations</h2>{[["File storage","Connect shared drives and document repositories"],["Calendar","Sync milestones and project dates"],["Development tools","Link repositories and delivery activity"]].map(([n,d])=><div className="permission-row" key={n}><div><strong>{n}</strong><small>{d}</small></div><button className="button secondary" onClick={()=>setNotice("Integration setup requires an organization-level connection.")}>Configure</button></div>)}</>}{tab==="Project defaults"&&<><h2>Project defaults</h2><label className="settings-field">Default work view<select defaultValue="Board"><option>Board</option><option>Backlog</option><option>List</option></select></label><label className="settings-field">Effort unit<select defaultValue="Hours"><option>Hours</option><option>Days</option></select></label><label className="settings-field">Default phase profile<select defaultValue="No default"><option>No default</option><option>Product delivery</option><option>Software delivery</option></select></label><div className="module-footnote">Phases are optional and configured in Plan. There is no Phases On/Off setting.</div></>}{notice&&<div className="plan-notice">{notice}</div>}</section></div></div>}

function PlaceholderTab({ tab }) {
  const descriptions = {
    plan: ["Plan and organize what this project needs to deliver.", "Manage scope, phases, deliverables, milestones, timeline, estimates and baselines."],
    work: ["Coordinate execution and keep work moving.", "Manage the backlog, board, work items, task timeline and sprints."],
    team: ["Manage the people and capacity behind this project.", "View project members, responsibilities, availability and resource allocation."],
    controls: ["Review and manage project change requests.", "Assess requested changes, understand their impact and record decisions."],
    docs: ["Keep project files and documentation in one place.", "Organize shared files, maintain versions and prepare project handover materials."],
    reports: ["Understand project performance at a glance.", "Review progress, schedule, budget, milestones and resource utilization."],
    settings: ["Configure this project to fit the way your team works.", "Manage project details, workflow configuration and planning defaults."],
  };
  const [title, subtitle] = descriptions[tab.id];
  return <div className="tab-placeholder"><div className="placeholder-icon"><tab.icon size={24}/></div><div className="eyebrow">{tab.label.toUpperCase()}</div><h1>{title}</h1><p>{subtitle}</p><div className="placeholder-note"><CircleHelp size={17}/><span>This is the workspace shell. Detailed {tab.label.toLowerCase()} screens will be built in the next implementation steps.</span></div></div>;
}


function HomeDashboard({projects,onOpen,onDirectory,onCreate}) {
  return <div className="entry-page">
    <div className="entry-heading"><div><div className="eyebrow">WORKSPACE HOME</div><h1>Good morning, Olivia</h1><p>Here’s your personal view of work across the organization.</p></div><button className="button primary" onClick={onCreate}><Plus size={15}/> Create project</button></div>
    <div className="entry-kpis"><div><span>My open tasks</span><strong>12</strong><small>4 due this week</small></div><div><span>Active projects</span><strong>{projects.length}</strong><small>Across your workspace</small></div><div><span>Upcoming deadlines</span><strong>5</strong><small>Next 7 days</small></div><div><span>Workload</span><strong>82%</strong><small>Near planned capacity</small></div></div>
    <div className="entry-grid"><section className="entry-panel"><div className="entry-panel-head"><div><h2>My tasks</h2><p>Work assigned to you across projects</p></div><button className="text-button" onClick={onDirectory}>View projects <ArrowUpRight size={14}/></button></div><div className="personal-task"><span className="task-check"/><div><strong>Review checkout acceptance criteria</strong><small>E-commerce Platform · Today</small></div><Badge tone="orange">High</Badge></div><div className="personal-task"><span className="task-check"/><div><strong>Approve updated onboarding flow</strong><small>Customer Portal · Tomorrow</small></div><Badge tone="blue">Medium</Badge></div><div className="personal-task"><span className="task-check"/><div><strong>Share sprint retrospective notes</strong><small>Mobile App · Dec 22</small></div><Badge tone="gray">Low</Badge></div></section>
    <section className="entry-panel"><div className="entry-panel-head"><div><h2>Upcoming deadlines</h2><p>Milestones and due dates to watch</p></div><CalendarClock size={17}/></div><div className="deadline-row"><div className="deadline-date"><b>20</b><small>DEC</small></div><div><strong>Design review</strong><small>E-commerce Platform</small></div><Badge tone="orange">Tomorrow</Badge></div><div className="deadline-row"><div className="deadline-date"><b>23</b><small>DEC</small></div><div><strong>API integration complete</strong><small>Customer Portal</small></div><Badge tone="gray">4 days</Badge></div><div className="deadline-row"><div className="deadline-date"><b>27</b><small>DEC</small></div><div><strong>Release readiness</strong><small>Mobile App</small></div><Badge tone="gray">8 days</Badge></div></section>
    <section className="entry-panel"><div className="entry-panel-head"><div><h2>Recently accessed</h2><p>Pick up where you left off</p></div><button className="text-button" onClick={onDirectory}>All projects <ArrowUpRight size={14}/></button></div>{projects.slice(0,3).map(p=><button className="recent-project" key={p.code} onClick={()=>onOpen(p)}><span className="project-avatar small-project-avatar">{p.name.slice(0,2).toUpperCase()}</span><span><strong>{p.name}</strong><small>{p.code} · {p.owner}</small></span><Badge tone={p.status==="Active"?"green":"gray"}>{p.status}</Badge></button>)}</section>
    <section className="entry-panel"><div className="entry-panel-head"><div><h2>Workload summary</h2><p>Team allocation this week</p></div><Users size={17}/></div><div className="load-summary"><div><span>Olivia Rhye</span><strong>82%</strong></div><Progress value={82}/><div><span>Phoenix Baker</span><strong>74%</strong></div><Progress value={74}/><div><span>Lana Steiner</span><strong>96%</strong></div><Progress value={96} color="orange"/><div><span>Demi Wilkinson</span><strong>61%</strong></div><Progress value={61} color="green"/></div></section></div>
    <section className="entry-panel activity-entry"><div className="entry-panel-head"><div><h2>Recent activity</h2><p>Latest updates across your workspace</p></div></div><div className="activity-item"><Avatar initials="LB" color="peach"/><div><strong>Lana Steiner</strong> completed <b>API integration</b><span> E-commerce Platform · 24 minutes ago</span></div></div><div className="activity-item"><Avatar initials="PB" color="mint"/><div><strong>Phoenix Baker</strong> added a comment to <b>Design review</b><span> Customer Portal · 1 hour ago</span></div></div></section>
  </div>;
}
function ProjectDirectory({projects,onOpen,onCreate,onUpdate}) {
  const [mode,setMode]=useState("Grid");
  const [search,setSearch]=useState("");
  const [status,setStatus]=useState("All statuses");
  const [priority,setPriority]=useState("All priorities");
  const [sort,setSort]=useState("Recently updated");
  const visible=projects.filter(p=>(p.name.toLowerCase().includes(search.toLowerCase())||p.code.toLowerCase().includes(search.toLowerCase())||p.owner.toLowerCase().includes(search.toLowerCase()))&&(status==="All statuses"||p.status===status)&&(priority==="All priorities"||p.priority===priority)).sort((a,b)=>sort==="Name A–Z"?a.name.localeCompare(b.name):sort==="Progress"?b.progress-a.progress:b.updated-a.updated);
  return <div className="entry-page"><div className="entry-heading"><div><div className="eyebrow">WORK MANAGEMENT</div><h1>Projects</h1><p>Discover, track and manage all projects in your workspace.</p></div><button className="button primary" onClick={onCreate}><Plus size={15}/> Create project</button></div>
    <div className="directory-toolbar"><div className="directory-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects or owners"/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option><option>Not Started</option><option>Active</option><option>On Hold</option><option>Completed</option></select><select value={priority} onChange={e=>setPriority(e.target.value)}><option>All priorities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option>Recently updated</option><option>Name A–Z</option><option>Progress</option></select><div className="directory-view"><button className={mode==="Grid"?"selected":""} onClick={()=>setMode("Grid")} aria-label="Grid view"><LayoutGrid size={15}/></button><button className={mode==="List"?"selected":""} onClick={()=>setMode("List")} aria-label="List view"><List size={15}/></button></div></div>
    <div className="directory-count">{visible.length} projects <span>·</span> {projects.filter(p=>p.status==="Active").length} active</div>
    {mode==="Grid"?<div className="project-directory-grid">{visible.map(p=><button className="directory-card" key={p.code} onClick={()=>onOpen(p)}><div className="directory-card-top"><span className="project-avatar small-project-avatar">{p.name.slice(0,2).toUpperCase()}</span><Badge tone={p.status==="Active"?"green":p.status==="On hold"?"orange":"gray"}>{p.status}</Badge></div><h3>{p.name}</h3><p>{p.code} · Owner: {p.owner}</p><div className="directory-card-meta"><span>Priority <b>{p.priority}</b></span><span>Health <b>{p.health}</b></span></div><div className="directory-progress-head"><span>Progress</span><strong>{p.progress}%</strong></div><Progress value={p.progress}/><div className="directory-dates"><span>{p.start}</span><span>{p.end}</span></div></button>)}</div>:<div className="entry-panel directory-table-wrap"><table className="directory-table"><thead><tr><th>Project</th><th>Owner</th><th>Status</th><th>Priority</th><th>Progress</th><th>Dates</th><th>Health</th></tr></thead><tbody>{visible.map(p=><tr key={p.code} onClick={()=>onOpen(p)}><td><strong>{p.name}</strong><small>{p.code}</small></td><td>{p.owner}</td><td><Badge tone={p.status==="Active"?"green":"gray"}>{p.status}</Badge></td><td>{p.priority}</td><td>{p.progress}%</td><td>{p.start} – {p.end}</td><td>{p.health}</td></tr>)}</tbody></table></div>}
    {visible.length===0&&<div className="directory-empty"><FolderKanban size={25}/><strong>No projects match these filters</strong><span>Try another search or clear your filters.</span><button className="button secondary" onClick={()=>{setSearch("");setStatus("All statuses");setPriority("All priorities");}}>Clear filters</button></div>}
  </div>;
}
function CreateProject({onCancel,onCreate,ownerName}) {
 const [step,setStep]=useState(1),[template,setTemplate]=useState("Blank project");
 const [details,setDetails]=useState({name:"",client:"",description:"",owner:ownerName||"Unassigned",priority:"Medium",start:"",end:"",type:"Software Development"});
 const [purpose,setPurpose]=useState({businessNeed:"",objectives:[],outcomes:[],inScope:[],outScope:[],stakeholders:[],justification:""});
 const [error,setError]=useState("");
 const [documentName,setDocumentName]=useState("");
 const [sourceFile,setSourceFile]=useState(null);
 const [extracting,setExtracting]=useState(false);
 const [extractionNote,setExtractionNote]=useState("");
 const templates=[{name:"Blank project",desc:"Start with a clean project and configure the plan yourself.",config:"No predefined phases or work items"},{name:"Software development",desc:"A flexible starting point for a software delivery project.",config:"Suggested workflow and sample work structure"},{name:"Product launch",desc:"Coordinate launch activities across product and business teams.",config:"Launch checklist and milestone suggestions"},{name:"Marketing campaign",desc:"Plan campaign work, approvals and delivery.",config:"Campaign task structure and review workflow"}];
 const update=(key,value)=>setDetails(d=>({...d,[key]:value}));
 const updatePurpose=(key,value)=>setPurpose(p=>({...p,[key]:value}));
 const getSection=(text,labels)=>{
   for(const label of labels){
     const re=new RegExp("(?:^|\\n)\\s*"+label+"\\s*[:\\-]\\s*([^\\n]+)","i");
     const match=text.match(re); if(match?.[1]?.trim()) return match[1].trim();
   }
   return "";
 };
 const getList=(text,labels)=>{
   for(const label of labels){
     const re=new RegExp("(?:^|\\n)\\s*"+label+"\\s*[:\\-]?\\s*\\n((?:(?:\\s*[-•*]\\s*|\\s*\\d+[.)]\\s*).+\\n?)+)","i");
     const match=text.match(re);
     if(match?.[1]) return match[1].split("\n").map(x=>x.replace(/^\\s*(?:[-•*]|\\d+[.)])\\s*/,"").trim()).filter(Boolean);
   }
   return [];
 };
 const extractDocument=async(event)=>{
   const file=event.target.files?.[0]; if(!file) return;
   setError("");setExtractionNote("");setDocumentName(file.name);setSourceFile(file);setExtracting(true);
   try{
     let text="";
     const lower=file.name.toLowerCase();
     if(file.type==="application/pdf"||lower.endsWith(".pdf")){
       const pdfjs=await import("pdfjs-dist");
       pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs-dist/build/pdf.worker.min.mjs",import.meta.url).toString();
       const data=new Uint8Array(await file.arrayBuffer());
       const pdf=await pdfjs.getDocument({data}).promise;
       const pages=[];
       for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();pages.push(content.items.map(item=>item.str).join(" "));}
       text=pages.join("\n");
     }else if(file.type==="application/vnd.openxmlformats-officedocument.wordprocessingml.document"||lower.endsWith(".docx")){
       const mammoth=await import("mammoth/mammoth.browser");
       const result=await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});text=result.value||"";
     }else{
       throw new Error("Please upload a PDF or DOCX document.");
     }
     if(!text.trim()) throw new Error("No selectable text was found. Scanned documents need OCR before they can be extracted.");
     const name=getSection(text,["Project Name","Project Title","Engagement Name","Assignment Name"]);
     const client=getSection(text,["Client Name","Customer Name","Organization","Organisation","Client"]);
     const description=getSection(text,["Project Description","Scope Overview","Overview","Background"]);
     const businessNeed=getSection(text,["Business Need","Business Problem","Purpose","Background"]);
     const justification=getSection(text,["Project Justification","Rationale","Business Case"]);
     const start=getSection(text,["Start Date","Proposed Start Date","Project Start"]);
     const end=getSection(text,["End Date","Target End Date","Completion Date","Project End"]);
     const objectives=getList(text,["Project Objectives","Objectives","Goals"]);
     const outcomes=getList(text,["Expected Outcomes","Outcomes","Deliverables/Outcomes"]);
     const inScope=getList(text,["In Scope","Scope Inclusions","Included Scope"]);
     const outScope=getList(text,["Out of Scope","Scope Exclusions","Excluded Scope"]);
     const stakeholders=getList(text,["Stakeholders","Key Stakeholders","Project Stakeholders"]);
     setDetails(d=>({...d,...(name?{name}:{}),...(client?{client}:{}),...(description?{description}:{}),...(start?{start:toDateInput(start)}:{}),...(end?{end:toDateInput(end)}:{})}));
     setPurpose(p=>({...p,...(businessNeed?{businessNeed}:{}),...(justification?{justification}:{}),...(objectives.length?{objectives}:{}),...(outcomes.length?{outcomes}:{}),...(inScope.length?{inScope}:{}),...(outScope.length?{outScope}:{}),...(stakeholders.length?{stakeholders}:{})}));
     const found=[name,client,description,businessNeed,justification,start,end,...objectives,...outcomes,...inScope,...outScope,...stakeholders].filter(Boolean).length;
     setExtractionNote(found?("Extracted document content. Review the prefilled fields and correct anything that needs adjustment."):"Document text was read, but no recognized project fields were found. You can continue and enter details manually.");
   }catch(e){setError(e.message||"Unable to read this document.");setExtractionNote("");}
   finally{setExtracting(false);event.target.value="";}
 };
 const toDateInput=value=>{
   const iso=value.match(/\\b(20\\d{2})[-/](\\d{1,2})[-/](\\d{1,2})\\b/);
   if(iso)return iso[1]+"-"+iso[2].padStart(2,"0")+"-"+iso[3].padStart(2,"0");
   const parsed=new Date(value);return !Number.isNaN(parsed.getTime())?parsed.toISOString().slice(0,10):"";
 };
 const submit=()=>{if(!details.name.trim()){setError("Project name is required.");setStep(2);return;}if(details.start&&details.end&&details.end<details.start){setError("End date must be on or after the start date.");setStep(2);return;}onCreate({...details,...purpose,template,sourceDocument:documentName||null,sourceFile});};
 const next=()=>{setError("");if(step===2&&!details.name.trim()){setError("Project name is required.");return;}if(step===2&&details.start&&details.end&&details.end<details.start){setError("End date must be on or after the start date.");return;}setStep(Math.min(4,step+1));};
 return <div className="entry-page create-project-page"><div className="entry-heading"><div><div className="eyebrow">PROJECT INITIATION</div><h1>Create project</h1><p>Capture the project request and business context. Detailed planning happens inside the workspace.</p></div><button className="button secondary" onClick={onCancel}>Cancel</button></div>
 <div className="creation-progress">{["Choose template","Project details","Project purpose","Review & create"].map((label,i)=><button key={label} className={"creation-step "+(step===i+1?"active":step>i+1?"complete":"")} onClick={()=>i+1<step&&setStep(i+1)}><span>{step>i+1?"✓":i+1}</span>{label}</button>)}</div>
 <div className="create-project-layout"><section className="entry-panel create-project-form">
 {step===1&&<><div className="entry-panel-head"><div><h2>Choose a starting point</h2><p>Select a template or begin with a blank project. Template selection is optional.</p></div></div><div className="document-upload-panel"><div><strong>Prefill from an OMR or SOW</strong><p>Upload a PDF or DOCX and Nexus will extract available project information for you to review.</p></div><label className="button secondary upload-document-button">{extracting?"Reading document…":"Upload OMR / SOW"}<input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={extractDocument} disabled={extracting}/></label>{documentName&&<span className="document-file-name">{documentName}</span>}{extractionNote&&<div className="extraction-note">{extractionNote}</div>}</div><div className="template-options">{templates.map(t=><button type="button" key={t.name} className={"template-option "+(template===t.name?"selected":"")} onClick={()=>setTemplate(t.name)}><span className="template-radio">{template===t.name?"✓":""}</span><strong>{t.name}</strong><small>{t.desc}</small><em>{t.config}</em></button>)}</div></>}
 {step===2&&<><div className="entry-panel-head"><div><h2>Project details</h2><p>Review the extracted information. Only the project name is required.</p></div></div><label>Project name <em>Required</em><input autoFocus value={details.name} onChange={e=>update("name",e.target.value)} placeholder="e.g. Customer Self-Service Portal"/></label><div className="create-form-two"><label>Client<input value={details.client} onChange={e=>update("client",e.target.value)} placeholder="Client or organization"/></label><label>Project owner<select value={details.owner} onChange={e=>update("owner",e.target.value)}>{["Sarah Johnson","Emily Davis","Michael Chen","Alex Morgan","James Wilson","Robert Taylor"].map(x=><option key={x}>{x}</option>)}</select></label></div><label>Project description<textarea value={details.description} onChange={e=>update("description",e.target.value)} placeholder="What is this project intended to achieve?"/></label><div className="create-form-two"><label>Priority<select value={details.priority} onChange={e=>update("priority",e.target.value)}>{["Low","Medium","High","Critical"].map(x=><option key={x}>{x}</option>)}</select></label><label>Project type<select value={details.type} onChange={e=>update("type",e.target.value)}>{["Software Development","Business Operations","Product Development","Marketing","Infrastructure","Other"].map(x=><option key={x}>{x}</option>)}</select></label></div><div className="create-form-two"><label>Start date<input type="date" value={details.start} onChange={e=>update("start",e.target.value)}/></label><label>End date<input type="date" value={details.end} onChange={e=>update("end",e.target.value)}/></label></div></>}
 {step===3&&<><div className="entry-panel-head"><div><h2>Project purpose</h2><p>Describe why the project exists and what it aims to achieve. These details seed the Overview and Plan.</p></div></div><label>Business need<textarea value={purpose.businessNeed} onChange={e=>updatePurpose("businessNeed",e.target.value)}/></label><label>Project objectives <span>One objective per line</span><textarea value={purpose.objectives.join("\n")} onChange={e=>updatePurpose("objectives",e.target.value.split("\n").filter(Boolean))}/></label><label>Expected outcomes <span>One outcome per line</span><textarea value={purpose.outcomes.join("\n")} onChange={e=>updatePurpose("outcomes",e.target.value.split("\n").filter(Boolean))}/></label><div className="create-form-two"><label>Initial scope <span>One item per line</span><textarea value={purpose.inScope.join("\n")} onChange={e=>updatePurpose("inScope",e.target.value.split("\n").filter(Boolean))}/></label><label>Out of scope <span>One item per line</span><textarea value={purpose.outScope.join("\n")} onChange={e=>updatePurpose("outScope",e.target.value.split("\n").filter(Boolean))}/></label></div><label>Stakeholders <span>One stakeholder group per line</span><textarea value={purpose.stakeholders.join("\n")} onChange={e=>updatePurpose("stakeholders",e.target.value.split("\n").filter(Boolean))}/></label><label>Project justification<textarea value={purpose.justification} onChange={e=>updatePurpose("justification",e.target.value)}/></label></>}
 {step===4&&<><div className="entry-panel-head"><div><h2>Review & create</h2><p>Review the initiation information before creating the project. You can edit it by returning to an earlier step.</p></div></div><div className="review-section"><h3>Template</h3><p>{template}</p></div><div className="review-section"><h3>Project details</h3><div className="review-grid">{[["Project name",details.name],["Client",details.client||"Not specified"],["Owner",details.owner],["Priority",details.priority],["Project type",details.type],["Dates",(details.start||"Not set")+" → "+(details.end||"Not set")]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><p>{details.description||"No description added."}</p></div><div className="review-section"><h3>Business need</h3><p>{purpose.businessNeed||"Not provided"}</p><h3>Objectives</h3><ul>{purpose.objectives.map(x=><li key={x}>{x}</li>)}</ul><h3>Expected outcomes</h3><ul>{purpose.outcomes.map(x=><li key={x}>{x}</li>)}</ul><div className="review-grid"><div><h3>Initial scope</h3><ul>{purpose.inScope.map(x=><li key={x}>{x}</li>)}</ul></div><div><h3>Out of scope</h3><ul>{purpose.outScope.map(x=><li key={x}>{x}</li>)}</ul></div></div><h3>Stakeholders</h3><p>{purpose.stakeholders.join(", ")||"Not provided"}</p><h3>Project justification</h3><p>{purpose.justification||"Not provided"}</p>{documentName&&<p>Source document: {documentName}</p>}</div></>}
 {error&&<div className="form-error">{error}</div>}<div className="create-form-actions">{step>1&&<button className="button secondary" onClick={()=>{setError("");setStep(step-1)}}>Back</button>}<span className="create-step-spacer"/>{step<4?<button className="button primary" onClick={next}>Continue</button>:<button className="button primary" onClick={submit}>Create project</button>}</div>
 </section><aside className="create-guidance"><div className="placeholder-icon"><Target size={22}/></div><h3>Progressive planning</h3><p>Project creation captures the request and initial context only. Do not configure detailed phases, tasks, deliverables, milestones, budgets or baselines here.</p><div className="guidance-step"><b>1</b><span>Initiate with a template and business context</span></div><div className="guidance-step"><b>2</b><span>Plan progressively inside Plan</span></div><div className="guidance-step"><b>3</b><span>Execute and monitor in the workspace</span></div></aside></div></div>;
}



function AuthScreen({ onAuthenticated }) {
  const [mode,setMode]=useState("signin");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("demo@nexus.com");
  const [password,setPassword]=useState("Nexus@123");
  const [workspaceName,setWorkspaceName]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const submit=async(e)=>{
    e.preventDefault();setError("");setNotice("");setBusy(true);
    try{
      // Demo sign-in is local-only: it must work even when Supabase is not configured.
      // Any valid email and an 8+ character password can enter the sample workspace.
      if(mode==="signin"){
        const demoEmail=email.trim().toLowerCase();
        await onAuthenticated({id:"nexus-demo-user",email:demoEmail,demo:true,user_metadata:{display_name:"Demo User"}});
        return;
      }
      if(!supabase) throw new Error("Supabase is not configured. Use the demo credentials shown below or configure Supabase for real accounts.");
      if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim(),workspace_name:workspaceName.trim()},emailRedirectTo:window.location.origin}});
        if(error) throw error;
        if(data.session){await onAuthenticated(data.session.user,workspaceName.trim()||"My Workspace");}
        else setNotice("Check your email to confirm your account. Once confirmed, return here and sign in.");
      }else{
        const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(error) throw error;
        await onAuthenticated(data.user);
      }
    }catch(err){setError(err.message||"Unable to authenticate. Please try again.");}
    finally{setBusy(false);}
  };
  return <div className="auth-page"><div className="auth-card"><div className="auth-brand"><span className="brand-mark">N</span><strong>Nexus</strong></div><div className="eyebrow">PROJECT WORKSPACE</div><h1>{mode==="signup"?"Create your workspace":"Welcome back"}</h1><p>{mode==="signup"?"Set up your account to start managing projects.":"Sign in to access your projects and team workspace."}</p><form onSubmit={submit}>
    {mode==="signup"&&<><label>Your name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"/></label><label>Workspace name<input value={workspaceName} onChange={e=>setWorkspaceName(e.target.value)} placeholder="e.g. Acme Corporation"/></label></>}
    <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></label>
    <label>Password<input required type="password" minLength="8" autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
    {mode==="signin"&&<div className="auth-notice" role="note"><strong>Demo access</strong><br/>Use any valid email and a password with at least 8 characters.</div>}
    {error&&<div className="auth-error" role="alert">{error}</div>}{notice&&<div className="auth-notice" role="status">{notice}</div>}
    <button className="button primary auth-submit" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"}</button>
  </form><div className="auth-switch">{mode==="signup"?"Already have an account?":"New to Nexus?"} <button type="button" onClick={()=>{setMode(mode==="signup"?"signin":"signup");setError("");setNotice("");}}>{mode==="signup"?"Sign in":"Create an account"}</button></div><small className="auth-footnote">Your projects are private to your authenticated workspace.</small></div></div>;
}

export default function App() {
  const [session,setSession]=useState(null);
  const [authReady,setAuthReady]=useState(false);
  const [workspace,setWorkspace]=useState(null);
  const [authError,setAuthError]=useState("");
  const [screen,setScreen]=useState("home");
  const [active,setActive]=useState("overview");
  const [menuOpen,setMenuOpen]=useState(false);
  const [projects,setProjects]=useState([]);
  const [projectsLoading,setProjectsLoading]=useState(false);
  const [selectedProject,setSelectedProject]=useState(null);
  const [scope,setScope]=useState([]);
  const [phaseList,setPhaseList]=useState([]);
  const [deliverables,setDeliverables]=useState([]);
  const [planMilestones,setPlanMilestones]=useState([]);
  const [workItems,setWorkItems]=useState([]);
  const [sprints,setSprints]=useState([]);
  const [projectDataReady,setProjectDataReady]=useState(false);
  const [saveState,setSaveState]=useState("saved");
  const [saveError,setSaveError]=useState("");

  const ensureWorkspace=async(user,requestedName)=>{
    const {data:profile,error:profileReadError}=await supabase.from("profiles").select("id,display_name").eq("id",user.id).maybeSingle();
    if(profileReadError) throw profileReadError;
    if(!profile){
      const {error}=await supabase.from("profiles").insert({id:user.id,display_name:user.user_metadata?.display_name||user.email?.split("@")[0]||"Nexus user"});
      if(error) throw error;
    }
    const {data:members,error:memberError}=await supabase.from("workspace_members").select("workspace_id,role").eq("user_id",user.id).limit(1);
    if(memberError) throw memberError;
    if(members?.length){
      const {data:ws,error}=await supabase.from("workspaces").select("*").eq("id",members[0].workspace_id).single();
      if(error) throw error;
      setWorkspace(ws);return ws;
    }
    // Recover safely if workspace creation succeeded but the owner-membership insert was interrupted.
    const {data:ownedWorkspace,error:ownedWorkspaceError}=await supabase.from("workspaces").select("*").eq("created_by",user.id).order("created_at",{ascending:true}).limit(1).maybeSingle();
    if(ownedWorkspaceError) throw ownedWorkspaceError;
    if(ownedWorkspace){
      const {error}=await supabase.from("workspace_members").insert({workspace_id:ownedWorkspace.id,user_id:user.id,role:"owner",workspace_owner_id:user.id});
      if(error) throw error;
      setWorkspace(ownedWorkspace);return ownedWorkspace;
    }
    const workspaceLabel=requestedName||user.user_metadata?.workspace_name||"My Workspace";
    const slug=workspaceLabel.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+user.id.slice(0,8);
    const {data:ws,error:wsError}=await supabase.from("workspaces").insert({name:workspaceLabel,slug,created_by:user.id}).select().single();
    if(wsError) throw wsError;
    const {error:membershipError}=await supabase.from("workspace_members").insert({workspace_id:ws.id,user_id:user.id,role:"owner",workspace_owner_id:user.id});
    if(membershipError) throw membershipError;
    setWorkspace(ws);return ws;
  };

  const loadProjects=async()=>{
    if(!workspace)return;
    if(session?.user?.demo){
      try{setProjects(JSON.parse(localStorage.getItem("nexus-demo-projects")||"[]"));}
      catch{setProjects([]);}
      return;
    }
    if(!supabase)return;
    setProjectsLoading(true);setAuthError("");
    try{
      const {data,error}=await supabase.from("projects").select("*").eq("workspace_id",workspace.id).order("created_at",{ascending:false});
      if(error) throw error;
      setProjects((data||[]).map(row=>({...row,...(row.project_data||{}),id:row.id,code:row.code,name:row.name,client:row.client,description:row.description,owner:row.owner_label||"Unassigned",status:row.status,priority:row.priority||"Medium",start:row.start_date||"",end:row.end_date||"",progress:Number(row.project_data?.progress)||0,health:row.project_data?.health||"Not assessed",updated:new Date(row.updated_at).getTime()})));
    }catch(err){setAuthError("Could not load workspace projects: "+err.message);}
    finally{setProjectsLoading(false);}
  };

  const handleAuthenticated=async(user,workspaceName)=>{
    if(user.demo){
      const ws={id:"nexus-demo-workspace",name:"Nexus Demo Workspace"};
      localStorage.setItem("nexus-demo-session","active");
      setSession({user});setWorkspace(ws);setScreen("home");return;
    }
    const ws=await ensureWorkspace(user,workspaceName);
    setSession({user});setWorkspace(ws);
  };

  React.useEffect(()=>{
    if(localStorage.getItem("nexus-demo-session")==="active"){
      const user={id:"nexus-demo-user",email:"demo@nexus.com",demo:true,user_metadata:{display_name:"Demo User"}};
      setSession({user});setWorkspace({id:"nexus-demo-workspace",name:"Nexus Demo Workspace"});
      setAuthReady(true);return;
    }
    if(!supabase){setAuthReady(true);return;}
    let alive=true;
    supabase.auth.getSession().then(async({data,error})=>{
      if(!alive)return;
      if(error){setAuthError(error.message);setAuthReady(true);return;}
      if(data.session){
        try{await handleAuthenticated(data.session.user);}
        catch(err){setAuthError("Workspace setup failed: "+err.message);}
      }
      setAuthReady(true);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>{
      if(!alive)return;
      if(nextSession){setSession(nextSession);}
      else{setSession(null);setWorkspace(null);setProjects([]);setSelectedProject(null);}
    });
    return()=>{alive=false;subscription.unsubscribe();};
  },[]);

  React.useEffect(()=>{if(session?.user&&workspace)loadProjects();},[session?.user?.id,workspace?.id]);

  const openProject=async(p)=>{
    setSelectedProject(p);setActive("overview");setScreen("workspace");setProjectDataReady(false);setSaveError("");
    const data=p.project_data||{};
    setScope(Array.isArray(data.scope)?data.scope:[]);
    setPhaseList(Array.isArray(data.phases)?data.phases:[]);
    setDeliverables(Array.isArray(data.deliverables)?data.deliverables:[]);
    setPlanMilestones(Array.isArray(data.milestones)?data.milestones:[]);
    setWorkItems(Array.isArray(data.workItems)?data.workItems:[]);
    setSprints(Array.isArray(data.sprints)?data.sprints:[]);
    setProjectDataReady(true);
  };

  const createProject=async(data)=>{
    if(!session?.user||!workspace)return;
    setSaveError("");setSaveState("saving");
    if(session.user.demo){
      const codeNum=Math.max(0,...projects.map(p=>Number(String(p.code||"").replace("PRJ-",""))||0))+1;
      const code="PRJ-"+String(codeNum).padStart(3,"0");
      const {sourceFile,...fields}=data;
      const project={...fields,id:"demo-"+Date.now(),code,owner:fields.owner||"Demo User",status:"Not Started",priority:fields.priority||"Medium",progress:0,health:"Not assessed",start:fields.start||"",end:fields.end||"",project_data:{scope:[],phases:[],deliverables:[],milestones:[],workItems:[],sprints:[]},sourceDocumentName:sourceFile?.name||null,updated:Date.now()};
      const next=[project,...projects];
      localStorage.setItem("nexus-demo-projects",JSON.stringify(next));
      setProjects(next);setSaveState("saved");openProject(project);return;
    }
    const codeNum=Math.max(0,...projects.map(p=>Number(String(p.code||"").replace("PRJ-",""))||0))+1;
    const code="PRJ-"+String(codeNum).padStart(3,"0");
    const {sourceFile,...projectFields}=data;
    const projectData={...projectFields,sourceFile:undefined,progress:0,health:"Not assessed",scope:[],phases:[],deliverables:[],milestones:[],workItems:[],sprints:[]};
    const payload={workspace_id:workspace.id,code,name:data.name.trim(),client:data.client||null,description:data.description||null,status:"Not Started",owner_label:data.owner||"Unassigned",priority:data.priority||"Medium",start_date:data.start||null,end_date:data.end||null,created_by:session.user.id,project_data:projectData};
    try{
      const {data:created,error}=await supabase.from("projects").insert(payload).select("*").single();
      if(error)throw error;
      const {error:memberError}=await supabase.from("project_members").insert({project_id:created.id,user_id:session.user.id,role:"project_manager",project_owner_id:session.user.id});
      if(memberError)throw memberError;
      let savedRow=created;
      if(sourceFile){
        const safeName=sourceFile.name.replace(/[^a-zA-Z0-9._-]/g,"_");
        const path=`${session.user.id}/${created.id}/${safeName}`;
        const {error:uploadError}=await supabase.storage.from("project-source-documents").upload(path,sourceFile,{contentType:sourceFile.type||"application/octet-stream",upsert:false});
        if(uploadError)throw new Error("Project was created, but the source document could not be uploaded: "+uploadError.message);
        const nextData={...(created.project_data||{}),sourceDocumentPath:path,sourceDocumentName:sourceFile.name};
        const {data:updated,error:updateError}=await supabase.from("projects").update({project_data:nextData,updated_at:new Date().toISOString()}).eq("id",created.id).select("*").single();
        if(updateError)throw new Error("Project was created, but its document link could not be saved: "+updateError.message);
        savedRow=updated;
      }
      const project={...savedRow,...savedRow.project_data,id:savedRow.id,owner:savedRow.owner_label,updated:Date.now(),start:savedRow.start_date||"",end:savedRow.end_date||"",progress:0,health:"Not assessed"};
      setProjects(current=>[project,...current]);setSaveState("saved");openProject(project);
    }catch(err){setSaveState("error");setSaveError("Project could not be saved: "+err.message);}
  };

  React.useEffect(()=>{
    if(!projectDataReady||!selectedProject?.id||!session?.user)return;
    setSaveState("saving");
    const timer=setTimeout(async()=>{
      const projectData={...(selectedProject.project_data||{}),scope,phases:phaseList,deliverables,milestones:planMilestones,workItems,sprints};
      if(session.user.demo){
        const next=projects.map(p=>p.id===selectedProject.id?{...p,project_data:projectData,scope,phases:phaseList,deliverables,milestones:planMilestones,workItems,sprints}:p);
        localStorage.setItem("nexus-demo-projects",JSON.stringify(next));setProjects(next);setSaveState("saved");return;
      }
      const {error}=await supabase.from("projects").update({project_data:projectData,updated_at:new Date().toISOString()}).eq("id",selectedProject.id);
      if(error){setSaveState("error");setSaveError(error.message);}
      else{setSaveState("saved");setProjects(current=>current.map(p=>p.id===selectedProject.id?{...p,project_data:projectData}:p));}
    },500);
    return()=>clearTimeout(timer);
  },[scope,phaseList,deliverables,planMilestones,workItems,sprints,projectDataReady,selectedProject?.id]);

  const signOut=async()=>{
    if(session?.user?.demo){localStorage.removeItem("nexus-demo-session");setSession(null);setWorkspace(null);setProjects([]);setSelectedProject(null);setScreen("home");return;}
    const {error}=await supabase.auth.signOut();if(error)setAuthError(error.message);
  };
  const current=tabs.find(t=>t.id===active)||tabs[0];
  if(!authReady)return <div className="auth-loading">Loading Nexus…</div>;
  if(!supabase && !session?.user?.demo)return <AuthScreen onAuthenticated={handleAuthenticated}/>;
  if(!session||!workspace)return <><AuthScreen onAuthenticated={handleAuthenticated}/>{authError&&<div className="auth-global-error">{authError}</div>}</>;
  if(projectsLoading)return <div className="auth-loading">Loading your workspace…</div>;

  const header=<header className="topbar"><div className="brand"><div className="brand-mark">N</div><span>Nexus</span><span className="brand-divider">/</span><span className="brand-product">{workspace.name}</span></div><div className="topbar-right"><span className="signed-in-user">{session.user.demo?"Demo mode":session.user.email}</span><button className="button secondary auth-signout" onClick={signOut}>Sign out</button></div></header>;
  const sidebar=<aside className="sidebar"><div className="workspace-switch"><div className="workspace-logo">{workspace.name.slice(0,2).toUpperCase()}</div><div><strong>{workspace.name}</strong><span>Workspace</span></div></div><div className="side-label">WORKSPACE</div><button className={"side-link "+(screen==="home"?"active":"")} onClick={()=>setScreen("home")}><Home size={17}/> Home</button><button className={"side-link "+(screen==="directory"?"active":"")} onClick={()=>setScreen("directory")}><FolderKanban size={17}/> Projects</button><div className="sidebar-bottom"><div className="user-mini"><span className="avatar lavender">{(session.user.email||"NX").slice(0,2).toUpperCase()}</span><div><strong>{session.user.demo?"Demo User":session.user.email}</strong><span>{session.user.demo?"Demo workspace":"Workspace member"}</span></div></div></div></aside>;
  if(screen==="home"||screen==="directory")return <>{header}<div className="app-body">{sidebar}<main className="main-area">{screen==="home"?<div className="entry-page"><div className="entry-heading"><div><div className="eyebrow">WORKSPACE HOME</div><h1>Welcome to Nexus</h1><p>Your projects and delivery workspace.</p></div><button className="button primary" onClick={()=>setScreen("create")}><Plus size={15}/> Create project</button></div><section className="entry-panel"><h2>Projects</h2><p>{projects.length} projects in {workspace.name}</p>{projects.slice(0,5).map(p=><button className="recent-project" key={p.id} onClick={()=>openProject(p)}><span className="project-avatar small-project-avatar">{p.name.slice(0,2).toUpperCase()}</span><span><strong>{p.name}</strong><small>{p.code} · {p.owner}</small></span><Badge tone="gray">{p.status}</Badge></button>)}{projects.length===0&&<div className="directory-empty"><FolderKanban size={25}/><strong>No projects yet</strong><span>Create a project to get started. You can upload an OMR or SOW during creation.</span></div>}</section></div>:<ProjectDirectory projects={projects} onOpen={openProject} onCreate={()=>setScreen("create")}/>}</main></div></>;
  if(screen==="create")return <>{header}<div className="app-body">{sidebar}<main className="main-area"><CreateProject onCancel={()=>setScreen("directory")} onCreate={createProject} ownerName={session.user.user_metadata?.display_name||session.user.email?.split("@")[0]||"Unassigned"}/>{saveError&&<div className="auth-global-error">{saveError}</div>}</main></div></>;
  if(!selectedProject)return <>{header}<div className="app-body">{sidebar}<main className="main-area"><div className="directory-empty"><strong>Select a project</strong><button className="button secondary" onClick={()=>setScreen("directory")}>Back to projects</button></div></main></div></>;
  return <>{header}<div className="app-body">{sidebar}<main className="main-area"><div className="breadcrumb"><button onClick={()=>setScreen("directory")}>Projects</button><ChevronRight size={14}/><strong>{selectedProject.name}</strong></div><div className="project-heading"><div className="project-title-wrap"><div className="project-avatar">{selectedProject.name.slice(0,2).toUpperCase()}</div><div><div className="project-name-line"><h1>{selectedProject.name}</h1></div><div className="project-subline"><span>{selectedProject.code}</span><span className="sep">·</span><span>{selectedProject.owner}</span><span className="sep">·</span><Badge tone="gray">{selectedProject.status}</Badge><Badge tone="blue">{selectedProject.health}</Badge></div></div></div><div className="project-actions"><button className="button secondary" onClick={()=>setScreen("directory")}>All projects</button><button className="button secondary auth-signout" onClick={signOut}>Sign out</button></div></div><div className="project-meta-strip"><div className="meta-progress"><span>Project progress</span><Progress value={selectedProject.progress||0}/><strong>{selectedProject.progress||0}%</strong></div><div className="meta-item"><CalendarDays size={15}/><span>{selectedProject.start||"Not set"} – {selectedProject.end||"Not set"}</span></div><div className="meta-item"><span>{saveState==="saving"?"Saving…":saveState==="error"?"Save failed":"All changes saved"}</span></div></div><nav className="project-tabs" aria-label="Project sections">{tabs.map(t=><button key={t.id} className={`project-tab ${active===t.id?"selected":""}`} onClick={()=>setActive(t.id)}><t.icon size={16}/>{t.label}</button>)}</nav><div className="page-content">{saveError&&<div className="auth-global-error">{saveError}</div>}{active==="overview"?<Overview project={selectedProject} scope={scope} phaseList={phaseList} deliverables={deliverables} planMilestones={planMilestones} workItems={workItems} onNavigate={setActive}/>:active==="plan"?<PlanWorkspace scope={scope} setScope={setScope} phaseList={phaseList} setPhaseList={setPhaseList} deliverables={deliverables} setDeliverables={setDeliverables} planMilestones={planMilestones} setPlanMilestones={setPlanMilestones}/>:active==="work"?<WorkWorkspace items={workItems} setItems={setWorkItems} sprints={sprints} setSprints={setSprints}/>:active==="team"?<TeamWorkspace/>:active==="controls"?<ControlsWorkspace/>:active==="docs"?<DocsWorkspace/>:active==="reports"?<ReportsWorkspace/>:active==="settings"?<SettingsWorkspace/>:<PlaceholderTab tab={current}/>}</div></main></div></>;
}

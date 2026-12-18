import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/prisma.js";
import {
  addProjectMember,
  createProjectRow,
  createUser,
  disconnect,
  resetDatabase,
  signUpUser,
} from "./helpers.js";

const searchFor = (
  actor: { cookie: string },
  query: string,
  limit?: number,
) => {
  const req = request(app)
    .get("/search")
    .query(limit === undefined ? { query } : { query, limit })
    .set("Cookie", actor.cookie);

  return req;
};

describe("workspace search and task deep links", () => {
  beforeAll(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await disconnect();
  });

  it("requires auth and validates the query and limit", async () => {
    await request(app).get("/search?query=design").expect(401);

    const viewer = await createUser("VIEWER");

    const missing = await request(app)
      .get("/search")
      .set("Cookie", viewer.cookie)
      .expect(400);
    expect(missing.body.message).toMatch(/at least 2 characters/i);

    const short = await request(app)
      .get("/search")
      .query({ query: "a" })
      .set("Cookie", viewer.cookie)
      .expect(400);
    expect(short.body.message).toMatch(/at least 2 characters/i);

    const tooLong = await request(app)
      .get("/search")
      .query({ query: "a".repeat(101) })
      .set("Cookie", viewer.cookie)
      .expect(400);
    expect(tooLong.body.message).toMatch(/100 characters or fewer/i);

    const badLimit = await request(app)
      .get("/search")
      .query({ query: "design", limit: 51 })
      .set("Cookie", viewer.cookie)
      .expect(400);
    expect(badLimit.body.message).toMatch(/between 1 and 50/i);
  });

  it("scopes results to accessible projects and respects limit and totals", async () => {
    const searcher = await createUser("MEMBER");
    const owner = await createUser("OWNER");
    const allowed = await createProjectRow("Quasar Platform");
    const hidden = await createProjectRow("Quasar Secret");
    await addProjectMember(allowed.id, searcher.id, "VIEWER");

    const base = { authorUserId: owner.id };
    await prisma.task.create({
      data: {
        ...base,
        title: "Quasar rollout",
        projectId: allowed.id,
      },
    });
    await prisma.task.create({
      data: {
        ...base,
        title: "Rollout quasar",
        projectId: allowed.id,
      },
    });
    await prisma.task.create({
      data: {
        ...base,
        title: "Release checklist",
        description: "Quasar launch steps",
        projectId: allowed.id,
      },
    });
    await prisma.task.create({
      data: {
        ...base,
        title: "Quasar secret task",
        projectId: hidden.id,
      },
    });

    const limited = await searchFor(searcher, "quasar", 2).expect(200);

    expect(limited.body.tasks.map((task: { title: string }) => task.title)).toEqual(
      ["Quasar rollout", "Rollout quasar"],
    );
    expect(limited.body.totals).toEqual({
      tasks: 3,
      projects: 1,
      users: 0,
    });
    expect(limited.body.projects.map((project: { id: number }) => project.id)).toEqual([
      allowed.id,
    ]);

    const task = limited.body.tasks[0];
    expect(task.project).toEqual({ id: allowed.id, name: "Quasar Platform" });
    expect(task.author).toMatchObject({ id: owner.id, username: owner.username });
    expect(task).not.toHaveProperty("attachments");
    expect(task).not.toHaveProperty("comments");

    const ownerView = await searchFor(owner, "quasar").expect(200);

    expect(ownerView.body.totals.tasks).toBe(4);
    expect(ownerView.body.totals.projects).toBe(2);
    expect(
      ownerView.body.tasks.some(
        (entry: { title: string }) => entry.title === "Quasar secret task",
      ),
    ).toBe(true);
    expect(
      ownerView.body.projects.some(
        (entry: { id: number }) => entry.id === hidden.id,
      ),
    ).toBe(true);
  });

  it("ranks project and people matches and searches profile and team fields", async () => {
    const owner = await createUser("OWNER");

    await createProjectRow("Lumen");
    await createProjectRow("Lumen Labs");
    await createProjectRow("Northwind Lumen Dashboard");
    const exactDescription = await createProjectRow("Field operations");
    await prisma.project.update({
      where: { id: exactDescription.id },
      data: { description: "Lumen" },
    });
    const partialDescription = await createProjectRow("Ops handbook");
    await prisma.project.update({
      where: { id: partialDescription.id },
      data: { description: "Run the lumen program" },
    });

    const stamp = Date.now();
    await signUpUser({
      username: "lumen",
      email: `lumen.exact.${stamp}@example.test`,
    });
    await signUpUser({ username: "lumen_lead" });
    await signUpUser({ username: "Ava Lumen" });

    const team = await prisma.team.create({ data: { teamName: "Lumen Guild" } });

    const jobMatch = await signUpUser({ username: "Mira Chen" });
    await prisma.user.update({
      where: { id: jobMatch.id },
      data: { jobTitle: "Lumen Program Lead" },
    });

    const bioMatch = await signUpUser({ username: "Noah Patel" });
    await prisma.user.update({
      where: { id: bioMatch.id },
      data: { bio: "Works on Lumen integrations" },
    });

    await signUpUser({
      username: "Inbox Match",
      email: `inbox.lumen.${stamp}@example.test`,
    });

    const teamMember = await signUpUser({ username: "Tara Team" });
    await prisma.user.update({
      where: { id: teamMember.id },
      data: { teamId: team.id },
    });

    const ghost = await signUpUser({ username: "lumen_ghost" });
    await prisma.user.update({
      where: { id: ghost.id },
      data: { deactivatedAt: new Date() },
    });

    const res = await searchFor(owner, "lumen", 50).expect(200);

    expect(
      res.body.projects.map((project: { name: string }) => project.name),
    ).toEqual([
      "Lumen",
      "Lumen Labs",
      "Northwind Lumen Dashboard",
      "Field operations",
      "Ops handbook",
    ]);

    expect(
      res.body.users.map((person: { username: string }) => person.username),
    ).toEqual([
      "lumen",
      "lumen_lead",
      "Ava Lumen",
      "Mira Chen",
      "Tara Team",
      "Noah Patel",
      "Inbox Match",
    ]);
    expect(res.body.totals).toEqual({
      tasks: 0,
      projects: 5,
      users: 7,
    });

    const first = res.body.users[0];
    expect(first).toMatchObject({
      username: "lumen",
      jobTitle: null,
      bio: null,
      team: null,
    });
    expect(first.email).toMatch(/@example\.test$/);
    expect(first).not.toHaveProperty("role");
    expect(first).not.toHaveProperty("password");
    expect(first).not.toHaveProperty("deactivatedAt");

    const jobPerson = res.body.users.find(
      (person: { username: string }) => person.username === "Mira Chen",
    );
    expect(jobPerson.jobTitle).toBe("Lumen Program Lead");

    const teamPerson = res.body.users.find(
      (person: { username: string }) => person.username === "Tara Team",
    );
    expect(teamPerson.team).toEqual({ id: team.id, teamName: "Lumen Guild" });

    const limited = await searchFor(owner, "lumen", 3).expect(200);

    expect(limited.body.projects).toHaveLength(3);
    expect(limited.body.users).toHaveLength(3);
    expect(limited.body.users.map((person: { username: string }) => person.username)).toEqual([
      "lumen",
      "lumen_lead",
      "Ava Lumen",
    ]);
    expect(limited.body.totals).toEqual({
      tasks: 0,
      projects: 5,
      users: 7,
    });
  });

  it("matches tasks by description, tags, project, author and assignee", async () => {
    const owner = await createUser("OWNER");
    const project = await createProjectRow("Orion Labs");
    const unrelatedProject = await createProjectRow("Finance Ops");
    const orionAuthor = await signUpUser({ username: "orion_author" });
    const orionAssignee = await signUpUser({ username: "orion_assignee" });

    const create = (data: {
      title: string;
      description?: string;
      tags?: string;
      authorUserId?: number;
      assignedUserId?: number;
      projectId?: number;
    }) =>
      prisma.task.create({
        data: {
          title: data.title,
          description: data.description ?? null,
          tags: data.tags ?? null,
          authorUserId: data.authorUserId ?? owner.id,
          assignedUserId: data.assignedUserId ?? null,
          projectId: data.projectId ?? project.id,
        },
      });

    await create({
      title: "Orion sync",
      authorUserId: orionAuthor.id,
    });
    await create({ title: "Prep for Orion review" });
    await create({
      title: "Release checklist",
      description: "Coordinate Orion launch",
    });
    await create({ title: "Ops runbook", tags: "orion, launch" });
    await create({ title: "Backlog item" });
    await create({ title: "Author notes", authorUserId: orionAuthor.id });
    await create({
      title: "Handoff notes",
      assignedUserId: orionAssignee.id,
    });
    await create({
      title: "Budget",
      description: "Quarterly numbers",
      projectId: unrelatedProject.id,
    });

    const res = await searchFor(owner, "orion", 50).expect(200);

    expect(
      res.body.tasks.map((task: { title: string }) => task.title),
    ).toEqual([
      "Orion sync",
      "Prep for Orion review",
      "Author notes",
      "Backlog item",
      "Handoff notes",
      "Ops runbook",
      "Release checklist",
    ]);
    expect(res.body.totals.tasks).toBe(7);

    const sync = res.body.tasks[0];
    expect(sync.author).toMatchObject({
      id: orionAuthor.id,
      username: "orion_author",
    });
    expect(sync).not.toHaveProperty("attachments");

    const handoff = res.body.tasks.find(
      (task: { title: string }) => task.title === "Handoff notes",
    );
    expect(handoff.assignee).toMatchObject({
      id: orionAssignee.id,
      username: "orion_assignee",
    });
    expect(handoff.project).toEqual({ id: project.id, name: "Orion Labs" });
  });

  it("opens a single task with full details only for permitted project members", async () => {
    const owner = await createUser("OWNER");
    const author = await createUser("MEMBER");
    const viewer = await createUser("VIEWER");
    const outsider = await createUser("MEMBER");
    const project = await createProjectRow("Deep Link Project");
    await addProjectMember(project.id, author.id, "CONTRIBUTOR");
    await addProjectMember(project.id, viewer.id, "VIEWER");

    const task = await prisma.task.create({
      data: {
        title: "Deep link task",
        description: "Opened from a search result.",
        status: "To Do",
        priority: "High",
        tags: "search, deep-link",
        points: 3,
        startDate: new Date("2026-12-01T00:00:00.000Z"),
        dueDate: new Date("2026-12-20T00:00:00.000Z"),
        projectId: project.id,
        authorUserId: author.id,
        assignedUserId: owner.id,
      },
    });

    await prisma.comment.create({
      data: { text: "Looks good to me", taskId: task.id, userId: author.id },
    });
    await prisma.attachment.create({
      data: {
        fileName: "brief.pdf",
        mimeType: "application/pdf",
        fileSize: 128,
        taskId: task.id,
        uploadedById: author.id,
      },
    });

    await request(app).get(`/tasks/${task.id}`).expect(401);

    const detail = await request(app)
      .get(`/tasks/${task.id}`)
      .set("Cookie", viewer.cookie)
      .expect(200);

    expect(detail.body).toMatchObject({
      id: task.id,
      title: "Deep link task",
      description: "Opened from a search result.",
      status: "To Do",
      priority: "High",
      tags: "search, deep-link",
      points: 3,
      project: { id: project.id, name: "Deep Link Project" },
      author: { id: author.id, username: author.username },
      assignee: { id: owner.id, username: owner.username },
    });
    expect(detail.body.comments).toEqual([
      expect.objectContaining({ text: "Looks good to me" }),
    ]);
    expect(detail.body.attachments).toEqual([
      expect.objectContaining({ fileName: "brief.pdf" }),
    ]);

    const ownerView = await request(app)
      .get(`/tasks/${task.id}`)
      .set("Cookie", owner.cookie)
      .expect(200);
    expect(ownerView.body.id).toBe(task.id);

    await request(app)
      .get(`/tasks/${task.id}`)
      .set("Cookie", outsider.cookie)
      .expect(404);

    await request(app)
      .get("/tasks/999999")
      .set("Cookie", viewer.cookie)
      .expect(404);

    await request(app)
      .get("/tasks/not-a-number")
      .set("Cookie", viewer.cookie)
      .expect(404);
  });
});

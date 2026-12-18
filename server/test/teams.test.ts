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

const createTeamRequest = (
  actor: { cookie: string },
  body: Record<string, unknown>,
) =>
  request(app)
    .post("/teams")
    .set("Cookie", actor.cookie)
    .send(body);

describe("teams management", () => {
  beforeAll(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await disconnect();
  });

  it("lets signed-in members list teams but restricts mutations to owners and admins", async () => {
    const owner = await createUser("OWNER");
    const admin = await createUser("ADMIN");
    const member = await createUser("MEMBER");
    const viewer = await createUser("VIEWER");

    await request(app).get("/teams").expect(401);
    await request(app).post("/teams").send({ name: "Nope" }).expect(401);
    await createTeamRequest(member, { name: "Nope" }).expect(403);

    await request(app)
      .get("/teams")
      .set("Cookie", member.cookie)
      .expect(200)
      .expect([]);

    const payload = { name: "Restricted Team" };

    await createTeamRequest(member, payload).expect(403);
    await createTeamRequest(viewer, payload).expect(403);

    const adminCreated = await createTeamRequest(admin, payload).expect(201);
    expect(adminCreated.body.teamName).toBe("Restricted Team");

    const memberPatch = await request(app)
      .patch(`/teams/${adminCreated.body.id}`)
      .set("Cookie", member.cookie)
      .send(payload)
      .expect(403);
    expect(memberPatch.body.message).toMatch(/permission/i);

    await request(app)
      .delete(`/teams/${adminCreated.body.id}`)
      .set("Cookie", viewer.cookie)
      .expect(403);

    const ownerPatch = await request(app)
      .patch(`/teams/${adminCreated.body.id}`)
      .set("Cookie", owner.cookie)
      .send({ name: "Owner Updated Team" })
      .expect(200);
    expect(ownerPatch.body.teamName).toBe("Owner Updated Team");
  });

  it("creates a team with leaders, members and linked projects", async () => {
    const owner = await createUser("OWNER");
    const memberA = await createUser("MEMBER");
    const memberB = await createUser("MEMBER");
    const leaderOnly = await createUser("MEMBER");
    const projectA = await createProjectRow("Zeta Project");
    const projectB = await createProjectRow("Alpha Project");

    const created = await createTeamRequest(owner, {
      name: "  Platform  ",
      description: "  Core platform group  ",
      productOwnerUserId: leaderOnly.id,
      projectManagerUserId: memberA.id,
      memberIds: [memberA.id, memberB.id, memberA.id],
      projectIds: [projectA.id, projectB.id, projectA.id],
    }).expect(201);

    expect(created.body).toMatchObject({
      teamName: "Platform",
      description: "Core platform group",
      productOwnerUserId: leaderOnly.id,
      productOwnerUsername: leaderOnly.username,
      projectManagerUserId: memberA.id,
      projectManagerUsername: memberA.username,
    });
    expect(
      created.body.users.map((user: { id: number }) => user.id).sort(),
    ).toEqual([memberA.id, memberB.id].sort());
    expect(
      created.body.projects.map((project: { name: string }) => project.name),
    ).toEqual(["Alpha Project", "Zeta Project"]);

    const membershipCount = await prisma.teamMember.count({
      where: { teamId: created.body.id },
    });
    const projectLinkCount = await prisma.projectTeam.count({
      where: { teamId: created.body.id },
    });
    expect(membershipCount).toBe(2);
    expect(projectLinkCount).toBe(2);

    const listed = await request(app)
      .get("/teams")
      .set("Cookie", memberA.cookie)
      .expect(200);
    expect(listed.body.find((team: { id: number }) => team.id === created.body.id))
      .toMatchObject({
        teamName: "Platform",
        description: "Core platform group",
      });
  });

  it("supports membership in multiple teams and updates one team without affecting another", async () => {
    const owner = await createUser("OWNER");
    const engineer = await signUpUser({ username: "platform_engineer" });
    const first = await createTeamRequest(owner, {
      name: "First Team",
      memberIds: [engineer.id],
    }).expect(201);
    const second = await createTeamRequest(owner, {
      name: "Second Team",
      memberIds: [engineer.id],
    }).expect(201);

    const bothTeams = await request(app)
      .get("/users/me")
      .set("Cookie", engineer.cookie)
      .expect(200);
    expect(bothTeams.body.teams).toEqual([
      { id: first.body.id, teamName: "First Team" },
      { id: second.body.id, teamName: "Second Team" },
    ]);

    const directory = await request(app)
      .get("/users")
      .set("Cookie", owner.cookie)
      .expect(200);
    const directoryUser = directory.body.find(
      (user: { id: number }) => user.id === engineer.id,
    );
    expect(directoryUser.teams).toEqual(bothTeams.body.teams);

    // Removing the person from the first team leaves the second untouched.
    await request(app)
      .patch(`/teams/${first.body.id}`)
      .set("Cookie", owner.cookie)
      .send({
        name: "First Team Renamed",
        description: "Updated description",
        memberIds: [],
        projectIds: [],
      })
      .expect(200);

    const afterRemoval = await prisma.teamMember.findMany({
      where: { userId: engineer.id },
      orderBy: { teamId: "asc" },
    });
    expect(afterRemoval.map((row) => row.teamId)).toEqual([second.body.id]);

    const profile = await request(app)
      .get("/users/me")
      .set("Cookie", engineer.cookie)
      .expect(200);
    expect(profile.body.teams).toEqual([
      { id: second.body.id, teamName: "Second Team" },
    ]);

    // Adding another team appends to the list rather than replacing it.
    const third = await createTeamRequest(owner, {
      name: "Third Team",
      memberIds: [engineer.id],
    }).expect(201);
    expect(third.body.id).toBeTruthy();

    const multiTeam = await request(app)
      .get("/users/me")
      .set("Cookie", engineer.cookie)
      .expect(200);
    expect(multiTeam.body.teams.map((team: { teamName: string }) => team.teamName)).toEqual([
      "Second Team",
      "Third Team",
    ]);

    const teamPayloads = await request(app)
      .get("/teams")
      .set("Cookie", owner.cookie)
      .expect(200);
    const renamed = teamPayloads.body.find(
      (team: { id: number }) => team.id === first.body.id,
    );
    expect(renamed).toMatchObject({
      teamName: "First Team Renamed",
      description: "Updated description",
      users: [],
    });
  });

  it("validates names, descriptions, leaders, members, projects and unknown teams", async () => {
    const owner = await createUser("OWNER");
    const activeMember = await createUser("MEMBER");
    const inactiveMember = await createUser("MEMBER");
    await prisma.user.update({
      where: { id: inactiveMember.id },
      data: { deactivatedAt: new Date() },
    });
    const created = await createTeamRequest(owner, {
      name: "Design Guild",
      memberIds: [activeMember.id],
    }).expect(201);

    const duplicate = await createTeamRequest(owner, {
      name: "  design guild ",
    }).expect(409);
    expect(duplicate.body.message).toMatch(/already exists/i);

    const shortName = await createTeamRequest(owner, { name: "A" }).expect(400);
    expect(shortName.body.errors?.[0]?.path).toBe("name");

    const longDescription = await createTeamRequest(owner, {
      name: "Long Description Team",
      description: "a".repeat(241),
    }).expect(400);
    expect(longDescription.body.errors?.[0]?.path).toBe("description");

    const unknownLeader = await createTeamRequest(owner, {
      name: "Unknown Leader Team",
      productOwnerUserId: 999999,
    }).expect(400);
    expect(unknownLeader.body.message).toMatch(/active workspace members/i);

    const inactiveLeader = await createTeamRequest(owner, {
      name: "Inactive Leader Team",
      projectManagerUserId: inactiveMember.id,
    }).expect(400);
    expect(inactiveLeader.body.message).toMatch(/active workspace members/i);

    const inactiveMemberSelection = await createTeamRequest(owner, {
      name: "Inactive Member Team",
      memberIds: [inactiveMember.id],
    }).expect(400);
    expect(inactiveMemberSelection.body.message).toMatch(
      /active workspace members/i,
    );

    const unknownProject = await createTeamRequest(owner, {
      name: "Unknown Project Team",
      projectIds: [999999],
    }).expect(400);
    expect(unknownProject.body.message).toMatch(/projects do not exist/i);

    const unknownField = await createTeamRequest(owner, {
      name: "Unknown Field Team",
      teamId: 5,
    }).expect(400);
    expect(unknownField.body.message).toBe("Invalid request");

    await request(app)
      .patch("/teams/999999")
      .set("Cookie", owner.cookie)
      .send({ name: "Missing Team" })
      .expect(404);

    await request(app)
      .delete("/teams/not-a-number")
      .set("Cookie", owner.cookie)
      .expect(400);

    await request(app)
      .delete("/teams/999999")
      .set("Cookie", owner.cookie)
      .expect(404);

    // Updating to one's own name is allowed; only other teams collide.
    const renamedSelf = await request(app)
      .patch(`/teams/${created.body.id}`)
      .set("Cookie", owner.cookie)
      .send({ name: "Design Guild" })
      .expect(200);
    expect(renamedSelf.body.teamName).toBe("Design Guild");
  });

  it("deletes one team without deleting projects, tasks, access or other memberships", async () => {
    const owner = await createUser("OWNER");
    const member = await createUser("MEMBER");
    const project = await createProjectRow("Shared Delivery");
    await addProjectMember(project.id, member.id, "CONTRIBUTOR");
    const task = await prisma.task.create({
      data: {
        title: "Survives team deletion",
        projectId: project.id,
        authorUserId: owner.id,
        assignedUserId: member.id,
      },
    });

    const first = await createTeamRequest(owner, {
      name: "Delivery Team A",
      memberIds: [member.id],
      projectIds: [project.id],
    }).expect(201);
    const second = await createTeamRequest(owner, {
      name: "Delivery Team B",
      memberIds: [member.id],
    }).expect(201);

    const removed = await request(app)
      .delete(`/teams/${first.body.id}`)
      .set("Cookie", owner.cookie)
      .expect(200);
    expect(removed.body).toEqual({
      message: "Team deleted",
      id: first.body.id,
    });

    expect(
      await prisma.team.findUnique({ where: { id: first.body.id } }),
    ).toBeNull();
    expect(
      await prisma.teamMember.count({ where: { teamId: first.body.id } }),
    ).toBe(0);
    expect(
      await prisma.projectTeam.count({ where: { teamId: first.body.id } }),
    ).toBe(0);

    expect(
      await prisma.teamMember.count({
        where: { teamId: second.body.id, userId: member.id },
      }),
    ).toBe(1);
    expect(
      await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: project.id, userId: member.id } },
      }),
    ).not.toBeNull();
    expect(
      await prisma.project.findUnique({ where: { id: project.id } }),
    ).not.toBeNull();
    expect(
      await prisma.task.findUnique({ where: { id: task.id } }),
    ).not.toBeNull();

    const teams = await request(app)
      .get("/teams")
      .set("Cookie", owner.cookie)
      .expect(200);
    expect(teams.body.map((team: { id: number }) => team.id)).toContain(
      second.body.id,
    );
    expect(teams.body.map((team: { id: number }) => team.id)).not.toContain(
      first.body.id,
    );
  });

  it("clears memberships and leadership when a member is deactivated", async () => {
    const owner = await createUser("OWNER");
    const leader = await signUpUser({ username: "team_leader_qa" });
    const member = await signUpUser({ username: "team_member_qa" });

    const created = await createTeamRequest(owner, {
      name: "Deactivation Team",
      productOwnerUserId: leader.id,
      projectManagerUserId: leader.id,
      memberIds: [leader.id, member.id],
    }).expect(201);

    await request(app)
      .delete(`/workspace/members/${leader.id}`)
      .set("Cookie", owner.cookie)
      .expect(200);

    const afterLeader = await prisma.team.findUniqueOrThrow({
      where: { id: created.body.id },
      include: { members: true },
    });
    expect(afterLeader.productOwnerUserId).toBeNull();
    expect(afterLeader.projectManagerUserId).toBeNull();
    expect(afterLeader.members.map((row) => row.userId)).toEqual([member.id]);

    await request(app)
      .delete(`/workspace/members/${member.id}`)
      .set("Cookie", owner.cookie)
      .expect(200);

    expect(
      await prisma.teamMember.count({ where: { teamId: created.body.id } }),
    ).toBe(0);

    const listed = await request(app)
      .get("/teams")
      .set("Cookie", owner.cookie)
      .expect(200);
    const team = listed.body.find(
      (entry: { id: number }) => entry.id === created.body.id,
    );
    expect(team).toMatchObject({
      productOwnerUserId: null,
      projectManagerUserId: null,
      users: [],
    });
    expect(team.productOwnerUsername).toBeUndefined();
    expect(team.projectManagerUsername).toBeUndefined();

    await request(app)
      .post(`/workspace/members/${leader.id}/reactivate`)
      .set("Cookie", owner.cookie)
      .expect(200);

    expect(
      await prisma.teamMember.count({
        where: { teamId: created.body.id, userId: leader.id },
      }),
    ).toBe(0);
  });
});

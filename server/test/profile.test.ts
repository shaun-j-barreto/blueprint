import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import sharp from "sharp";
import app from "../src/app.js";
import { prisma } from "../src/prisma.js";
import {
  disconnect,
  resetDatabase,
  signUpUser,
} from "./helpers.js";

const makeImage = (
  color: string,
  format: "png" | "jpeg" | "webp" = "png",
): Promise<Buffer> =>
  sharp({
    create: {
      width: 800,
      height: 600,
      channels: 3,
      background: color,
    },
  })
    .toFormat(format)
    .toBuffer();

const ONE_PIXEL_GIF = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
  "base64",
);

describe("user profile", () => {
  beforeAll(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await disconnect();
  });

  it("requires auth to read the profile", async () => {
    await request(app).get("/users/me").expect(401);
  });

  it("returns the signed-in user's profile without secrets", async () => {
    const member = await signUpUser();

    const res = await request(app)
      .get("/users/me")
      .set("Cookie", member.cookie)
      .expect(200);

    expect(res.body).toMatchObject({
      id: member.id,
      username: member.username,
      email: member.email,
      role: "MEMBER",
      profilePictureUrl: null,
      jobTitle: null,
      bio: null,
      team: null,
    });
    expect(typeof res.body.createdAt).toBe("string");
    expect(res.body).not.toHaveProperty("password");
    expect(res.body).not.toHaveProperty("accounts");
  });

  it("updates, trims and clears the self-editable fields", async () => {
    const member = await signUpUser();

    const updated = await request(app)
      .patch("/users/me")
      .set("Cookie", member.cookie)
      .send({
        jobTitle: "  Product Designer  ",
        bio: "  Builds calm tools.\nSecond line.  ",
      })
      .expect(200);

    expect(updated.body.jobTitle).toBe("Product Designer");
    expect(updated.body.bio).toBe("Builds calm tools.\nSecond line.");

    const directory = await request(app)
      .get("/users")
      .set("Cookie", member.cookie)
      .expect(200);

    expect(
      directory.body.find((user: { id: number }) => user.id === member.id),
    ).toMatchObject({
      jobTitle: "Product Designer",
      bio: "Builds calm tools.\nSecond line.",
    });

    const cleared = await request(app)
      .patch("/users/me")
      .set("Cookie", member.cookie)
      .send({ jobTitle: "", bio: null })
      .expect(200);

    expect(cleared.body.jobTitle).toBeNull();
    expect(cleared.body.bio).toBeNull();
  });

  it("rejects length violations and empty updates", async () => {
    const member = await signUpUser();

    const tooLongJobTitle = await request(app)
      .patch("/users/me")
      .set("Cookie", member.cookie)
      .send({ jobTitle: "a".repeat(81) })
      .expect(400);

    expect(tooLongJobTitle.body.errors?.[0]?.path).toBe("jobTitle");

    const tooLongBio = await request(app)
      .patch("/users/me")
      .set("Cookie", member.cookie)
      .send({ bio: "a".repeat(301) })
      .expect(400);

    expect(tooLongBio.body.errors?.[0]?.path).toBe("bio");

    const empty = await request(app)
      .patch("/users/me")
      .set("Cookie", member.cookie)
      .send({})
      .expect(400);

    expect(empty.body.message).toMatch(/no valid fields/i);
  });

  it("refuses protected and unknown fields without changing the user", async () => {
    const member = await signUpUser();
    const other = await signUpUser();

    const attempts = [
      { username: other.username },
      { email: "changed@example.test" },
      { role: "ADMIN" },
      { profilePictureUrl: "https://example.test/avatar.png" },
      { fullName: "Someone Else" },
    ];

    for (const body of attempts) {
      await request(app)
        .patch("/users/me")
        .set("Cookie", member.cookie)
        .send(body)
        .expect(400);
    }

    const row = await prisma.user.findUniqueOrThrow({
      where: { id: member.id },
      select: {
        username: true,
        email: true,
        role: true,
        profilePictureUrl: true,
      },
    });

    expect(row).toEqual({
      username: member.username,
      email: member.email,
      role: "MEMBER",
      profilePictureUrl: null,
    });
  });

  it("uploads, normalises, serves and replaces a profile photo", async () => {
    const member = await signUpUser();
    const teammate = await signUpUser();
    const firstImage = await makeImage("#6366f1");

    const first = await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", firstImage, {
        filename: "portrait.png",
        contentType: "image/png",
      })
      .expect(200);

    const firstUrl = first.body.profilePictureUrl as string;
    expect(firstUrl).toMatch(
      new RegExp(`^/backend/users/${member.id}/avatar\\?v=`),
    );

    const file = await request(app)
      .get(`/users/${member.id}/avatar`)
      .set("Cookie", teammate.cookie)
      .expect(200);

    expect(file.headers["content-type"]).toMatch(/^image\/webp/);
    expect(file.headers["cache-control"]).toContain("immutable");
    expect(file.headers["x-content-type-options"]).toBe("nosniff");

    const metadata = await sharp(file.body).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(512);
    expect(metadata.height).toBe(512);
    expect(metadata.exif).toBeUndefined();

    const secondImage = await makeImage("#0f172a", "jpeg");
    const second = await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", secondImage, {
        filename: "replacement.jpg",
        contentType: "image/jpeg",
      })
      .expect(200);

    expect(second.body.profilePictureUrl).not.toBe(firstUrl);
    expect(second.body.profilePictureUrl).toMatch(
      new RegExp(`^/backend/users/${member.id}/avatar\\?v=`),
    );
  });

  it("rejects missing, corrupt, unsupported and oversized uploads", async () => {
    const member = await signUpUser();

    const missing = await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .expect(400);
    expect(missing.body.message).toMatch(/choose a photo/i);

    const corrupt = await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", Buffer.from("not really an image"), {
        filename: "fake.png",
        contentType: "image/png",
      })
      .expect(400);
    expect(corrupt.body.message).toMatch(/valid image/i);

    const gif = await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", ONE_PIXEL_GIF, {
        filename: "animated.gif",
        contentType: "image/gif",
      })
      .expect(415);
    expect(gif.body.message).toMatch(/jpeg, png or webp/i);

    const oversized = await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", Buffer.alloc(10 * 1024 * 1024 + 1), {
        filename: "huge.jpg",
        contentType: "image/jpeg",
      })
      .expect(413);
    expect(oversized.body.message).toMatch(/10 MB or smaller/i);

    const row = await prisma.user.findUniqueOrThrow({
      where: { id: member.id },
      select: { profilePictureUrl: true },
    });
    expect(row.profilePictureUrl).toBeNull();
  });

  it("removes a photo and stays idempotent", async () => {
    const member = await signUpUser();
    const image = await makeImage("#f59e0b", "webp");

    await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", image, {
        filename: "avatar.webp",
        contentType: "image/webp",
      })
      .expect(200);

    const removed = await request(app)
      .delete("/users/me/avatar")
      .set("Cookie", member.cookie)
      .expect(200);

    expect(removed.body.profilePictureUrl).toBeNull();

    await request(app)
      .get(`/users/${member.id}/avatar`)
      .set("Cookie", member.cookie)
      .expect(404);

    await request(app)
      .delete("/users/me/avatar")
      .set("Cookie", member.cookie)
      .expect(200);
  });

  it("protects avatar routes and rejects deactivated uploaders", async () => {
    const member = await signUpUser();
    const image = await makeImage("#10b981");

    await request(app).post("/users/me/avatar").expect(401);
    await request(app).delete("/users/me/avatar").expect(401);
    await request(app).get(`/users/${member.id}/avatar`).expect(401);

    await prisma.user.update({
      where: { id: member.id },
      data: { deactivatedAt: new Date() },
    });

    await request(app)
      .post("/users/me/avatar")
      .set("Cookie", member.cookie)
      .attach("avatar", image, {
        filename: "avatar.png",
        contentType: "image/png",
      })
      .expect(403);
  });
});

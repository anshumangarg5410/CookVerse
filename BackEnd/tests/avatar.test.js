import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

// Set environment for testing before importing app
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_super_secret_key_1234567890_at_least_32_characters";
process.env.MONGODB_URI = "mongodb://localhost:27017/cookverse_test";

import app from "../src/app.js";
import User from "../src/models/user.model.js";
import AuthService from "../src/services/auth.service.js";
import * as cloudinaryConfig from "../src/config/cloudinary.js";

vi.mock("../src/models/user.model.js");

describe("CookVerse Cloudinary Avatar & Profile Picture API Suite", () => {
  const mockUserId = "660c1f2e9d2f4b001a112233";
  let authToken;

  beforeEach(() => {
    vi.clearAllMocks();
    authToken = jwt.sign(
      { id: mockUserId, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
  });

  describe("POST /api/user/avatar (Upload Avatar)", () => {
    it("1. should reject avatar upload when not authenticated", async () => {
      const res = await request(app).post("/api/user/avatar");
      expect(res.status).toBe(401);
    });

    it("2. should reject upload when image format is invalid", async () => {
      const res = await request(app)
        .post("/api/user/avatar")
        .set("Authorization", `Bearer ${authToken}`)
        .attach("avatar", Buffer.from("fake-text-content"), "document.txt");

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Invalid file format");
    });

    it("3. should successfully upload a valid PNG image to Cloudinary and update User document", async () => {
      // Mock Cloudinary config and upload
      vi.spyOn(cloudinaryConfig, "isCloudinaryConfigured").mockReturnValue(true);
      vi.spyOn(cloudinaryConfig, "uploadImageBuffer").mockResolvedValue({
        secure_url: "https://res.cloudinary.com/cookverse/image/upload/v12345/cookverse/avatars/avatar1.png",
        public_id: "cookverse/avatars/avatar1",
        width: 400,
        height: 400,
        format: "png",
      });

      const mockUser = {
        _id: mockUserId,
        name: "Chef Anshuman",
        email: "anshuman@example.com",
        avatarUrl: "",
        avatar: { url: "", publicId: "", source: "default" },
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: mockUserId,
            name: this.name,
            email: this.email,
            avatar: this.avatar,
            avatarUrl: this.avatarUrl,
          };
        },
      };

      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .post("/api/user/avatar")
        .set("Authorization", `Bearer ${authToken}`)
        .attach("avatar", Buffer.from("fake-png-binary-data"), "profile.png");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(mockUser.avatar.source).toBe("cloudinary");
      expect(mockUser.avatar.publicId).toBe("cookverse/avatars/avatar1");
      expect(mockUser.avatarUrl).toContain("cloudinary.com");
      expect(mockUser.save).toHaveBeenCalled();
    });

    it("4. should delete previous Cloudinary image asset when replacing avatar", async () => {
      vi.spyOn(cloudinaryConfig, "isCloudinaryConfigured").mockReturnValue(true);
      vi.spyOn(cloudinaryConfig, "uploadImageBuffer").mockResolvedValue({
        secure_url: "https://res.cloudinary.com/cookverse/image/upload/v12345/cookverse/avatars/avatar_new.jpg",
        public_id: "cookverse/avatars/avatar_new",
      });
      const deleteSpy = vi.spyOn(cloudinaryConfig, "deleteImage").mockResolvedValue({ result: "ok" });

      const mockUserWithOldAvatar = {
        _id: mockUserId,
        name: "Chef Anshuman",
        email: "anshuman@example.com",
        avatar: {
          url: "https://res.cloudinary.com/cookverse/image/upload/v12345/cookverse/avatars/avatar_old.jpg",
          publicId: "cookverse/avatars/avatar_old",
          source: "cloudinary",
        },
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: mockUserId,
            name: this.name,
            avatar: this.avatar,
            avatarUrl: this.avatarUrl,
          };
        },
      };

      User.findById = vi.fn().mockResolvedValue(mockUserWithOldAvatar);

      const res = await request(app)
        .post("/api/user/avatar")
        .set("Authorization", `Bearer ${authToken}`)
        .attach("avatar", Buffer.from("new-image-data"), "new_avatar.jpg");

      expect(res.status).toBe(200);
      expect(deleteSpy).toHaveBeenCalledWith("cookverse/avatars/avatar_old");
      expect(mockUserWithOldAvatar.avatar.publicId).toBe("cookverse/avatars/avatar_new");
    });
  });

  describe("DELETE /api/user/avatar (Remove Avatar)", () => {
    it("5. should reset avatar to default and delete Cloudinary asset if present", async () => {
      const deleteSpy = vi.spyOn(cloudinaryConfig, "deleteImage").mockResolvedValue({ result: "ok" });

      const mockUser = {
        _id: mockUserId,
        name: "Chef Anshuman",
        avatar: {
          url: "https://res.cloudinary.com/cookverse/image/upload/v12345/cookverse/avatars/my_pic.jpg",
          publicId: "cookverse/avatars/my_pic",
          source: "cloudinary",
        },
        avatarUrl: "https://res.cloudinary.com/cookverse/image/upload/v12345/cookverse/avatars/my_pic.jpg",
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: mockUserId,
            avatar: this.avatar,
            avatarUrl: this.avatarUrl,
          };
        },
      };

      User.findById = vi.fn().mockResolvedValue(mockUser);

      const res = await request(app)
        .delete("/api/user/avatar")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(mockUser.avatar.url).toBe("");
      expect(mockUser.avatar.source).toBe("default");
      expect(deleteSpy).toHaveBeenCalledWith("cookverse/avatars/my_pic");
      expect(mockUser.save).toHaveBeenCalled();
    });
  });

  describe("GET /api/user/profile", () => {
    it("6. should return authenticated user profile including avatar object", async () => {
      const mockSafeUser = {
        id: mockUserId,
        name: "Chef Anshuman",
        email: "anshuman@example.com",
        avatar: {
          url: "https://res.cloudinary.com/cookverse/image/upload/sample.jpg",
          publicId: "sample",
          source: "cloudinary",
        },
        avatarUrl: "https://res.cloudinary.com/cookverse/image/upload/sample.jpg",
      };

      AuthService.getCurrentUser = vi.fn().mockResolvedValue(mockSafeUser);

      const res = await request(app)
        .get("/api/user/profile")
        .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.avatar).toBeDefined();
      expect(res.body.data.user.avatar.source).toBe("cloudinary");
    });
  });

  describe("Google OAuth Profile Picture Integration", () => {
    it("7. should initialize first-time Google user with Google photo and source 'google'", async () => {
      User.findOne = vi.fn().mockResolvedValue(null);

      const googlePhotoUrl = "https://lh3.googleusercontent.com/a/ACg8ocISampleGooglePhoto";

      const createdUser = {
        _id: "google-created-user-1",
        name: "Google User",
        email: "google.user@example.com",
        googleId: "google-uid-1001",
        avatar: {
          url: googlePhotoUrl,
          publicId: "",
          source: "google",
        },
        avatarUrl: googlePhotoUrl,
        toSafeObject: function () {
          return {
            id: this._id,
            name: this.name,
            avatar: this.avatar,
            avatarUrl: this.avatarUrl,
          };
        },
      };

      User.create = vi.fn().mockResolvedValue(createdUser);

      const result = await AuthService.googleLoginOrRegister({
        googleId: "google-uid-1001",
        email: "google.user@example.com",
        name: "Google User",
        avatarUrl: googlePhotoUrl,
      });

      expect(result.user).toBeDefined();
      expect(result.isNewUser).toBe(true);
      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({
          avatar: expect.objectContaining({
            url: googlePhotoUrl,
            source: "google",
          }),
        })
      );
    });

    it("8. should NOT overwrite manually uploaded Cloudinary photo on subsequent Google logins", async () => {
      const existingUser = {
        _id: "existing-user-2",
        name: "Custom Avatar User",
        email: "custom.avatar@example.com",
        googleId: "google-uid-2002",
        avatar: {
          url: "https://res.cloudinary.com/cookverse/image/upload/v1/cookverse/avatars/custom.png",
          publicId: "cookverse/avatars/custom",
          source: "cloudinary", // Manually uploaded by user!
        },
        avatarUrl: "https://res.cloudinary.com/cookverse/image/upload/v1/cookverse/avatars/custom.png",
        save: vi.fn().mockResolvedValue(true),
        toSafeObject: function () {
          return {
            id: this._id,
            name: this.name,
            avatar: this.avatar,
            avatarUrl: this.avatarUrl,
          };
        },
      };

      User.findOne = vi.fn().mockResolvedValue(existingUser);

      const result = await AuthService.googleLoginOrRegister({
        googleId: "google-uid-2002",
        email: "custom.avatar@example.com",
        name: "Custom Avatar User",
        avatarUrl: "https://lh3.googleusercontent.com/a/DifferentGooglePhoto",
      });

      // Crucial verification: avatar must remain Cloudinary custom, NOT overwritten by Google photo!
      expect(existingUser.avatar.source).toBe("cloudinary");
      expect(existingUser.avatar.publicId).toBe("cookverse/avatars/custom");
      expect(existingUser.avatar.url).toContain("custom.png");
    });
  });
});

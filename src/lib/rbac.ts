/**
 * Role-Based Access Control (RBAC) — Central Permissions Module
 *
 * Defines 4 roles with granular permissions:
 *   admin  — Full control over everything
 *   editor — Manage & publish all content (own + others)
 *   author — Write, edit, publish OWN content only
 *   viewer — Read-only access, no mutations
 */

// ─── Types ────────────────────────────────────────────────────────
export type Role = "admin" | "editor" | "author" | "viewer";

export const VALID_ROLES: Role[] = ["admin", "editor", "author", "viewer"];

/**
 * Normalize role string — handles legacy 'operator' → 'author' migration
 */
export function normalizeRole(role: string | null | undefined): Role {
  if (!role) return "viewer";
  if (role === "operator") return "author"; // backward compat
  if (VALID_ROLES.includes(role as Role)) return role as Role;
  return "viewer";
}

// ─── Permission Actions ───────────────────────────────────────────
export type Permission =
  // User Management
  | "users.list"
  | "users.create"
  | "users.updateRole"
  | "users.suspend"
  | "users.revoke"
  // Settings / Profile
  | "settings.read"
  | "settings.write"
  // Posts (Berita)
  | "posts.read"
  | "posts.create"
  | "posts.editOwn"
  | "posts.editAll"
  | "posts.deleteOwn"
  | "posts.deleteAll"
  // Media
  | "media.read"
  | "media.upload"
  | "media.delete"
  // Announcements
  | "announcements.read"
  | "announcements.write"
  // Banners
  | "banners.read"
  | "banners.write"
  // Galleries
  | "galleries.read"
  | "galleries.write"
  // Staff
  | "staff.read"
  | "staff.write"
  // OSIS
  | "osis.read"
  | "osis.write"
  // Inbox
  | "inbox.read"
  | "inbox.write"
  // Admissions
  | "admissions.read"
  | "admissions.write";

// ─── Role → Permission Matrix ────────────────────────────────────
const ROLE_PERMISSIONS: Record<Role, Set<Permission>> = {
  admin: new Set([
    "users.list", "users.create", "users.updateRole", "users.suspend", "users.revoke",
    "settings.read", "settings.write",
    "posts.read", "posts.create", "posts.editOwn", "posts.editAll", "posts.deleteOwn", "posts.deleteAll",
    "media.read", "media.upload", "media.delete",
    "announcements.read", "announcements.write",
    "banners.read", "banners.write",
    "galleries.read", "galleries.write",
    "staff.read", "staff.write",
    "osis.read", "osis.write",
    "inbox.read", "inbox.write",
    "admissions.read", "admissions.write",
  ]),

  editor: new Set([
    "settings.read",
    "posts.read", "posts.create", "posts.editOwn", "posts.editAll", "posts.deleteOwn", "posts.deleteAll",
    "media.read", "media.upload", "media.delete",
    "announcements.read", "announcements.write",
    "banners.read", "banners.write",
    "galleries.read", "galleries.write",
    "staff.read", "staff.write",
    "osis.read", "osis.write",
    "inbox.read", "inbox.write",
    "admissions.read", "admissions.write",
  ]),

  author: new Set([
    "settings.read",
    "posts.read", "posts.create", "posts.editOwn", "posts.deleteOwn",
    "media.read", "media.upload",
    "announcements.read",
    "banners.read",
    "galleries.read",
    "staff.read",
    "osis.read",
    "inbox.read",
  ]),

  viewer: new Set([
    "settings.read",
    "posts.read",
    "media.read",
    "announcements.read",
    "banners.read",
    "galleries.read",
    "staff.read",
    "osis.read",
    "inbox.read",
  ]),
};

// ─── Permission Check Functions ──────────────────────────────────

/**
 * Check if a role has a specific permission.
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

/**
 * Check if a user can edit a specific post.
 * Admin/Editor can edit any post. Author can only edit own posts.
 */
export function canEditPost(role: Role, postAuthorId: string | null, currentUserId: string): boolean {
  if (hasPermission(role, "posts.editAll")) return true;
  if (hasPermission(role, "posts.editOwn") && postAuthorId === currentUserId) return true;
  return false;
}

/**
 * Check if a user can delete a specific post.
 * Admin/Editor can delete any post. Author can only delete own posts.
 */
export function canDeletePost(role: Role, postAuthorId: string | null, currentUserId: string): boolean {
  if (hasPermission(role, "posts.deleteAll")) return true;
  if (hasPermission(role, "posts.deleteOwn") && postAuthorId === currentUserId) return true;
  return false;
}

// ─── API Guard Helpers ───────────────────────────────────────────

/**
 * Returns a 403 Response if the user's role is not in the allowed list.
 * Returns null if access is granted.
 *
 * Usage in API routes:
 *   const denied = requireRole(locals, "admin", "editor");
 *   if (denied) return denied;
 */
export function requireRole(
  locals: App.Locals,
  ...allowedRoles: Role[]
): Response | null {
  const user = locals.user;
  if (!user) {
    return new Response(
      JSON.stringify({ error: "Unauthorized: tidak ada sesi" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  const role = normalizeRole(user.role);
  if (!allowedRoles.includes(role)) {
    return new Response(
      JSON.stringify({ error: "Forbidden: Anda tidak memiliki akses untuk aksi ini" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  return null;
}

/**
 * Returns a 403 Response if the user doesn't have the specified permission.
 * Returns null if access is granted.
 */
export function requirePermission(
  locals: App.Locals,
  permission: Permission
): Response | null {
  const user = locals.user;
  if (!user) {
    return new Response(
      JSON.stringify({ error: "Unauthorized: tidak ada sesi" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  const role = normalizeRole(user.role);
  if (!hasPermission(role, permission)) {
    return new Response(
      JSON.stringify({ error: "Forbidden: Anda tidak memiliki akses untuk aksi ini" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  return null;
}

// ─── Sidebar Menu Visibility ──────────────────────────────────────

/**
 * Determines which sidebar menu items should be visible for a given role.
 * Returns a Set of menu href paths that should be HIDDEN.
 */
export function getHiddenMenuPaths(role: Role): Set<string> {
  const hidden = new Set<string>();

  if (role !== "admin") {
    hidden.add("/admin/users");        // Users & Access — admin only
    hidden.add("/admin/settings");     // Settings — admin only
  }

  if (role === "viewer") {
    // Viewer cannot see Admissions section
    hidden.add("/admin/admissions");
  }

  if (role === "author") {
    // Author cannot see Admissions section
    hidden.add("/admin/admissions");
  }

  return hidden;
}

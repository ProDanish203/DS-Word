# Data model (Prisma)

Source: `packages/db/prisma/schema.prisma`

## User & auth

| Field               | Notes                                                                                |
| ------------------- | ------------------------------------------------------------------------------------ |
| `provider`          | `EMAIL` or `GOOGLE` — how the account was created                                    |
| `password` + `salt` | Set for `EMAIL`; hashed via `common/utils/password.crypto.ts` (Node `crypto.scrypt`) |
| `googleId`          | Unique when linked to Google                                                         |
| `role` (`UserRole`) | `USER` \| `ADMIN` — platform-wide (not document ACL)                                 |
| `bio`               | Optional short profile text (max 500 chars)                                          |
| `picture`           | Google OAuth avatar URL (`http…`) or S3 object key (resolved via CloudFront in API)  |

## Folders

**Current:** adjacency list (`Folder.parentId` → self-reference, cascade delete on children).

| Approach                 | Pros                                           | Cons                          |
| ------------------------ | ---------------------------------------------- | ----------------------------- |
| **Adjacency list** (now) | Simple moves/renames; minimal columns          | Deep trees need recursive CTE |
| **Materialized path**    | Fast `path` prefix search (`/userId/folderA/`) | Path rewrites on move         |
| **Closure table**        | Fast “all descendants” queries                 | Extra table + more writes     |

Start with adjacency list; add `path` or closure only if profiling shows need.

## Documents

- Live in optional `folderId` (`SetNull` if folder deleted).
- `content`: TipTap JSON document ([decisions.md](./decisions.md)); revision history may be added later.
- `status`: `DRAFT` \| `ACTIVE` \| `TRASHED`; `deletedAt` supports trash retention rules.
- Creator `onDelete: Restrict` — delete user only after reassigning or removing documents.

## Comments

- **`DocumentComment`** — threaded via `parentId`; `resolvedAt` / `resolvedById`; soft `deletedAt`.
- **`DocumentCommentSeen`** — `(commentId, userId)` unique; who viewed a comment (not the author).
- Permissions and API: [decisions.md](./decisions.md#documentation-comments).

## Collaboration (two tables)

1. **`CollaborationInvite`** — workflow: pending → accepted/declined/expired/revoked. Cron can delete old `ACCEPTED` rows after collaborators are copied to the membership table.
2. **`DocumentCollaborator`** — current members and `DocumentRole` (`ADMIN`, `EDITOR`, `COMMENTOR`, `VIEWER`).

Invite by email: set `inviteeEmail` when no `User` yet; backfill `inviteeId` on signup accept.

## Cascading summary

| Parent delete       | Child behavior                                     |
| ------------------- | -------------------------------------------------- |
| User (owner)        | Folders cascade                                    |
| User (creator)      | Documents **restrict**                             |
| User (collaborator) | Collaborator rows cascade                          |
| Folder              | Child folders cascade; documents `folderId` → null |
| Document            | Collaborators + invites cascade                    |

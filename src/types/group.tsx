export type Group = {
  id: number;
  name: string;
  emoji?: string | null;
  description?: string | null;
  createdBy?: number;
  default?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

/** A person as GET /api/group/detail/:id lists them. */
export type CirclePerson = {
  id: number;
  username: string;
  profileName?: string | null;
  profilePicture?: string | null;
};

export type CircleMember = {
  id: number;
  role: "member" | "admin";
  joinedAt?: string;
  user: CirclePerson;
};

/**
 * GET /api/group/detail/:id — the circle with its creator and its members.
 * `members` holds only the people added to it; the creator is not among them.
 */
export type GroupDetail = Group & {
  creator?: CirclePerson | null;
  members: CircleMember[];
};

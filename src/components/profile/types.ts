/** The sections a profile page switches between. */
export type ProfileTab = "about" | "followers" | "following";

/** The signed-in user's follow status with the profile's owner. */
export type Relationship = "following" | "pending" | "none";
